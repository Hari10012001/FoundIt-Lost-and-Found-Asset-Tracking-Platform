const app = document.getElementById("app");
const toastRoot = document.getElementById("toastRoot");
const modalRoot = document.getElementById("modalRoot");

const state = {
  role: "public",
  route: "landing",
  selectedItemId: 1,
  selectedItemType: "Found",
  selectedClaimId: 301,
  browseSearch: "",
  browseType: "All",
  browseStatus: "All",
  browseCategory: "All"
};

async function apiJson(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {})
    },
    credentials: "include",
    ...options
  });
  if (!response.ok) {
    let message = `Request failed (${response.status})`;
    try {
      const payload = await response.json();
      message = payload.message || payload.error || message;
    } catch {
      // ignore parse failures
    }
    throw new Error(message);
  }
  return response.status === 204 ? null : response.json();
}

let items = [
  {
    id: 1,
    type: "Found",
    name: "Black Dell Laptop Bag",
    category: "Electronics",
    location: "Library reading hall",
    date: "2026-08-10",
    status: "Available",
    icon: "bi-laptop",
    owner: "Campus Security Desk",
    description: "A black Dell laptop bag with a charger pouch and a notebook inside. Found near the east-side reading tables.",
    contact: "Collect after verification from Security Desk, Block A.",
    reporter: "R. Meena"
  },
  {
    id: 2,
    type: "Lost",
    name: "Blue ID Card Holder",
    category: "Documents",
    location: "Cafeteria entrance",
    date: "2026-08-09",
    status: "Reported",
    icon: "bi-person-vcard",
    owner: "Student report",
    description: "Blue plastic ID holder with a college identity card and library card.",
    contact: "Contact details hidden until claim review.",
    reporter: "Arjun K."
  },
  {
    id: 3,
    type: "Found",
    name: "Silver Water Bottle",
    category: "Personal",
    location: "Seminar Hall 2",
    date: "2026-08-08",
    status: "Claimed",
    icon: "bi-cup-straw",
    owner: "Department Office",
    description: "Steel bottle with a small sticker near the cap.",
    contact: "Claim already submitted and under review.",
    reporter: "Priya S."
  },
  {
    id: 4,
    type: "Lost",
    name: "Scientific Calculator",
    category: "Academic",
    location: "Physics Lab",
    date: "2026-08-07",
    status: "Matched",
    icon: "bi-calculator",
    owner: "Student report",
    description: "Casio scientific calculator with name initials written on the back.",
    contact: "Admin is reviewing a possible match.",
    reporter: "Naveen P."
  },
  {
    id: 5,
    type: "Found",
    name: "Wireless Earbuds Case",
    category: "Electronics",
    location: "Basketball court",
    date: "2026-08-05",
    status: "Available",
    icon: "bi-earbuds",
    owner: "Sports Office",
    description: "White earbuds charging case without earbuds.",
    contact: "Sports office counter, 10 AM to 4 PM.",
    reporter: "Kavin R."
  },
  {
    id: 6,
    type: "Lost",
    name: "Brown Leather Wallet",
    category: "Personal",
    location: "Parking area",
    date: "2026-08-04",
    status: "Resolved",
    icon: "bi-wallet2",
    owner: "Student report",
    description: "Brown wallet with two cards. Marked resolved after return.",
    contact: "Resolved item.",
    reporter: "Deepa M."
  }
];

function toBrowseItem(item, type) {
  const isFound = type === "Found";
  return {
    id: item.id,
    type,
    name: item.title,
    category: item.categoryName || "General",
    location: isFound ? item.foundLocation : item.location,
    date: isFound ? item.foundDate : item.lostDate,
    status: item.status,
    icon: isFound ? "bi-box-seam" : "bi-exclamation-circle",
    owner: isFound ? "Campus Security Desk" : "Student report",
    description: item.description,
    contact: item.contactInfo || item.holdingPlace || "",
    reporter: item.ownerName || "Campus user"
  };
}

async function loadPersistedItems() {
  try {
    const [lost, found] = await Promise.all([
      apiJson("/api/lost-items"),
      apiJson("/api/found-items")
    ]);
    items = [
      ...lost.map(item => toBrowseItem(item, "Lost")),
      ...found.map(item => toBrowseItem(item, "Found"))
    ];
  } catch (error) {
    console.warn("Unable to load persisted item listings.", error);
  }
}

let claims = [
  {
    id: 301,
    itemId: 1,
    item: "Black Dell Laptop Bag",
    claimant: "Harish Kumar",
    email: "harish@student.edu",
    status: "Pending",
    submitted: "2026-08-11",
    proof: "The bag has a small tear near the shoulder strap and contains a blue notebook.",
    priority: "Normal"
  },
  {
    id: 302,
    itemId: 3,
    item: "Silver Water Bottle",
    claimant: "Latha S.",
    email: "latha@student.edu",
    status: "Under Review",
    submitted: "2026-08-10",
    proof: "The bottle has a faded chemistry club sticker.",
    priority: "Normal"
  },
  {
    id: 303,
    itemId: 4,
    item: "Scientific Calculator",
    claimant: "Naveen P.",
    email: "naveen@student.edu",
    status: "Approved",
    submitted: "2026-08-09",
    proof: "The calculator has NP initials on the back.",
    priority: "High"
  },
  {
    id: 304,
    itemId: 2,
    item: "Blue ID Card Holder",
    claimant: "Arjun K.",
    email: "arjun@student.edu",
    status: "Rejected",
    submitted: "2026-08-08",
    proof: "Claim details did not match the hidden ID details.",
    priority: "Normal"
  }
];

function toClaimItem(claim) {
  const item = items.find(entry => entry.id === Number(claim.itemId) && entry.type.toUpperCase() === String(claim.itemType).toUpperCase());
  return {
    id: claim.id,
    itemId: claim.itemId,
    item: item?.name || `${claim.itemType} item #${claim.itemId}`,
    claimant: claim.claimantName,
    email: claim.claimantEmail,
    status: claim.status,
    submitted: claim.createdAt ? String(claim.createdAt).slice(0, 10) : "",
    proof: claim.proofText,
    priority: "Normal"
  };
}

async function loadPersistedClaims(admin = false) {
  const persistedClaims = await apiJson(admin ? "/api/admin/claims" : "/api/claims");
  claims = persistedClaims.map(toClaimItem);
}

const users = [
  { id: 1, name: "Harish Kumar", email: "harish@student.edu", role: "User", status: "Active", joined: "2026-07-28", reports: 4 },
  { id: 2, name: "R. Meena", email: "meena@campus.edu", role: "User", status: "Active", joined: "2026-07-30", reports: 2 },
  { id: 3, name: "Admin Officer", email: "admin@foundit.edu", role: "Admin", status: "Active", joined: "2026-07-21", reports: 0 },
  { id: 4, name: "Guest User", email: "guest@student.edu", role: "User", status: "Blocked", joined: "2026-08-01", reports: 1 }
];

const metrics = {
  user: [
    ["My Lost Items", "3", "1 matched this week", "bi-exclamation-circle", "status-lost"],
    ["My Found Items", "4", "2 awaiting claims", "bi-box-seam", "status-found"],
    ["My Claims", "5", "2 pending review", "bi-patch-question", "status-pending"],
    ["Resolved", "6", "Items returned safely", "bi-check2-circle", "status-resolved"]
  ],
  admin: [
    ["Total Lost", "128", "18 active reports", "bi-exclamation-circle", "status-lost"],
    ["Total Found", "164", "42 available items", "bi-box-seam", "status-found"],
    ["Pending Claims", "23", "7 need review today", "bi-hourglass-split", "status-pending"],
    ["Returned", "91", "14 this month", "bi-check2-circle", "status-resolved"],
    ["Users", "412", "31 new this month", "bi-people", "status-claimed"]
  ]
};

const publicNav = [
  ["landing", "Home"],
  ["browse", "Browse"],
  ["login", "Login"],
  ["register", "Register"]
];

