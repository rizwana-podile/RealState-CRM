# EstateFlow CRM — REST API Reference

Base URL: `http://localhost:5050/api`

All protected endpoints expect a Bearer JWT in the `Authorization` header:

```http
Authorization: Bearer <token>
```

## Health & Database Utilities

| Method | Path | Auth | Description |
|---|---|---|---|
| `GET` | `/api/health` | Public | Returns service status, system name, timestamp, and uptime |
| `POST` | `/api/reseed` | Public | Re-initializes sample seed data |

## Authentication (`/api/auth`)

| Method | Path | Auth | Description |
|---|---|---|---|
| `POST` | `/api/auth/register` | Public | Register a new user and receive a JWT |
| `POST` | `/api/auth/login` | Public | Authenticate with `email` and `password` |
| `GET` | `/api/auth/me` | Protected | Get the authenticated user's profile |
| `PUT` | `/api/auth/profile` | Protected | Update `name`, `phone`, `location`, or `avatar` |
| `PUT` | `/api/auth/change-password` | Protected | Change password using `currentPassword` and `newPassword` |
| `POST` | `/api/auth/forgot-password` | Public | Request a password reset |
| `POST` | `/api/auth/reset-password` | Public | Complete password reset |

## Roles (`User.role`)

Defined in `backend/models/User.js`:

- `ADMIN` (full access via `authorize(...)` bypass in `backend/middleware/auth.js`)
- `MANAGER`
- `AGENT`
- `PROPERTY_MANAGER`
- `FINANCE`
- `MARKETING`

## Core CRM Resources

### Leads (`/api/leads`)

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/leads` | Protected | Filter, search, sort, and paginate leads (agent-scoped for `AGENT`) |
| `POST` | `/api/leads` | Protected | Create a new lead |
| `GET` | `/api/leads/:id` | Protected | Get lead details |
| `PUT` | `/api/leads/:id` | Protected | Update lead details and log timeline changes |
| `DELETE` | `/api/leads/:id` | `ADMIN`, `MANAGER` | Delete a lead |
| `POST` | `/api/leads/:id/notes` | Protected | Append a note to a lead |
| `POST` | `/api/leads/:id/convert` | Protected | Convert lead into a `Customer` record |

### Customers (`/api/customers`)

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/customers` | Protected | Filter, search, sort, and paginate customers |
| `POST` | `/api/customers` | Protected | Create a customer profile |
| `GET` | `/api/customers/:id` | Protected | Get customer profile with related deals, visits, payments, docs |
| `PUT` | `/api/customers/:id` | Protected | Update customer details |
| `DELETE` | `/api/customers/:id` | `ADMIN`, `MANAGER` | Delete customer |
| `POST` | `/api/customers/:id/notes` | Protected | Add a note to customer |

### Properties (`/api/properties`)

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/properties` | Public | Filter, search, sort, and paginate property listings |
| `GET` | `/api/properties/:id` | Public | Get property details, related deals, site visits, and similar listings |
| `POST` | `/api/properties` | `ADMIN`, `PROPERTY_MANAGER`, `MANAGER` | Create property listing |
| `PUT` | `/api/properties/:id` | `ADMIN`, `PROPERTY_MANAGER`, `MANAGER` | Update property listing |
| `PATCH` | `/api/properties/:id/status` | Protected | Update property status |
| `DELETE` | `/api/properties/:id` | `ADMIN`, `PROPERTY_MANAGER` | Delete property listing |

### Deals (`/api/deals`)

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/deals` | Protected | List deals (agent-scoped for `AGENT`) |
| `POST` | `/api/deals` | Protected | Create a new deal |
| `GET` | `/api/deals/:id` | Protected | Get deal details with payments |
| `PUT` | `/api/deals/:id` | Protected | Update deal details |
| `PATCH` | `/api/deals/:id/stage` | Protected | Move deal stage (`New Opportunity` .. `Closed Won` / `Closed Lost`) |
| `POST` | `/api/deals/:id/notes` | Protected | Add deal note |
| `DELETE` | `/api/deals/:id` | `ADMIN`, `MANAGER` | Delete deal |

### Payments (`/api/payments`)

| Method | Path | Access | Description |
|---|---|---|---|
| `GET` | `/api/payments` | Protected | Filter payments by status, method, deal, customer, date range |
| `POST` | `/api/payments` | Protected | Record payment and update `Deal.paidAmount` |
| `GET` | `/api/payments/:id` | Protected | Get single payment receipt |
| `PUT` | `/api/payments/:id` | `ADMIN`, `FINANCE` | Update payment and recalculate deal `paidAmount` |
| `DELETE` | `/api/payments/:id` | `ADMIN` | Delete payment and recalculate deal `paidAmount` |

### Activities, Documents, Communications, Search, Reports, Dashboards, Users, Notifications

- **Site Visits (`/api/site-visits`)**: `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`
- **Follow-Ups (`/api/follow-ups`)**: `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`
- **Tasks (`/api/tasks`)**: `GET /`, `POST /`, `PUT /:id`, `DELETE /:id`
- **Communications (`/api/communications`)**: `GET /`, `POST /`
- **Documents (`/api/documents`)**: `GET /`, `POST /`, `PATCH /:id/status`, `DELETE /:id`
- **Search (`/api/search`)**: `GET /?q=<term>`
- **Reports (`/api/reports`)**: `GET /sales`, `GET /leads`, `GET /agents`, `GET /properties`, `GET /finance`
- **Dashboards (`/api/dashboard`)**: `GET /admin`, `/manager`, `/agent`, `/property`, `/finance`, `/marketing`, `/sales`, `/operations`
- **Notifications (`/api/notifications`)**: `GET /`, `PUT /mark-all`, `PUT /:id/read`, `DELETE /:id`
- **Users (`/api/users`)**: `GET /`, `POST /` (`ADMIN`, `MANAGER`), `GET /:id`, `PUT /:id` (`ADMIN`, `MANAGER`), `DELETE /:id` (`ADMIN`)
