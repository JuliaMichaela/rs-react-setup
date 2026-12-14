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