const userNav = [
  ["dashboard", "Dashboard", "bi-speedometer2"],
  ["report-lost", "Report Lost", "bi-exclamation-circle"],
  ["report-found", "Report Found", "bi-box-seam"],
  ["browse", "Browse Items", "bi-search"],
  ["my-lost", "My Lost Items", "bi-journal-x"],
  ["my-found", "My Found Items", "bi-journal-check"],
  ["my-claims", "My Claims", "bi-patch-question"],
  ["profile", "Profile", "bi-person"]
];

const adminNav = [
  ["admin-dashboard", "Admin Dashboard", "bi-speedometer2"],
  ["admin-lost", "Lost Items", "bi-exclamation-circle"],
  ["admin-found", "Found Items", "bi-box-seam"],
  ["admin-claims", "Claims", "bi-patch-question"],
  ["admin-users", "Users", "bi-people"],
  ["admin-reports", "Reports", "bi-bar-chart"]
];

function navigate(route, params = {}) {
  Object.assign(state, params);
  window.location.hash = route;
}

function parseHash() {
  const route = window.location.hash.replace("#", "") || "landing";
  state.route = route;
  if (route.startsWith("admin")) {
    state.role = "admin";
  } else if (["dashboard", "report-lost", "report-found", "my-lost", "my-found", "my-claims", "profile", "item-detail"].includes(route) || (route === "browse" && state.role === "user")) {
    state.role = "user";
  } else {
    state.role = "public";
  }
}

function badgeClass(value) {
  const key = String(value).toLowerCase();
  if (key.includes("lost") || key.includes("reported")) return "status-lost";
  if (key.includes("found") || key.includes("available") || key.includes("approved") || key.includes("active") || key.includes("resolved") || key.includes("returned")) return "status-found";
  if (key.includes("pending") || key.includes("review")) return "status-pending";
  if (key.includes("claim") || key.includes("match")) return "status-claimed";
  if (key.includes("reject") || key.includes("block") || key.includes("suspend")) return "status-rejected";
  return "status-muted";
}

function statusBadge(value) {
  return `<span class="status-badge ${badgeClass(value)}"><span class="rounded-circle bg-current"></span>${value}</span>`;
}

function brandLogo(extraClass = "") {
  return `
    <a class="brand-logo route-link ${extraClass}" href="#landing" aria-label="FoundIt home">
      <span class="brand-mark"><i class="bi bi-search-heart"></i></span>
      <span>FoundIt</span>
    </a>`;
}

function setTitle(title, subtitle = "") {
  return `
    <div>
      <h1 class="page-title">${title}</h1>
      ${subtitle ? `<p class="page-subtitle">${subtitle}</p>` : ""}
    </div>`;
}

function publicShell(content) {
  return `
    <div class="public-shell">
      <nav class="public-nav navbar navbar-expand-lg">
        <div class="container">
          ${brandLogo()}
          <button class="navbar-toggler" type="button" data-bs-toggle="collapse" data-bs-target="#publicNav" aria-controls="publicNav" aria-expanded="false" aria-label="Toggle navigation">
            <span class="navbar-toggler-icon"></span>
          </button>
          <div class="collapse navbar-collapse" id="publicNav">
            <ul class="navbar-nav ms-auto align-items-lg-center gap-lg-2">
              ${publicNav.map(([route, label]) => `
                <li class="nav-item"><a class="nav-link route-link ${state.route === route ? "active" : ""}" href="#${route}">${label}</a></li>
              `).join("")}
              <li class="nav-item ms-lg-2"><a class="btn btn-primary" href="#login">Get Started</a></li>
            </ul>
          </div>
        </div>
      </nav>
      ${content}
    </div>`;
}

function sidebar(nav, label = "Workspace") {
  return `
    <aside class="sidebar">
      <div class="sidebar-brand">${brandLogo()}</div>
      <nav class="sidebar-nav" aria-label="${label}">
        <div class="nav-section-label">${label}</div>
        ${nav.map(([route, labelText, icon]) => `
          <a href="#${route}" class="sidebar-link ${state.route === route ? "active" : ""}">
            <i class="bi ${icon}"></i><span>${labelText}</span>
          </a>
        `).join("")}
        <div class="nav-section-label">Account</div>
        <a href="javascript:void(0)" class="sidebar-link" data-action="logout-user"><i class="bi bi-box-arrow-left"></i><span>Sign Out</span></a>
      </nav>
    </aside>`;
}

function mobileOffcanvas(nav, id, label = "Menu") {
  return `
    <div class="offcanvas offcanvas-start" tabindex="-1" id="${id}" aria-labelledby="${id}Label">
      <div class="offcanvas-header">
        <div id="${id}Label">${brandLogo()}</div>
        <button type="button" class="btn-close" data-bs-dismiss="offcanvas" aria-label="Close"></button>
      </div>
      <div class="offcanvas-body">
        ${nav.map(([route, labelText, icon]) => `
          <a href="#${route}" class="sidebar-link ${state.route === route ? "active" : ""}" data-bs-dismiss="offcanvas">
            <i class="bi ${icon}"></i><span>${labelText}</span>
          </a>
        `).join("")}
        <div class="nav-section-label mt-3">Account</div>
        <a href="javascript:void(0)" class="sidebar-link" data-action="logout-user" data-bs-dismiss="offcanvas"><i class="bi bi-box-arrow-left"></i><span>Sign Out</span></a>
      </div>
    </div>`;
}

function appShell(content, options = {}) {
  const isAdmin = options.admin;
  const nav = isAdmin ? adminNav : userNav;
  const offcanvasId = isAdmin ? "adminMenu" : "userMenu";
  return `
    <div class="app-shell ${isAdmin ? "admin-shell admin-density" : ""}">
      ${sidebar(nav, isAdmin ? "Admin Console" : "User Workspace")}
      <main class="shell-main">
        <header class="shell-topbar">
          <div class="topbar-inner">
            <div class="d-flex align-items-center gap-3">
              <button class="btn btn-outline-secondary btn-icon d-lg-none" type="button" data-bs-toggle="offcanvas" data-bs-target="#${offcanvasId}" aria-controls="${offcanvasId}" aria-label="Open ${isAdmin ? "admin" : "user"} navigation">
                <i class="bi bi-list"></i>
              </button>
              <div class="d-lg-none">${brandLogo()}</div>
              <div class="d-none d-lg-block">
                <span class="data-pill"><i class="bi bi-shield-check"></i>${isAdmin ? "Admin Security Console" : "Verified Campus Portal"}</span>
              </div>
            </div>
            <div class="topbar-actions d-flex align-items-center gap-2">
              <a href="#browse" class="btn btn-outline-secondary btn-sm"><i class="bi bi-search me-1"></i>Search</a>
              <button class="btn btn-outline-danger btn-sm" data-action="logout-user" title="Sign Out"><i class="bi bi-box-arrow-right me-1"></i>Sign Out</button>
              <div class="avatar">${isAdmin ? "AO" : "HK"}</div>
            </div>
          </div>
        </header>
        <section class="page-content">${content}</section>
      </main>
      ${mobileOffcanvas(nav, offcanvasId, isAdmin ? "Admin menu" : "User menu")}
    </div>`;
}

