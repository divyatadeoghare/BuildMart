# Construction Marketplace (React + Node + MongoDB)

Web platform to connect buyers and sellers of construction materials (cement, bricks, steel, tiles, electrical, plumbing, tools). Includes roles for admin, sellers, and customers.

## Stack
- Frontend: React (CDN, no build step) + vanilla CSS (`frontend/`)
- Backend: Node.js, Express, MongoDB, JWT auth (`backend/`)

## Getting started
1) Backend
- `cd backend`
- Copy `env.sample` to `.env` and set `MONGO_URI` and `JWT_SECRET`.
- `npm install`
- `npm run dev`

2) Frontend
- Serve the static files in `frontend/` (e.g., `npx serve frontend` or via your web server).
- Update `apiBase` in `frontend/app.js` if your API runs on a different host/port.

## API overview
- `POST /api/auth/register` (name, email, password, role)
- `POST /api/auth/login`
- `GET /api/products` (public browse/search)
- `POST /api/products` (seller) add product -> pending until admin approval
- `PUT /api/products/:id` (seller/admin) update product
- `POST /api/products/:id/approve` (admin) approve listing
- `POST /api/orders` (customer) create order
- `GET /api/orders` (admin sees all; seller sees orders containing their products; customer sees own)
- `PATCH /api/orders/:id/status` (admin/seller) update fulfillment/payment

## Notes
- Payment is mocked: order creation assumes payment succeeded.
- Seller edits push product status back to `pending` to require re-approval.
- Frontend includes basic login/register + cart + checkout flow calling these endpoints.
