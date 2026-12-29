# CraveOps — Premium Restaurant Ordering & Management System

**CraveOps** is a full-stack restaurant discovery, food ordering, and kitchen operations platform built with **React.js (Vite)**, **Java 21 + Spring Boot**, and **MySQL 8**. Designed with a warm, editorial restaurant aesthetic, it delivers dedicated role-based experiences for **Customers**, **Restaurant Owners**, and **Platform Administrators**.

---

## Screenshots

> Add your screenshots here after running the project locally:
>
> - `docs/home.png` — Editorial storefront & curated kitchens
> - `docs/menu.png` — Restaurant banner, category filters, and live cart preview
> - `docs/owner-dashboard.png` — Kitchen analytics dashboard & Recharts trend
> - `docs/admin-dashboard.png` — Admin platform overview & user management

---

## Technologies Used

### Frontend
- **React 18** (ES6 JavaScript, no TypeScript)
- **Vite 6**
- **React Router DOM v7**
- **Context API** (`AuthContext`, `CartContext`, `ToastContext`)
- **Axios** with centralized JWT interceptor & error handling
- **Lucide React** icons
- **Recharts** analytics charts
- Custom editorial **CSS3** design system (warm ivory `#F7F5EF`, deep charcoal `#252821`, deep forest green `#34483B`, muted sage `#A8B5A0`, soft terracotta `#C87558`, Fraunces serif + DM Sans)

### Backend
- **Java 21**
- **Spring Boot 4.1.1** (Spring Web MVC, Spring Data JPA, Hibernate ORM, Spring Security, Jakarta Validation)
- **JJWT 0.13.0** (Stateless JWT authentication)
- **BCrypt** password hashing
- **Maven**
- Centralized `@ControllerAdvice` exception handling
- Server-side price, minimum-order, tax, and order-lifecycle validation inside `@Transactional` services

### Database
- **MySQL 8** (InnoDB, normalized relational schema, foreign keys, CHECK constraints, indexes)

---

## Project Architecture & Folder Structure

```text
CraveOps/
├── frontend/
│   ├── .env                          # VITE_API_BASE_URL configuration
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   ├── vite.config.js
│   └── src/
│       ├── components/               # Reusable UI components (Navbar, Footer, Cards, Modal, Sidebar)
│       ├── context/                  # AuthContext, CartContext, ToastContext
│       ├── hooks/                    # useDocumentTitle, useDebounce
│       ├── pages/                    # Customer pages + owner/ + admin/ dashboards
│       ├── services/api.js           # Central Axios instance & JWT handling
│       ├── styles/                   # Editorial theme, layout, component & dashboard CSS
│       ├── utils/format.js           # Currency, date, status & lifecycle helpers
│       ├── App.jsx
│       ├── main.jsx
│       └── index.css
│
├── backend/
│   ├── pom.xml
│   ├── uploads/                      # Local image uploads served at /uploads/**
│   └── src/main/
│       ├── java/com/craveops/
│       │   ├── config/               # CorsConfig, SecurityConfig, WebMvcConfig
│       │   ├── controller/           # REST controllers (thin HTTP layer)
│       │   ├── dto/                  # Java 21 record request/response DTOs
│       │   ├── entity/               # JPA entities & domain enums
│       │   ├── exception/            # Custom exceptions & GlobalExceptionHandler
│       │   ├── repository/           # Spring Data JPA repositories
│       │   ├── security/             # JwtService, JwtAuthenticationFilter, UserPrincipal
│       │   ├── service/              # Business logic layer
│       │   ├── util/                 # OrderNumberGenerator & slug utilities
│       │   └── CraveOpsApplication.java
│       └── resources/
│           └── application.properties
│
├── database/
│   └── craveops.sql                  # Complete MySQL 8 schema + sample data
│
├── README.md
└── .gitignore
```

---

## Required Software Installations

1. **Java JDK 21** — `java -version`
2. **Apache Maven 3.9+** — `mvn -version`
3. **Node.js 20+ & npm 10+** — `node -v` and `npm -v`
4. **MySQL 8.0+ & MySQL Workbench**

---

## Setup Instructions

### Step 1: Execute the MySQL Database Script

