# FoundIt Frontend-Only UI/UX Prototype Brief

## Objective

Create a standalone, clickable, frontend-only UI/UX prototype for FoundIt, a Lost and Found Asset Tracking and Claim Management SaaS-style platform for educational institutions and communities.

This is a visual approval prototype only. Do not implement Spring Boot, MySQL, REST APIs, authentication, real CRUD, backend integration, or production business logic.

## Technology

- HTML5
- CSS3
- Bootstrap 5
- Bootstrap Icons
- Vanilla JavaScript
- Mock/demo data only

The output should be static and runnable locally from `foundit-prototype/index.html`, preferably with a simple local static server.

## Required Output Files

- `foundit-prototype/index.html`
- `foundit-prototype/assets/css/styles.css`
- `foundit-prototype/assets/js/app.js`

## Visual Direction

Modern, professional, trustworthy lost-and-found SaaS platform. It should not look like a basic CRUD demo.

Use:

- Deep blue primary: `#123A6F`
- Teal accent: `#0E8F79`
- Light app background: `#F6F8FB`
- White surfaces: `#FFFFFF`
- Dark text: `#172033`
- Muted text: `#667085`
- Border: `#E4E7EC`
- Success: `#16A34A`
- Warning: `#F59E0B`
- Error/lost: `#DC2626`
- Info: `#2563EB`

Typography should use a professional system stack such as `Segoe UI`, `Roboto`, `Arial`, sans-serif. Use consistent spacing based on 8px increments. Cards and buttons should use modest radius around 6-8px.

## Required Screens

Public:

- Landing Page
- Login
- Register

User:

- Dashboard
- Report Lost Item
- Report Found Item
- Browse Items
- Item Details
- My Lost Items
- My Found Items
- My Claims
- Profile

Admin:

- Admin Dashboard
- Lost Items Management
- Found Items Management
- Claim Management
- User Management
- Reports

## Navigation Requirements

The prototype must be clickable. Use hash routing or equivalent frontend-only navigation.

Include these flows:

- Landing -> Browse Items
- Landing -> Login
- Landing -> Register
- Login -> User Dashboard
- Landing/Admin link or login demo -> Admin Dashboard
- User Dashboard -> Report Lost
- User Dashboard -> Report Found
- User Dashboard -> Browse Items
- Browse Items -> Item Details
- Item Details -> Claim modal/UI
- User Dashboard -> My Claims
- Admin Dashboard -> Claims
- Admin Claims -> Claim Details
- Admin Claim -> Approve/Reject modal or state simulation

## Component Requirements

Include realistic:

- Navbar
- Sidebar
- Mobile/offcanvas navigation
- Cards
- Tables
- Forms
- Buttons
- Filters
- Search
- Status badges
- Modals
- Toasts
- Empty states
- Loading states
- Error states
- Success states

Use mock/demo data for items, claims, users, and reports.

## UX Details

Public layout:

- Landing page with strong FoundIt branding, search bar, report lost/found CTAs, how-it-works, recent items, and trust/admin moderation copy.
- Login/register pages with clean auth panels and validation simulation.

User layout:

- Desktop app shell with sidebar and top header.
- Mobile offcanvas navigation.
- Dashboard with KPIs, quick actions, recent reports, recent claim status.
- Lost/found forms with validation-like fields and success toast.
- Browse page with filters, item cards/list, empty state triggered by search if practical.
- Details page with item information and claim modal.

Admin layout:

- Denser sidebar dashboard shell.
- KPI cards, management tables, filter bars.
- Claim review page/detail area with approve/reject UI.
- Reports page with lightweight summary blocks/progress bars, no chart library required.

## Responsive Requirements

- Desktop around 1366px should look polished and stable.
- Mobile around 375px should use readable single-column layouts and offcanvas navigation.
- Avoid overflowing tables on mobile; use responsive wrappers or card-like rows where appropriate.
- Ensure text does not overlap buttons/cards.

## Constraints

- No backend, database, API, auth, or real business logic.
- No paid services.
- No unnecessary frontend frameworks.
- No external image service references.
- Mock interactions are allowed and should be clearly frontend-only.
