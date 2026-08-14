# FoundIt

FoundIt is a Spring Boot and MySQL web application for reporting lost and found campus assets, submitting ownership claims, and administering claim decisions.

## Problem Statement

Lost-property handling is often fragmented across notice boards and informal messages. FoundIt provides one place for users to report items, browse listings, submit claim evidence, and track claim outcomes while administrators review ownership.

## Features and Modules

- Public landing, registration, login, and browse views.
- User dashboard, lost-item reports, found-item reports, item details, claims, and profile views.
- Admin dashboard, lost/found listing management, claim review, user management, and reports views.
- Session-based authentication with role checks for admin routes.
- MySQL-backed users, categories, lost items, found items, and claims.
- Claim lifecycle actions for approval, rejection, and returned items.
- Responsive Bootstrap-based interface with browser-tested navigation and persisted item loading after login.

## Technology Stack

- Java 21
- Spring Boot 3.3.2, Spring MVC, Spring Security, Spring Data JPA, Bean Validation
- MySQL with Hibernate schema updates
- HTML5, CSS3, Bootstrap 5, Bootstrap Icons, and vanilla JavaScript
- Maven

## Architecture

The browser SPA is served from `src/main/resources/static`. JavaScript calls REST controllers under `/api`. Controllers delegate to services, which persist JPA entities through repositories into the `foundit_app` MySQL schema. Authentication uses a server-side HTTP session and `SessionAuthenticationFilter` restores the authenticated user for protected requests.

## Project Structure

```text
foundit-app/
  src/main/java/com/foundit/       Spring Boot application, controllers, services, repositories, entities
  src/main/resources/application.yml  MySQL and server configuration
  src/main/resources/static/       Production frontend
  pom.xml                          Maven build configuration
foundit-prototype/                 Approved standalone UI/UX reference
```

## Prerequisites

- JDK 21
- Maven 3.9+
- MySQL 8+

## Database Configuration

Create a MySQL user with permission to create/update the `foundit_app` schema, then set environment variables before starting:

```powershell
$env:FOUNDIT_DB_USERNAME = "your_mysql_user"
$env:FOUNDIT_DB_PASSWORD = "your_mysql_password"
```

The default JDBC URL is `jdbc:mysql://127.0.0.1:3306/foundit_app`. Hibernate uses `ddl-auto: update`, so required tables and relationships are created or updated at startup.

## Run the Application

```powershell
cd "D:\HARIHARAN P\000_JAVA FULL STACK - Final Year Main_Projects - 2026_2027\FoundIt - A Lost and Found Asset Tracking and Claim Management Platform\foundit-app"
mvn -o -DskipTests compile
mvn -o spring-boot:run
```

Open `http://localhost:8080`.

## REST API Overview

- `/api/auth/register`, `/api/auth/login`, `/api/auth/logout`, `/api/auth/me`
- `/api/lost-items`, `/api/found-items`
- `/api/claims`
- `/api/admin/dashboard` and `/api/admin/claims/{id}/status`

Read-only item listings are public. Creating reports and claims requires a session. Admin endpoints require the `ADMIN` role. Password hashes are not returned by the API.

## Workflows

1. Register and log in.
2. Create lost or found reports.
3. Browse listings and open an item’s details.
4. Submit claim evidence.
5. An admin reviews and marks a claim approved, rejected, or returned.

## Verification Performed

- Maven compile succeeded.
- Spring Boot started against MySQL.
- API, authentication, claims, and admin updates were exercised.
- Browser E2E covered registration, login, reports, browsing, filtering, claims, admin review, and logout.
- A browser-created lost item was confirmed in MySQL, retrieved through the API after restart, and rendered again in the browser after login.
- Desktop and mobile responsive smoke checks were performed.

## Known Limitations

- There is no formal committed automated test suite; browser and API verification was executed as controlled QA.
- Some dashboard/admin presentation data remains UI demo data rather than being fully derived from every backend endpoint.
- `DataInitializer` only runs for an empty database and requires `FOUNDIT_SEED_ADMIN_PASSWORD` and `FOUNDIT_SEED_USER_PASSWORD` environment variables when seed accounts are needed.
- File uploads are presentational only; files are not persisted.

## Screenshots

Add verified screenshots here for presentation or viva documentation:

- Landing page
- User dashboard and report form
- Browse/item details/claim flow
- Admin claim review

## Viva Notes

Emphasize the separation between the approved `foundit-prototype` UI reference and the production `foundit-app`, the REST-to-service-to-JPA architecture, role-protected admin operations, and MySQL persistence across application restarts.