1. Start your MySQL 8 server.
2. Open **MySQL Workbench** and connect to your local server.
3. Open `database/craveops.sql`.
4. Click **Execute (⚡)** to run the entire script from start to finish.

This creates the `craveops_db` database, all 7 tables (`users`, `addresses`, `restaurants`, `menu_categories`, `menu_items`, `orders`, `order_items`), constraints, indexes, 6 sample restaurants, 34 menu items, and 6 sample orders.

---

### Step 2: Configure Your MySQL Credentials (Backend)

Open:

```text
CraveOps/backend/src/main/resources/application.properties
```

Replace the placeholders with your actual MySQL credentials:

```properties
spring.datasource.url=jdbc:mysql://localhost:3306/craveops_db
spring.datasource.username=YOUR_MYSQL_USERNAME
spring.datasource.password=YOUR_MYSQL_PASSWORD
```

> **Note:** `spring.jpa.hibernate.ddl-auto=validate` is intentionally enabled so Hibernate validates entity mappings against the schema you created manually without overwriting or dropping any tables.
>
> **Security tip:** Override `JWT_SECRET` via an environment variable when deploying to production. Do not commit real passwords or secrets to GitHub.

---

### Step 3: Run the Spring Boot Backend

From a terminal inside `CraveOps/backend`:

```bash
cd CraveOps/backend
mvn spring-boot:run
```

The REST API will start on:

```text
http://localhost:8080
```

Uploaded images are stored locally inside `CraveOps/backend/uploads/` and served automatically at:

```text
http://localhost:8080/uploads/<filename>
```

---

### Step 4: Configure the Backend URL (Frontend)

Open:

```text
CraveOps/frontend/.env
```

Confirm or update the API base URL if your backend runs on a different port or host:

```env
VITE_API_BASE_URL=http://localhost:8080/api
```

---

### Step 5: Install & Run the React Frontend

Open a second terminal inside `CraveOps/frontend`:

```bash
cd CraveOps/frontend
npm install
npm run dev
```

Open your browser at:

```text
http://localhost:5173
```

To build for production:

```bash
npm run build
```

---

## Default Roles & Seeded Demo Accounts

All seeded accounts in `database/craveops.sql` share the BCrypt-hashed demo password **`CraveOps@123`** (for local development & interview demos):

| Role | Email | Notes |
| --- | --- | --- |
| **ADMIN** | `admin@craveops.com` | Full platform overview, users, roles, restaurant status |
| **RESTAURANT_OWNER** | `nadia@botanicakitchen.com` | Owns *Botanica Kitchen* |
| **RESTAURANT_OWNER** | `marco@casaoliva.com` | Owns *Casa Oliva* |
| **RESTAURANT_OWNER** | `priya@saffronhearth.com` | Owns *Saffron & Hearth* |
| **RESTAURANT_OWNER** | `kenji@kuroizakaya.com` | Owns *Kuro Izakaya* |
| **CUSTOMER** | `maya.lin@example.com` | Sample customer with saved addresses & orders |
| **CUSTOMER** | `daniel.brooks@example.com` | Sample customer with active order tracking |

### Promoting a Newly Registered User

Self-registration (`/register`) always assigns the `CUSTOMER` role for security. To promote a user via MySQL Workbench (also included as commented queries at the bottom of `database/craveops.sql`):

```sql
UPDATE users SET role = 'ADMIN' WHERE email = 'your-email@example.com';
UPDATE users SET role = 'RESTAURANT_OWNER' WHERE email = 'owner-email@example.com';
```

Admins can also update user roles directly from **Admin Console → Users & Roles**.

---

## REST API Overview

### Authentication (Public)
| Method | Endpoint | Description |
| --- | --- | --- |
| `POST` | `/api/auth/register` | Register a new customer account |
| `POST` | `/api/auth/login` | Authenticate and receive JWT + user profile |

