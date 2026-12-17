---
sessionId: session-261216-200243-4bsr
---

# Requirements

### Goal
Build a runnable React + TypeScript Sporttimer web app with maintainable foundations, a polished mobile-first login screen, a minimal post-login timer view, and an in-app debug console.

### Scope
- In scope: app scaffolding, a clean source-folder structure, automated component tests, development/build commands, lightweight debug logging, WebStorm run configurations, a refined dark-mode login UI with subtle motion, a browser-only prototype credential check, a `Hello World` post-login timer placeholder, and an in-app categorized log console.
- Out of scope: timer behavior, secure server-side authentication, data persistence, and choosing/configuring a hosting provider. The prototype login is not access control and its configured credentials will be visible in the built client app.

### Acceptance Criteria
- The app installs dependencies and runs locally.
- A production build succeeds and TypeScript/lint checks can be run with documented commands.
- The root README is a concise GitHub-facing overview of the private project; `docs/DEVELOPMENT.md` preserves setup, run, test, check, build, and logging instructions.
- The initial screen is a polished, dark login UI that adapts mobile-first and uses subtle motion with reduced-motion support.
- The login form checks configured prototype credentials and only opens the timer placeholder for a match; missing configuration and invalid credentials do not allow continuing.
- Credential values are kept out of tracked source and Git, are never persisted or transmitted, and are never included in logs; the UI clearly warns that client-side checks are not secure access control.
- Login outcomes are logged in development with an informational success event and a warning for rejected attempts without recording entered values.
- A persistent upper-left console control opens a popup that displays development log messages and can filter by level and logger scope/category.
- An automated test command runs successfully, and debug logs are suppressed in production.
- WebStorm provides project run configurations for starting the app and running the test suite.

# Technical Design

### Current Implementation
The repository is a Vite React + TypeScript app with npm scripts, Oxlint, a dark login screen, a `Hello World` timer placeholder, a categorized in-app debug console, Vitest component tests, and a development-only logger. `src/validations/` currently contains an ignored local-only credential matcher; the login does not import it. `docs/PROJECT_LOG.md` records local project history.

### Key Decisions
- Use Vite with its React + TypeScript template to provide a small, fast development setup and a standard production build suitable for later static hosting.
- Use a dark, mobile-first login interface as the landing page, with restrained Apple-inspired styling and motion.
- Implement only a clearly disclosed browser-side prototype check, with account values supplied through ignored local/build environment configuration rather than tracked source. This does not provide real access control because the configured values are included in the client bundle.
- Use explicit `components`, `hooks`, `validations`, and `types` directories, adding feature-specific code only when needed.
- Add Vitest and React Testing Library for lightweight component tests, plus a small environment-aware logger that is quiet in production by default.
- Keep the root README concise for GitHub and place detailed local development guidance in `docs/DEVELOPMENT.md`.

### Proposed Changes
Keep the existing root scaffold, responsive dark login UI, `Hello World` placeholder, and development-only categorized log console. Implement the newly requested prototype credential check using configured environment values without putting credentials in tracked source; rejected/missing credentials must not advance, and logs must never contain submitted values. Clearly disclose the browser-side security limitation and verify with tests, lint, typecheck, build, and Git-ignore checks.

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

### ✓ Step 8: Add a mobile-first dark login screen
The WIP placeholder is replaced by a refined login UI that works well on phones and larger screens, without pretending to authenticate users.
- Implement a responsive username/password form with subtle, reduced-motion-aware transitions and dark styling.
- Keep the supplied password out of the frontend; clearly communicate that sign-in is not configured.
- Add/update component tests and document the UI-only behavior and verification in `docs/PROJECT_LOG.md`.
- Run tests, lint, typecheck, and production build.

### ✓ Step 9: Keep credential validation local-only
The login remains UI-only, and local validation files are excluded from Git without breaking the app build.
- Ignore the whole `src/validations/` directory.
- Remove the login form's dependency on local credential validation and restore the unconfigured sign-in notice.
- Update component tests and local documentation to reflect UI-only behavior.
- Run tests, lint, typecheck, production build, and Git ignore checks.

### ✓ Step 10: Add a timer placeholder and in-app debug console
The UI-only continue flow opens a `Hello World` timer view, and a persistent popup console displays categorized development logs.
- Add a minimal timer view and connect the login form without checking or transmitting credentials.
- Extend the logger with an in-memory subscription stream, and log informational events from the login and timer views.
- Add an upper-left console control with popup, log-level and logger-scope filters, and responsive styling.
- Add component/logger tests and update local development guidance and project history.
- Run tests, lint, typecheck, production build, and diff checks.

### ✓ Step 11: Add a browser-only prototype credential check
The login advances only for a configured matching account, logs outcomes without credentials, and clearly explains that this is not secure access control.
- Keep account values in ignored local/build environment configuration rather than tracked source; ensure a fresh checkout can build without those values.
- Import the tracked validation logic in the login form and block invalid or missing configuration from advancing.
- Log accepted attempts at info level and rejected attempts at warning level without logging usernames or passwords.
- Update tests and local development guidance/project history to explain setup and browser exposure limitations.
- Run tests, lint, typecheck, production build, and Git-ignore checks.