# Tanvir Rahaman Pranto — Portfolio

A public portfolio plus a private admin dashboard at `/admin`, built with Next.js (App Router), TypeScript, PostgreSQL and Prisma.

## Features

**Public site:** hero, about, skills, projects (dialog and `/projects/<slug>` pages), live GitHub repositories (language filter, sort), education, experience and certificates (hidden while empty), contact form, resume download, sitemap, robots, canonical URLs, Open Graph/Twitter metadata and Person JSON-LD.

**Admin:** overview, profile, projects (screenshots, case studies, featured, visibility, order), GitHub (sync, feature/hide), skills and categories, education, experience, certificates, social links, contact messages, resume, website settings, password change, activity log.

## Architecture

```
app/            public pages, /resume, /api/contact, /files (local uploads)
app/admin/      login, dashboard pages, server actions (actions.ts)
components/     public UI; components/admin/ dashboard UI
lib/            db, auth, rate-limit, storage, github, content, resources, forms
prisma/         schema, migrations, seed
scripts/        create-admin
```

Most admin lists and forms are generated from `lib/resources.ts`. To add a field: add it to `prisma/schema.prisma`, create a migration, then add it there.

## Database schema

| Model | Purpose |
| --- | --- |
| `AdminUser`, `Session`, `RateLimit` | Sign-in, server-side sessions, throttling |
| `Profile`, `SiteSettings` | One row each |
| `Project` → `ProjectImage` | Projects and screenshots (cascade delete) |
| `SkillCategory` → `Skill` | Grouped skills (cascade delete) |
| `Education`, `Experience`, `Certificate`, `SocialLink` | Content lists |
| `ContactMessage`, `AdminActivityLog` | Inbox and audit trail |
| `GithubCache`, `GithubRepoSetting` | Synced repositories; featured/hidden flags |

## Run locally

Needs Node 20.19+ and a PostgreSQL database (local, Supabase or Neon).

```bash
npm install
cp .env.example .env        # set DATABASE_URL
npm run db:migrate          # create tables
npm run db:seed             # add your details and three projects
npm run admin:create        # uses ADMIN_EMAIL and ADMIN_PASSWORD from .env
npm run dev
```

Open http://localhost:3000 and http://localhost:3000/admin.

The seed only creates missing content, so it never overwrites admin edits. For schema changes during development use `npx prisma migrate dev --name <change>`.

## First admin account

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` (12–72 characters) in `.env`, run `npm run admin:create`, then delete the password from `.env`. Running it again with the same email resets the password. There is no public registration.

## First things to do in the dashboard

1. **Resume:** upload your PDF. The download buttons appear only after this.
2. **Projects:** add repository links, live URLs and screenshots.
3. **GitHub:** press “Sync now”, then choose featured or hidden repositories.
4. **Profile:** add a photo. Check that you want your phone numbers public.

## GitHub

Public repositories are read from the username in **Settings** (default `Tanvir-Rahaman-Pranto`). No token is needed. Results are cached in the database for one hour; if GitHub fails or rate-limits, the last good copy stays up and the dashboard shows the reason.

On shared hosting the anonymous limit (60 requests/hour per IP) can be used up by others. If so, create a fine-grained token with public repository read access and set `GITHUB_TOKEN`.

To link a project to its repository, sync, open the project and pick it under **Linked GitHub repository** (or type a GitHub URL).

## Deploy (Netlify or Vercel)

**Without Supabase:** use [Neon](https://neon.com) for the database and a **public** Vercel Blob store for files (Vercel hosting only). Put Neon's direct connection string in your local `.env` for migrations and its pooled one in Vercel. Copy the store's `BLOB_READ_WRITE_TOKEN` into `.env`, leave the `SUPABASE_*` variables empty, and skip steps 1 and 2.

1. **Database:** create a Postgres database. With Supabase use the *Session pooler* connection string and append `?uselibpqcompat=true&sslmode=require`.
2. **Storage:** in Supabase create a **public** bucket named `portfolio`. Set `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` (the secret/service key; server only).
3. **Tables and account:** with the production `DATABASE_URL` in your local `.env`, run `npm run db:migrate`, `npm run db:seed` and `npm run admin:create`.
4. **Host:** import the GitHub repository and set `DATABASE_URL`, `NEXT_PUBLIC_SITE_URL`, the Supabase variables and any optional ones. Do not add `ADMIN_PASSWORD`.
5. Deploy, sign in at `/admin`, and upload your files.

Files uploaded while testing locally stay on your computer; upload them again in production. Uploads are limited to 4 MB.

## Push to your own GitHub repository

`https://github.com/Tanvir-Rahaman-Pranto` is your profile, not a repository. Create a new **empty** repository (for example `portfolio`) at https://github.com/new, then:

```bash
git remote add origin https://github.com/Tanvir-Rahaman-Pranto/portfolio.git
git push -u origin main
```

Do not force-push over a repository that already has work in it.

## Security notes

- Passwords are bcrypt-hashed; sessions are random tokens stored hashed, in HttpOnly, SameSite=Strict cookies (Secure in production).
- Every admin page and server action checks the session. Next.js rejects cross-origin server actions.
- Login and contact form are rate limited. Uploads are checked by content and images re-encoded.
- Row level security is enabled so Supabase's data API cannot read the tables.
