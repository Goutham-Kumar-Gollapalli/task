# Business Registration & Verification Full Stack Application

A full-stack Java Spring Boot + MySQL + JWT + React (Vite) Business Registration and Verification platform built from the existing frontend design structure in `Frontend/bussiness` and backend skeleton in `Backend/bussiness-details`.

---

## Features

- **Preserved Minimal Cream & Serif Design**: Matches the existing layout, spacing, typography (`Source Serif 4` & `Inter`), progress header (`Part 1: Get verified` and `Part 2: Present your house`), ring step counter, and fixed bottom navigation bar.
- **JWT Authentication & Role-Based Authorization**:
  - `BUSINESS_USER`: Register, log in, save drafts (`Save and finish later`), resume registration from MySQL, upload/preview/delete documents, preview full summary, and submit for verification.
  - `ADMIN`: View paginated applications filtered by status, inspect full applicant data and uploaded documents, mark `UNDER_REVIEW`, `APPROVE`, or `REJECT` with mandatory remarks, and maintain audit history.
- **Part 1 — Get verified (Required)**:
  1. `About you` (`/about-you`)
  2. `Business details` (`/business-details` — `Country/region`, `Business registration number`, `Issuing authority` with country-specific guidance)
  3. `Business ownership` (`/business-ownership` — entity metadata + dynamic repeating beneficial owners)
  4. `Business representative` (`/business-representative` — copy-from-profile toggle + identity details)
  5. `Additional verification` (`/additional-verification` — dynamic locations with Country → State → City dependent dropdowns + secure PDF/JPG/PNG uploads up to 10MB)
- **Part 2 — Present your house (Optional + Final Review)**:
  6. `Listing details` (`/listing-details`)
  7. `Account details` (`/account-details`)
  8. `Make your listing stand out` (`/stand-out` — brand story, dynamic certificates/licences, cover & gallery photos)
  9. `Finish up and publish` (`/finish` — full summary with edit links, declaration & submit, verification status & timeline)

---

## Technology Stack

- **Frontend**: React 19, Vite 8, React Router DOM 7, Axios, Lucide React, CSS3
- **Backend**: Java 21, Spring Boot 4.2.0, Spring Security, Spring Data JPA / Hibernate, Bean Validation, JJWT `0.12.6`
- **Database**: MySQL 8+ (runtime), H2 (automated test profile)

---

## Folder Structure

```text
Niyutam-task/
├── .env.example
├── postman_collection.json
├── README.md
├── Backend/bussiness-details/
│   ├── pom.xml
│   └── src/
│       ├── main/java/com/niyutam/bussiness_details/
│       │   ├── config/          # DataInitializer (dev admin seed)
│       │   ├── controller/      # Auth, Business*, Document, Presentation, Verification, Admin
│       │   ├── dto/             # Validated request/response DTO records
│       │   ├── entity/          # JPA entities mapped to MySQL tables
│       │   ├── enums/           # Role, ApplicationStatus, DocumentCategory
│       │   ├── exception/       # GlobalExceptionHandler & custom exceptions
│       │   ├── mapper/          # ApplicationMapper
│       │   ├── repository/      # Spring Data JPA repositories
│       │   ├── security/        # JwtService, JwtAuthenticationFilter, SecurityConfig
│       │   └── service/         # Business logic & file storage services
│       └── test/
└── Frontend/bussiness/
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── components/          # ProgressHeader, VerificationSteps, BottomNavigation, modals, layout
        ├── context/             # AuthContext, RegistrationContext
        ├── pages/               # auth/, onboarding/, admin/, BusinessDetailsPage.jsx
        ├── routes/              # ProtectedRoute, AdminRoute
        ├── services/            # api.js (Axios + JWT interceptor), authService.js, businessService.js
        └── utils/               # countriesData.js (countries, states, cities, step metadata)
```

---

## MySQL Database Schema

Tables generated via JPA/Hibernate (`spring.jpa.hibernate.ddl-auto=update`):

