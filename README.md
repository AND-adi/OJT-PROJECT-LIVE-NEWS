# Live News Feed

A responsive news feed built with HTML, CSS, JavaScript, and a Vercel
serverless function. The browser calls `/api/news`; the serverless function
adds the NewsAPI key and forwards the request to NewsAPI.

## Deploy to Vercel

1. Import this repository into Vercel.
2. Open **Settings → Environment Variables**.
3. Add `NEWS_API_KEY` with your NewsAPI key for Production, Preview, and
   Development as needed.
4. Redeploy the project after saving the variable.

No API key belongs in `js/` or any other browser-delivered file.

## Run locally

Install the Vercel CLI if needed, create `.env.local` from `.env.example`, and
run:

```sh
vercel dev
```

Then open the local URL printed by the CLI. A plain static file server will not
run the `/api/news` serverless function.

## Project structure

```text
.
├── api/
│   └── news.js        # Server-side NewsAPI proxy
├── assets/
├── css/
├── js/
│   ├── api.js         # Browser API client
│   ├── app.js
│   ├── render.js
│   └── state.js
├── .env.example
├── index.html
└── vercel.json
```

## NewsAPI plan note

NewsAPI controls which plans may be used in deployed production applications.
If NewsAPI rejects production requests for your account, upgrade the plan or
adapt `api/news.js` and `js/api.js` to another provider. The API key should
remain server-side either way.
# OJT-PROJECT-LIVE-NEWS
