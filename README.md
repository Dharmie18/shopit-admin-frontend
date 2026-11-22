# ShopIt - Admin Control Room

> **Executive Operations & Inventory Management Console**  
> High-performance Next.js dashboard for inventory control, order fulfillment, financial auditing, customer access, and dynamic platform white-labeling. Zero mock data.

---

## System Overview

The **ShopIt Admin Frontend** is the private management interface for store administrators and operations managers. It communicates directly with the PHP MySQL / TiDB Cloud backend via JWT/Bearer authentication. It features a unified single-roundtrip bootstrap architecture and a dedicated Settings Manager to configure company identity, contact points, social links, and policy redirection URLs dynamically without requiring code redeployments.

---

## Modules & Capabilities

- **Executive Analytics Dashboard**: Real-time gross revenue in Naira (`₦`), monthly momentum, low stock alerts, revenue pulse bar chart, and Top Customer leaderboard. Loaded via unified `GET /api/admin/init.php`.
- **Dynamic Settings Manager**: Complete control over white-label site settings:
  - Company Information (Company Name, Tagline, Logo URL with live image preview, RC Registration Number).
  - Currency & Taxes (Currency Code, Currency Symbol, VAT Percentage).
  - Contact & Support (Primary Email, Support Phone, WhatsApp Number, Physical Corporate HQ Address).
  - Social Links (Twitter/X, Instagram, Facebook, LinkedIn, WhatsApp).
  - **Policy & Legal Redirection URLs**: Configure external redirection URLs for Privacy Policy and Delivery & Returns with matching structural skeleton loading states.
- **Inventory & Product Manager**: Complete CRUD operations for products (SKU ID, category assignment, stock levels, unit pricing in `₦ NGN`, descriptions, and supply intake dates).
- **Category Taxonomy Manager**: Manage 14 product categories and taxonomies.
- **Order Fulfillment Queue**: Track incoming customer orders, shipping destinations, invoice totals, and update statuses (`Pending` $\to$ `Shipped` $\to$ `Delivered` $\to$ `Cancelled`).
- **Financial Payment Oversight**: Audit transaction IDs, gateways (Bank Transfer, Card, Virtual Account), settlement timestamps, and manual status overrides.
- **User & Role Access Control**: Manage customer and admin accounts. The root superadmin account is shielded from deletion.
- **Newsletter Subscriber Audience**: Live tracking of trade dispatch subscribers with search, status filtering, and removal actions.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router)
- **Language**: TypeScript (Strict typing, 0 errors)
- **Styling**: Tailwind CSS
- **Icons**: Lucide React
- **Backend API**: PHP 8.x + MySQL / TiDB Cloud via XAMPP or Render Cloud

---

## Getting Started

### 1. Prerequisites
- **Node.js**: v18+ installed
- **Backend API**: Running locally at `http://localhost/ecommerce-api` or on Render

### 2. Installation & Setup
```bash
cd "Admin Frontend"
npm install
```

### 3. Running the Dev Server
```powershell
npm run dev
```
The admin console will start on **[http://localhost:3001](http://localhost:3001)** (via configured `"next dev --port 3001"` in `package.json`).

### 4. Production Build & Validation
```bash
npx tsc --noEmit     # Verify TypeScript types (0 errors)
npm run build        # Build optimized production bundle
npm run start        # Start production server
```

---

## Project Structure

```
Admin Frontend/
├── app/
│   ├── globals.css              # Global admin theme styles
│   ├── layout.tsx               # Root layout, metadata, and favicon configuration
│   ├── page.tsx                 # Main admin controller, auth check, view switching
│   └── icon.svg                 # Admin shield vector favicon
├── components/
│   ├── CategoriesManager.tsx    # Category CRUD table and modal forms
│   ├── Dashboard.tsx            # Executive KPI cards, sales chart, and alerts
│   ├── Login.tsx                # Secure admin authentication form
│   ├── Navbar.tsx               # Top administrative header and user badge
│   ├── OrdersManager.tsx        # Fulfillment queue and status updates
│   ├── PaymentsManager.tsx      # Payment transactions and audit logs
│   ├── ProductsManager.tsx      # Product catalog manager and Naira pricing
│   ├── SettingsManager.tsx      # White-label site settings & policy URL editor
│   ├── Sidebar.tsx              # Adaptive navigation sidebar / tab bar
│   ├── SubscribersManager.tsx   # Newsletter subscriber audience manager
│   ├── UsersManager.tsx         # User and role administration
│   └── ui/                      # Reusable UI primitives (Button, Modal, Badge, Skeleton)
├── lib/
│   ├── api.ts                   # Authenticated API request client
│   ├── auth.ts                  # Admin token session storage
│   ├── settings.ts              # Settings types & zero-fallback empty defaults
│   ├── types.ts                 # TypeScript type contracts
│   └── utils.ts                 # Currency formatting (`money()`) and helpers
├── package.json
└── tsconfig.json
```
