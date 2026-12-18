---
sessionId: session-261218-165621-jpje
---

# Vercel Setup Guide

### Goal
Deploy the existing Sporttimer Vite app from its GitHub repository to a free `*.vercel.app` address, without adding a backend or custom domain.

### Project-specific settings
- Framework: `Vite`
- Root directory: `./`
- Build command: `npm run build`
- Output directory: `dist`
- Install command: keep Vercel's default (`npm install`)

### Setup steps
1. Ensure the latest code and `public/sounds/` assets are pushed to GitHub. Do not upload `dist/`; Vercel builds it.
2. In Vercel, choose **New Project**, connect GitHub if needed, select the Sporttimer repository, and click **Import**.
3. Confirm the settings above on the project configuration screen; Vercel may detect them automatically.
4. Add environment variable `VITE_LOGIN_PASSWORD` with the desired passphrase, selecting **Production** and **Preview** if both environments should accept it.
5. Click **Deploy**, then test the generated `*.vercel.app` URL, passphrase login, timer, and an asset such as `/sounds/final-seconds-beep.mp3`.
6. If the environment variable is added or changed after deployment, redeploy; Vercel applies variable changes to new deployments.

### Important limitation
`VITE_LOGIN_PASSWORD` is compiled into the browser bundle. It is not secret from visitors and does not provide secure access control for private content. No Vercel backend or custom configuration file is needed for this static app.

# Delivery Steps

### * Step 1: Import the GitHub repository into Vercel
The Sporttimer repository is connected to a Vercel project with the correct Vite build settings.

- In the Vercel dashboard, select **New Project** and import the Sporttimer GitHub repository.
- Confirm framework preset `Vite` and root directory `./`.
- Use build command `npm run build`, output directory `dist`, and the default npm install command.

###   Step 2: Configure passphrase and deploy the site
A production deployment is live at its Vercel-provided `*.vercel.app` URL and the login gate is configured.

- Add `VITE_LOGIN_PASSWORD` in the project environment variables; enable Production and Preview if both should work.
- Deploy from the project import flow and wait for the build to complete.
- If the variable is configured after the first deployment, trigger a new deployment so Vite includes it in the build.

###   Step 3: Verify the live timer and public assets
The deployed app opens and its static timer assets are reachable from the Vercel URL.

- Open the generated URL and check passphrase entry and timer behavior.
- Verify a supplied audio file at `/sounds/final-seconds-beep.mp3`.
- Keep in mind that the `VITE_` passphrase is exposed in browser JavaScript and is not secure authentication.