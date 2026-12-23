# Quickblog client

React frontend for Quickblog: the public blog, plus an admin area for writing posts and moderating comments.

## Run locally

1. Start the API in `../server` with `npm install` and `npm start`.
2. Set `VITE_BASE_URL` in `.env` to the API's URL, with no trailing slash.
3. Run `npm install` and `npm run dev`.

## Build

`npm run build` writes the production site to `dist`. `VITE_BASE_URL` is read at build time, so rebuild after changing it.
