# Skill: Performance Optimization

## Purpose
Keep the statistics platform fast under real-world traffic and large historical datasets.

## Workflow
1. Measure before optimizing.
2. Establish Core Web Vitals and backend latency baselines.
3. Identify expensive queries, payloads, rendering and third-party scripts.
4. Optimize images, fonts, caching and route loading.
5. Use server rendering and streaming appropriately.
6. Add indexes or precomputed aggregates only where measurement supports them.
7. Load heavy charts and maps on demand.
8. Re-measure and document the impact.

## Guardrails
- Do not trade correctness or accessibility for speed.
- Avoid premature caching of permission-sensitive data.
- Define cache invalidation for published results and recalculations.
- Do not ship large visualization libraries on routes that do not need them.

## Validation
Track LCP, INP, CLS, API latency, database query time and bundle size on representative devices and datasets.