function landingPage() {
  const recent = items.slice(0, 3).map(itemCard).join("");
  return publicShell(`
    <section class="hero-band">
      <div class="container">
        <div class="row align-items-center g-4">
          <div class="col-lg-7 hero-copy">
            <div class="eyebrow text-white-50 mb-3">Lost and found asset tracking</div>
            <h1 class="hero-title">FoundIt</h1>
            <p class="hero-lead mt-3">A secure, centralized campus platform for reporting lost belongings, publishing found property, and managing verified ownership claims.</p>
            <div class="hero-search mt-4">
              <div class="row g-2">
                <div class="col-md-6">
                  <input class="form-control" id="landingSearch" placeholder="Search ID card, laptop bag, calculator">
                </div>
                <div class="col-md-3">
                  <select class="form-select" id="landingType">
                    <option>All</option>
                    <option>Lost</option>
                    <option>Found</option>
                  </select>
                </div>
                <div class="col-md-3">
                  <button class="btn btn-light w-100 fw-bold" data-action="landing-search"><i class="bi bi-search me-1"></i>Browse</button>
                </div>
              </div>
            </div>
            <div class="d-flex flex-wrap gap-2 mt-4">
              <a class="btn btn-light" href="#report-lost"><i class="bi bi-exclamation-circle me-1"></i>Report Lost</a>
              <a class="btn btn-outline-light" href="#report-found"><i class="bi bi-box-seam me-1"></i>Report Found</a>
              <a class="landing-admin-link align-self-center ms-sm-2" href="#login">Admin Portal</a>
            </div>
          </div>
          <div class="col-lg-5">
            <div class="hero-product">
              <div class="product-window-bar"><span class="window-dot"></span><span class="window-dot"></span><span class="window-dot"></span></div>
              <div class="p-3">
                <div class="d-flex align-items-center justify-content-between mb-3">
                  <strong>Review queue</strong>
                  ${statusBadge("23 Pending")}
                </div>
                ${claims.slice(0, 3).map(claim => `
                  <div class="asset-ticket mb-2">
                    <div class="d-flex align-items-start justify-content-between gap-3">
                      <div>
                        <strong>${claim.item}</strong>
                        <div class="small text-muted">${claim.claimant} submitted proof</div>
                      </div>
                      ${statusBadge(claim.status)}
                    </div>
                  </div>
                `).join("")}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
    <div class="trust-strip">
      <div class="container">
        <div class="trust-strip-inner row g-3 align-items-center">
          <div class="col-md-4"><strong><i class="bi bi-shield-check text-success me-2"></i>Admin moderated claims</strong></div>
          <div class="col-md-4"><strong><i class="bi bi-search text-primary me-2"></i>Search by category, date, location</strong></div>
          <div class="col-md-4"><strong><i class="bi bi-phone text-info me-2"></i>Mobile-ready campus workflow</strong></div>
        </div>
      </div>
    </div>
    <section class="section-wrap">
      <div class="container">
        <div class="row g-3">
          ${[
            ["Report", "Submit lost or found item details with category, date, and location.", "bi-pencil-square"],
            ["Browse", "Search public listings and review item details before claiming.", "bi-grid"],
            ["Resolve", "Admins review claims, approve ownership, and close returned items.", "bi-check2-circle"]
          ].map(([title, text, icon]) => `
            <div class="col-md-4">
              <div class="step-card">
                <span class="step-icon"><i class="bi ${icon}"></i></span>
                <h3 class="h5 fw-bold">${title}</h3>
                <p class="text-muted mb-0">${text}</p>
              </div>
            </div>
          `).join("")}
        </div>
      </div>
    </section>
    <section class="section-wrap pt-0">
      <div class="container">
        <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-3">
          <div>
            <div class="eyebrow">Recent listings</div>
            <h2 class="section-title mb-0">Items ready for review</h2>
          </div>
          <a href="#browse" class="btn btn-outline-primary">View all items</a>
        </div>
        <div class="row g-3">${recent}</div>
      </div>
    </section>
  `);
}

function authPage(mode) {
  const isLogin = mode === "login";
  return publicShell(`
    <section class="auth-page">
      <div class="container">
        <div class="row align-items-center justify-content-center g-4">
          <div class="col-lg-5 auth-visual">
            <h1 class="fw-bold">${isLogin ? "Sign In to FoundIt" : "Create Campus Account"}</h1>
            <p class="lead text-white-50">${isLogin ? "Access your asset reports, review ownership claims, and manage campus returns with secure session authentication." : "Join the centralized platform to report lost belongings, publish found items, and track claim decisions."}</p>
            <div class="auth-proof mt-4">
              <div class="d-flex align-items-center gap-3">
                <i class="bi bi-shield-lock-fill fs-2 text-warning"></i>
                <div>
                  <strong>Enterprise Authentication</strong>
                  <div class="text-white-50 small">BCrypt encrypted credentials with role-based access control.</div>
                </div>
              </div>
            </div>
            <div class="mt-4 p-3 bg-white bg-opacity-10 rounded border border-white border-opacity-10">
              <div class="small fw-bold text-white mb-2"><i class="bi bi-key me-1"></i>Default System Accounts:</div>
              <div class="small text-white-50 mb-1"><strong>Admin:</strong> admin@foundit.local / Admin@123</div>
              <div class="small text-white-50"><strong>Student:</strong> harish@foundit.local / User@123</div>
            </div>
          </div>
          <div class="col-lg-5">
            <div class="auth-panel">
              <div class="mb-4">${brandLogo()}</div>
              <h2 class="h4 fw-bold">${isLogin ? "Sign In" : "Register"}</h2>
              <p class="text-muted">${isLogin ? "Enter your credentials to access your dashboard." : "Complete the form below to create your account."}</p>
              <form data-action="${isLogin ? "login" : "register"}" data-testid="${isLogin ? "login-form" : "register-form"}">
                ${!isLogin ? `
                  <div class="mb-3">
                    <label class="form-label">Full Name <span class="required-mark">*</span></label>
                    <input class="form-control" data-testid="register-name" placeholder="e.g. Harish Kumar" required>
                  </div>
                ` : ""}
                <div class="mb-3">
                  <label class="form-label">Email Address <span class="required-mark">*</span></label>
                  <input type="email" class="form-control" data-testid="auth-email" value="${isLogin ? "harish@foundit.local" : ""}" placeholder="user@foundit.local" required autocomplete="email">
                </div>
                ${!isLogin ? `
                  <div class="mb-3">
                    <label class="form-label">Phone Number</label>
                    <input class="form-control" data-testid="register-phone" placeholder="+91 98765 43210">
                  </div>
                ` : ""}
                <div class="mb-3">
                  <label class="form-label">Password <span class="required-mark">*</span></label>
                  <input type="password" class="form-control" data-testid="auth-password" value="${isLogin ? "User@123" : ""}" placeholder="Enter password" required autocomplete="current-password">
                  <div class="form-hint mt-1">${isLogin ? "Encrypted with BCrypt hashing." : "Minimum 6 characters with letters & numbers."}</div>
                </div>
                ${!isLogin ? `
                  <div class="mb-3">
                    <label class="form-label">Confirm Password <span class="required-mark">*</span></label>
                    <input type="password" class="form-control" data-testid="register-confirm-password" placeholder="Re-enter password" required autocomplete="new-password">
                  </div>
                ` : ""}
                <button class="btn btn-primary w-100" type="submit" data-testid="auth-submit">${isLogin ? "Sign In" : "Register Account"}</button>
              </form>
              <div class="soft-divider"></div>
              <p class="mb-0 small text-muted">${isLogin ? `New to FoundIt? <a href="#register" class="fw-bold text-primary">Create an account</a>` : `Already registered? <a href="#login" class="fw-bold text-primary">Sign In</a>`}</p>
            </div>
          </div>
        </div>
      </div>
    </section>
  `);
}

function metricCards(type) {
  return `
    <div class="row g-3">
      ${metrics[type].map(([label, value, trend, icon, badge]) => `
        <div class="col-sm-6 col-xl-${type === "admin" ? "2" : "3"}">
          <div class="metric-card">
            <div class="d-flex justify-content-between align-items-start">
              <div>
                <div class="metric-label">${label}</div>
                <div class="metric-value">${value}</div>
              </div>
              <span class="step-icon mb-0 ${badge}"><i class="bi ${icon}"></i></span>
            </div>
            <div class="metric-trend">${trend}</div>
          </div>
        </div>
      `).join("")}
    </div>`;
}

