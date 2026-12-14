# Deployment

This project is two independently deployed pieces, each with its own GitHub repo:

| Piece | Folder | Repo | Host |
|---|---|---|---|
| API | `BackEnd Mongodb` | `prasanth052/E-Commerece` | **Render** (web service) |
| Web app | `Prasanth - Ecommerce` | `prasanth052/E-Commerece-Website` | **Vercel** or **Netlify** (static) |
| Database | – | – | **MongoDB Atlas** |

Deploy the API first — the web app's API URL is baked in at build time.

---

## 1. MongoDB Atlas

The API already points at an Atlas cluster via `MONGO_URI`. Before a cloud host
can reach it:

1. Atlas → **Network Access** → **Add IP Address** → `0.0.0.0/0` (allow from
   anywhere). Render's free tier has no static outbound IP, so an allowlist of
   specific addresses will not work.
2. Atlas → **Database Access** → confirm the user in the connection string still
   has `readWrite` on the database.

## 2. API on Render

The repo contains [`render.yaml`](BackEnd%20Mongodb/render.yaml), so Render can
configure the service itself.

1. [dashboard.render.com](https://dashboard.render.com) → **New +** →
   **Blueprint** → connect `prasanth052/E-Commerece`.
2. Render reads `render.yaml` and creates the `smart-store-api` web service.
3. Set the two secrets it asks for (they are deliberately not in the repo):
   - `MONGO_URI` — the Atlas connection string
   - `CORS_ORIGIN` — the frontend origin, e.g. `https://smart-store.vercel.app`
     (comma-separate multiple origins; leave empty to allow any)
4. Deploy, then confirm:

```bash
curl https://smart-store-api.onrender.com/health
```

Expect `{"status":"ok","database":"connected",...}`. If `database` says
`disconnected`, the Atlas network allowlist or `MONGO_URI` is wrong.

To set it up manually instead of via the blueprint: root directory = repo root,
build command `npm install`, start command `npm start`, health check `/health`.

**Free tier caveat:** the service sleeps after ~15 minutes idle and takes
~30–50s to wake. `ApiService.getAllproducts()` already retries twice to absorb
this.

## 3. Web app on Vercel

1. Edit [`src/environments/environment.ts`](Prasanth%20-%20Ecommerce/src/environments/environment.ts)
   so `apiUrl` is the real Render URL from step 2, including `/api`:

   ```ts
   apiUrl: 'https://smart-store-api.onrender.com/api'
   ```

   Angular inlines this at build time, so changing it later requires a redeploy.
2. [vercel.com/new](https://vercel.com/new) → import `prasanth052/E-Commerece-Website`.
3. Leave every build setting alone — [`vercel.json`](Prasanth%20-%20Ecommerce/vercel.json)
   already specifies the build command, output directory and the SPA rewrite.
4. Deploy, then put the resulting origin into `CORS_ORIGIN` on Render.

### …or Netlify

[`netlify.toml`](Prasanth%20-%20Ecommerce/netlify.toml) holds the same
configuration. Import the repo at
[app.netlify.com/start](https://app.netlify.com/start) and accept the detected
settings. Then add the Netlify origin to `CORS_ORIGIN` on Render.

---

## Why the frontend deploys as a static SPA

`angular.json` configures SSR, and an SSR build emits `index.csr.html` rather
than `index.html` — static hosts return 404 for every route against that output.
So there is a second build configuration, `static`, which turns SSR off:

```bash
npm run build:static   # ng build --configuration production,static
```

It outputs a plain SPA to `dist/prasanth/browser` with a real `index.html`.
`npm run build` still produces the SSR bundle, so nothing is lost — if you later
want server rendering, deploy `dist/prasanth/server/server.mjs` as a Node
service (Render works for this too) instead of as a static site, and drop the
SPA rewrite.

## Local development

```bash
cd "BackEnd Mongodb" && npm install && npm run dev
```

```bash
cd "Prasanth - Ecommerce" && npm install && npm start
```

`ng serve` swaps in `environment.development.ts`, which points at
`http://localhost:5050/api`. Copy `BackEnd Mongodb/.env.example` to `.env` and
fill in `MONGO_URI` first.
