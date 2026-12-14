# Deployment

This is a single repository (`prasanth052/Smart-Store`) holding two deployable
projects in subfolders:

| Piece | Folder | Host |
|---|---|---|
| API | `BackEnd Mongodb` | **Render** (web service) |
| Web app | `Prasanth - Ecommerce` | **Vercel** or **Netlify** (static) |
| Database | – | **MongoDB Atlas** |

Both hosts build from this one repo and each is told which subfolder to use.
Deploy the API first — the web app's API URL is baked in at build time.

**Currently live:**

| | URL |
|---|---|
| Web app | https://smart-store-steel.vercel.app |
| API | https://smart-store-api-oz8b.onrender.com |

`CORS_ORIGIN` on Render is set to the Vercel origin, so the API returns an
`access-control-allow-origin` header only for that site. If the frontend URL
changes, update it or the browser will block every API call.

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

[`render.yaml`](render.yaml) sits at the repository root (Render only discovers
blueprints there) and sets `rootDir: BackEnd Mongodb`, so Render installs and
runs inside that subfolder.

1. [dashboard.render.com](https://dashboard.render.com) → **New +** →
   **Blueprint** → connect `prasanth052/Smart-Store`.
2. Render reads `render.yaml` and creates the `smart-store-api` web service.
3. Set the secrets it asks for (they are deliberately not in the repo):
   - `MONGO_URI` — the Atlas connection string
   - `JWT_SECRET` — a long random value used to sign login tokens. The API
     refuses to start without one of at least 32 characters. Generate with
     `node -e "console.log(require('crypto').randomBytes(48).toString('base64url'))"`,
     use a different value per environment, and note that changing it signs
     everyone out.
   - `CORS_ORIGIN` — the frontend origin, e.g. `https://smart-store.vercel.app`
     (comma-separate multiple origins; leave empty to allow any)
4. Deploy, then confirm:

```bash
curl https://smart-store-api-oz8b.onrender.com/health
```

Expect `{"status":"ok","database":"connected",...}`. If `database` says
`disconnected`, the Atlas network allowlist or `MONGO_URI` is wrong.

Note the hostname: Render appends a random suffix when a service name is already
taken globally, so this service is `smart-store-api-oz8b`, not `smart-store-api`.
Take the real URL from the service page rather than assuming it from the name.

Setting it up manually instead of via the blueprint: **Root Directory** =
`BackEnd Mongodb`, build command `npm install`, start command `npm start`,
health check path `/health`.

**Free tier caveat:** the service sleeps after ~15 minutes idle and takes
~30–50s to wake. `ApiService.getAllproducts()` already retries twice to absorb
this.

## 3. Web app on Vercel

1. Edit [`src/environments/environment.ts`](Prasanth%20-%20Ecommerce/src/environments/environment.ts)
   so `apiUrl` is the real Render URL from step 2, including `/api`:

   ```ts
   apiUrl: 'https://smart-store-api-oz8b.onrender.com/api'
   ```

   Angular inlines this at build time, so changing it later requires a redeploy.
2. [vercel.com/new](https://vercel.com/new) → import `prasanth052/Smart-Store`.
3. **Set Root Directory to `Prasanth - Ecommerce`.** This is the one setting you
   must change by hand — without it Vercel builds the repository root, finds no
   Angular app, and fails. Everything else comes from
   [`vercel.json`](Prasanth%20-%20Ecommerce/vercel.json) (build command, output
   directory, SPA rewrite).
4. Deploy, then put the resulting origin into `CORS_ORIGIN` on Render.

### …or Netlify

[`netlify.toml`](netlify.toml) at the repository root already carries
`base = "Prasanth - Ecommerce"`, so no manual path setting is needed. Import the
repo at [app.netlify.com/start](https://app.netlify.com/start) and accept the
detected settings. Then add the Netlify origin to `CORS_ORIGIN` on Render.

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

## Administrator accounts

Writing to the API needs an admin token. Signing up through the API always
creates a customer, so the first admin is made from the command line:

```bash
ADMIN_EMAIL=you@example.com ADMIN_PASSWORD='a long passphrase' node create-admin.js
```

Run it from `BackEnd Mongodb` with `MONGO_URI` set. The same command promotes
an existing user and resets their password.

Reads (`GET /api/products`) stay public so the storefront works signed out.
Create, update and delete require a bearer token belonging to an admin, and
`GET /api/users` is admin-only.

## Repository history

The two projects were previously separate repositories (`E-Commerece` and
`E-Commerece-Website`) referenced here as submodule gitlinks. They were brought
in with subtree merges, so their full commit history is reachable from this
repo's history. The old remotes are no longer used — push to `Smart-Store` only.