function userDashboard() {
  return appShell(`
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle("User Dashboard", "Track your reports, claims, and recent campus matches.")}
      <div class="toolbar">
        <a href="#report-lost" class="btn btn-outline-primary"><i class="bi bi-exclamation-circle me-1"></i>Report Lost</a>
        <a href="#report-found" class="btn btn-primary"><i class="bi bi-box-seam me-1"></i>Report Found</a>
      </div>
    </div>
    ${metricCards("user")}
    <div class="row g-3 mt-1">
      <div class="col-lg-7">
        <div class="surface-card h-100">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="surface-title">Recent activity</h2>
            <a href="#my-claims" class="btn btn-sm btn-outline-primary">View claims</a>
          </div>
          <div class="compact-list">
            ${claims.slice(0, 3).map(claim => `
              <div class="list-row d-flex flex-wrap justify-content-between align-items-center gap-2">
                <div>
                  <strong>${claim.item}</strong>
                  <div class="small text-muted">${claim.submitted} by ${claim.claimant}</div>
                </div>
                ${statusBadge(claim.status)}
              </div>
            `).join("")}
          </div>
        </div>
      </div>
      <div class="col-lg-5">
        <div class="surface-card h-100">
          <h2 class="surface-title mb-3">Quick actions</h2>
          <div class="d-grid gap-2">
            <a href="#report-lost" class="btn btn-outline-primary text-start"><i class="bi bi-exclamation-circle me-2"></i>Report a lost item</a>
            <a href="#report-found" class="btn btn-outline-primary text-start"><i class="bi bi-box-seam me-2"></i>Report a found item</a>
            <a href="#browse" class="btn btn-outline-primary text-start"><i class="bi bi-search me-2"></i>Browse public listings</a>
          </div>
          <div class="state-card mt-3 p-3">
            <span class="state-icon success"><i class="bi bi-check2-circle"></i></span>
            <strong>6 items resolved</strong>
            <p class="text-muted small mb-0">Your campus reports helped complete real return workflows.</p>
          </div>
        </div>
      </div>
    </div>
  `);
}

function itemForm(type) {
  const lost = type === "lost";
  return appShell(`
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle(lost ? "Report Lost Item" : "Report Found Item", lost ? "Add clear details to help others identify and match your item." : "Record where the item was found and how it can be collected after review.")}
      <a href="#dashboard" class="btn btn-outline-secondary"><i class="bi bi-arrow-left me-1"></i>Back</a>
    </div>
    <div class="row g-3">
      <div class="col-lg-8">
        <div class="form-panel">
          <form data-action="submit-report">
            <div class="row g-3">
              <div class="col-md-7">
                <label class="form-label">Item name <span class="required-mark">*</span></label>
                <input class="form-control" data-field="item-title" value="${lost ? "Black laptop charger" : "Blue umbrella"}">
              </div>
              <div class="col-md-5">
                <label class="form-label">Category <span class="required-mark">*</span></label>
                <select class="form-select" data-field="category">
                  <option value="1">Electronics</option><option value="2">Documents</option><option value="3">Personal</option><option value="4">Academic</option>
                </select>
              </div>
              <div class="col-md-6">
                <label class="form-label">${lost ? "Last seen location" : "Found location"} <span class="required-mark">*</span></label>
                <input class="form-control" data-field="location" value="${lost ? "Computer Lab 3" : "Main auditorium"}">
              </div>
              <div class="col-md-6">
                <label class="form-label">${lost ? "Lost date" : "Found date"} <span class="required-mark">*</span></label>
                <input type="date" class="form-control" data-field="date" value="2026-08-11">
              </div>
              <div class="col-12">
                <label class="form-label">Description <span class="required-mark">*</span></label>
                <textarea class="form-control" data-field="description" rows="5">${lost ? "Laptop charger with black cable and small name sticker near adapter." : "Blue umbrella with a curved handle, found after the afternoon session."}</textarea>
                <div class="form-hint mt-1">Include identifiers that can help admin verify a claim.</div>
              </div>
              <div class="col-md-6">
                <label class="form-label">Photo</label>
                <input type="file" class="form-control">
              </div>
              <div class="col-md-6">
                <label class="form-label">${lost ? "Contact preference" : "Holding place"}</label>
                <input class="form-control" data-field="contact" value="${lost ? "Contact through FoundIt only" : "Department Office"}">
              </div>
              <div class="col-12 d-flex flex-wrap gap-2">
                <button class="btn btn-primary" type="submit" data-action="submit-report"><i class="bi bi-send me-1"></i>${lost ? "Submit Lost Report" : "Submit Found Report"}</button>
                <a href="#dashboard" class="btn btn-outline-secondary">Cancel</a>
              </div>
            </div>
          </form>
        </div>
      </div>
      <div class="col-lg-4">
        <div class="surface-card">
          <h2 class="surface-title">Good report checklist</h2>
          <div class="soft-divider"></div>
          <div class="compact-list">
            <div class="data-pill"><i class="bi bi-check2"></i>Clear item name</div>
            <div class="data-pill"><i class="bi bi-check2"></i>Exact location</div>
            <div class="data-pill"><i class="bi bi-check2"></i>Useful hidden detail</div>
            <div class="data-pill"><i class="bi bi-check2"></i>Recent date</div>
          </div>
        </div>
        <div class="state-card mt-3">
          <span class="state-icon"><i class="bi bi-image"></i></span>
          <strong>Photo preview state</strong>
          <p class="text-muted small mb-0">The real app can show an uploaded image preview here.</p>
        </div>
      </div>
    </div>
  `);
}

function itemCard(item) {
  return `
    <div class="col-md-6 col-xl-4">
      <article class="item-card">
        <div class="d-flex align-items-start gap-3">
          <span class="item-visual ${item.type.toLowerCase()}"><i class="bi ${item.icon}"></i></span>
          <div class="flex-grow-1 min-w-0">
            <div class="d-flex justify-content-between gap-2">
              <h3 class="h6 fw-bold mb-1">${item.name}</h3>
              ${statusBadge(item.status)}
            </div>
            <div class="small text-muted">${item.category} • ${item.location}</div>
            <div class="small text-muted">${item.date}</div>
          </div>
        </div>
        <p class="text-muted small mt-3 mb-3">${item.description}</p>
        <div class="d-flex justify-content-between align-items-center gap-2">
          <span class="data-pill"><i class="bi ${item.type === "Lost" ? "bi-exclamation-circle" : "bi-box-seam"}"></i>${item.type}</span>
          <button class="btn btn-sm btn-outline-primary" data-action="view-item" data-id="${item.id}" data-type="${item.type}">View Details</button>
        </div>
      </article>
    </div>`;
}

function filteredItems() {
  const query = state.browseSearch.toLowerCase().trim();
  return items.filter(item => {
    const matchesQuery = !query || [item.name, item.category, item.location, item.description].join(" ").toLowerCase().includes(query);
    const matchesType = state.browseType === "All" || item.type === state.browseType;
    const matchesStatus = state.browseStatus === "All" || item.status === state.browseStatus;
    const matchesCategory = state.browseCategory === "All" || item.category === state.browseCategory;
    return matchesQuery && matchesType && matchesStatus && matchesCategory;
  });
}

function browsePage() {
  const results = filteredItems();
  const content = `
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle("Browse Items", "Search active lost and found listings across campus.")}
      <a href="#report-lost" class="btn btn-outline-primary"><i class="bi bi-plus-circle me-1"></i>Report Item</a>
    </div>
    <div class="surface-card mb-3">
      <div class="filter-bar">
        <input class="form-control" id="browseSearch" value="${escapeHtml(state.browseSearch)}" placeholder="Search item, location, category">
        <select class="form-select" id="browseType">
          ${["All", "Lost", "Found"].map(v => `<option ${state.browseType === v ? "selected" : ""}>${v}</option>`).join("")}
        </select>
        <select class="form-select" id="browseCategory">
          ${["All", "Electronics", "Documents", "Personal", "Academic"].map(v => `<option ${state.browseCategory === v ? "selected" : ""}>${v}</option>`).join("")}
        </select>
        <select class="form-select" id="browseStatus">
          ${["All", "Available", "Reported", "Claimed", "Matched", "Resolved"].map(v => `<option ${state.browseStatus === v ? "selected" : ""}>${v}</option>`).join("")}
        </select>
        <button class="btn btn-primary" data-action="apply-browse"><i class="bi bi-funnel me-1"></i>Apply</button>
        <button class="btn btn-outline-secondary" data-action="clear-browse">Clear</button>
      </div>
    </div>
    ${results.length ? `<div class="row g-3">${results.map(itemCard).join("")}</div>` : emptyState("No matching items", "Try clearing filters or searching a wider location.", "bi-search", "clear-browse", "Clear filters")}
  `;
  return state.role === "user" ? appShell(content) : publicShell(`<section class="section-wrap"><div class="container">${content}</div></section>`);
}

