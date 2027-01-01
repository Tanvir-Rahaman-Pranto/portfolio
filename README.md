# Tanvir Rahaman Pranto — Developer Portfolio

A dynamic portfolio with a private admin dashboard and GitHub integration. All content is stored in a database, so it can be updated without editing code.

**Live site:** https://tanvir-rahaman-pranto-portfolio.vercel.app

## Features

### Public website
- Hero, about, skills, projects, GitHub, education and contact sections
- Experience and certificate sections that appear once they have entries
- Project details in a dialog and on dedicated pages
- Public GitHub repositories with language filtering and sorting
- Contact form with optional email notifications
- Resume download
- Responsive dark design with animated transitions
- Sitemap, robots.txt, Open Graph metadata and structured data

### Admin dashboard (`/admin`)
- Manage profile, projects, screenshots, skills, education, experience, certificates and social links
- Reorder, feature and hide content
- Sync GitHub repositories and choose which to feature or hide
- Read contact messages
- Upload a resume and images
- Change site title, SEO details, accent colour and favicon

## Tech stack

| Area | Technology |
| --- | --- |
| Framework | Next.js (App Router), React, TypeScript |
| Database | PostgreSQL (Neon) with Prisma ORM |
| File storage | Vercel Blob (Supabase Storage also supported) |
| Email | EmailJS |
| Animation and icons | Framer Motion, Lucide, React Icons |
| Hosting | Vercel |

## Project structure

```
app/            Public pages and API routes
app/admin/      Login, dashboard pages and server actions
components/     Public and admin UI components
lib/            Database, authentication, storage and GitHub logic
prisma/         Schema, migrations and seed data
scripts/        Admin account setup
```

## Getting started

### Requirements
- Node.js 20.19 or newer
- A PostgreSQL database

### Installation

```bash
git clone https://github.com/Tanvir-Rahaman-Pranto/portfolio.git
cd portfolio
npm install
cp .env.example .env
```

Set the values in `.env`, then run:

```bash
npm run db:migrate     # create the tables
npm run db:seed        # add the starting content
npm run admin:create   # create the admin account
npm run dev
```

The site runs at http://localhost:3000 and the dashboard at http://localhost:3000/admin.

Remove `ADMIN_PASSWORD` from `.env` after creating the account. Running `admin:create` again with the same email resets the password.

## Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection string |
| `NEXT_PUBLIC_SITE_URL` | In production | Public address, without a trailing slash |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Setup only | Used by `admin:create` (12+ character password) |
| `BLOB_READ_WRITE_TOKEN` | For uploads on Vercel | Added when a Blob store is connected |
| `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `SUPABASE_STORAGE_BUCKET` | Alternative storage | Takes priority over Vercel Blob if set |
| `GITHUB_TOKEN` | Optional | Raises the GitHub API rate limit |
| `NEXT_PUBLIC_EMAILJS_SERVICE_ID`, `NEXT_PUBLIC_EMAILJS_TEMPLATE_ID`, `NEXT_PUBLIC_EMAILJS_PUBLIC_KEY` | Optional | Email notifications from the contact form |
| `DATABASE_CA_CERT` | Optional | For databases with a private certificate authority |

Never commit `.env`.

## Deployment (Vercel)

1. Import the repository into Vercel.
2. Add `DATABASE_URL` (Neon's pooled connection string).
3. Create a **public** Blob store and connect it to the project.
4. Set `NEXT_PUBLIC_SITE_URL` and any optional variables.
5. Choose a function region close to the database, then redeploy.

Run migrations from your own computer using the direct (non-pooled) connection string. Pushing to `main` deploys code changes automatically, but does not apply database migrations.

## GitHub integration

Public repositories are read from the username set in **Admin → Settings**. Results are cached for one hour, and the last successful copy is shown if GitHub is unavailable.

## Security

- Passwords hashed with bcrypt
- Server-side sessions in HTTP-only, SameSite cookies
- Authorization checks on every admin action
- Rate limiting on login and the contact form
- Uploads validated by file content, with images re-encoded
- Row level security enabled on database tables

## Author

**Tanvir Rahaman Pranto**
Computer Science & Engineering, United International University

- GitHub: [Tanvir-Rahaman-Pranto](https://github.com/Tanvir-Rahaman-Pranto)
- LinkedIn: [tanvir-rahaman-pranto](https://linkedin.com/in/tanvir-rahaman-pranto-006995457)
