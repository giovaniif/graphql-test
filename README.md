# GraphQL BFF Lab

A hands-on lab demonstrating why a GraphQL BFF (Backend-for-Frontend) makes sense. The app is an e-commerce checkout page built in two phases so you can compare them side-by-side.

https://github.com/user-attachments/assets/832c14e0-5eda-4ae0-acc8-a3c2fc91de2e

## Architecture

```
Browser
  │
  ├── Phase 1 (REST) ──► user-service  :3001  (Go)
  │                  └─► cart-service  :3002  (Python/FastAPI)
  │
  └── Phase 2 (GraphQL) ─► gateway    :4000  (Apollo Server)
                                │
                                ├─► user-service  :3001
                                └─► cart-service  :3002
```

## Running

Copy the frontend env file and fill in your server's IP:

```bash
cp frontend/.env.example frontend/.env
# edit frontend/.env
```

```env
VITE_USER_SERVICE_URL=http://<server-ip>:3001
VITE_CART_SERVICE_URL=http://<server-ip>:3002
VITE_GATEWAY_URL=http://<server-ip>:4000
```

Then start everything:

```bash
docker compose up --build
```

Open `http://<server-ip>:5173`.

## What to observe

### Phase 1 — REST

Toggle to **Phase 1** and open DevTools → Network.

- **2 requests** are fired in parallel: one to `:3001`, one to `:3002`
- The user request returns **~5.4 KB** — the payload includes `telemetryToken` (a 4.7 KB base64 blob), `cpf`, full `address`, `preferences`, `metadata`, etc.
- The UI renders only the customer name and delivery city — **~98% of the user payload is wasted**
- The in-page inspector shows the received vs. used bytes

### Phase 2 — GraphQL

Toggle to **Phase 2** and open DevTools → Network.

- **1 request** — a single `POST /graphql` to the gateway on `:4000`
- The gateway fires both REST calls **internally and in parallel**, aggregates the data, and returns only the four fields the UI declares in its query
- Response is **~120 bytes** — no sensitive or unused fields reach the browser
- The Relay compiler enforces at build time that the component can only access fields it declared in its query

### The static type-safety demo

Try renaming a field in `GraphQLCheckoutPage.jsx` (e.g., `customerName` → `name`) without updating the query. Run `docker compose up --build frontend` — the `relay-compiler` step will fail and block the build.

## Services

| Service | Language | Port | Role |
|---|---|---|---|
| user-service | Go | 3001 | Returns intentionally inflated user payload |
| cart-service | Python / FastAPI | 3002 | Returns cart with items |
| gateway | Node.js / Apollo Server | 4000 | GraphQL BFF — aggregates, filters, computes total |
| frontend | React + Relay + Vite → nginx | 5173 | SPA with phase toggle |
