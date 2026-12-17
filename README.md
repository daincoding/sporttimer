# Sporttimer

A personal Sporttimer web app built with React, TypeScript, and Vite.

## Prerequisites

- Node.js 22.22.2+, 24.15+, or 26+
- npm

## Install dependencies

```sh
npm install
```

## Run locally

```sh
npm run dev
```

## Check the project

```sh
npm run lint
npm run typecheck
```

## Automated tests

```sh
npm test
```

Tests use Vitest, jsdom, and React Testing Library. To rerun tests automatically while editing, use `npm run test:watch`.

## Run from WebStorm

Use the run-configuration selector to choose **Sporttimer: Start development server** to start Vite, or **Sporttimer: Run tests** to execute the test suite. The development server prints its local URL in the Run window. These project-level configurations are stored in `.run/`.

## Source structure

- `src/components/` — reusable UI components
- `src/hooks/` — reusable React hooks
- `src/validations/` — input and configuration validation
- `src/types/` — shared TypeScript types
- `src/lib/` — shared utilities, including the logger
- `src/test/` — shared test setup

## Debug logging

Create a scoped logger with `createLogger` from `src/lib/logger.ts` and use its `debug`, `info`, `warn`, or `error` methods with any useful context. Log messages are prefixed with the scope and emitted only during development; this keeps development diagnostics out of production builds. This is a local console logger, not production monitoring or remote error reporting.

```ts
import { createLogger } from './lib/logger'

const log = createLogger('timer')
log.debug('Timer configuration loaded', { rounds: 5 })
```

## Build for production

```sh
npm run build
```

The production files are generated in `dist/` and can be deployed to a static web host. The current screen is a WIP placeholder; timer behavior and authentication are not implemented yet.
