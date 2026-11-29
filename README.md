# Campus Jobs — On-Campus Part-Time Work Portal

A production-ready full-stack web application connecting university students seeking flexible, part-time on-campus work with academic departments, research labs, and campus facilities looking to recruit student assistants.

Built with **React 18**, **Vite**, **Tailwind CSS**, **Recharts**, **Lucide Icons**, and **Supabase** (PostgreSQL, Row Level Security, Auth, and Realtime).

---

## Key Features

### Employer / Department Supervisor
- **Job Posting Management** — Create, edit, close, and delete campus job listings with detailed descriptions, hourly pay, weekly hours, working days, shift timings, opening caps, deadlines, and skill tags.
- **Candidate Pipeline** — Review applicant submissions (including phone number, contact email, cover note, and uploaded CV) and progress candidates across stages: *Applied -> Shortlisted -> Confirmed -> Rejected*.
- **Opening Capacity Enforcement** — Database-level and UI guards prevent confirming more hires than available openings.
- **Hired Staff Management** — Dedicated page to view all confirmed student employees across your postings, with the ability to terminate assignments when needed.
- **Timesheet Review** — Approve or reject student work-shift submissions with optional supervisor feedback notes.
- **Employer Dashboard** — Real-time stats on active postings, applicant counts, pending timesheets, approved hours, and a bar chart of applicant distributions per role.

### Student Worker
- **Job Board with Search & Filters** — Instant text search by title/keywords and filtering by department, hourly pay range, and maximum weekly hours.
- **Job Detail & Application** — Inspect job responsibilities, shift timings, and required skills; apply with phone number, working email, cover note, and CV upload. Duplicate applications are blocked at the database level.
- **Reapplication Restriction** — Once rejected or terminated from a role, students cannot re-apply to the same job posting, enforced by both UI and database trigger.
- **Application Tracker** — Visual step-tracker following application state: *Applied -> Shortlisted -> Confirmed / Rejected*.
- **Timesheet Logging** — Log shift start/end times, hours worked, and task descriptions for confirmed positions.
- **Monthly Earnings Summary** — Interactive month picker, automatic earnings calculation from supervisor-approved hours, per-job breakdown table, Recharts bar chart, and CSV export.
- **Student Dashboard** — At-a-glance view of application statuses (pie chart), approved hours, month-to-date earnings, and upcoming deadlines.

### Shared
- **Supabase Authentication** — Secure email/password signup and login with role selection (`student` vs `employer`), email verification on registration, and password reset via email (`/reset-password`).
- **Real-Time Notifications** — Instant in-app alerts triggered automatically on application status changes and timesheet approvals/rejections, with an unread badge counter.
- **Role-Based Protected Routing** — Strict authorization guards protecting student and employer routes with automatic redirection.
- **Profile Management** — Update contact info, department or course/specialization, student ID, availability, and skill tags.
- **Responsive Design** — Optimized from mobile (360px) to desktop with accessible focus states, toast feedback, and modal dialogs.

---

## Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 18 (Vite SPA), React Router v7 |
| Styling | Tailwind CSS, PostCSS, Autoprefixer |
| UI & Charts | Lucide React, Recharts (Bar & Pie), React Hot Toast |
| Backend & DB | Supabase (PostgreSQL 15+) |
| Security | PostgreSQL Row Level Security (RLS), Foreign Key cascades, DB Triggers |

---

## Database Schema

The relational PostgreSQL schema is defined in [`supabase/schema.sql`](supabase/schema.sql):

| Table / Function | Purpose |
|---|---|
| `profiles` | Extends `auth.users` with `role`, `full_name`, `student_id`, `department`, `phone`, `skills`, and `availability`. Auto-populated via auth trigger on signup. |
| `jobs` | Employer job postings with `hourly_pay`, `hours_per_week`, `days_per_week`, `working_days`, `shift_timings`, `openings`, `deadline`, and `status`. |
| `applications` | Student applications with `UNIQUE(job_id, student_id)`, contact details, CV metadata, and status tracking. Reapply-after-rejection blocked by trigger. |
| `timesheets` | Student shift records with `start_time`, `end_time`, `hours`, and supervisor approval states (`pending`, `approved`, `rejected`). |
| `notifications` | In-app notifications with Supabase Realtime publication. |
| `monthly_earnings()` | Stored procedure aggregating approved timesheet hours and earnings. |

