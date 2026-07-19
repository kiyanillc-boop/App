# Style by Humi — Backend API

A real Node.js + Express + MongoDB backend for the Style by Humi shopping app, built to match
the product catalog, cart, checkout, coupon, and order-status logic from your original design.

## What this includes

- **Products** — with color × size variant stock (matches your `variants` structure exactly)
- **Orders** — checkout with stock validation, coupon discounts, shipping fee/free-shipping threshold
- **Coupons** — percent or flat discounts
- **Reviews** — per-product ratings and comments
- **Auth** — customer register/login (JWT), admin role
- **Settings** — shipping fee, free shipping threshold, contact info (matches your `DEFAULT_SETTINGS`)
- Guest checkout supported (no account required to place an order)
- 15 starter products auto-converted from your original design file, ready to seed

## Project structure

```
src/
  config/db.js           MongoDB connection
  models/                Mongoose schemas (Product, Order, User, Coupon, Review, Settings)
  controllers/            Business logic for each resource
  routes/                 Express route definitions
  middleware/              Auth (JWT) and error handling
  seed/                    Seed script + converted starter product data
  server.js                App entry point
```

## 1. Run it locally (before deploying anywhere)

You'll need Node.js 18+ installed, and a MongoDB database. The easiest free option:

1. Go to https://cloud.mongodb.com and create a free account + free cluster (M0 tier, free forever).
2. Create a database user (username + password) under Database Access.
3. Under Network Access, add `0.0.0.0/0` (allow from anywhere) — fine for development.
4. Click "Connect" → "Drivers" and copy your connection string, it looks like:
   `mongodb+srv://<username>:<password>@cluster0.xxxxx.mongodb.net/`

Then:

```bash
cd style-by-humi-backend
npm install
cp .env.example .env
```

Open `.env` and paste your MongoDB connection string into `MONGO_URI` (add `/style-by-humi` before
the `?` so it creates a database with that name), and set a long random `JWT_SECRET`.

Seed the database with your 15 starter products, an admin account, and a sample coupon:

```bash
npm run seed
```

Start the server:

```bash
npm run dev
```

You should see `Style by Humi API running on port 5000`. Test it's alive:

```bash
curl http://localhost:5000/api/health
```

## 2. Try the API

**List products:**
```bash
curl http://localhost:5000/api/products
```

**Register a customer:**
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Test User","email":"test@example.com","password":"password123"}'
```
This returns a `token` — use it as `Authorization: Bearer <token>` on requests that need login.

**Place a guest order (Cash on Delivery):**
```bash
curl -X POST http://localhost:5000/api/orders \
  -H "Content-Type: application/json" \
  -d '{
    "items": [{ "productId": "<a product _id from the list above>", "color": "Rust", "size": "M", "qty": 1 }],
    "shippingDetails": { "fullName": "Ayesha Khan", "phone": "03001234567", "line1": "House 12, Street 4", "city": "Karachi", "province": "Sindh" },
    "paymentMethod": "cod"
  }'
```
This will validate stock, deduct it, apply shipping/coupon logic, and create the order.

## 3. Deploy it so the app can reach it from anywhere

Once it works locally, deploy to a free/cheap host so your future Android app can talk to it
over the internet (not just your laptop):

**Recommended: Railway (https://railway.app)**
1. Push this folder to a GitHub repo.
2. In Railway, "New Project" → "Deploy from GitHub repo" → select your repo.
3. Add the same environment variables from your `.env` file in Railway's Variables tab.
4. Railway gives you a public URL like `https://style-by-humi-backend.up.railway.app` —
   this is what your Flutter app will call instead of `localhost`.

Render (https://render.com) works the same way if you prefer it — "New Web Service" from a
GitHub repo, same environment variables, same idea.

Your MongoDB Atlas database stays the same either way — it's already on the internet.

## 4. Payments (Pakistan)

Cash on Delivery works right now with no extra setup — `paymentMethod: "cod"` on an order.

For JazzCash and Easypaisa, you'll need to register as a merchant with each:
- JazzCash: https://www.jazzcash.com.pk/business/ (Mobile Account / Payment Gateway)
- Easypaisa: https://easypaisa.com.pk/business-solutions/

Once you have merchant credentials, they go in `.env` (`JAZZCASH_...`, `EASYPAISA_...`), and I'll
help you wire up the actual payment confirmation flow — each has its own signing/hash process,
which is a focused next step once you have the accounts.

## 5. What's next

- Connect the Flutter app to these endpoints (catalog, cart, checkout, order tracking)
- Add product photos (currently the `images` field is empty — needs real product photography URLs)
- Add JazzCash/Easypaisa once you have merchant accounts
- Build the admin screens (or reuse simple tools like Postman/Insomnia to manage products/orders
  until a dedicated admin dashboard is built)