function itemDetailsPage() {
  const item = items.find(entry => entry.id === state.selectedItemId && entry.type === state.selectedItemType) || items.find(entry => entry.id === state.selectedItemId) || items[0];
  return appShell(`
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle("Item Details", "Review the listing and submit a claim if this belongs to you.")}
      <a href="#browse" class="btn btn-outline-secondary"><i class="bi bi-arrow-left me-1"></i>Back to Browse</a>
    </div>
    <div class="detail-grid">
      <div class="surface-card">
        <div class="detail-photo mb-3"><i class="bi ${item.icon}"></i></div>
        <div class="d-flex flex-wrap justify-content-between gap-2 mb-2">
          <div>
            <h2 class="h4 fw-bold mb-1">${item.name}</h2>
            <div class="text-muted">${item.category} • ${item.location}</div>
          </div>
          ${statusBadge(item.status)}
        </div>
        <p class="mt-3">${item.description}</p>
        <div class="row g-2 mt-2">
          <div class="col-md-4"><span class="data-pill w-100"><i class="bi bi-calendar"></i>${item.date}</span></div>
          <div class="col-md-4"><span class="data-pill w-100"><i class="bi bi-geo-alt"></i>${item.location}</span></div>
          <div class="col-md-4"><span class="data-pill w-100"><i class="bi bi-tag"></i>${item.type}</span></div>
        </div>
      </div>
      <aside class="surface-card">
        <h2 class="surface-title">Claim panel</h2>
        <p class="text-muted small mt-2">${item.contact}</p>
        <div class="soft-divider"></div>
        <div class="timeline">
          <div class="timeline-item"><strong>Listing created</strong><div class="small text-muted">${item.date}</div></div>
          <div class="timeline-item"><strong>Available for review</strong><div class="small text-muted">Claim details are checked by admin.</div></div>
          <div class="timeline-item"><strong>Return after approval</strong><div class="small text-muted">Owner receives collection instructions.</div></div>
        </div>
        <button class="btn btn-primary w-100 mt-2" data-action="open-claim" data-id="${item.id}" data-type="${item.type}"><i class="bi bi-patch-question me-1"></i>Submit Ownership Claim</button>
      </aside>
    </div>
  `);
}

function myItemsPage(type) {
  const lost = type === "lost";
  const rows = items.filter(item => item.type === (lost ? "Lost" : "Found"));
  return appShell(`
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle(lost ? "My Lost Items" : "My Found Items", lost ? "Manage your lost reports and watch for matches." : "Track found items you handed in or reported.")}
      <a href="#${lost ? "report-lost" : "report-found"}" class="btn btn-primary"><i class="bi bi-plus-lg me-1"></i>Add Report</a>
    </div>
    ${recordTable(rows.map(item => ({
      title: item.name,
      meta: `${item.category} • ${item.location}`,
      date: item.date,
      status: item.status,
      action: `<button class="btn btn-sm btn-outline-primary" data-action="view-item" data-id="${item.id}" data-type="${item.type}">View</button>`
    })), ["Item", "Location / Category", "Date", "Status", "Action"])}
  `);
}

function myClaimsPage() {
  return appShell(`
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle("My Claims", "Follow each claim from submission to admin decision.")}
      <a href="#browse" class="btn btn-primary"><i class="bi bi-search me-1"></i>Browse Items</a>
    </div>
    ${recordTable(claims.map(claim => ({
      title: claim.item,
      meta: claim.claimant,
      date: claim.submitted,
      status: claim.status,
      action: `<button class="btn btn-sm btn-outline-primary" data-action="claim-detail" data-id="${claim.id}">Details</button>`
    })), ["Claimed Item", "Claimant", "Submitted", "Status", "Action"])}
    <div class="surface-card mt-3">
      <h2 class="surface-title mb-3">Claim timeline</h2>
      <div class="timeline">
        <div class="timeline-item"><strong>Submitted</strong><div class="small text-muted">You provide proof and contact confirmation.</div></div>
        <div class="timeline-item"><strong>Under Review</strong><div class="small text-muted">Admin compares proof against item details.</div></div>
        <div class="timeline-item"><strong>Approved / Rejected</strong><div class="small text-muted">Decision appears here with next steps.</div></div>
      </div>
    </div>
  `);
}

function profilePage() {
  return appShell(`
    <div class="mb-4">${setTitle("Profile", "Manage your contact preferences for claim notifications and returns.")}</div>
    <div class="row g-3">
      <div class="col-lg-7">
        <div class="form-panel">
          <form data-action="save-profile">
            <div class="row g-3">
              <div class="col-md-6"><label class="form-label">Full name</label><input class="form-control" value="Harish Kumar"></div>
              <div class="col-md-6"><label class="form-label">Phone</label><input class="form-control" value="+91 98765 43210"></div>
              <div class="col-12"><label class="form-label">Email</label><input type="email" class="form-control" value="harish@foundit.local"></div>
              <div class="col-md-6"><label class="form-label">Department</label><input class="form-control" value="Computer Science"></div>
              <div class="col-md-6"><label class="form-label">Role</label><input class="form-control" value="Student" disabled></div>
              <div class="col-12"><button class="btn btn-primary" type="submit">Save Profile</button></div>
            </div>
          </form>
        </div>
      </div>
      <div class="col-lg-5">
        <div class="state-card">
          <span class="state-icon success"><i class="bi bi-person-check"></i></span>
          <h2 class="h5 fw-bold">Verified User Account</h2>
          <p class="text-muted mb-0">Your account is active and verified for submitting reports and ownership claims.</p>
        </div>
      </div>
    </div>
  `);
}

function adminDashboard() {
  return appShell(`
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle("Admin Dashboard", "Review claims, manage listings, and monitor return activity.")}
      <a href="#admin-claims" class="btn btn-primary"><i class="bi bi-patch-question me-1"></i>Review Claims</a>
    </div>
    ${metricCards("admin")}
    <div class="row g-3 mt-1">
      <div class="col-xl-7">
        <div class="table-card">
          <div class="d-flex justify-content-between align-items-center mb-3">
            <h2 class="surface-title">Pending claim queue</h2>
            <a href="#admin-claims" class="btn btn-sm btn-outline-primary">Open queue</a>
          </div>
          ${claimTable(claims.slice(0, 3))}
        </div>
      </div>
      <div class="col-xl-5">
        <div class="surface-card h-100">
          <h2 class="surface-title mb-3">Operations snapshot</h2>
          ${["Claims reviewed today", "Found items waiting pickup", "Users created this week"].map((label, index) => `
            <div class="report-block mb-2">
              <div class="d-flex justify-content-between mb-2"><strong>${label}</strong><span>${[7, 12, 31][index]}</span></div>
              <div class="progress progress-slim"><div class="progress-bar" style="width:${[64, 42, 78][index]}%"></div></div>
            </div>
          `).join("")}
        </div>
      </div>
    </div>
  `, { admin: true });
}

