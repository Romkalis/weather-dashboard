# Changelog

## 2026-12-14 — Project setup
- Options (AI): ESLint + Prettier vs Oxlint + Oxfmt.
- Choice: Oxlint + Oxfmt - required by task, much faster, Vite template ships Oxlint already instead of ESlint.
- Husky pre-commit runs lint + format check.
- Vitest + RTL with jsdom; coverage thresholds set in config so failures are visible early.


## 2026-12-14 — Saved locations state
- Options (AI): several useState hooks vs a single useReducer.
- Choice: useReducer — each item has status, weather and error that change together; explicit actions (add, remove, fetchStart, fetchSuccess, fetchError) make transitions predictable.
- The reducer is a pure function, so it is unit-tested without rendering components.
- Action type is a discriminated union: TypeScript narrows the payload per case, no `any`.
- On fetchError the last known weather is kept, so the user still sees data alongside the error.
- Item id = coordinates + units, so the same city in metric and imperial are separate entries and exact duplicates are ignored.


## 2026-12-14 — API client
- Options (AI): fetch inside components vs a separate API module.
- Choice: separate module `api/weather.ts` — components stay simple, and tests mock `fetch` in one place.
- Open-Meteo, no key: geocoding (city -> coordinates), then forecast with `current` fields.
- Units: imperial adds fahrenheit + mph params.
- `res.ok` is checked because fetch does not throw on 4xx/5xx; errors are human-readable for the UI.
- Every call accepts an AbortSignal, useEffect cleanup can cancel stale requests.
- Response types are described with interfaces; no runtime validation (out of scope for this task).


## 2026-12-14 — useLocalStorage hook
- Options (AI): usage localStorage implemented as reusable custom hook.
- Choice: custom hook with the same API as useState — persistence logic in one place and testable with renderHook.
