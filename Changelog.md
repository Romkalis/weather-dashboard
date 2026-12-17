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

## 2026-12-15 — SearchBar
- Controlled input: the text lives in local useState; the input always shows the state value.
- Options (AI): keep units state inside SearchBar vs lift it to App. Choice: App owns units — they are also needed for the API request and for saving a location. SearchBar only shows the value and reports changes via `onUnitsChange`.
- SearchBar knows nothing about the API: on submit it trims the text and calls `onSearch(city)`; App decides what to do.
- Empty input shows a validation message and returns early, so no empty request is sent.
- `e.target.value` from the select is a string, cast to `Units` — safe because the values come only from our own options.
- Event types: `SubmitEvent<HTMLFormElement>` from React (FormEvent is deprecated in React 19 types); the DOM `SubmitEvent` is a different type.


## 2026-12-15 — Search with useEffect
- Options (AI): fetch directly in the submit handler vs a useEffect on [query, units]. Choice: useEffect — changing units refetches automatically, and cleanup can cancel stale requests.
- Loading/error state is set in event handlers (search, units change).
- Units change sets loading only when there is a query, otherwise loading would never end.
- Cleanup calls `controller.abort()`: a stale request can't overwrite a newer result, and there are no updates after unmount.
- Aborted requests are ignored in catch (`signal.aborted`), so the UI and console stay clean.
- `err` is `unknown` in catch; `instanceof Error` check before reading `message`.

## 2026-12-15 — WeatherCard
- Visualization: gets name, weather, units and onSave via props, no state, no API calls.
- Unit labels (°C/°F, km/h/mph) are computed once at the top instead of repeating ternaries in JSX.
- Save is reported up via `onSave`, will be next step.

## 2026-12-15 — Saving locations
- Options (AI): useReducer + an effect that syncs its state into useLocalStorage vs applying the reducer inside the hook's setter.
- Choice: `dispatch = action => setLocations(prev => locationsReducer(prev, action))` — one source of truth, no sync effect (avoids set-state-in-effect), the reducer stays pure and tested.
- `useCallback` keeps `dispatch` stable between renders, so it can be used in effect dependencies later.
- A saved item stores units and the weather from the search; id = coordinates + units, duplicates are ignored by the reducer.

## 2026-12-16 — Fix: endless loading on repeated search
- Bug (found in review): submitting the same city twice set status to "loading", but `setQuery` with the same string didn't change state, so the effect didn't re-run and "Loading..." stayed forever.
- Options (AI): a `searchId` counter in the effect deps vs storing the query as an object.
- Choice: query as an object `{ city }` — every submit creates a new object, React compares state with `Object.is`, so the effect always re-runs. One state instead of two; a comment in code explains why it is an object.
- Saved locations are not used as a cache for search: a repeated search should fetch fresh data.


## 2026-12-16 — Fix: error on page load (empty search)
- After switching query to an object, the initial `{ city: "" }` was always truthy, so the effect ran on mount with an empty city and showed an error before the user searched anything. Changing units on an empty page also started a request.
- Fix: initial query is `null` (`QueryType | null`); `if (!query)` works again in the effect and in the units handler.
- Lesson: an object in state is always truthy — check the value inside, or use `null` for "no value yet".


## 2026-12-16 — Saved locations list, remove and per-item refetch
- SavedLocations renders the list; each item is its own component (SavedLocationItem) because it needs its own useEffect, and hooks can't be called inside map.
- App holds the data (lifted state): WeatherCard adds, the list shows/removes/refreshes; children only call `dispatch`.
- Remove dispatches `remove`; Refresh dispatches `fetchStart`, which sets the item to "loading".
- Options (AI): fetch in the Refresh click handler vs an effect per item that reacts to status "loading". Choice: effect — the click only asks for fresh data, the effect syncs with the network and has cleanup.
- No duplicate requests: Refresh is disabled while loading. Abort in cleanup: removing an item during loading cancels the request, no updates after unmount.
- Effect deps are the item's fields, not the whole object, so changes to other items don't re-run it; `dispatch` is stable thanks to useCallback.
- Refresh updates the item itself (its own weather/status/error), not the main search card: each saved location is independent.
- An AI edit while adding styles cut off the end of the effect (cleanup and deps); Vite showed a parse error, the file was rewritten and re-checked.

## 2026-12-16 — Styles for the saved list
- CSS Modules with the same design tokens as WeatherCard and SearchBar; each item is a small card, actions on the right, stacked on narrow screens. Disabled Refresh is dimmed.

## 2026-12-16 — Component tests
- Options (AI): many detailed tests with advanced RTL helpers vs a small set of simple behavior tests. Choice: simple tests I can explain — render, screen queries, userEvent, vi.fn, vi.stubGlobal for fetch.
- App tests go through the whole flow (search, not found, empty input, save/remove) and cover SearchBar, WeatherCard, SavedLocations and the API module.
- Regression test for the review bug: searching the same city twice doesn't hang on "Loading...".
- SavedLocationItem tests: shows city and weather, Remove/Refresh dispatch the right actions.
- fetch is always mocked, no real network. Coverage folder added to .gitignore.
- Fixed UI typos: "mph", "Fahrenheit".