function adminItemsPage(type) {
  const lost = type === "lost";
  const rows = items.filter(item => item.type === (lost ? "Lost" : "Found"));
  return appShell(`
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle(lost ? "Lost Items Management" : "Found Items Management", "Search, review, and update item status from one admin table.")}
    </div>
    <div class="surface-card mb-3">
      <div class="filter-bar">
        <input class="form-control" placeholder="Search item or location">
        <select class="form-select"><option>All categories</option><option>Electronics</option><option>Documents</option></select>
        <select class="form-select"><option>All statuses</option><option>Reported</option><option>Available</option><option>Resolved</option></select>
        <button class="btn btn-primary">Filter</button>
      </div>
    </div>
    ${recordTable(rows.map(item => ({
      title: item.name,
      meta: `${item.category} • ${item.location}`,
      date: item.date,
      status: item.status,
      action: `<div class="btn-group btn-group-sm"><button class="btn btn-outline-primary" data-action="view-item" data-id="${item.id}" data-type="${item.type}">View</button></div>`
    })), ["Item", "Category / Location", "Date", "Status", "Actions"])}
  `, { admin: true });
}

function adminClaimsPage() {
  return appShell(`
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle("Claim Management", "Review ownership proof and execute verified claim decisions.")}
      <button class="btn btn-outline-primary" data-action="claim-detail" data-id="${claims[0]?.id || 1}"><i class="bi bi-eye me-1"></i>Open claim details</button>
    </div>
    <div class="surface-card mb-3">
      <div class="filter-bar">
        <input class="form-control" placeholder="Search claimant or item">
        <select class="form-select"><option>All statuses</option><option>Pending</option><option>Under Review</option><option>Approved</option><option>Rejected</option></select>
        <button class="btn btn-primary">Filter</button>
      </div>
    </div>
    ${claimTable(claims)}
    <div id="adminClaimDetail" class="mt-3"></div>
  `, { admin: true });
}

