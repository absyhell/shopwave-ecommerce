# 🛍️ ShopWave — Production-Grade E-Commerce Platform

[![Java](https://img.shields.io/badge/Java-21-orange?logo=openjdk)](https://openjdk.org/projects/jdk/21/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.2.3-brightgreen?logo=spring)](https://spring.io/projects/spring-boot)
[![React](https://img.shields.io/badge/React-18-blue?logo=react)](https://react.dev)
[![MySQL](https://img.shields.io/badge/MySQL-8.0-blue?logo=mysql)](https://mysql.com)
[![Redis](https://img.shields.io/badge/Redis-7-red?logo=redis)](https://redis.io)
[![Docker](https://img.shields.io/badge/Docker-Compose-blue?logo=docker)](https://docker.com)
[![License](https://img.shields.io/badge/License-MIT-yellow)](LICENSE)

> A **resume-worthy**, production-grade full-stack e-commerce platform built with Spring Boot 3, React 18, and modern cloud services. Showcases clean architecture, JWT security, Redis caching, Stripe payments, and CI/CD pipelines.

---

## 🚀 Live Demo

| Service | URL |
|---------|-----|
| Frontend | `http://localhost:5173` |
| Backend API | `http://localhost:8080` |
| Swagger UI | `http://localhost:8080/swagger-ui.html` |
| API Docs | `http://localhost:8080/v3/api-docs` |

**Demo Accounts:**
| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@shopwave.com` | `Admin@123` |
| User | `user@shopwave.com` | `User@123` |

---

## 🏗️ Architecture

```
shopwave/
├── backend/                    # Spring Boot 3 REST API
│   └── src/main/java/com/ecommerce/
│       ├── config/             # Security, Redis, Swagger, Cloudinary
│       ├── controller/         # REST controllers (Auth, Product, Cart, Order…)
│       ├── dto/                # Request & Response DTOs
│       │   ├── request/
│       │   └── response/
│       ├── entity/             # JPA Entities (User, Product, Order…)
│       ├── enums/              # Role, OrderStatus, PaymentStatus…
│       ├── exception/          # Global exception handler + custom exceptions
│       ├── repository/         # Spring Data JPA repositories
│       ├── security/           # JWT provider, filters, rate limiting
│       └── service/            # Business logic layer
│           └── impl/
├── frontend/                   # React 18 + Vite SPA
│   └── src/
│       ├── components/         # Reusable UI components
│       │   ├── layout/         # Navbar, Footer, AdminLayout, CartSidebar
│       │   ├── product/        # ProductCard
│       │   └── common/         # Skeletons, PageLoader
│       ├── hooks/              # useDebounce, usePagination, useAsync…
│       ├── pages/              # Route pages (Home, Products, Checkout…)
│       │   ├── auth/           # Login, Register
│       │   └── admin/          # Dashboard, Products, Orders, Categories, Users
│       ├── services/           # Axios API client + all API functions
│       └── store/              # Redux Toolkit slices (auth, cart, wishlist, ui)
├── docker/
│   └── mysql/init.sql          # Schema + seed data
├── .github/workflows/          # CI/CD pipeline
├── docker-compose.yml
├── .env.example
└── ShopWave.postman_collection.json
```

---

## ✨ Features

### Core
- **JWT Authentication** — access + refresh token flow with secure rotation
- **Role-Based Access Control** — `ADMIN` and `USER` roles with method-level security
- **Product Management** — full CRUD with image upload to Cloudinary
- **Product Search** — keyword, category, price range, brand filters + sort
- **Shopping Cart** — real-time sync, stock validation, quantity management
- **Wishlist** — add/remove products, persist per user
- **Checkout Flow** — multi-step with address selection, coupon validation
- **Order Management** — lifecycle (Pending → Confirmed → Shipped → Delivered)
- **Stripe Payments** — PaymentIntent API, webhook handling
- **Reviews & Ratings** — verified purchase badge, average rating recalculation
- **Coupon Engine** — percentage & fixed discounts, usage limits, expiry
- **Inventory Management** — stock tracking, low-stock alerts, bulk updates
- **Email Notifications** — order confirmation, shipping alerts (async)

### Advanced / Resume-Level
- **Redis Caching** — product listings, categories, analytics (TTL per cache)
- **API Rate Limiting** — Bucket4j per-IP throttling (50 req/min)
- **Admin Analytics Dashboard** — revenue charts, top products, KPI cards
- **Responsive Premium UI** — dark/light mode, skeleton loaders, toast notifications
- **Debounced Product Search** — 350ms debounce on search input
- **Paginated APIs** — cursor & offset pagination throughout
- **Global Exception Handling** — RFC 7807 ProblemDetail responses
- **OpenAPI 3 / Swagger** — fully documented with JWT security scheme
- **Dockerized** — multi-stage builds, docker-compose for full stack
- **CI/CD Pipeline** — GitHub Actions with test → build → push → deploy

---

## ⚡ Tech Stack

### Backend
| Technology | Purpose |
|---|---|
| Java 21 | Language (records, virtual threads) |
| Spring Boot 3.2 | Application framework |
| Spring Security 6 | Authentication & authorization |
| Spring Data JPA + Hibernate | ORM & database layer |
| MySQL 8.0 | Primary database |
| Redis 7 | Caching layer |
| JJWT 0.12 | JWT token handling |
| Cloudinary | Image storage & CDN |
| Stripe Java SDK | Payment processing |
| Bucket4j | API rate limiting |
| Lombok | Boilerplate reduction |
| SpringDoc OpenAPI | Swagger UI generation |
| Maven | Build tool |

### Frontend
| Technology | Purpose |
|---|---|
| React 18 | UI library |
| Vite 5 | Build tool & dev server |
| Tailwind CSS 3 | Utility-first styling |
| Redux Toolkit | Global state management |
| React Router 6 | Client-side routing |
| Axios | HTTP client with interceptors |
| Recharts | Analytics charts |
| Framer Motion | Animations |
| React Hot Toast | Toast notifications |

---

## 🛠️ Local Setup — Step by Step

### Prerequisites

| Tool | Version | Install |
|------|---------|---------|
| Java JDK | 21+ | https://adoptium.net |
| Maven | 3.9+ | https://maven.apache.org |
| Node.js | 20+ | https://nodejs.org |
| MySQL | 8.0+ | https://dev.mysql.com |
| Redis | 7+ | https://redis.io/download |
| Git | any | https://git-scm.com |

---

### Step 1 — Clone the Repository

```bash
git clone https://github.com/yourusername/shopwave.git
cd shopwave
```

---

### Step 2 — Configure Environment Variables

```bash
# Copy the example env file
cp .env.example .env

# Open .env and fill in your values:
nano .env   # or code .env
```

**Required values to fill:**
- `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET` → get from [cloudinary.com](https://cloudinary.com)
- `STRIPE_SECRET_KEY` → get from [dashboard.stripe.com](https://dashboard.stripe.com)
- `MAIL_USERNAME`, `MAIL_PASSWORD` → Gmail + [App Password](https://myaccount.google.com/apppasswords)
- `JWT_SECRET` → generate with: `openssl rand -hex 32`

---

### Step 3 — Set up MySQL Database

```bash
# Log in to MySQL
mysql -u root -p

# Create database and user
CREATE DATABASE shopwave CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'shopwave'@'localhost' IDENTIFIED BY 'shopwave123';
GRANT ALL PRIVILEGES ON shopwave.* TO 'shopwave'@'localhost';
FLUSH PRIVILEGES;
EXIT;

# Run the schema + seed data
mysql -u root -p shopwave < docker/mysql/init.sql
```

---

### Step 4 — Start Redis

```bash
# macOS (Homebrew)
brew services start redis

# Ubuntu / Debian
sudo systemctl start redis-server

# Windows (WSL or Docker)
docker run -d -p 6379:6379 redis:7-alpine

# Verify Redis is running
redis-cli ping   # should return PONG
```

---

### Step 5 — Configure Backend

```bash
cd backend

# Edit application.yml to match your DB credentials (or use environment variables)
# The file already reads from env vars: DB_URL, DB_USERNAME, DB_PASSWORD, etc.
```

Your `application.yml` reads from environment variables, so either:
- Set them in your shell: `export DB_PASSWORD=yourpass`
- Or edit the defaults directly in `src/main/resources/application.yml`

---

### Step 6 — Run the Backend

```bash
cd backend

# Install dependencies & start
mvn spring-boot:run

# Or build JAR and run
mvn clean package -DskipTests
java -jar target/shopwave-backend-1.0.0.jar
```

Backend starts on **http://localhost:8080**

Verify: http://localhost:8080/actuator/health → should return `{"status":"UP"}`

---

### Step 7 — Configure & Run the Frontend

```bash
cd frontend

# Create .env file
cat > .env << 'EOF'
VITE_API_URL=http://localhost:8080/api/v1
VITE_STRIPE_PUBLIC_KEY=pk_test_your_stripe_public_key
EOF

# Install dependencies
npm install

# Start dev server
npm run dev
```

Frontend starts on **http://localhost:5173**

---

### Step 8 — Verify Everything Works

1. Open http://localhost:5173 — you should see the ShopWave homepage
2. Open http://localhost:8080/swagger-ui.html — you should see API docs
3. Log in with `admin@shopwave.com` / `Admin@123`
4. Visit http://localhost:5173/admin — Admin dashboard

---

## 🐳 Docker Setup (Recommended for Production)

```bash
# Clone repo
git clone https://github.com/yourusername/shopwave.git
cd shopwave

# Copy and configure env
cp .env.example .env
# Edit .env with your values

# Start everything with one command
docker compose up -d --build

# View logs
docker compose logs -f backend
docker compose logs -f frontend

# Stop all services
docker compose down

# Stop and remove volumes (fresh start)
docker compose down -v
```

Services:
- **Frontend**: http://localhost:80
- **Backend API**: http://localhost:8080
- **Swagger**: http://localhost:8080/swagger-ui.html
- **MySQL**: localhost:3306
- **Redis**: localhost:6379

---

## 📬 Import Postman Collection

1. Open Postman
2. Click **Import** → select `ShopWave.postman_collection.json`
3. Set variable `baseUrl` to `http://localhost:8080/api/v1`
4. Run **Login** request → access token auto-saves to collection variables
5. All authenticated requests will automatically use the token

---

## 🌐 Deployment

See [DEPLOYMENT.md](DEPLOYMENT.md) for full cloud deployment guide covering:
- AWS EC2 / DigitalOcean Droplet
- Docker on VPS
- Render.com (free tier)
- Railway.app
- SSL with Let's Encrypt

---

## 📁 API Reference

Full API documentation available at `/swagger-ui.html` when server is running.

| Category | Endpoints |
|---|---|
| Auth | POST /auth/register, /auth/login, /auth/refresh-token, /auth/logout |
| Products | GET /products, /products/search, /products/{slug}, /products/featured |
| Categories | GET /categories, /categories/{id} |
| Cart | GET/POST/PUT/DELETE /cart, /cart/items |
| Orders | POST /orders, GET /orders, /orders/{number} |
| Payments | POST /payments/create-intent, /payments/confirm/{id} |
| Reviews | GET/POST /products/{id}/reviews |
| Admin | GET /admin/analytics, POST /admin/products, PATCH /admin/orders/{id}/status |

---

## 🔒 Security

- Passwords hashed with **BCrypt** (strength 12)
- JWT access tokens expire in **15 minutes**
- Refresh tokens expire in **7 days** and are rotated on use
- **Rate limiting**: 50 requests/minute per IP
- CORS configured for frontend origin only
- SQL injection prevented by JPA parameterized queries
- XSS headers set in Nginx config
- Secrets managed via environment variables (never hardcoded)

---

## 🤝 Contributing

1. Fork the repo
2. Create a feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push: `git push origin feature/amazing-feature`
5. Open a Pull Request

---

## 📄 License

Distributed under the MIT License. See `LICENSE` for more information.

---

## 👨‍💻 Built By

**ShopWave** — Built with ❤️ using Spring Boot 3 + React 18

*Portfolio-grade project demonstrating production-ready Java/Spring development, suitable for GitHub showcase, internship applications, and placement interviews.*

---

## 🏛️ System Design

### High-Level Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                         CLIENT TIER                             │
│         React 18 SPA · Vite · Redux Toolkit · Tailwind CSS      │
└────────────────────────┬──────────────────────┬─────────────────┘
                         │                      │
              Static assets              API requests
                         │                      │
              ┌──────────▼──────────┐  ┌────────▼────────────────┐
              │    CDN / Nginx      │  │   Nginx Reverse Proxy   │
              │  Gzip · SSL · Cache │  │  Rate limit · CORS      │
              └─────────────────────┘  └────────┬────────────────┘
                                                │
              ┌─────────────────────────────────▼─────────────────┐
              │                SPRING BOOT 3 API LAYER             │
              │   JWT Filter → Rate Limiter → Controller → Service  │
              │       Swagger UI · Global Exception Handler         │
              └──────┬──────────┬───────────┬──────────┬──────────┘
                     │          │           │          │
              ┌──────▼──┐ ┌────▼────┐ ┌───▼────┐ ┌──▼──────────┐
              │ MySQL 8 │ │ Redis 7 │ │Cloudinary│ │Stripe / SMTP│
              │Primary  │ │Cache    │ │CDN Images│ │Payments/Mail│
              │  DB     │ │Sessions │ │          │ │             │
              └─────────┘ └─────────┘ └──────────┘ └─────────────┘
```

### Tech Stack Summary

| Layer | Technology | Purpose |
|-------|-----------|---------|
| Frontend | React 18 + Vite | SPA, fast HMR builds |
| Styling | Tailwind CSS 3 | Utility-first responsive UI |
| State | Redux Toolkit | Global auth, cart, wishlist |
| HTTP | Axios + interceptors | Auto token refresh, error handling |
| Backend | Spring Boot 3.2 | REST API framework |
| Security | Spring Security 6 + JWT | Auth, RBAC, stateless sessions |
| ORM | Spring Data JPA + Hibernate | Database abstraction |
| Cache | Redis 7 + @Cacheable | Product/category caching (TTL) |
| Database | MySQL 8 | Primary relational store |
| Images | Cloudinary | Upload, transform, CDN delivery |
| Payments | Stripe Java SDK | PaymentIntent API + webhooks |
| Rate limit | Bucket4j | 50 req/min per IP |
| Email | Spring Mail (SMTP) | Order confirmation, shipping alerts |
| Docs | SpringDoc OpenAPI 3 | Swagger UI auto-generation |
| Containers | Docker + Compose | Full-stack containerisation |
| CI/CD | GitHub Actions | Test → Build → Push → Deploy |

---

## 🔧 Low-Level Design (LLD)

### 1. Authenticated Request Flow

Every protected API call travels through this 9-step chain:

```
 1  React Client          Axios sends: Authorization: Bearer <accessToken>
    │
 2  Nginx proxy           SSL termination · CORS · routes /api/v1/*
    │
 3  RateLimitingFilter    Bucket4j: 50 tokens/min/IP
    │                     → 429 Too Many Requests if bucket empty
 4  JwtAuthenticationFilter
    │                     Extract token → verify HMAC-SHA256 sig + expiry
    │                     → 401 Unauthorized if invalid/expired
    │                     Load UserDetails from DB → set SecurityContext
 5  REST Controller       @PreAuthorize checks role
    │                     → 403 Forbidden if role mismatch
    │                     @Valid validates request DTO
    │                     → 422 Unprocessable Entity if invalid
 6  Service Layer         Business logic · @Transactional
    │                     Throws BusinessException / InsufficientStockException
 7  Redis Cache           @Cacheable check (products, categories, analytics)
    │                     Cache HIT  → return immediately (sub-ms)
    │                     Cache MISS → query database
 8  JPA Repository        HikariCP pool → MySQL 8
    │                     JPQL / native SQL · Hibernate batch inserts
 9  Response              Entity → DTO → ApiResponse<T> { success, data }
                          200 OK JSON → Axios → Redux slice → React re-render
```

**On 401:** Axios interceptor auto-calls `POST /auth/refresh-token`, gets new
`accessToken`, and retries the original request transparently.

---

### 2. JWT Token Lifecycle

```
REGISTER / LOGIN
├── BCrypt.encode(password, strength=12)
├── accessToken  — HMAC-SHA256, expires: 15 minutes
├── refreshToken — HMAC-SHA256, expires: 7 days
├── Store refreshToken in users.refresh_token column
└── Return { accessToken, refreshToken, user }

ACCESS TOKEN EXPIRED
├── Axios interceptor catches 401
├── POST /auth/refresh-token { refreshToken }
├── Server: verify sig + compare against DB stored token
├── Issue new accessToken (refreshToken unchanged)
└── Retry failed request with new token

LOGOUT
├── Server: UPDATE users SET refresh_token = NULL
└── Client: clear localStorage tokens → Redux reset
```

---

### 3. Order Placement Flow

```
POST /api/v1/orders
│
├─► Validate: address.userId == authenticated user
├─► Load cart with items via JOIN FETCH (no N+1)
├─► For each CartItem:
│     ├── Check product.isActive()
│     └── UPDATE products                      ← atomic, prevents oversell
│           SET stock_quantity = stock_quantity - qty
│           WHERE id = ? AND stock_quantity >= qty
│           rows_affected == 0 → InsufficientStockException 409
│
├─► Apply coupon: coupon.isValid() + calculateDiscount(subtotal)
│     Increment coupon.usageCount
│
├─► Calculate totals:
│     shipping = subtotal >= 999 ? 0 : 49
│     tax      = (subtotal - discount + shipping) × 0.18
│     total    = subtotal - discount + shipping + tax
│
├─► Snapshot shipping address into Order columns (denormalized)
│     Reason: address can be deleted/edited after order
│
├─► Snapshot product name/image/SKU into OrderItems
│     Reason: product can be edited after order — history stays clean
│
├─► Persist Order + OrderItems in single @Transactional boundary
├─► DELETE FROM cart_items WHERE cart_id = ?
├─► @Async: EmailService.sendOrderConfirmation(email, order)
└─► Return OrderResponse.Detail { orderNumber, status, items... }

ORDER STATUS STATE MACHINE
  PENDING → CONFIRMED → PROCESSING → SHIPPED → DELIVERED
                                             ↘ RETURNED
          → CANCELLED  (stock restored automatically)
  DELIVERED → REFUNDED (Stripe Refund API called)
  Invalid transitions throw BusinessException 400
```

---

### 4. Redis Caching Strategy

| Cache name | Key | TTL | Evicted on |
|---|---|---|---|
| `products` | `page-size-sort` | 15 min | Any product write |
| `product-details` | `{slug}` | 20 min | Product update |
| `categories` | `all-top-level` | 60 min | Any category write |
| `featured-products` | `featured` | 30 min | Featured flag change |
| `analytics` | `dashboard` | 5 min | Time-based expiry |

**Pattern used:** `@Cacheable` on reads → `@CacheEvict(allEntries=true)` on writes.
Redis TTL acts as a safety net even if eviction is missed.

---

### 5. Database Design Decisions

| Decision | Choice | Reason |
|---|---|---|
| Order history integrity | Denormalize name/img/sku into `order_items` | Product may be edited post-order |
| Shipping address | Snapshot into `orders` at checkout | Address can be deleted later |
| Atomic stock update | `UPDATE ... WHERE stock >= qty` | Prevents oversell — no pessimistic lock needed |
| Password hashing | BCrypt strength 12 | Security/latency balance |
| Soft delete | `is_active = false` | Preserves FK references in order history |
| Unique review | `UNIQUE(user_id, product_id)` constraint | One review per user per product |
| Self-referential category | `parent_id FK → categories(id)` | Unlimited subcategory depth |
| Full-text search | `FULLTEXT INDEX(name, description, brand)` | MySQL native keyword search |
| Token storage | `refresh_token` column in `users` | Server-side invalidation on logout |

---

### 6. Entity Relationship Overview

```
users ──────────┬── carts ──── cart_items ──── products
                ├── wishlists ── wishlist_products ──┘
                ├── addresses
                ├── orders ──── order_items ──── products
                └── reviews ─────────────────── products

products ─── categories (self-referential: parent_id)
         └── product_images

coupons (standalone — applied at order creation time)
```

**Key cardinalities:**
- User → Cart: `1:1` (created on registration)
- User → Orders: `1:N`
- Order → OrderItems: `1:N`
- Product → Category: `N:1`
- User → Reviews: `1:N`, but `UNIQUE(user_id, product_id)` enforces one review per product
- Wishlist → Products: `M:N` via `wishlist_products` join table

---

### 7. Frontend State Architecture

```
Redux Store (global — persisted in localStorage)
├── auth    { user, accessToken, refreshToken, loading, error }
├── cart    { items[], subtotal, total, totalItems, loading }
├── wishlist{ products[], productIds[], loading }
└── ui      { theme, cartSidebarOpen, mobileMenuOpen }

Local state (per-page with useState + useEffect)
  Products page  → products[], filters, page, totalPages
  Product detail → product, reviews, related, activeImage
  Orders page    → orders[], page
  Admin dashboard→ analytics, charts data

Data flow:
  User action
    → dispatch(thunk)
    → Axios call (with auto token refresh interceptor)
    → API response
    → Redux slice reducer updates state
    → React re-renders component tree
```

---

### 8. Security Layers Summary

```
Layer 1 — Transport    HTTPS (TLS 1.2/1.3) via Nginx + Let's Encrypt
Layer 2 — Rate limit   Bucket4j: 50 req/min/IP → 429
Layer 3 — Auth         JWT HMAC-SHA256, 15-min access token
Layer 4 — RBAC         @PreAuthorize("hasRole('ADMIN')") method security
Layer 5 — Validation   @Valid + Bean Validation on all DTOs → 422
Layer 6 — SQL safety   JPA parameterized queries — no raw SQL injection risk
Layer 7 — Passwords    BCrypt strength 12 — rainbow table resistant
Layer 8 — CORS         Strict origin allowlist in SecurityConfig
Layer 9 — Headers      X-Frame-Options, X-Content-Type-Options via Nginx
```

---

### 9. API Endpoint Map

```
PUBLIC (no auth required)
  POST   /api/v1/auth/register
  POST   /api/v1/auth/login
  POST   /api/v1/auth/refresh-token
  GET    /api/v1/products              paginated listing
  GET    /api/v1/products/search       keyword + filters
  GET    /api/v1/products/featured
  GET    /api/v1/products/best-sellers
  GET    /api/v1/products/new-arrivals
  GET    /api/v1/products/{slug}
  GET    /api/v1/categories
  GET    /api/v1/categories/{id}
  GET    /api/v1/categories/{id}/products
  POST   /api/v1/payments/webhook      Stripe (signature verified)

USER (JWT required, role: USER or ADMIN)
  POST   /api/v1/auth/logout
  POST   /api/v1/auth/change-password
  GET    /api/v1/cart
  POST   /api/v1/cart/items
  PUT    /api/v1/cart/items/{id}
  DELETE /api/v1/cart/items/{id}
  DELETE /api/v1/cart
  GET    /api/v1/wishlist
  POST   /api/v1/wishlist/{productId}
  DELETE /api/v1/wishlist/{productId}
  POST   /api/v1/orders
  GET    /api/v1/orders
  GET    /api/v1/orders/{orderNumber}
  POST   /api/v1/payments/create-intent
  POST   /api/v1/payments/confirm/{paymentIntentId}
  GET    /api/v1/products/{id}/reviews
  POST   /api/v1/products/{id}/reviews
  GET    /api/v1/users/me
  PUT    /api/v1/users/me
  GET    /api/v1/users/me/addresses
  POST   /api/v1/users/me/addresses

ADMIN (JWT required, role: ADMIN only)
  POST   /api/v1/admin/products
  PUT    /api/v1/admin/products/{id}
  DELETE /api/v1/admin/products/{id}
  POST   /api/v1/admin/products/{id}/images
  PATCH  /api/v1/admin/products/{id}/stock
  GET    /api/v1/admin/orders
  PATCH  /api/v1/admin/orders/{id}/status
  GET    /api/v1/admin/analytics
  POST   /api/v1/categories
  PUT    /api/v1/categories/{id}
  DELETE /api/v1/categories/{id}
  GET    /api/v1/admin/users
  GET    /api/v1/admin/coupons
  POST   /api/v1/admin/coupons
  DELETE /api/v1/admin/coupons/{id}
```

---

### 10. CI/CD Pipeline

```
Push to GitHub
     │
     ├─► [develop branch] PR checks only
     │
     └─► [main branch]
           │
    ┌──────▼──────────────────┐
    │   GitHub Actions        │
    │                         │
    │  1. backend-test job    │
    │     ├── Spin up MySQL + Redis services
    │     ├── mvn test -B
    │     └── Upload JAR artifact
    │                         │
    │  2. frontend-test job   │
    │     ├── npm ci          │
    │     ├── npm run lint    │
    │     └── npm run build   │
    │                         │
    │  3. docker-push job     │ (only on main, after tests pass)
    │     ├── Build backend image → GHCR
    │     └── Build frontend image → GHCR
    │                         │
    │  4. deploy job          │ (SSH to VPS)
    │     ├── git pull        │
    │     ├── docker compose pull
    │     ├── docker compose up -d
    │     └── docker image prune
    └─────────────────────────┘
```

