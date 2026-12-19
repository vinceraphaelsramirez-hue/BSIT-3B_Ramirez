# POS App (Point of Sale)

Angular POS app with a Node/Express API (JSON file DB) so it can be tested in Postman.

## Features
- **Inventory**: products list, price, stock quantity (admin create/update/delete)
- **Sales/Transactions**: cart checkout, transaction records
- **Payment**: cash payment, change computation, receipt view
- **Reports**: summary + daily sales + top-selling items (admin)
- **Users/Roles**: Admin (full access) vs Cashier (sell only)

## Project structure
- `src/` — Angular frontend
- `server/` — Express API (`server/data/db.json` is the data store)
- `postman/POS-API.postman_collection.json` — Postman collection

## Seed accounts
- Admin: `admin` / `admin123`
- Cashier: `cashier` / `cashier123`

## Run locally
1. Install deps (already installed in this workspace):
   ```bash
   npm install
   ```
2. Start API (port 3000):
   ```bash
   npm run start:api
   ```
3. Start Angular app (port 4200, proxies `/api` to 3000):
   ```bash
   npm start
   ```
4. Open `http://localhost:4200`

## Postman testing
1. Start the API: `npm run start:api` (base URL `http://localhost:3000`)
2. In Postman, import `postman/POS-API.postman_collection.json`
3. Run **Auth > Login (Admin)** (or Cashier). The test script saves `{{token}}` automatically.
4. Test endpoints:
   - **Products (Inventory)**: list/create/update/delete (admin required for write)
   - **Sales / Payment**: `POST /api/sales` computes total/change, deducts stock, returns receipt
   - **Sales History**: list/get sale by id
   - **Reports (Admin)**: `/api/reports/summary`, `/api/reports/daily`
   - **Users / Roles (Admin)**: list/create/patch users

### Key API endpoints
- `POST /api/auth/login` — login (returns JWT)
- `GET /api/auth/me` — current user
- `GET/POST/PUT/DELETE /api/products` — inventory
- `POST /api/sales` — create sale (cash, change calc, receipt)
- `GET /api/sales` / `GET /api/sales/:id` — transactions/receipt
- `GET /api/reports/summary` / `GET /api/reports/daily` — reports (admin)
- `GET/POST/PATCH /api/users` — user/role management (admin)

## Notes
- This is an MVP using a JSON file for persistence (`server/data/db.json`).
- Seed passwords are reset to the defaults above when the API starts (for deterministic Postman testing). 