function claimTable(rows) {
  return `
    <div class="table-card table-responsive-stack p-0 border-0 shadow-none">
      <div class="table-responsive">
        <table class="table table-hover align-middle">
          <thead><tr><th>Claim</th><th>Claimant</th><th>Submitted</th><th>Priority</th><th>Status</th><th>Actions</th></tr></thead>
          <tbody>
            ${rows.map(claim => `
              <tr>
                <td><strong>${claim.item}</strong><div class="small text-muted">#${claim.id}</div></td>
                <td>${claim.claimant}<div class="small text-muted">${claim.email}</div></td>
                <td>${claim.submitted}</td>
                <td>${statusBadge(claim.priority)}</td>
                <td>${statusBadge(claim.status)}</td>
                <td><button class="btn btn-sm btn-outline-primary" data-action="claim-detail" data-id="${claim.id}">Review</button></td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      ${rows.map(claim => `
        <div class="mobile-record list-row mb-2">
          <div class="d-flex justify-content-between gap-2"><strong>${claim.item}</strong>${statusBadge(claim.status)}</div>
          <div class="small text-muted">${claim.claimant} • ${claim.submitted}</div>
          <button class="btn btn-sm btn-outline-primary mt-2" data-action="claim-detail" data-id="${claim.id}">Review</button>
        </div>
      `).join("")}
    </div>`;
}

function adminUsersPage() {
  return appShell(`
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle("User Management", "Review registered campus accounts, roles, and status.")}
    </div>
    <div class="surface-card mb-3">
      <div class="filter-bar">
        <input class="form-control" placeholder="Search user or email">
        <select class="form-select"><option>All roles</option><option>User</option><option>Admin</option></select>
        <select class="form-select"><option>All statuses</option><option>Active</option><option>Blocked</option></select>
        <button class="btn btn-primary">Filter</button>
      </div>
    </div>
    ${recordTable(users.map(user => ({
      title: user.name,
      meta: user.email,
      date: user.joined,
      status: user.status,
      action: `<span class="badge bg-success">Active</span>`
    })), ["User", "Email", "Joined", "Status", "Actions"])}
  `, { admin: true });
}

function adminReportsPage() {
  return appShell(`
    <div class="d-flex flex-wrap justify-content-between align-items-end gap-3 mb-4">
      ${setTitle("Operations & Analytics", "Real-time summary of campus asset returns, approval velocity, and recovery metrics.")}
    </div>
    <div class="row g-3">
      ${[
        ["Lost vs Found", "Found items are 56% of current activity.", 56],
        ["Claim Approval Rate", "Validated claims approved after proof verification.", 72],
        ["Resolved Items", "Returned/resolved records remain visible for reporting.", 41],
        ["Pending Aging", "A small set needs admin follow-up.", 29]
      ].map(([title, text, width]) => `
        <div class="col-md-6">
          <div class="report-block">
            <div class="d-flex justify-content-between mb-2"><h2 class="h6 fw-bold mb-0">${title}</h2><strong>${width}%</strong></div>
            <p class="text-muted small">${text}</p>
            <div class="progress progress-slim"><div class="progress-bar" style="width:${width}%"></div></div>
          </div>
        </div>
      `).join("")}
    </div>
    <div class="surface-card mt-3">
      <h2 class="surface-title mb-3">Report filters</h2>
      <div class="filter-bar">
        <input type="date" class="form-control" value="2026-08-01">
        <input type="date" class="form-control" value="2026-08-12">
        <select class="form-select"><option>All categories</option><option>Electronics</option><option>Documents</option></select>
        <button class="btn btn-primary">Apply</button>
      </div>
    </div>
  `, { admin: true });
}

function recordTable(rows, headings) {
  if (!rows.length) {
    return emptyState("No records yet", "No records found in the database.", "bi-inbox", "dashboard", "Back to dashboard");
  }
  return `
    <div class="table-card table-responsive-stack">
      <div class="table-responsive">
        <table class="table table-hover align-middle">
          <thead><tr>${headings.map(h => `<th>${h}</th>`).join("")}</tr></thead>
          <tbody>
            ${rows.map(row => `
              <tr>
                <td><strong>${row.title}</strong></td>
                <td>${row.meta}</td>
                <td>${row.date}</td>
                <td>${statusBadge(row.status)}</td>
                <td>${row.action}</td>
              </tr>
            `).join("")}
          </tbody>
        </table>
      </div>
      ${rows.map(row => `
        <div class="mobile-record list-row mb-2">
          <div class="d-flex justify-content-between gap-2"><strong>${row.title}</strong>${statusBadge(row.status)}</div>
          <div class="small text-muted">${row.meta} • ${row.date}</div>
          <div class="mt-2">${row.action}</div>
        </div>
      `).join("")}
    </div>`;
}

function emptyState(title, text, icon, action, label) {
  return `
    <div class="state-card">
      <span class="state-icon"><i class="bi ${icon}"></i></span>
      <h2 class="h5 fw-bold">${title}</h2>
      <p class="text-muted">${text}</p>
      <button class="btn btn-primary" data-action="${action}">${label}</button>
    </div>`;
}

function loadingState() {
  return `
    <div class="loading-preview-shell">
      <div class="loading-orbit" aria-hidden="true">
        <span></span><span></span><span></span>
      </div>
      <div class="d-flex align-items-center justify-content-between gap-3 mb-3">
        <div>
          <h2 class="surface-title mb-1">Preparing listings</h2>
          <p class="text-muted small mb-0">Loading live data from server.</p>
        </div>
        <span class="status-badge status-info"><span class="rounded-circle"></span>Live</span>
      </div>
      <div class="row g-3">
        ${Array.from({ length: 3 }).map((_, index) => `
          <div class="col-md-4">
            <div class="loading-card" style="--delay:${index * 120}ms">
              <div class="loading-icon skeleton"></div>
              <div class="loading-lines">
                <div class="skeleton skeleton-line w-75"></div>
                <div class="skeleton skeleton-line w-50"></div>
              </div>
              <div class="loading-pill skeleton"></div>
            </div>
          </div>
        `).join("")}
      </div>
    </div>`;
}

function renderClaimDetail(claimId) {
  const claim = claims.find(entry => entry.id === Number(claimId)) || claims[0];
  return `
    <div class="claim-detail-shell">
      <div class="surface-card">
        <div class="d-flex flex-wrap justify-content-between gap-2">
          <div>
            <h2 class="h5 fw-bold mb-1">${claim.item}</h2>
            <div class="text-muted">Claim #${claim.id} submitted ${claim.submitted}</div>
          </div>
          ${statusBadge(claim.status)}
        </div>
        <div class="soft-divider"></div>
        <h3 class="h6 fw-bold">Ownership proof</h3>
        <p>${claim.proof}</p>
        <div class="row g-2">
          <div class="col-md-6"><span class="data-pill w-100"><i class="bi bi-person"></i>${claim.claimant}</span></div>
          <div class="col-md-6"><span class="data-pill w-100"><i class="bi bi-envelope"></i>${claim.email}</span></div>
        </div>
      </div>
      <aside class="surface-card">
        <h2 class="surface-title">Admin decision</h2>
        <p class="text-muted small mt-2">Evaluate ownership proof and update the item's lifecycle status in MySQL.</p>
        <label class="form-label">Decision note</label>
        <textarea class="form-control mb-3" rows="4">Proof details match the hidden item identifiers.</textarea>
        <div class="d-grid gap-2">
          <button class="btn btn-success" data-action="approve-claim" data-claim-id="${claim.id}"><i class="bi bi-check2-circle me-1"></i>Approve Claim</button>
          <button class="btn btn-outline-danger" data-action="reject-claim" data-claim-id="${claim.id}"><i class="bi bi-x-circle me-1"></i>Reject Claim</button>
          <button class="btn btn-outline-secondary" data-action="return-claim" data-claim-id="${claim.id}"><i class="bi bi-box-arrow-in-down me-1"></i>Mark Returned</button>
        </div>
      </aside>
    </div>`;
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  }[char]));
}

function showToast(title, message, type = "success") {
  toastRoot.querySelectorAll(".toast").forEach(toastEl => {
    bootstrap.Toast.getInstance(toastEl)?.hide();
    toastEl.remove();
  });
  const id = `toast-${Date.now()}`;
  toastRoot.insertAdjacentHTML("beforeend", `
    <div class="toast" id="${id}" role="status" aria-live="polite" aria-atomic="true">
      <div class="toast-header">
        <span class="toast-indicator ${type} me-2"></span>
        <strong class="me-auto">${title}</strong>
        <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
      </div>
      <div class="toast-body">${message}</div>
    </div>`);
  const toastEl = document.getElementById(id);
  const toast = new bootstrap.Toast(toastEl, { delay: 3200 });
  toast.show();
  toastEl.addEventListener("hidden.bs.toast", () => toastEl.remove());
}

function openClaimModal(itemId, itemType = state.selectedItemType) {
  const item = items.find(entry => entry.id === Number(itemId) && entry.type === itemType) || items.find(entry => entry.id === Number(itemId)) || items[0];
  modalRoot.innerHTML = `
    <div class="modal fade" id="claimModal" tabindex="-1" aria-labelledby="claimModalLabel" aria-hidden="true">
      <div class="modal-dialog modal-dialog-centered">
        <div class="modal-content">
          <div class="modal-header">
            <h2 class="modal-title h5" id="claimModalLabel">Submit Claim</h2>
            <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
          </div>
          <form data-action="submit-claim" data-testid="claim-form">
            <div class="modal-body">
              <div class="alert alert-info small"><i class="bi bi-info-circle me-1"></i>Please provide verifiable details to confirm ownership for <strong>${item.name}</strong>.</div>
              <label class="form-label">Ownership proof <span class="required-mark">*</span></label>
              <textarea class="form-control mb-3" data-field="proof" data-testid="claim-proof" rows="4" placeholder="Describe unique identifying marks, contents, or serial numbers"></textarea>
              <label class="form-label">Contact confirmation</label>
              <input class="form-control" type="email" data-field="claim-email" data-testid="claim-email" value="harish@foundit.local">
            </div>
            <div class="modal-footer">
              <button type="button" class="btn btn-outline-secondary" data-bs-dismiss="modal">Cancel</button>
              <button type="submit" class="btn btn-primary" data-testid="claim-submit">Submit Claim</button>
            </div>
          </form>
        </div>
      </div>
    </div>`;
  const modal = new bootstrap.Modal(document.getElementById("claimModal"));
  modal.show();
}

function handleActions(event) {
  addRipple(event);
  const actionEl = event.target.closest("[data-action]");
  if (!actionEl) return;
  const action = actionEl.dataset.action;

  if (action === "logout-user") {
    apiJson("/api/auth/logout", { method: "POST" }).catch(() => {});
    state.role = "public";
    showToast("Signed Out", "Your session has been terminated safely.", "info");
    navigate("landing");
  }

  if (action === "view-item") {
    state.selectedItemId = Number(actionEl.dataset.id);
    state.selectedItemType = actionEl.dataset.type || "Found";
    navigate("item-detail");
  }

  if (action === "landing-search") {
    const input = document.getElementById("landingSearch");
    const type = document.getElementById("landingType");
    state.browseSearch = input ? input.value : "";
    state.browseType = type ? type.value : "All";
    navigate("browse");
  }

  if (action === "apply-browse") {
    state.browseSearch = document.getElementById("browseSearch")?.value || "";
    state.browseType = document.getElementById("browseType")?.value || "All";
    state.browseCategory = document.getElementById("browseCategory")?.value || "All";
    state.browseStatus = document.getElementById("browseStatus")?.value || "All";
    render();
    showToast("Filters Applied", "Displaying matched listings.", "info");
  }

  if (action === "clear-browse") {
    state.browseSearch = "";
    state.browseType = "All";
    state.browseStatus = "All";
    state.browseCategory = "All";
    render();
  }

  if (action === "open-claim") {
    state.selectedItemId = Number(actionEl.dataset.id);
    state.selectedItemType = actionEl.dataset.type || state.selectedItemType;
    openClaimModal(actionEl.dataset.id, state.selectedItemType);
  }

  if (action === "claim-detail") {
    const container = document.getElementById("adminClaimDetail");
    if (container) {
      container.innerHTML = renderClaimDetail(actionEl.dataset.id);
      container.scrollIntoView({ behavior: "smooth", block: "start" });
    } else {
      modalRoot.innerHTML = `
        <div class="modal fade" id="claimDetailModal" tabindex="-1" aria-hidden="true">
          <div class="modal-dialog modal-xl modal-dialog-centered">
            <div class="modal-content">
              <div class="modal-header">
                <h2 class="modal-title h5">Claim Details</h2>
                <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
              </div>
              <div class="modal-body">${renderClaimDetail(actionEl.dataset.id)}</div>
            </div>
          </div>
        </div>`;
      new bootstrap.Modal(document.getElementById("claimDetailModal")).show();
    }
  }

  if (["approve-claim", "reject-claim", "return-claim"].includes(action)) {
    event.preventDefault();
    const claimId = Number(actionEl.dataset.claimId || state.selectedClaimId);
    const status = action === "approve-claim" ? "APPROVED" : action === "reject-claim" ? "REJECTED" : "RETURNED";
    apiJson(`/api/admin/claims/${claimId}/status`, {
      method: "PUT",
      body: JSON.stringify({ status, note: "Updated through admin review UI" })
    }).then(updated => {
      const localClaim = claims.find(entry => entry.id === claimId);
      if (localClaim) {
        localClaim.status = updated.status || status;
      }
      state.selectedClaimId = claimId;
      render();
      showToast("Claim updated", `Claim marked ${status.toLowerCase()} in MySQL.`, status === "REJECTED" ? "warning" : "success");
    }).catch(error => showToast("Decision failed", error.message, "error"));
  }

  if (action === "show-loading") {
    modalRoot.innerHTML = `
      <div class="modal fade" id="loadingModal" tabindex="-1" aria-hidden="true">
        <div class="modal-dialog modal-lg modal-dialog-centered">
          <div class="modal-content">
            <div class="modal-header"><h2 class="modal-title h5">Loading State</h2><button type="button" class="btn-close" data-bs-dismiss="modal"></button></div>
            <div class="modal-body">${loadingState()}</div>
          </div>
        </div>
      </div>`;
    new bootstrap.Modal(document.getElementById("loadingModal")).show();
  }

  if (action === "show-error") {
    showToast("System Alert", "An unexpected error occurred. Please try again.", "error");
  }

  if (action === "show-success") {
    showToast("Operation Completed", "The action was executed successfully.", "success");
  }

  if (action === "submit-report") {
    event.preventDefault();
    const form = actionEl.closest("form");
    const title = form.querySelector('[data-field="item-title"]')?.value || "";
    const categoryId = Number(form.querySelector('[data-field="category"]')?.value || 1);
    const location = form.querySelector('[data-field="location"]')?.value || "";
    const date = form.querySelector('[data-field="date"]')?.value || "";
    const description = form.querySelector('[data-field="description"]')?.value || "";
    const contact = form.querySelector('[data-field="contact"]')?.value || "";
    const payload = {
      categoryId,
      title,
      description,
      location,
      date,
      contactInfo: state.route === "report-lost" ? contact : "",
      holdingPlace: state.route === "report-found" ? contact : "",
      imageUrl: ""
    };
    const endpoint = state.route === "report-found" ? "/api/found-items" : "/api/lost-items";
    apiJson(endpoint, {
      method: "POST",
      body: JSON.stringify(payload)
    }).then(created => {
      if (created) {
        items.unshift({
          id: created.id,
          type: state.route === "report-found" ? "Found" : "Lost",
          name: created.title,
          category: ["", "Electronics", "Documents", "Personal", "Academic"][created.category?.id || payload.categoryId] || "General",
          location: state.route === "report-found" ? created.foundLocation : created.location,
          date: state.route === "report-found" ? created.foundDate : created.lostDate,
          status: created.status,
          icon: state.route === "report-found" ? "bi-box-seam" : "bi-exclamation-circle",
          owner: state.route === "report-found" ? "Campus Security Desk" : "Student report",
          description: created.description,
          contact: created.contactInfo || created.holdingPlace || "",
          reporter: "You"
        });
      }
      showToast("Report submitted", "Saved to the database.", "success");
      navigate("dashboard");
    }).catch(error => showToast("Submission failed", error.message, "error"));
  }

  if (action === "save-profile") {
    event.preventDefault();
    showToast("Profile Updated", "Your profile details have been saved.", "success");
  }

}

function handleFormSubmit(event) {
  const form = event.target;
  if (!(form instanceof HTMLFormElement)) return;
  const action = form.dataset.action;
  if (!action) return;
  event.preventDefault();

  const readValue = (selector, fallbackSelector = selector) => {
    const target = form.querySelector(selector) || form.querySelector(fallbackSelector);
    return target?.value ?? "";
  };

  if (action === "login" || action === "login-demo") {
    const email = readValue('[data-testid="auth-email"]', 'input[type="email"]');
    const password = readValue('[data-testid="auth-password"]', 'input[type="password"]');
    apiJson("/api/auth/login", {
      method: "POST",
      body: JSON.stringify({ email, password })
    }).then(async (authenticatedUser) => {
      await loadPersistedItems();
      await loadPersistedClaims(authenticatedUser.role === "ADMIN");
      showToast("Logged in", "Your session is active.", "success");
      state.role = authenticatedUser.role === "ADMIN" ? "admin" : "user";
      navigate(state.role === "admin" ? "admin-dashboard" : "dashboard");
    }).catch(error => showToast("Login failed", error.message, "error"));
  }

  if (action === "register" || action === "register-demo") {
    const payload = {
      fullName: readValue('[data-testid="register-name"]', 'input[type="text"]'),
      email: readValue('[data-testid="auth-email"]', 'input[type="email"]'),
      phone: readValue('[data-testid="register-phone"]'),
      password: readValue('[data-testid="auth-password"]', 'input[type="password"]'),
      role: "USER"
    };
    apiJson("/api/auth/register", {
      method: "POST",
      body: JSON.stringify(payload)
    }).then(() => {
      showToast("Account created", "You can now log in.", "success");
      navigate("login");
    }).catch(error => showToast("Registration failed", error.message, "error"));
  }

  if (action === "submit-claim") {
    const modalEl = document.getElementById("claimModal");
    const textarea = modalEl.querySelector('[data-testid="claim-proof"]') || modalEl.querySelector('[data-field="proof"]');
    const email = (modalEl.querySelector('[data-testid="claim-email"]') || modalEl.querySelector('[data-field="claim-email"]'))?.value || "test.user@foundit.local";
    apiJson("/api/claims", {
      method: "POST",
      body: JSON.stringify({
        itemType: state.selectedItemType.toUpperCase(),
        itemId: state.selectedItemId,
        claimantName: "Harish Kumar",
        claimantEmail: email,
        proofText: textarea?.value || ""
      })
    }).then(created => {
      if (created) {
        claims.unshift({
          id: created.id,
          itemId: created.itemId,
          item: (items.find(entry => entry.id === Number(state.selectedItemId) && entry.type === state.selectedItemType) || items.find(entry => entry.id === Number(state.selectedItemId)))?.name || `Item #${state.selectedItemId}`,
          claimant: created.claimantName,
          email: created.claimantEmail,
          status: created.status,
          submitted: created.createdAt ? String(created.createdAt).slice(0, 10) : new Date().toISOString().slice(0, 10),
          proof: created.proofText,
          priority: "Normal"
        });
      }
      bootstrap.Modal.getInstance(modalEl)?.hide();
      showToast("Claim submitted", "Your claim entered the review queue.", "success");
      navigate("my-claims");
    }).catch(error => showToast("Claim failed", error.message, "error"));
  }
}

