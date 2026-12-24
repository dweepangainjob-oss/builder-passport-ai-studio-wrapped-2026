<div align="center">
<img width="1200" height="475" alt="GHBanner" src="https://ai.google.dev/static/site-assets/images/share-ais-513315318.png" />
</div>

# Run and deploy your AI Studio app

This contains everything you need to run your app locally.

View your app in AI Studio: https://ai.studio/apps/ecc2c76f-1f67-4072-82d4-e7e5d6c0b455

The public GitHub Pages site is deployed from the `main` branch:
https://dweepangainjob-oss.github.io/builder-passport-ai-studio-wrapped-2026/

## Run Locally

**Prerequisites:**  Node.js


1. Install dependencies:
   `npm install`
2. Run the app:
   `npm run dev`

## Deploy

Pushing to `main` runs the GitHub Actions workflow in `.github/workflows/deploy.yml`
and publishes the production build to GitHub Pages.
