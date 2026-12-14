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