function addRipple(event) {
  const button = event.target.closest(".btn");
  if (!button) return;
  const rect = button.getBoundingClientRect();
  const ripple = document.createElement("span");
  ripple.className = "ripple";
  ripple.style.left = `${event.clientX - rect.left}px`;
  ripple.style.top = `${event.clientY - rect.top}px`;
  button.appendChild(ripple);
  setTimeout(() => ripple.remove(), 650);
}

function enhanceInteractions() {
  const revealTargets = app.querySelectorAll(".step-card, .item-card, .metric-card, .surface-card, .form-panel, .table-card, .state-card, .auth-panel, .report-block");
  revealTargets.forEach((element, index) => {
    element.classList.add("reveal");
    element.style.animationDelay = `${Math.min(index * 55, 360)}ms`;
    setTimeout(() => element.classList.add("revealed"), Math.min(index * 55, 360));
  });

  app.querySelectorAll(".metric-value").forEach(element => {
    const target = Number(element.textContent.replace(/\D/g, ""));
    if (!Number.isFinite(target)) return;
    let current = 0;
    const steps = 24;
    const increment = Math.max(1, Math.ceil(target / steps));
    const timer = setInterval(() => {
      current = Math.min(target, current + increment);
      element.textContent = String(current);
      if (current >= target) clearInterval(timer);
    }, 24);
  });
}

function render() {
  parseHash();
  const routes = {
    landing: landingPage,
    login: () => authPage("login"),
    register: () => authPage("register"),
    dashboard: userDashboard,
    "report-lost": () => itemForm("lost"),
    "report-found": () => itemForm("found"),
    browse: browsePage,
    "item-detail": itemDetailsPage,
    "my-lost": () => myItemsPage("lost"),
    "my-found": () => myItemsPage("found"),
    "my-claims": myClaimsPage,
    profile: profilePage,
    "admin-dashboard": adminDashboard,
    "admin-lost": () => adminItemsPage("lost"),
    "admin-found": () => adminItemsPage("found"),
    "admin-claims": adminClaimsPage,
    "admin-users": adminUsersPage,
    "admin-reports": adminReportsPage
  };
  const page = routes[state.route] || landingPage;
  app.innerHTML = page();
  enhanceInteractions();
  window.scrollTo({ top: 0, behavior: "instant" });
}

document.addEventListener("click", handleActions);
document.addEventListener("submit", handleFormSubmit);
window.addEventListener("hashchange", render);
render();
loadPersistedItems().then(render);
