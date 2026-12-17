---
sessionId: session-261216-200243-4bsr
---

# Requirements

### Goal
Set up the repository as a runnable React + TypeScript web app with a minimal WIP screen and maintainable foundations for later sport-timer development, including convenient WebStorm run configurations.

### Scope
- In scope: app scaffolding, a plain black WIP screen, a clean source-folder structure, automated component tests, development/build commands, lightweight debug logging, and WebStorm run configurations for the development server and tests.
- Out of scope: timer behavior, login screens or credential handling, data persistence, and choosing/configuring a hosting provider. Keep the setup compatible with a later static web deployment.

### Acceptance Criteria
- The app installs dependencies and runs locally.
- A production build succeeds and TypeScript/lint checks can be run with documented commands.
- The root README is a concise GitHub-facing overview of the private project; `docs/DEVELOPMENT.md` preserves setup, run, test, check, build, and logging instructions.
- The initial screen has a black background and white WIP text; reusable code has clear homes for components, hooks, validations, and types.
- An automated test command runs successfully, and debug logs are suppressed in production.
- WebStorm provides project run configurations for starting the app and running the test suite.

# Technical Design

### Current Implementation
The repository is a Vite React + TypeScript app with npm scripts, Oxlint, a black WIP screen, Vitest component tests, and a development-only logger. `docs/PROJECT_LOG.md` records local project history.

### Key Decisions
- Use Vite with its React + TypeScript template to provide a small, fast development setup and a standard production build suitable for later static hosting.
- Replace the landing page with a black, white-text WIP placeholder; defer authentication and timer features until their requirements and hosting/backend needs are addressed.
- Use explicit `components`, `hooks`, `validations`, and `types` directories, adding feature-specific code only when needed.
- Add Vitest and React Testing Library for lightweight component tests, plus a small environment-aware logger that is quiet in production by default.
- Keep the root README concise for GitHub and place detailed local development guidance in `docs/DEVELOPMENT.md`.

### Proposed Changes
Keep the existing root scaffold and WIP placeholder. Establish the requested source folders, configure and test a small component test with Vitest/React Testing Library, add a lightweight development-only debug logger, configure WebStorm run targets for `npm run dev` and `npm test`, and document development guidance outside the concise GitHub-facing README.

# Delivery Steps

### ✓ Step 1: Scaffold the React + TypeScript app
The repository contains a minimal Vite React + TypeScript application that starts locally.
- Initialize the Vite React + TypeScript template at the repository root.
- Add the app entry point and a simple Sporttimer landing shell in `src/`.
- Add the package scripts and configuration needed to run the development server and produce a production build.

### ✓ Step 2: Establish project checks and setup documentation
The project has documented setup commands and passes its baseline code-quality and production-build checks.
- Configure TypeScript and linting using the conventions provided by the scaffold.
- Add or update `.gitignore` for generated dependencies and build output.
- Update `README.md` with prerequisites and install, development, lint/type-check, and build commands.
- Run the available checks and confirm the production build succeeds.

### ✓ Step 3: Replace the landing page and establish source folders
The app renders only a centered white WIP label on a plain black background, with the requested source folders available for future work.
- Replace the current landing design with the WIP screen.
- Establish `components`, `hooks`, `validations`, and `types` under `src/`.

### ✓ Step 4: Add automated component testing
The project has a documented test command and a passing test for the WIP screen.
- Configure Vitest with a browser-like DOM environment and React Testing Library.
- Add a focused test that verifies the WIP screen renders.

### ✓ Step 5: Add debug logging and document/verify the setup
The project has a small development-only logger, complete setup guidance, and passing checks.
- Add a lightweight logger whose debug output is disabled in production by default.
- Document the source layout, test command, and logging convention in `docs/DEVELOPMENT.md`.
- Run tests, lint, typecheck, and production build; update the local project log.

### ✓ Step 6: Add WebStorm run configurations
WebStorm can start the development server and run the test suite from project-level configurations.
- Add shareable `.run/` configurations for `npm run dev` and `npm test`.
- Document how to select and use the configurations in `docs/DEVELOPMENT.md`.
- Validate the configuration files and update the local project log.

### ✓ Step 7: Separate the project overview from development guidance
The root README is a short GitHub-facing description of the private project, while existing setup instructions remain available in the local documentation folder.
- Move the current README guidance into `docs/DEVELOPMENT.md`.
- Replace the root README with a brief, polished description of the app’s aim and private-project status.
- Update the local project log and verify the documentation changes.