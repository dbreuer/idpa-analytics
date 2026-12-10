import { generateImage } from "ai";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const maxRequestBytes = 4 * 1024 * 1024;
const prompt = "Create a single portrait-oriented artwork for the illustration area of an IPSC sport shooting collectible card. Show an adult competition shooter at a shooting range, with dynamic orange light and a charcoal sports aesthetic. Use the supplied photo as a likeness reference only if one is provided. No text, numbers, logos, badges, frames, or claims. This is artwork only, not a complete card.";

function failure(message: string, status: number) {
  return Response.json({ error: message }, { status, headers: { "Cache-Control": "no-store" } });
}

function gatewayFailure(error: unknown) {
  const name = error instanceof Error && /^[A-Za-z][A-Za-z0-9]{0,79}$/.test(error.name)
    ? error.name
    : "UnknownError";
  const status = error instanceof Error && "statusCode" in error && typeof error.statusCode === "number"
    && Number.isInteger(error.statusCode) && error.statusCode >= 100 && error.statusCode <= 599
    ? error.statusCode
    : undefined;
  let cause: unknown = error;
  let code: string | undefined;
  for (let depth = 0; depth < 5 && typeof cause === "object" && cause !== null; depth += 1) {
    if ("code" in cause && typeof cause.code === "string" && /^[A-Z][A-Z0-9_]{1,39}$/.test(cause.code)) {
      code = cause.code;
      break;
    }
    cause = "cause" in cause ? cause.cause : undefined;
  }
  const message = error instanceof Error ? error.message.toLowerCase() : "";
  const accessReason = status !== 403 ? undefined
    : message.includes("customer_verification_required") ? "customer_verification_required"
      : /free[- ]tier/.test(message) ? "free_tier"
        : /allowlist|team restrictions/.test(message) ? "access_restrictions"
          : /no usable byok credential|fallback to vercel-provided inference is disabled/.test(message) ? "byok_fallback_disabled"
            : "unclassified";
  console.error("Wrapped image generation failed:", { name, upstreamStatus: status, causeCode: code, accessReason });

  if (status === 403) {
    return failure("Az AI Gateway vagy a képszolgáltató megtagadta a hozzáférést. Ellenőrizd a modellengedélyeket, a számlázást és a kérés hibaüzenetét az AI Gateway naplójában.", 502);
  }
  if (name === "GatewayInternalServerError" || name === "GatewayTimeoutError" || name === "GatewayFailedDependencyError") {
    return failure("Az AI Gateway vagy a képszolgáltató átmenetileg nem érhető el. Ellenőrizd a hálózatot, és próbáld újra később.", status === 503 ? 503 : 502);
  }
  if (name === "GatewayRateLimitError") {
    return failure("Az AI Gateway kéréshatárt jelzett. Próbáld újra később.", 429);
  }
  if (name === "GatewayAuthenticationError" || name === "GatewayForbiddenError" || name === "GatewayAccessPolicyDeniedError") {
    return failure("Az AI Gateway hitelesítése vagy hozzáférési szabálya elutasította a kérést. Ellenőrizd a helyi beállításokat.", 502);
  }
  return failure("A képgenerálás sikertelen. Ellenőrizd az AI Gateway beállításait és a szerver naplóját.", 502);
}

async function readLimitedBody(request: Request) {
  if (!request.body) return new Uint8Array();
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let length = 0;
  for (;;) {
    const { done, value } = await reader.read();
    if (done) break;
    length += value.length;
    if (length > maxRequestBytes) {
      await reader.cancel();
      throw new RangeError("Request too large");
    }
    chunks.push(value);
  }
  const body = new Uint8Array(length);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.length;
  }
  return body;
}

export async function POST(request: Request) {
  if (process.env.NODE_ENV !== "development" || process.env.WRAPPED_AI_LOCAL !== "1") {
    return failure("Az AI-képgenerálás nincs engedélyezve.", 404);
  }
  const url = new URL(request.url);
  const host = request.headers.get("host");
  let expectedOrigin: URL;
  try {
    if (!host) throw new Error("Missing host");
    expectedOrigin = new URL(`${url.protocol}//${host}`);
  } catch {
    return failure("A képgenerálás csak a helyi böngészőből érhető el.", 403);
  }
  if (
    !["localhost", "127.0.0.1", "[::1]"].includes(expectedOrigin.hostname)
    || expectedOrigin.username || expectedOrigin.password
    || expectedOrigin.pathname !== "/" || expectedOrigin.search || expectedOrigin.hash
    || request.headers.get("origin") !== expectedOrigin.origin
  ) {
    return failure("A képgenerálás csak a helyi böngészőből érhető el.", 403);
  }
  const contentType = request.headers.get("content-type") ?? "";
  if (!contentType.startsWith("multipart/form-data;")) {
    return failure("Érvénytelen kérésformátum.", 400);
  }

  let form: FormData;
  try {
    const body = await readLimitedBody(request);
    form = await new Request(url, { method: "POST", headers: { "Content-Type": contentType }, body }).formData();
  } catch (error) {
    if (error instanceof RangeError) return failure("A fotó túl nagy. Válassz kisebb képet.", 413);
    return failure("A kérés nem olvasható.", 400);
  }
  const keys = Array.from(form.keys());
  if (keys.some((key) => key !== "photo" && key !== "photoConsent") || form.getAll("photo").length > 1 || form.getAll("photoConsent").length > 1) {
    return failure("A kérés nem támogatott adatot tartalmaz.", 400);
  }
  const photo = form.get("photo");
  if (photo !== null && (!(photo instanceof File) || photo.type !== "image/jpeg" || form.get("photoConsent") !== "yes")) {
    return failure("A fotóhoz érvényes képfájl és kifejezett hozzájárulás szükséges.", 400);
  }
  if (photo === null && form.has("photoConsent")) return failure("A hozzájáruláshoz fotó szükséges.", 400);

  const photoBytes = photo instanceof File ? new Uint8Array(await photo.arrayBuffer()) : null;
  if (photoBytes && (photoBytes.length < 3 || photoBytes[0] !== 0xff || photoBytes[1] !== 0xd8 || photoBytes[2] !== 0xff)) {
    return failure("A fotó nem érvényes JPEG-kép.", 400);
  }
  try {
    const result = await generateImage({
      model: "bytedance/seedream-5.0-pro",
      prompt: photoBytes ? { text: prompt, images: [photoBytes] } : prompt,
      abortSignal: request.signal,
    });
    const image = result.images.find((file) => ["image/png", "image/jpeg", "image/webp"].includes(file.mediaType));
    if (!image) return failure("A szolgáltató nem adott vissza képet. Próbáld újra.", 502);
    return new Response(new Uint8Array(image.uint8Array), {
      headers: { "Content-Type": image.mediaType, "Cache-Control": "no-store", "X-Content-Type-Options": "nosniff" },
    });
  } catch (error) {
    return gatewayFailure(error);
  }
}