---

## Getting Started

### Prerequisites
- **Node.js** v18+ and **npm**
- A [Supabase](https://supabase.com) project

### 1. Supabase Setup
1. Create a new project in the [Supabase Dashboard](https://app.supabase.com).
2. Open the **SQL Editor** and run [`supabase/schema.sql`](supabase/schema.sql) to create all tables, triggers, functions, and RLS policies.
3. Under **Authentication -> Providers -> Email**, ensure email authentication and **Confirm email** are enabled so new users verify their email before signing in.
4. Under **Authentication -> URL Configuration**, add your Site URL and Redirect URLs (e.g. `http://localhost:5173/login`, `http://localhost:5173/reset-password`, and your production URLs).
5. Copy your **Project URL** and **Anon Key** from **Settings -> API**.

### 2. Local Installation

```bash
# Install dependencies
npm install

# Create your environment file
cp .env.example .env

# Add your Supabase credentials to .env:
#   VITE_SUPABASE_URL=https://your-project.supabase.co
#   VITE_SUPABASE_ANON_KEY=eyJhbGciOi...

# Start the development server
npm run dev
```

Open `http://localhost:5173` in your browser.

---

## Production Deployment

### Vercel
1. Push the repository to GitHub / GitLab / Bitbucket.
2. Import the repository at [vercel.com/new](https://vercel.com/new).
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Environment Variables**.
4. Deploy. The included `vercel.json` handles SPA routing.
5. Add your Vercel production URLs (`/login`, `/reset-password`) to Supabase **Authentication -> URL Configuration -> Redirect URLs**.

### Netlify
1. Connect the repository at [netlify.com](https://netlify.com).
2. Set Build command to `npm run build` and Publish directory to `dist`.
3. Add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` under **Site configuration -> Environment variables**.
4. The included `public/_redirects` handles SPA client-side routing.

---

## Project Structure

```text
Campus Jobs/
├── public/                 # SPA redirect rules (_redirects)
├── src/
│   ├── components/         # Reusable UI components
│   │   ├── applications/   # ApplicationCard
│   │   ├── auth/           # ProtectedRoute
│   │   ├── jobs/           # JobCard, JobFilters, JobForm
│   │   ├── layout/         # Layout, Navbar
│   │   ├── notifications/  # NotificationPanel
│   │   ├── timesheets/     # TimesheetCard, TimesheetForm
│   │   └── ui/             # Badge, EmptyState, ErrorMessage, LoadingSpinner, Modal
│   ├── context/            # AuthContext (Supabase auth provider)
│   ├── hooks/              # useApplications, useJobs, useNotifications, useTimesheets
│   ├── lib/                # Supabase client initialization
│   ├── pages/              # Route-level page components
│   │   ├── auth/           # LoginPage, RegisterPage, ResetPasswordPage
│   │   ├── employer/       # Dashboard, MyJobs, PostJob, EditJob, Applicants, HiredStaff, Timesheets
│   │   ├── shared/         # Profile, Notifications
│   │   └── student/        # Dashboard, BrowseJobs, JobDetail, MyApplications, Timesheets, Earnings
│   ├── utils/              # Helper functions
│   ├── App.jsx             # Route definitions
│   ├── main.jsx            # App entry point
│   └── index.css           # Tailwind CSS imports
├── supabase/
│   └── schema.sql          # Full database schema, triggers, and RLS policies
├── .env.example            # Environment variable template
├── vercel.json             # Vercel SPA rewrite rules
├── tailwind.config.js
├── postcss.config.js
├── vite.config.js
└── package.json
```

---

## License

MIT License. Built for university campus communities.
