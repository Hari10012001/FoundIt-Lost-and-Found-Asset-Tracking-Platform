# FoundIt - Lost and Found Asset Tracking & Claim Management Platform

[![Java](https://img.shields.io/badge/Java-21%2B-ED8B00?style=for-the-badge&logo=openjdk&logoColor=white)](https://www.oracle.com/java/)
[![Spring Boot](https://img.shields.io/badge/Spring%20Boot-3.3.2-6DB33F?style=for-the-badge&logo=springboot&logoColor=white)](https://spring.io/projects/spring-boot)
[![MySQL](https://img.shields.io/badge/MySQL-8.0%2B-4479A1?style=for-the-badge&logo=mysql&logoColor=white)](https://www.mysql.com/)
[![Bootstrap](https://img.shields.io/badge/Bootstrap-5.3-7952B3?style=for-the-badge&logo=bootstrap&logoColor=white)](https://getbootstrap.com/)
[![License](https://img.shields.io/badge/License-MIT-blue.svg?style=for-the-badge)](LICENSE)

**FoundIt** is an enterprise-grade, full-stack campus and institutional asset recovery platform designed to streamline the reporting, tracking, matching, and verified claim resolution of lost and found personal belongings.

---

## 📌 Table of Contents
- [Project Overview](#-project-overview)
- [Key Features & Modules](#-key-features--modules)
- [System Architecture](#-system-architecture)
- [Folder Structure](#-folder-structure)
- [Database Schema](#-database-schema)
- [REST API Specifications](#-rest-api-specifications)
- [Quick Start Guide](#-quick-start-guide)
- [Default System Credentials](#-default-system-credentials)
- [Automated QC & Testing](#-automated-qc--testing)
- [Viva & Technical Discussion Highlights](#-viva--technical-discussion-highlights)

---

## 🚀 Project Overview

In universities, colleges, and corporate campuses, lost-and-found management is traditionally fragmented across noticeboards, social groups, and informal security desk logs. This leads to low recovery rates, lack of ownership verification, and security risks.

**FoundIt** addresses this challenge by providing:
1. **Centralized Digital Repository**: Real-time listings for lost and found items with rich metadata (category, location, date, photos, identifying marks).
2. **Secure Ownership Claiming**: Claimants must provide verifiable proof of ownership before items are released.
3. **Role-Based Admin Moderation**: Designated administrators verify ownership evidence, prevent duplicate claims, approve returns, and manage custody transitions.
4. **Enterprise Security**: BCrypt password encryption, HTTP session state management, and protected REST API endpoints.

---

## ✨ Key Features & Modules

### 👤 1. Public & Student User Module
- **Intuitive Landing Page**: Hero search, categorized listings preview, and operational metrics.
- **Dynamic Search & Filtering**: Multi-criteria filtering by category (Electronics, Documents, Personal, Academic), status, and location keywords.
- **Report Lost Item**: Capture detailed lost item descriptions, location last seen, date, and contact preferences.
- **Report Found Item**: Safe submission of found property with designated holding place or security desk details.
- **Claim Submission**: Submit detailed ownership evidence (serial numbers, private marks, proof photos) directly on active listings.
- **My Claims & Tracking**: Real-time lifecycle tracking of all submitted claims (PENDING -> APPROVED -> RETURNED / REJECTED).
- **User Dashboard & Profile**: Personalized operational metrics, recent submissions, and contact details management.

### 🛡️ 2. Administrative & Security Module
- **Admin Dashboard**: System-wide operational overview (Total Lost, Total Found, Pending Claims, Returned Assets, Active Users).
- **Claim Verification Queue**: Deep inspection of claimant proof against hidden item identifiers.
- **Claim Lifecycle Execution**: Transition claims through strict state machine steps with administrative decision audit notes.
- **Asset Inventory Management**: Comprehensive tables to manage, filter, and update statuses of all lost and found listings.
- **User Management**: Campus directory to view accounts, roles (ROLE_USER, ROLE_ADMIN), and active statuses.
- **Operational Analytics**: Visual metrics covering resolution rates, return velocity, and category distributions.

---

## 🏗️ System Architecture

`mermaid
graph TD
    subgraph Client Tier
        Browser[Responsive Web Client<br/>(Vanilla JS SPA + Bootstrap 5)]
    end

    subgraph Security & Presentation Tier
        Filter[SessionAuthenticationFilter<br/>(Spring Security)]
        Controllers[Spring Boot REST Controllers<br/>(/api/auth, /api/items, /api/claims, /api/admin)]
    end

    subgraph Service & Business Tier
        AuthService[AuthService / BCrypt]
        ItemService[ItemService (Lost & Found)]
        ClaimService[ClaimService (Lifecycle Engine)]
        AdminService[AdminService (Analytics & Audit)]
    end

    subgraph Data Persistence Tier
        JPA[Spring Data JPA Repositories]
        MySQL[(MySQL 8.0 Database<br/>(foundit_app schema))]
    end

    Browser -->|HTTP JSON / Session Cookie| Filter
    Filter --> Controllers
    Controllers --> AuthService
    Controllers --> ItemService
    Controllers --> ClaimService
    Controllers --> AdminService
    AuthService --> JPA
    ItemService --> JPA
    ClaimService --> JPA
    AdminService --> JPA
    JPA -->|Hibernate ORM| MySQL
`

---

## 📂 Folder Structure

`	ext
FoundIt/
├── .github/
│   └── workflows/                # CI/CD workflows and automated pipelines
├── foundit-app/                  # Full-Stack Production Application
│   ├── src/
│   │   ├── main/
│   │   │   ├── java/com/foundit/
│   │   │   │   ├── config/       # Spring Security & Web MVC configurations
│   │   │   │   ├── controller/   # REST Controllers (Auth, Item, Claim, Admin)
│   │   │   │   ├── dto/          # Data Transfer Objects & Validation Requests
│   │   │   │   ├── entity/       # JPA Entities (User, Category, LostItem, FoundItem, Claim)
│   │   │   │   ├── exception/    # Global Exception Handlers & Custom Errors
│   │   │   │   ├── repository/   # Spring Data JPA Repository Interfaces
│   │   │   │   └── service/      # Core Business Services & Data Initializer
│   │   │   └── resources/
│   │   │       ├── static/       # Responsive Single-Page Application (SPA)
│   │   │       │   ├── assets/   # CSS styles, JS app logic, icons
│   │   │       │   └── index.html# Single Page Entry Point
│   │   │       └── application.yml# Database & Server Configuration
│   │   └── test/                 # Automated Integration & Unit Tests
│   ├── pom.xml                   # Maven Dependency & Build Specification
│   ├── Start.bat                 # One-click Windows Server Launcher
│   └── Stop.bat                  # One-click Windows Process Shutdown
├── foundit-prototype/            # Original UI/UX Design Reference Mockup
└── README.md                     # Root Repository Documentation
`

---

## 🗄️ Database Schema

The relational MySQL schema (oundit_app) is normalized to 3NF with foreign keys and index constraints:

`mermaid
erDiagram
    USERS ||--o{ LOST_ITEMS : reports
    USERS ||--o{ FOUND_ITEMS : reports
    USERS ||--o{ CLAIMS : submits
    CATEGORIES ||--o{ LOST_ITEMS : classifies
    CATEGORIES ||--o{ FOUND_ITEMS : classifies
    FOUND_ITEMS ||--o{ CLAIMS : receives

    USERS {
        bigint id PK
        varchar email UK
        varchar password_hash
        varchar full_name
        varchar phone
        varchar role
        datetime created_at
    }

    CATEGORIES {
        bigint id PK
        varchar name UK
        varchar description
    }

    LOST_ITEMS {
        bigint id PK
        bigint user_id FK
        bigint category_id FK
        varchar title
        text description
        varchar location
        date lost_date
        varchar status
        varchar contact_info
        datetime created_at
    }

    FOUND_ITEMS {
        bigint id PK
        bigint user_id FK
        bigint category_id FK
        varchar title
        text description
        varchar found_location
        date found_date
        varchar status
        varchar holding_place
        datetime created_at
    }

    CLAIMS {
        bigint id PK
        bigint user_id FK
        bigint item_id FK
        varchar item_type
        varchar claimant_name
        varchar claimant_email
        text proof_text
        varchar status
        text admin_note
        datetime created_at
        datetime updated_at
    }
`

---

## 🔌 REST API Specifications

| Endpoint | Method | Role Required | Description |
|---|---|---|---|
| /api/auth/register | POST | Public | Register a new campus student account |
| /api/auth/login | POST | Public | Authenticate user and initiate HTTP session |
| /api/auth/logout | POST | Authenticated | Invalidate active session and clear security context |
| /api/auth/me | GET | Authenticated | Retrieve currently logged-in user profile |
| /api/public/categories | GET | Public | Fetch all available item categories |
| /api/lost-items | GET | Public | Retrieve public lost item listings |
| /api/lost-items | POST | ROLE_USER | Report a new lost item |
| /api/found-items | GET | Public | Retrieve public found item listings |
| /api/found-items | POST | ROLE_USER | Report a new found item with holding place |
| /api/claims | POST | ROLE_USER | Submit ownership claim with verification proof |
| /api/claims/my | GET | ROLE_USER | Retrieve all claims submitted by the user |
| /api/admin/dashboard | GET | ROLE_ADMIN | Retrieve aggregated administrative statistics |
| /api/admin/claims/{id}/status | PUT | ROLE_ADMIN | Update claim status (APPROVED, REJECTED, RETURNED) |

---

## ⚡ Quick Start Guide

### Prerequisites
* **Java Development Kit (JDK)**: 21 or 25
* **Apache Maven**: 3.9+
* **MySQL Database Server**: 8.0+

### 1. Database Setup
Ensure MySQL is running on port 3306 and create the database schema:
`sql
CREATE DATABASE IF NOT EXISTS foundit_app CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
`

### 2. Configuration
Credentials can be configured via environment variables or default fallbacks in oundit-app/src/main/resources/application.yml:
`yaml
spring:
  datasource:
    url: jdbc:mysql://127.0.0.1:3306/foundit_app?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC
    username: 
    password: 
`

### 3. Build and Run

#### Option A: One-Click Windows Batch Script
Double click or run:
`powershell
.\foundit-app\Start.bat
`

#### Option B: Maven Command Line
`powershell
cd foundit-app
mvn clean package -DskipTests
java -jar target/foundit-app-0.0.1-SNAPSHOT.jar --server.port=8080
`

### 4. Access Application
Open your browser and navigate to:
**http://localhost:8080**

---

## 🔐 Default System Credentials

| Role | Email | Password | Access Scope |
|---|---|---|---|
| **System Administrator** | dmin@foundit.local | Admin@123 | Full administrative console, claim verification, analytics |
| **Student / User** | harish@foundit.local | User@123 | User dashboard, reporting lost/found items, submitting claims |

---

## 🧪 Automated QC & Testing

The platform includes comprehensive end-to-end Quality Control suites covering **27 automated verification stages**:
- ✅ **API Integration**: Category discovery, authenticated item creation, and dashboard payloads.
- ✅ **Role-Based Security**: Strict 401/403 barrier testing for unauthenticated and unauthorized access.
- ✅ **Business Logic Integrity**: Duplicate claim prevention, invalid credential handling, and relational constraints.
- ✅ **Full Browser Automation**: Headless Chrome Selenium test suites validating multi-viewport responsiveness (Desktop, Tablet, Mobile) and dynamic SPA transitions.

---

## 🎓 Viva & Technical Discussion Highlights

1. **Architecture Separation**: Explain how the front-end SPA communicates asynchronously with Spring Boot REST endpoints using standard JSON DTOs and session cookies.
2. **Relational Data Integrity**: Discuss the database normalisation (3NF), cascade rules, and entity lifecycle hooks managed by Hibernate.
3. **Security Architecture**: Highlight the BCrypt salt-hashing algorithm for credential protection and SessionAuthenticationFilter for Spring Security context resolution.
4. **Claim Lifecycle State Machine**: Demonstrate how an item's status safely transitions from PENDING -> APPROVED -> RETURNED with full audit trails.
