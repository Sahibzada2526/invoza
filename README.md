# Invoza

Create. Send. Get Paid.

Complete invoice application with Express + MongoDB backend and Next.js + React + Tailwind frontend.

## Project Structure

```
invoza/
├── backend/          # Express + MongoDB API
│   ├── src/
│   │   ├── models/       # User, Invoice models
│   │   ├── middleware/   # Auth middleware
│   │   ├── routes/       # Auth, invoices, trash, dashboard, health
│   │   └── server.js     # Express app entry
│   ├── docs/API.md       # Full API documentation
│   ├── .env.example      # Required env vars (no values)
│   ├── .env              # Fill MONGODB_URI and JWT_SECRET
│   └── package.json
├── frontend/         # Next.js + React + Tailwind
│   ├── app/              # Pages (dashboard, invoices, trash, settings, create-invoice, login, signup)
│   ├── components/       # UI components (Sidebar, SignaturePad, ThemeProvider)
│   ├── lib/              # Auth context, API client
│   ├── .env.example      # NEXT_PUBLIC_API_URL
│   ├── .env.local        # Set your backend URL
│   └── package.json
└── README.md
```

## Prerequisites

- Node.js 18+
- MongoDB (local or Atlas)
- npm

## Backend Setup

```bash
cd backend
npm install
```

Create `.env` from `.env.example` and fill in:

```env
PORT=5000
MONGODB_URI=your_mongodb_connection_string
JWT_SECRET=your_jwt_secret
```

Run:

```bash
npm run dev    # development with nodemon
npm start      # production
```

Backend runs on `http://localhost:5000`

## Frontend Setup

```bash
cd frontend
npm install
```

`.env.local` is already configured with:

```
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Run:

```bash
npm run dev    # development
npm run build  # production build
npm start      # production server
```

Frontend runs on `http://localhost:3000`

## Features

- **Authentication**: Register, login, JWT tokens, password hashing
- **Dashboard**: Total invoices, this month total, pending amount (Published only), recent invoices
- **Invoice Creation**: 4-step flow (template → details → customize → preview/publish)
- **Templates**: Modern, Minimal, Bold — same data renders in all three
- **Customization**: Accent color, font, logo upload, signature (type or draw)
- **PDF Download**: Client-side PDF generation (A4, filename = invoice number, sharp signature)
- **Invoice Management**: Status changes (Draft/Published/Paid), trash, restore, permanent delete
- **Settings**: Light/dark theme, accent color, CSS variables, Save + Reset to defaults
- **Persistence**: All data in MongoDB, survives page refresh and server restart

## API Endpoints

See `backend/docs/API.md` for complete documentation.

### Health
- `GET /api/health` — returns `{ success: true, status: "ready" }` when MongoDB connected

### Auth
- `POST /api/auth/register` — fullName, email, password, confirmPassword
- `POST /api/auth/login` — email, password
- `GET /api/auth/me` — protected, returns user + theme + accent
- `PATCH /api/auth/appearance` — protected, theme (light/dark), accentColor

### Invoices
- `GET /api/invoices` — list non-trash invoices
- `POST /api/invoices` — create
- `GET /api/invoices/:id` — get one
- `PUT /api/invoices/:id` — update
- `PATCH /api/invoices/:id/status` — change status
- `POST /api/invoices/:id/trash` — move to trash

### Trash
- `GET /api/trash` — list trashed
- `POST /api/trash/:id/restore` — restore
- `DELETE /api/trash/:id` — permanent delete

### Dashboard
- `GET /api/dashboard` — totals, pending, recent

## Testing Checklist

1. Start MongoDB
2. Fill `backend/.env` with `MONGODB_URI` and `JWT_SECRET`
3. Run backend: `cd backend && npm run dev`
4. Run frontend: `cd frontend && npm run dev`
5. Visit `http://localhost:3000`
6. Test: Sign up → Log in → Dashboard → Create invoice (all 3 templates) → Type signature → Draw signature → Download PDF (sharp signature) → Status changes (Draft→Published→Paid) → Move to trash → Restore → Permanent delete → Settings (save appearance, reset)

## Security

- Passwords hashed with bcrypt
- JWT tokens for auth
- All invoice/trash/dashboard/appearance routes protected
- Users only see their own invoices
- `.env` files in `.gitignore` — never committed