# Geography of Human Conflict — CityMap Pocket Edition

A pocket mapping tool to explore ~26,000 historical battles through an interactive timeline and map.
Live at https://geographyofhumanconflict.clusterlabs.net

Built with React, Vite, Tailwind and Mapbox GL. A Cluster Labs project.

## Run locally

1. `npm install`
2. Create `.env.local` with `VITE_MAPBOX_TOKEN=<your Mapbox public token>`
3. `npm run dev`

## Deploy

Every push to `main` builds and deploys to GitHub Pages via `.github/workflows/deploy.yml`.

- Repository secret `VITE_MAPBOX_TOKEN`: the Mapbox public token (required).
- Repository variable `VITE_GA_MEASUREMENT_ID`: optional GA4 override.
