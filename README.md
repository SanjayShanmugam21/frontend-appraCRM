# Appra CRM Frontend

React.js + Vite + Bootstrap 5 frontend for the Appra CRM backend.

## Features

- **Admin Auth (`AuthContext` + `withAuthorization` HOC)**: JWT login, session persistence, Forgot Password 4-digit OTP modal (Nodemailer), automatic `401` logout/redirect.
- **Dashboard**: live KPI cards, today's & overdue follow-ups with quick Call / WhatsApp / Complete actions, pipeline stage breakdown, lead source breakdown, and recent activity feed.
- **Leads**: debounced search, stage/owner/source filters, sorting, server-side pagination, edit modal, archive confirmation, and mobile lead cards.
- **Add Lead**: validated creation form reusing `LeadForm`, loading active team members only.
- **Lead Details**: contact info, Call/WhatsApp/Email links, stage selector, notes history, follow-ups card, and chronological activity timeline.
- **Pipeline**: 6-stage Kanban board with drag-and-drop, accessible stage dropdown, live totals, and optimistic rollback on error.
- **Team Members**: add, edit, activate/deactivate assignees (Meena, Rahul, etc.) with active-lead guard.
- **Follow-ups**: tabbed Today / Overdue / Upcoming / Completed / All queues with schedule, edit, complete, and cancel actions.
- **Responsive Design**: desktop sidebar, slide-over tablet/mobile drawer, and fixed 5-tab mobile bottom navigation with central quick-add `+` button.

## Quick Start

```powershell
# Terminal 1 — Backend
cd d:\Appra_Technologies\appraCRM\backend
npm run dev

# Terminal 2 — Frontend
cd d:\Appra_Technologies\appraCRM\frontend
npm install
npm run dev
```

Open **http://localhost:5173** and sign in with your seeded Admin credentials from `backend/.env`.

## Environment Variables

See `.env.example`:

```env
VITE_API_BASE_URL=http://localhost:5000/api
```

## Build

```powershell
npm run build
npm run preview
```
