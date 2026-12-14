// Production environment — used by `ng build` (default configuration).
//
// Angular bakes this value into the bundle at build time, so after changing it
// the frontend must be rebuilt/redeployed. Set it to the public URL of the
// deployed API (the Render service in render.yaml), including the /api suffix.
export const environment = {
  production: true,
  apiUrl: 'https://smart-store-api-oz8b.onrender.com/api'
};
