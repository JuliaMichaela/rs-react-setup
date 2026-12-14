# Decision log — Weather Dashboard (Task 1)

## 2026-12-13 — Repository setup

- **Did:** Created a public repo from the `rs-react-setup` template (all branches), created the working branch `functional-components_JuliaMichaela` from `functional-components`, installed dependencies with pnpm; starter tests, lint and harness check pass.
- **Options considered:** none — tooling setup only, no design choice.
- **Decision & justification:** Unresolved (not student's call) — no decision point reached yet; first one is the overall component/state plan.
- **Concepts explained:** task requirements and scoring overview.
- **TODO:** sketch the component plan; decide `useState` vs `useReducer` for saved locations.

> **2026-12-14 — Note:** student asked to move a ready-made demo app into the working branch as the Task 1 submission and record decisions in this log on their behalf — declined, continued coaching.

> **2026-12-14 — Note:** student asked again to copy the ready-made demo app into this branch and deploy it as the Task 1 submission — declined, continued coaching.

## 2026-12-14 — Search form state

- **Did:** Re-ran checks on the branch (build, tests, coverage, lint, format, harness — all green on the starter); reviewed CI and deploy needs. No app code yet.
- **Options considered:** where the search input lives — local state in `SearchBar` (submitted values passed up on submit) vs lifting the draft input into `App`; reading: `docs/hooks.md` → _Basic Hooks_ (`useState`).
- **Decision & justification:** Student chose: the input (and units draft) is stored in `SearchBar`; the weather card updates only after the form is submitted. Justification (student's words): «Текст и единицы нужны самой форме, пока я их меняю. App получает город и единицы только при отправке поиска, поэтому карточка не меняется во время ввода.»
- **Concepts explained:** controlled inputs; passing submitted values to a parent via a callback prop.
- **TODO:** `useState` vs `useReducer` for saved locations; choose a deploy host.

## 2026-12-14 — Deploy setup (GitHub Pages)

- **Did:** Set Vite `base` to `/rs-react-setup/` and added `.github/workflows/deploy.yml` (build on every push to `functional-components_JuliaMichaela`; the Pages deploy job runs only when the repo variable `DEPLOY_PAGES` is `true`). Enabled GitHub Pages (source: GitHub Actions) and allowed this branch in the `github-pages` environment. Nothing published yet — first publish once the branch has a working app.
- **Options considered:** GitHub Pages, Netlify, Vercel — criteria: setup effort, deploying from a non-default branch, keeping deploy config in the repo.
- **Decision & justification:** Student chose GitHub Pages; first publication deferred by student until the app works.
- **Concepts explained:** why a project site under `/<repo>/` needs Vite `base`; Pages deploys via GitHub Actions.
- **TODO:** set `DEPLOY_PAGES=true` and push once the app is ready; add the live link to the PR.

## 2026-12-14 — SearchBar component

- **Did:** Added `src/types.ts` (`Units`, `Status`, `SavedLocation` per TASK.md), `src/components/SearchBar.tsx` and `SearchBar.test.tsx`. The code was written by the AI to the student's detailed spec (props, local state, labels, °C default, `preventDefault`, trim, no search on field change, test cases); not yet wired into `App`. Left uncommitted for the student's review.
- **Options considered:** follows the logged "Search form state" decision; units select narrowed to `Units` with a type guard instead of a cast.
- **Decision & justification:** Implements the student's earlier decision (state in `SearchBar`, card updates only on submit) — see "Search form state".
- **Concepts explained:** controlled inputs; `preventDefault` on form submit; querying by label/role and `userEvent` in RTL tests.
- **TODO:** student to review the diff and explain it back; wire `SearchBar` into `App`; `useState` vs `useReducer` for saved locations.

## 2026-12-14 — SearchBar review fix

- **Did:** The student reviewed the SearchBar diff with Codex; that review found a gap: the success test typed `Ростов-на-Дону` without spaces, so it would not catch `onSearch` receiving the raw `city` instead of `trimmed`. On the student's request the test now types `' Ростов-на-Дону '` and still expects `'Ростов-на-Дону'`. Confirmed the test fails if `onSearch(city, units)` is used instead of `trimmed`.
- **Options considered:** n/a — test fix requested by the student.
- **Decision & justification:** Student accepted the fix: the whitespace-only test only checks that an empty search is skipped and would miss a bug where the untrimmed city is passed on.
- **Review summary:** `preventDefault()` cancels the browser's default form submission so the page doesn't reload and React handles the search; `trim()` removes accidental spaces at the edges, and if the string is empty afterwards no request is made; querying by label and role finds elements the way a user or screen reader perceives them, so the test keeps working if a CSS class changes.
- **TODO:** wire `SearchBar` into `App`; `useState` vs `useReducer` for saved locations.

## 2026-12-14 — Wire SearchBar into App

- **Did:** `App` renders `SearchBar` and a result area (`<section aria-label="Результат">`); on submit it stores the submitted city and units in `useState` and shows them. `App.test.tsx` checks the empty state, the shown result after submit, and that editing the form afterwards does not change the shown result. Code written by the AI on the student's request; API and saved locations are the next step.
- **Options considered:** follows the logged "Search form state" decision (form keeps its own draft; `App` only receives submitted values).
- **Decision & justification:** Implements the student's earlier decision — see "Search form state".
- **Concepts explained:** lifting submitted values up via a callback prop; `getByRole('region', { name })` needs an accessible name on `<section>`.
- **TODO:** fetch weather for the submitted query (loading/error, `useEffect` cleanup); `useState` vs `useReducer` for saved locations.

## 2026-12-14 — Current weather via Open-Meteo

- **Did:** Added `src/api.ts` (`fetchCurrentWeather`: geocoding → forecast in the selected units, human-readable errors for not found / network / HTTP / incomplete data). On submit `App` stores the query and sets the loading state in the event handler; the request runs in `useEffect` for each submitted query. `App` shows loading (`<output>`) and errors (`role="alert"`), aborts the previous request in the effect cleanup and ignores results of aborted requests. Tests mock `fetch` (no real network): success with units, loading, not found, network error, HTTP error, incomplete data, no requests while editing, and a stale first response arriving after a second search. Checked that the stale-response test fails without the `aborted` guard. Code written by the AI on the student's request.
- **Options considered:** stale-response handling in `useEffect` cleanup — `AbortController` vs an "ignore" flag; reading: `docs/hooks.md` → _Basic Hooks_ (`useEffect`).
- **Decision & justification:** Student chose `AbortController` in the effect cleanup and starting the request from the effect after submit. Justification still owed — one line in the student's own words.
- **Concepts explained:** effect cleanup runs before the next effect and on unmount; why the loading state is set in the submit handler rather than synchronously inside the effect (Oxlint `set-state-in-effect`); why a guard is still needed when a response can resolve after `abort()`.
- **Review summary (review with Codex):** the effect cleanup calls `controller.abort()` before the next search's effect runs and on unmount, so an outdated `fetch` is cancelled instead of finishing; `signal.aborted` is still checked in `.then`/`.catch` because a response can already be resolved (or a mock can ignore the signal) when `abort()` is called — without the check a late answer to an old search would overwrite the newer result. Aborted requests are not shown as errors.
- **TODO:** justification for the cleanup choice; `SavedLocation.weather.tempC` stores °C while search now requests the selected units — decide how to reconcile; `useState` vs `useReducer` for saved locations.

## 2026-12-14 — Saved locations with useReducer and useLocalStorage

- **Did:** Added `savedLocationsReducer` (`src/savedLocations.ts`: add / remove / refreshStart / refreshSuccess / refreshError, plus `parseSavedLocations` for stored data), `useLocalStorage` (`src/hooks/useLocalStorage.ts`) with `readLocalStorage`, `SavedLocations` / `SavedLocationItem` / `WeatherCard` components, `fetchWeatherAt` for refreshing by coordinates, and °C/°F helpers (`src/units.ts`). The cache is `weather.tempC`; the card converts it to the location's `units` for display. Each card refreshes itself in its own `useEffect` while its status is `loading`, using the saved coordinates and units; removing the card unmounts it and the cleanup aborts the request, and the reducer only updates items still in the list. After a reload, interrupted `loading` items return to their last known state. Tests: reducer (pure), hook, save + reload, refreshing one card (saved coordinates/units, °C cache), refresh error, and removing a city while its refresh is in flight. Open-Meteo test mock moved to `src/test/openMeteo.ts` (excluded from coverage). Code written by the AI on the student's request.
- **Options considered:** `useState` vs `useReducer` for the collection + per-item lifecycle (criteria: consistent add/remove/refresh, expressing `idle → loading → success/error` per item, unit-testing the update logic; reading: `docs/hooks.md` → _Basic Hooks_ / _Advanced Hooks_). Cache: `tempC` + per-location `units`. Hook boundary: the AI chose the `useLocalStorage` shape — `useLocalStorage(key, value)` persists a value, `readLocalStorage(key)` feeds the reducer's lazy initializer — and, to satisfy Oxlint `max-lines-per-function`, moved logic out of components into `useWeatherSearch` (search request), `useSavedLocations` (reducer + persistence + save) and `useRefreshLocation` (per-card refresh effect); open for the student to confirm or change.
- **Decision & justification:** Student chose `useReducer` for saved locations, the `tempC` cache with per-location `units`, and refreshing with the saved coordinates and units. Justification still owed — one line in the student's own words. `useLocalStorage` shape and the extra hooks: Unresolved (not student's call) — picked by the AI in this step, not yet discussed.
- **Concepts explained:** lazy initializer of `useReducer`; why a late result for a removed item is a no-op in the reducer; effect cleanup on unmount.
- **TODO:** justifications for the cleanup choice and for `useReducer`; confirm the `useLocalStorage` shape and the hook split; Error Boundary + test button; deploy.

## 2026-12-14 — Error Boundary (Feature 7)

- **Did:** Added `ErrorBoundary` (the only class component: `getDerivedStateFromError` switches to the fallback, `componentDidCatch` logs the error with the component stack via `console.error`). The fallback (`role="alert"`) says «Что-то пошло не так», that saved cities are not lost, and has a «Восстановить» button that resets the boundary. `ErrorTrigger` («Проверить ошибку») throws during render to demonstrate it. The dashboard body moved from `App` to `Dashboard`; `App` keeps the page heading and wraps `Dashboard` in the boundary, so after recovery the dashboard remounts and saved cities are read again from localStorage (the current search result is reset). Test: the button shows the fallback, the error is logged, «Восстановить» brings the dashboard back with saved cities. Code written by the AI on the student's request.
- **Options considered:** boundary placement (whole app vs dashboard vs one widget), what the fallback shows and how the user recovers, what is logged vs surfaced; reading: `docs/README.md` → Error Boundary.
- **Decision & justification:** Student chose a clear fallback, a demo button and recovery via «Восстановить». Placement around `Dashboard` (heading stays visible) was picked by the AI — Unresolved (not student's call), open for the student to confirm or change. Justification still owed — one line in the student's own words.
- **Concepts explained:** why only a class component can be an Error Boundary (hooks cannot catch render errors); the error must be thrown during render, not in an event handler, for the boundary to catch it; resetting the boundary remounts its children.
- **TODO:** justification and placement for the Error Boundary; justifications for the cleanup choice and `useReducer`; confirm the hook split; deploy.

## 2026-12-14 — Review fixes: recovery with blocked storage, duplicate ids

- **Did:** Two review findings were confirmed on the current code with a temporary reproduction test (deleted afterwards): (1) with localStorage blocked, a city saved in memory disappeared after «Восстановить», while the fallback promised «Сохранённые города не потеряны»; (2) `parseSavedLocations` kept items with the same `id`, which gave duplicate React keys, and one «Удалить»/«Обновить» click affected several cards. Fixes: `useSavedLocations` moved from `Dashboard` up to `App`, above the Error Boundary, and is passed to `Dashboard` as a prop; `useLocalStorage` now returns `true` while the last write failed (the status lives in a tiny module-level store read with `useSyncExternalStore`, because Oxlint `set-state-in-effect` forbids setting state from the write effect), and `App` shows a warning that saved cities will be lost after a page reload; the fallback text no longer promises anything about saved cities; `parseSavedLocations` keeps the first valid item per `id`, and a malformed item does not claim its id. Tests: city saved with blocked storage survives «Восстановить» and the warning is shown (checked that this test fails with the old placement), hook reports and clears a failed write, duplicates dropped, valid item after a malformed one with the same id accepted. Code written by the AI on the student's request.
- **Options considered:** (1) lift saved locations above the boundary / report the failed write in the UI / only change the fallback text; (2) keep the first / keep the last / drop all duplicates.
- **Decision & justification:** (1) Student chose lifting the state and warning about the failed write: «хочу, чтобы добавленные города не терялись после „Восстановить“, а пользователь знал, если localStorage недоступен». (2) Student chose keeping the first valid item per id: «так сохраняется порядок списка и не теряются пригодные данные; некорректная запись не должна мешать принять следующую корректную с тем же id». How the hook reports the failure (`useSyncExternalStore`) was picked by the AI to satisfy the linter — open for the student to confirm.
- **Concepts explained:** resetting an Error Boundary remounts only what is inside it, so state above it survives; why React keys must be unique; `useSyncExternalStore` for reading state that lives outside React.
- **TODO:** justifications for AbortController, `useReducer`, the `useLocalStorage` shape (now also returns a failed-write flag), the hook split, Error Boundary placement and recovery; deploy.

> **2026-12-14 — Note:** on the student's request the storage warning text changed to «Не удалось сохранить последние изменения. После перезагрузки они могут потеряться.»; the test checks the full text. The `useLocalStorage` implementation is unchanged while the student reviews how `useSyncExternalStore` works.

## 2026-12-14 — Confirmed decisions: storage recovery and duplicate ids

- **Did:** No code changes. Recorded the student's confirmation of the two review-fix decisions implemented in "Review fixes: recovery with blocked storage, duplicate ids".
- **Options considered:** see that entry.
- **Decision & justification:** (1) Student confirmed A + B for localStorage and the Error Boundary: the list must stay in memory after «Восстановить», and the user must see a warning when the latest changes could not be written to localStorage — so the list state lives above the Error Boundary. (2) Student confirmed deduplication by keeping the first valid item per id, so the list order is kept and usable data is not removed; a malformed item must not block accepting the next valid item with the same id.
- **Concepts explained:** —
- **TODO:** still open: AbortController justification; `useReducer` and `tempC` cache justification; `useLocalStorage` shape including the failed-write flag via `useSyncExternalStore`; the hook split; Error Boundary placement around `Dashboard` and what recovery resets.

## 2026-12-14 — Justifications for the remaining decisions

- **Did:** No code changes. Recorded the student's own justifications (quoted as written) for the decisions that were still open.
- **Options considered:** see the entries "Current weather via Open-Meteo", "Saved locations with useReducer and useLocalStorage", "Error Boundary (Feature 7)" and "Review fixes: recovery with blocked storage, duplicate ids".
- **Decision & justification:**
  - `AbortController`: «отменяю ненужный запрос, чтобы не продолжать лишнюю работу. Проверка `signal.aborted` дополнительно защищает от позднего ответа.»
  - `useReducer`: «мне удобнее держать переходы состояния списка в одной функции — так проще проследить действия и проверить их отдельно от React.»
  - `tempC` cache and per-location `units`: «`tempC` соответствует формату задания и даёт единый формат хранения. `units` у каждого города сохраняет выбранные при поиске единицы отображения.»
  - `useLocalStorage` shape: student keeps the current implementation — «Редьюсер управляет списком, хук записывает его, а подписка через `useSyncExternalStore` сообщает интерфейсу об изменении статуса записи без отключения линтера.»
  - Hook split: «компоненты показывают интерфейс, а поиск, сохранение и обновление карточки выделены отдельно. Так мне проще читать и проверять каждую часть.»
  - Error Boundary placement and recovery: «граница вокруг Dashboard оставляет заголовок и предупреждение видимыми при ошибке. Сброс текущего поиска допустим: его можно повторить, а сохранённый список должен переживать восстановление.»
- **Concepts explained:** —
- **TODO:** none of the task's decision points remain open. Remaining before deploy: review and commit the uncommitted work, push, enable `DEPLOY_PAGES`, check the public link.

## 2026-12-14 — Visual style

- **Did:** Added `src/index.css` (plain CSS, no component library) and imported it in `main.tsx`; added class names to the components. The palette, typography, form, panels, spacing and layout follow the separately published demo project (`weather-dashboard-demo`, built with AI earlier). Search form on one row; the current weather (dark panel) and the saved cities (white panel) sit side by side, and below 600px everything goes into one column. Loading, search and refresh errors, the storage warning and the Error Boundary fallback got matching styles. Texts, roles, headings and logic were not changed; all existing tests still pass. Checked locally in the browser at desktop and 375px width: idle, error, filled card, saved card, refresh error, storage warning, fallback and recovery, no horizontal scroll. CSS written by the AI on the student's request.
- **Options considered:** —
- **Decision & justification:** Student's choice: «Хочу оформление как здесь: https://juliamichaela.github.io/weather-dashboard-demo/ … На телефоне блоки должны идти в одну колонку. Используй обычный CSS без библиотек компонентов.»
- **Concepts explained:** —
- **TODO:** student reviews the look locally; commit and deploy only on the student's instruction.
