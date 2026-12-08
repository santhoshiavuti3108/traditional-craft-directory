# Traditional Craft Directory

A full-stack MERN (MongoDB, Express.js, React.js, Node.js) web application dedicated to preserving traditional Indian crafts, reducing middleman dependency, and connecting buyers, researchers, and institutions directly with verified artisans and GI-tagged craft clusters.

> **Phase 1 Scope Charter:** This directory intentionally excludes online payments/e-commerce, logistics/delivery tracking, and AI recommendations. It focuses strictly on verified craft discovery, technique preservation, and direct buyer-artisan inquiries.

---

## Features & 7 Connected Pages

1. **Home (`/`)**: Mission overview, live KPI metrics, quick search bar, featured verified GI crafts, and featured workshops.
2. **Verified Artisan Directory (`/artisans`)**: Keyword search + filters by Craft Category, Region/State, Specialization, and Verification status, showing profile view counts.
3. **Artisan Profile & Workshop (`/artisans/:id`)**: Auto-increments `viewCount` on visit; displays lineage background, specialization, years of experience, cultural origin, workshop address, contact info, techniques, sample artwork plates, and a Direct Buyer/Researcher Inquiry form.
4. **Crafts & Regional Heritage (`/crafts`)**: Browse GI-tagged Indian crafts by name, category, region, description, materials, and techniques, linking directly to artisans practicing each craft.
5. **Artisan Onboarding (`/register-artisan`)**: Structured onboarding form supporting dynamic artwork image URLs and detailed technique notes (`verified: false` by default until admin approval).
6. **Admin Dashboard (`/admin`)**: JWT-protected governance portal displaying 5 live KPIs (Artisans Listed, Profile View Count, User Engagement Rate, Verified Artisan Ratio, Platform Adoption Rate) and 3 tabs:
   - **(a)** Add, Edit, Verify/Unverify, and Delete Artisan Profiles
   - **(b)** Manage Craft Categories & Regions
   - **(c)** Monitor Content Accuracy & Buyer/Researcher Inquiries
7. **About & Institutional Support (`/about`)**: Guidance on Ministry of Textiles (DC Handicrafts / Handlooms), State Handicrafts Development Corporations, ethical direct sourcing charter, and verification methodology.

---

## Seeded Verified Indian Craft Clusters (`server/seedData.js`)

- **Pochampally Ikat Handloom** — Bhoodan Pochampally, Telangana (GI-004)
- **Madhubani (Mithila) Painting** — Jitwarpur & Ranti, Bihar (GI-037)
- **Channapatna Toys & Lacquerware** — Channapatna, Karnataka (GI-023)
- **Jaipur Blue Pottery** — Jaipur & Sanganer, Rajasthan (GI-066)
- **Varanasi Banarasi Silk Brocade** — Madanpura, Varanasi, Uttar Pradesh (GI-099)
- **Bidar Bidriware Metalcraft** — Bidar Old Town, Karnataka (GI-020)
- **Kondapalli Wooden Toys** — Kondapalli, Andhra Pradesh (GI-079)
- **Kutch Rogan & Ajrakh Craft** — Nirona & Ajrakhpur, Gujarat
- **Bastar Dhokra Metalcraft** — Kondagaon, Chhattisgarh (GI-096)
- **Raghurajpur Odisha Patachitra** — Raghurajpur, Puri, Odisha (GI-062)

---

## Local Setup & Running

### Prerequisites
- Node.js `v18+` (tested on `v26.14.0`) and `npm`
- MongoDB Atlas URI or local MongoDB (optional for quick evaluation: `USE_MEMORY_DB=true` in `server/.env` uses `mongodb-memory-server` automatically)

### 1. Backend Setup (`server/`)
```bash
cd server
npm install
cp .env.example .env
```
Edit `server/.env`:
- For MongoDB Atlas or local MongoDB: set `MONGODB_URI=<your-uri>` and `USE_MEMORY_DB=false`, then run `npm run seed`.
- For zero-install local evaluation: keep `USE_MEMORY_DB=true` (the server automatically seeds on startup).

Start the backend server:
```bash
npm run dev
# Server runs on http://localhost:5000
```

Run backend API integration tests:
```bash
npm test
```

### 2. Frontend Setup (`client/`)
```bash
cd client
npm install
cp .env.example .env
npm run dev
# Frontend runs on http://localhost:5173 (proxies /api to http://localhost:5000)
```

### Default Admin Login (for `/admin`)
- **Username:** `admin`
- **Password:** `CraftAdmin@2026` (change via `ADMIN_PASSWORD` in `server/.env` before deploying)

---

## Production Deployment Guide

### Backend Deployment (Render or Railway)
1. Provision a free MongoDB cluster on **MongoDB Atlas** and copy the connection string.
2. Create a new **Web Service** on **Render** (or **Railway**) pointing to this repository with:
   - **Root Directory:** `server`
   - **Build Command:** `npm install`
   - **Start Command:** `npm start`
3. Configure Environment Variables on Render/Railway:
   - `PORT`: `5000` (or platform-injected `PORT`)
   - `MONGODB_URI`: `mongodb+srv://<user>:<password>@<cluster>.mongodb.net/traditional_craft_directory`
   - `USE_MEMORY_DB`: `false`
   - `JWT_SECRET`: strong random 64-char secret
   - `ADMIN_USERNAME`: `admin`
   - `ADMIN_EMAIL`: `admin@traditionalcraftdirectory.org`
   - `ADMIN_PASSWORD`: strong admin password
   - `CLIENT_URL`: your deployed frontend URL (e.g., `https://traditional-craft-directory.vercel.app`)
4. Seed the production database once via Render Shell / Railway CLI:
   ```bash
   node seed.js --reset
   ```

### Frontend Deployment (Vercel or Netlify)
1. Import the repository into **Vercel** or **Netlify** with:
   - **Root Directory:** `client`
   - **Build Command:** `npm run build`
   - **Output Directory:** `dist`
2. Set the Environment Variable:
   - `VITE_API_URL`: `https://<your-backend-service>.onrender.com/api`
3. SPA routing is pre-configured for both hosts via `client/vercel.json` (Vercel) and `client/public/_redirects` (Netlify).
4. Redeploy and verify `/artisans`, `/crafts`, `/register-artisan`, and `/admin` against the live backend URL.
