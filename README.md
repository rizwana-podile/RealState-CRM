# EstateFlow CRM — Real Estate Sales, Property & Customer Management Platform

EstateFlow is a production-grade, enterprise-scale Real Estate CRM SaaS web application engineered specifically for real estate brokerages, builders, developers, and sales agencies.

---

## 🚀 Live Application URLs

- **Frontend Application**: [http://localhost:5175](http://localhost:5175)
- **Backend REST API**: [http://localhost:5050](http://localhost:5050)
- **API Health Check**: [http://localhost:5050/api/health](http://localhost:5050/api/health)

---

## 🔑 Demo Evaluator Credentials

The login page features convenient **1-Click Quick Demo Login buttons** at the top of the sign-in form for instant evaluator access without typing:

| Role | Email | Password | Name | Focus |
|---|---|---|---|---|
| **Admin** | `admin@estateflow.com` | `Admin@123` | Vikramaditya Rao | Full executive analytics, role management, system settings |
| **Sales Manager** | `manager@estateflow.com` | `Manager@123` | Sunita Reddy | Team leads, agent leaderboard, deal assignment |
| **Sales Agent** | `agent@estateflow.com` | `Agent@123` | Rajesh Sharma | My prospects, daily follow-ups, scheduled property tours |
| **Finance Manager** | `finance@estateflow.com` | `Finance@123` | Arjun Nambiar | Cashflow collections, milestone approvals, receipts |
| **Marketing Head** | `marketing@estateflow.com` | `Marketing@123` | Pooja Hegde | Acquisition sources, campaigns, conversion funnels |

---

## 🔄 End-to-End Real Estate Business Flow

EstateFlow enforces a true cross-module relational workflow:

```
LEAD
  ↓ (Lead Qualification & Source Attribution)
CUSTOMER
  ↓ (Shortlist & shortlisting criteria)
PROPERTY INTEREST
  ↓ (Calendar appointment with reminder)
SITE VISIT
  ↓ (Call / WhatsApp / Meeting interaction log)
FOLLOW-UP
  ↓ (Price discussions, token conditions)
NEGOTIATION
  ↓ (9-Stage Kanban Pipeline)
DEAL
  ↓ (Title audit & KYC verification)
AGREEMENT
  ↓ (Advance booking & bank settlement)
PAYMENT
  ↓ (Cross-module automation: Property -> "Sold", Agent -> Revenue + Deals Closed)
CLOSED SALE
```

### Verified Cross-Module Automations
1. **Lead Conversion**: When clicking `Convert to Customer`, EstateFlow creates a full `Customer` profile, transfers the full interaction timeline and property interests, updates the lead status to `Converted`, and redirects to the new customer profile.
2. **Deal Pipeline -> Inventory**: Moving a deal to `Closed Won` automatically flips the associated `Property` status to `Sold` (or `Rented`), increments the agent's lifetime closing count, and updates total closed revenue. Moving to `Closed Lost` releases the property back to `Available`.
3. **Payment Ledgers**: Recording a payment automatically updates `Deal.paidAmount`, logs an audit entry in the deal timeline, issues a sequential receipt (`RCP-XXXXXX-XXX`), and updates the Finance Dashboard in real time.

---

## 📊 8 Role-Specific Dashboards

1. **Executive Admin Dashboard** (`/dashboards/admin`): Total Revenue, monthly sales velocity, live pipeline stage distribution, lead acquisition pie chart, top performing agents, and upcoming site visits.
2. **Sales Manager Dashboard** (`/dashboards/manager`): Team performance, qualified leads, active pipeline, and full agent leaderboard (Rank, Agent, Leads, Qualified, Visits, Deals Won, Closed Revenue, Conversion %).
3. **Sales Agent Dashboard** (`/dashboards/agent`): My assigned prospects, today's pending follow-ups, hot leads, action items checklist, and quick action modals (+ Lead, + Visit, + Follow-up).
4. **Property Manager Dashboard** (`/dashboards/property`): Total portfolio valuation, units available, units reserved, properties by asset class (Apartment, Villa, Plot, Commercial), and high-value crown jewel assets.
5. **Finance Dashboard** (`/dashboards/finance`): Realized cashflow, pending milestone collections, average deal ticket size, recent receipts, and pending approvals.
6. **Marketing Dashboard** (`/dashboards/marketing`): Lead channel attribution (Website, MagicBricks, 99acres, Social Media, Referrals), channel ROI, and advertising campaign metrics.
7. **Sales Funnel Dashboard** (`/dashboards/sales`): 9-stage pipeline velocity, total active contract value, win rate %, and closing funnel bars.
8. **Operations Dashboard** (`/dashboards/operations`): Daily operational queues, scheduled walkthrough appointments, KYC compliance verifications, and overdue tasks.

---

## 🛠️ Complete Feature Inventory

- **Leads Management** (`/leads` & `/leads/:id`): Real-time search, multi-faceted filtering (Status, Priority, Source, Agent), conversion modal, notes log, and lifecycle audit trail.
- **Customer Directory** (`/customers` & `/customers/:id`): Profiles with tabbed navigation (Deals, Interested Properties, Site Visits, Payments, Communications, Documents, Timeline).
- **Property Marketplace** (`/properties` & `/properties/:id`): Grid / List view toggle, photo gallery, bedroom/bathroom/sqft specs, amenity badges, price formatting (`₹ Cr` / `₹ Lakhs`), schedule visit shortcut.
- **Deals Kanban Board** (`/deals` & `/deals/:id`): 9-stage interactive Kanban board with HTML5 drag-and-drop, quick stage advancement buttons, contract value summaries, and milestone tracking.
- **Agent Roster & Profiles** (`/agents` & `/agents/:id`): Sales leaderboard, licensing details, active portfolio count, and conversion analytics.
- **Activities Queue**:
  - **Site Visits** (`/activities/site-visits`): Appointment scheduling, status toggles (Scheduled, Confirmed, Completed, Cancelled).
  - **Follow-ups** (`/activities/follow-ups`): Omnichannel touchpoints (Call, WhatsApp, Email, Meeting) with one-click completion.
  - **Tasks** (`/activities/tasks`): Priority checklist, due dates, and completion status.
- **Master Calendar** (`/calendar`): Month, Week, and Day calendar views aggregating visits, follow-ups, and tasks with click-to-view details.
- **Communications** (`/communications`): Centralized interaction ledger with conversation notes and outcome records.
- **Document Vault** (`/documents`): Compliance repository for KYC ID proofs, sale agreements, builder contracts, and title deed verification.
- **Finance & Ledgers** (`/finance/payments`): Transaction tracking with printable/PDF-ready official receipt generator modal.
- **BI Reports & CSV Export** (`/reports`): Sales, Leads, Agents, Properties, and Finance reports with custom timeframe filters and one-click CSV export.
- **Global Search**: Instant header search (`Ctrl + K`) across leads, customers, properties, and deals.
- **Theme & Personalization** (`/settings`): Dark / Light mode toggle, profile identity editing, and credential updates.

---

## 🏗️ Architecture & Technology Stack

- **Frontend**: React 18, Vite 5, Tailwind CSS, Lucide Icons, Recharts, Axios, React Router v6.
- **Backend**: Node.js, Express.js, Mongoose, JSON Web Tokens (JWT), Bcrypt.js, CORS, Morgan.
- **Database**: MongoDB with automatic embedded `MongoMemoryServer` fallback for zero-configuration, instant execution.
- **Dataset**: Pre-seeded with 10 users, 30 realistic Indian luxury/residential properties (Hyderabad, Bengaluru, Mumbai, Pune, Chennai, Vijayawada, Guntur), 30 leads, 20 customers, 15 deals, and 20 payments.

---

## 💻 Installation

Install all required dependencies for root, backend, and frontend:

```bash
# Root dependencies
npm install

# Backend dependencies
cd backend && npm install

# Frontend dependencies
cd ../frontend && npm install
```

---

## 🔨 Build

Compile and build the production bundle:

```bash
# Production frontend build
npm run build
```

---

## 🚀 Run

Launch the full-stack real estate platform:

```bash
# Start backend API (Port 5050)
npm run dev:backend

# Start frontend Vite server (Port 5175)
npm run dev:frontend
```

---

## 🧪 Tests

Execute the automated CRM test suite:

```bash
# Run unit & integration test suite
npm test
```

---

## 📚 API & Role Documentation

See [docs/API.md](docs/API.md) for the complete REST endpoint reference across all 16 mounted route modules (`/api/auth`, `/api/leads`, `/api/customers`, `/api/properties`, `/api/deals`, `/api/payments`, `/api/reports`, `/api/dashboard`, and activities) and the 6 supported user roles (`ADMIN`, `MANAGER`, `AGENT`, `PROPERTY_MANAGER`, `FINANCE`, `MARKETING`).