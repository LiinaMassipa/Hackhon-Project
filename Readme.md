
# Hackathon Showcase Gallery

Keep in mind the `.env.example` file is a blueprint for developers to fill in their local credentials, ensuring no passwords or private credentials are exposed on GitHub.

## `auth.js` file in the middleware folder

- **Route Protection:** The authentication middleware can be imported and attached to protected API endpoints (such as `POST /api/projects` or `POST /api/projects/:id/ratings`) to block unauthorized requests.
- **User Context:** Decoding the JWT attaches `req.user` (containing the user ID and role) directly to incoming HTTP requests. This allows developers to identify who submitted each project or submit each star rating.

## `auth.js` file in the routes folder

- **Secure Password Storage:** `bcryptjs` hashes passwords with salt rounds before they are stored in MySQL, preventing plain-text password storage.
- **Stateless Authentication Tokens:** Successful authentication issues a signed 24-hour JSON Web Token (JWT). The frontend can store this token and send it with requests to protected backend endpoints.

## Project overview


Hackathon Showcase Gallery is a full-stack project showcase platform built for the Code Blossom hackathon. It gives developers and teams a place to publish projects, discover other submissions, explore the technologies used to build them, and rate projects shared by the community.

## Project goals

- Give developers a central gallery for presenting completed projects.
- Make project discovery easier through categories, search, technology tags and rankings.
- Let registered users submit projects with descriptions, images, GitHub repositories and live demo links.
- Provide personal profiles where users can manage their public identity and revisit their own submissions.
- Support secure account access through email/password authentication and configured Google/GitHub OAuth sign-in.

## Main features

### Public experience
- Home page introducing the showcase.
- Project gallery with project cards, category filtering, search and sorting.
- Project detail pages showing the project description, team, category, image, technology tags, GitHub link and live demo.
- Project ratings and leaderboard/rankings.

### User accounts
- Account registration with password confirmation, password visibility controls, hashed passwords, email verification and JWT authentication.
- Password changes require a single-use email confirmation link.
- User search and project team selection show email labels only when the account owner has enabled email visibility.
- Project details link to the display-name profiles of all listed developers.
- Google and GitHub OAuth sign-in when provider credentials are configured.
- Password reset routes.
- Profile photo upload, biography, GitHub and portfolio links.
- A single **Display Name** field is used during signup and profile editing. The legacy database `name` column is kept synchronized for compatibility.
- Profile privacy preferences for showing an email address and public projects.
- A personal **My Projects** page that lists projects owned by or shared with the signed-in user without duplicate rows.
- Homepage metrics are calculated across the database; featured projects are ordered by average star rating, then number of ratings, then newest submission.

### Project submissions
- Authenticated users can submit a project with a title, tagline, description, team, category, image, technology stack and optional links.
- Project technology tags are stored as JSON text in the `projects.tech` column and displayed on project cards and project detail pages.
- New submissions are linked to the submitting account through `projects.user_id`. Users can only edit or delete projects they own.

## Technology stack

| Layer | Technologies |
|---|---|
| Frontend | React 18, Vite, React Router, Bootstrap 5, Bootstrap Icons |
| Backend | Node.js, Express |
| Database | MySQL with `mysql2/promise` |
| Authentication | JSON Web Tokens (JWT), bcryptjs, Google/GitHub OAuth 2.0 |
| File uploads | Multer; uploaded files served from `/uploads` |
| Email | Nodemailer (used by email-related flows) |

## Repository structure

```text
Hackhon-Project/
├── backend/
│   ├── server.js             # Express application entry point
│   └── uploads/              # Uploaded project and profile images
├── frontend/
│   ├── src/
│   │   ├── api/              # Frontend API wrapper
│   │   ├── components/       # Shared UI components
│   │   └── pages/            # Route-level React pages
│   └── vite.config.js        # Vite dev server and API/upload proxies
├── controllers/              # Project controller logic
├── database/
│   └── migrations/           # SQL schema updates
├── middleware/               # JWT and upload middleware
├── routes/                   # Express API routes
├── utils/                    # Shared utilities (including mailer)
├── db.js                     # MySQL connection pool
└── Readme.md
```

## Getting started

### Requirements
- Node.js 20 or a compatible current LTS release.
- MySQL server and a database for the application.
- npm.

### 1. Install dependencies
Run from the repository root:

```bash
npm install
```

### 2. Configure environment variables
Create a `.env` file in the repository root. Do not commit `.env`; it contains private credentials. Use `.env.example` as a template if present. Typical settings include:

```env
PORT=5000
DB_HOST=localhost
DB_USER=your_mysql_user
DB_PASSWORD=your_mysql_password
DB_NAME=showcase_gallery
DB_PORT=3306
JWT_SECRET=replace_with_a_long_random_secret
FRONTEND_URL=http://localhost:5173
BACKEND_URL=http://localhost:5000
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
SMTP_HOST=
SMTP_PORT=587
SMTP_USER=
SMTP_PASS=
MAIL_FROM=
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

OAuth credentials are optional for local email/password development. Configure the provider callback URLs to point to `/api/auth/google/callback` and `/api/auth/github/callback` on the backend.

### 3. Prepare the database
Create the MySQL database and the base tables used by the application (`users`, `projects`, and the existing rating-storage table (`votes`)). Apply the migrations in `database/migrations/` to add profile fields, project technology/tagline fields, project ownership, team membership and email verification. The backend also checks for the required columns and token table at startup.

The backend startup check is designed to add missing columns and create supporting tables safely. If you apply SQL migrations manually, run each non-idempotent migration only once. The email-verification migration checks for its column before adding it.

### 4. Start the application
From the repository root, run the backend and frontend in separate terminals:

```bash
# Terminal 1
node backend/server.js

# Terminal 2
cd frontend
npm run dev
```

Open `http://localhost:5173`. The Vite development server proxies `/api` and `/uploads` requests to `http://localhost:5000`.

## Important API routes

| Method | Endpoint | Purpose | Access |
|---|---|---|---|
| POST | `/api/auth/register` | Register an account | Public |
| POST | `/api/auth/login` | Sign in with email and password | Public |
| POST | `/api/auth/verify-email` | Verify signup email or confirm a password change | Public (single-use token) |
| GET | `/api/auth/me` | Return the authenticated account | Authenticated |
| GET | `/api/auth/profile` | Load profile details | Authenticated |
| PATCH | `/api/auth/profile` | Update profile and upload avatar | Authenticated |
| GET | `/api/projects` | List public projects | Public |
| GET | `/api/projects/:id` | View a project | Public |
| GET | `/api/projects/my-projects` | List the signed-in user's projects | Authenticated |
| POST | `/api/projects` | Submit a project | Authenticated |
| PUT | `/api/projects/:id` | Update an owned project | Authenticated + owner |
| DELETE | `/api/projects/:id` | Delete an owned project | Authenticated + owner |
| POST | `/api/projects/:id/ratings` | Submit or update a 1–5 star rating | Authenticated |

Send the JWT as `Authorization: Bearer <token>` for protected API requests.

## Email address changes and account linking

The current account settings page intentionally does not allow an immediate email edit. An email address is often the login identifier and is used for password recovery and OAuth matching. If email changes are added, use a dedicated workflow: require recent re-authentication, store the new address as pending, send a single-use time-limited confirmation to the new address, notify the current address, and only update the primary email after successful verification. Avoid silently creating a second account when an OAuth provider returns an email that belongs to an existing user; link identities only after proving control of the existing account. See the OWASP Email Validation and Verification and Authentication Cheat Sheets.

## Image upload notes

Multer stores images under `backend/uploads/`, and Express serves that directory at `/uploads`. The database stores the relative path (for example `/uploads/filename.jpg`), not a temporary browser object URL. Browser object URLs are used only for local previews and are never saved as the permanent avatar URL.

## Security and collaboration notes

- Never commit `.env`, database passwords, OAuth secrets, or production JWT secrets.
- Use a unique, long `JWT_SECRET` outside local development.
- Passwords are hashed with bcryptjs; never store plain-text passwords.
- Keep the JWT middleware on all private routes.
- Project ownership is checked on update and delete operations.
- Validate uploaded image types and size limits before production deployment; consider cloud object storage for deployed environments rather than relying on a local filesystem.
- Run the SQL migration before deploying code that queries the added columns.
- Coordinate changes through feature branches and pull requests so team members can review database and API changes together.

## Previous hand-off notes

### `middleware/auth.js`
- Verifies the bearer JWT on protected API routes.
- Attaches the decoded account information to `req.user`, including the user ID.

### `routes/auth.js`
- Handles account registration and login.
- Uses bcryptjs to hash passwords before they are stored.
- Issues a signed JWT after successful authentication.

### `routes/projectRoutes.js` and `controllers/projectController.js`
- Expose project discovery, submission, voting and ranking endpoints.
- Associate new submissions with the authenticated user and enforce ownership for edits/deletions.

## Email security references
- OWASP, [Email Validation and Verification Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Email_Validation_and_Verification_Cheat_Sheet.html).
- OWASP, [Authentication Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html).
- OWASP, [Web Security Testing Guide: Email Address Verification](https://owasp.org/www-project-web-security-testing-guide/latest/4-Web_Application_Security_Testing/03-Identity_Management/05-Email_Address_Verification/).