### Public Storefront
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/restaurants` | List restaurants (`search`, `cuisine`, `available`, `page`, `size`) |
| `GET` | `/api/restaurants/cuisines` | Distinct active cuisines |
| `GET` | `/api/restaurants/{id}` | Restaurant details |
| `GET` | `/api/restaurants/{id}/menu` | Restaurant profile, categories, and menu items |
| `GET` | `/api/dishes/popular` | Popular signature dishes |
| `GET` | `/api/dishes/search?q=` | Search dishes across active restaurants |

### Customer (Authenticated)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` / `PUT` | `/api/users/me` | View or update profile |
| `GET` / `POST` / `PUT` / `DELETE` | `/api/addresses` | Manage saved delivery addresses |
| `POST` | `/api/orders` | Place order (totals calculated server-side) |
| `GET` | `/api/orders/my` | Customer's order history |
| `GET` | `/api/orders/{id}` | Order details & status tracking (ownership verified) |

### Restaurant Owner (`ROLE_RESTAURANT_OWNER`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/owner/dashboard` | Order KPIs, sales total, 7-day trend, recent orders |
| `GET` | `/api/owner/restaurants/me` | Owner's restaurant profile |
| `POST` | `/api/owner/restaurants` | Create restaurant profile |
| `PUT` | `/api/owner/restaurants/{id}` | Update own restaurant profile |
| `GET` | `/api/owner/menu` | List own restaurant categories & dishes |
| `POST` | `/api/owner/menu` | Add menu item (auto-creates category if new name given) |
| `PUT` | `/api/owner/menu/{id}` | Update own menu item |
| `DELETE` | `/api/owner/menu/{id}` | Delete own menu item |
| `GET` | `/api/owner/orders` | List incoming orders for own restaurant |
| `PATCH` | `/api/owner/orders/{id}/status` | Advance lifecycle or reject with reason |
| `POST` | `/api/uploads` | Upload restaurant or dish image (`multipart/form-data`) |

### Admin (`ROLE_ADMIN`)
| Method | Endpoint | Description |
| --- | --- | --- |
| `GET` | `/api/admin/dashboard` | Platform KPIs, 7-day chart, recent users & orders |
| `GET` | `/api/admin/users` | List all users |
| `PATCH` | `/api/admin/users/{id}/status` | Enable/disable user account |
| `PATCH` | `/api/admin/users/{id}/role` | Update user role |
| `GET` | `/api/admin/restaurants` | List all restaurants |
| `PATCH` | `/api/admin/restaurants/{id}/status` | Enable/disable restaurant visibility |
| `GET` | `/api/admin/orders` | List all orders across platform |

---

## Troubleshooting

- **Backend fails to start with `Access denied for user`:** Verify `spring.datasource.username` and `spring.datasource.password` in `backend/src/main/resources/application.properties`.
- **`Schema-validation: missing table`:** Confirm you executed the entire `database/craveops.sql` script in MySQL Workbench and that `craveops_db` matches the database name in `spring.datasource.url`.
- **Frontend shows `Cannot reach the CraveOps server`:** Make sure the Spring Boot backend is running on port `8080` and matches `VITE_API_BASE_URL` in `frontend/.env`. Restart `npm run dev` after editing `.env`.
- **CORS error in browser console:** Confirm `app.cors.allowed-origins` in `application.properties` includes the exact origin where Vite is running (default `http://localhost:5173`).
- **Java version mismatch:** Verify `java -version` reports Java 21. On Windows with multiple JDKs installed, set `JAVA_HOME` to your JDK 21 installation before running `mvn spring-boot:run`.
- **Image uploads fail:** Only `.jpg`, `.jpeg`, `.png`, and `.webp` files up to 5 MB are permitted. Ensure `CraveOps/backend/uploads/` is writable.

---

## Key Interview Highlights

- **Strict Layered Architecture:** Thin controllers delegating to transactional `@Service` classes and Spring Data JPA repositories.
- **Security Best Practices:** Stateless JWT verification filter, BCrypt hashing, self-registration locked to `CUSTOMER`, strict ownership checks on orders/menus/restaurants, and JSON 401/403 responses.
- **Server-Side Integrity:** Order totals, tax, delivery fee, minimum order amount, item availability, and valid state-machine transitions (`PLACED → ACCEPTED → PREPARING → READY → OUT_FOR_DELIVERY → DELIVERED`) are enforced exclusively on the backend.
- **Historical Data Snapshots:** `orders` and `order_items` capture delivery address, dish name, and unit price at checkout time so future edits never corrupt past receipts.