- `users` (`id`, `email` unique, `password_hash`, `full_name`, `role`, `enabled`, `created_at`, `updated_at`)
- `verification_applications` (`id`, `user_id` unique FK, `status`, `current_step`, `terms_accepted`, `declaration_name`, `submitted_at`, `reviewed_at`, `reviewed_by_email`, `admin_remarks`, timestamps)
- `application_completed_steps` (`application_id` FK, `step_id`)
- `business_profiles` (`id`, `application_id` unique FK, personal & address fields)
- `business_details` (`id`, `application_id` unique FK, `country`, `registration_number`, `issuing_authority`)
- `business_ownerships` (`id`, `application_id` unique FK, entity & tax fields)
- `beneficial_owners` (`id`, `ownership_id` FK, owner details & ownership %)
- `business_representatives` (`id`, `application_id` unique FK, representative & ID details)
- `business_locations` (`id`, `application_id` FK, location fields, `is_primary`)
- `business_documents` (`id`, `application_id` FK, `category`, `original_filename`, `stored_filename`, `content_type`, `file_size`, `storage_path`, `notes`)
- `listing_details` (`id`, `application_id` unique FK, offerings & capacity)
- `account_details` (`id`, `application_id` unique FK, payout & trading terms)
- `business_stories` (`id`, `application_id` unique FK, headline, story, highlights)
- `business_certificates` (`id`, `application_id` FK, certificate/licence details)
- `verification_history` (`id`, `application_id` FK, `from_status`, `to_status`, `actor_email`, `actor_role`, `remarks`, timestamps)

---

## REST API Endpoints

| Module | Method & Path | Access |
|---|---|---|
| Auth | `POST /api/auth/register`, `POST /api/auth/login`, `GET /api/auth/me` | Public (`register`, `login`) / Authenticated (`me`) |
| Profile | `GET /api/business/profile`, `PUT /api/business/profile` | Authenticated |
| Business Details | `GET /api/business/details`, `POST /api/business/details`, `PUT /api/business/details` | Authenticated |
| Ownership | `GET /api/business/ownership`, `PUT /api/business/ownership` | Authenticated |
| Representative | `GET /api/business/representative`, `PUT /api/business/representative` | Authenticated |
| Locations | `GET`, `POST /api/business/locations`, `PUT`, `DELETE /api/business/locations/{id}` | Authenticated |
| Documents | `GET /api/documents`, `POST /api/documents/upload`, `GET /api/documents/{id}/download`, `DELETE /api/documents/{id}` | Owner or `ADMIN` (download) |
| Listing Details | `GET /api/business/listing-details`, `PUT /api/business/listing-details` | Authenticated |
| Account Details | `GET /api/business/account-details`, `PUT /api/business/account-details` | Authenticated |
| Presentation | `GET /api/business/presentation`, `PUT /api/business/presentation` | Authenticated |
| Verification | `GET /api/verification/status`, `PUT /api/verification/progress`, `GET /api/verification/summary`, `POST /api/verification/submit` | Authenticated |
| Admin | `GET /api/admin/applications`, `GET /api/admin/applications/{id}`, `POST .../review`, `.../approve`, `.../reject` | `ADMIN` only |

---

## Setup & Running Locally

### 1. MySQL Setup
Ensure MySQL Server is running on `localhost:3306`. The JDBC URL in `application.properties` includes `createDatabaseIfNotExist=true` for database `niyutam_task`.
Set environment variables from `.env.example` (never commit real secrets).

### 2. Run Spring Boot Backend
```bash
cd Backend/bussiness-details
mvn spring-boot:run
```
For automated integration tests (uses H2 in MySQL mode):
```bash
mvn test
```

### 3. Run React Frontend
```bash
cd Frontend/bussiness
npm install
npm run dev
```
Open `http://localhost:5173`. Vite proxies `/api` requests to `http://localhost:8080`.

### 4. Postman Testing
Import `postman_collection.json` into Postman, run `Auth - Register Business User` (or `Auth - Login Admin` with `SEED_ADMIN_EMAIL` / `SEED_ADMIN_PASSWORD`), and set `{{userToken}}` / `{{adminToken}}` to exercise every protected endpoint.
#   t a s k  
 