<<<<<<< HEAD
# Hackathon Showcase Gallery
=======
<<<<<<< HEAD
Keep in mind the .env.example file is a blueprint for dev 2 to fill in their local credentials, ensuring no leaks of passwords on GitHub hehe.

## auth.js file in the middleware folder
-Route Protection: Developer 2 can import and attach this middleware to protected API endpoints (POST /api/projects or POST /api/projects/:id/vote) to block unauthorized traffic.  

-User Context: Decoding the JWT attaches req.user (containing user id and role) directly to incoming HTTP requests, enabling Developer 2 to record who cast each vote or submitted each project.  

## auth.js file in the routes folder
- Secure Password Storage: bcryptjs hashes raw passwords with salt rounds prior to persistence in MySQL, preventing plain-text password storage.  

- Stateless Auth Tokens: Successfully authenticating issues a 24-hour signed JSON Web Token (JWT). Developer 1 can store this token in frontend state or localStorage, and Developer 2 can verify it across protected endpoints. 

 + Complete Day 1 Hand-Off: With database connectivity, seed data, JWT middleware, and authentication routes established, Developer 2 can mount routes/auth.js into Express (app.use('/api/auth', authRoutes)) and begin building project submission and voting endpoints. 
=======
# ShowCase Gallery
>>>>>>> origin/main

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
- Account registration and login with hashed passwords and JWT authentication.
- Google and GitHub OAuth sign-in when provider credentials are configured.
- Password reset routes.
- Profile photo upload, biography, GitHub and portfolio links.
- Separate **Full Name** and **Display Name** fields. Full Name is the account holder's name; Display Name is the public-facing name used in the navbar and profile.
- Profile privacy preferences for showing an email address and public projects.
- A personal **My Projects** page that lists submissions belonging to the signed-in user.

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
GITHUB_CLIENT_ID=
GITHUB_CLIENT_SECRET=
```

OAuth credentials are optional for local email/password development. Configure the provider callback URLs to point to `/api/auth/google/callback` and `/api/auth/github/callback` on the backend.

### 3. Prepare the database
Create the MySQL database and the base tables used by the application (`users`, `projects`, and `votes`). Apply the schema update in `database/migrations/20261130_profile_and_project_ownership.sql` to add profile fields, project technology/tagline fields and project ownership. Run the migration once against the correct database before using the updated profile and My Projects features.

The migration expects a MySQL version that supports `ADD COLUMN IF NOT EXISTS` (MySQL 8.0.29+). On an older version, check `INFORMATION_SCHEMA.COLUMNS` and add missing columns manually. The `idx_projects_user_id` index should only be created once.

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
| GET | `/api/auth/me` | Return the authenticated account | Authenticated |
| GET | `/api/auth/profile` | Load profile details | Authenticated |
| PATCH | `/api/auth/profile` | Update profile and upload avatar | Authenticated |
| GET | `/api/projects` | List public projects | Public |
| GET | `/api/projects/:id` | View a project | Public |
| GET | `/api/projects/my-projects` | List the signed-in user's projects | Authenticated |
| POST | `/api/projects` | Submit a project | Authenticated |
| PUT | `/api/projects/:id` | Update an owned project | Authenticated + owner |
| DELETE | `/api/projects/:id` | Delete an owned project | Authenticated + owner |
| POST | `/api/projects/:id/vote` | Rate a project | Authenticated |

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
>>>>>>> 3d42156868fe9becd21f4348e4f5515f4d6b8990
