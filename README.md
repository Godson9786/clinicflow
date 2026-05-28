# ClinicFlow 🏥

Clinic management system for small homeopathic/ayurvedic clinics.

## Features
- **Token Registration** — Morning check-in with auto token numbers
- **Medicine Queue** — Afternoon/evening medicine tracking (new + repeat patients)
- **Patient Records** — Digital cards with full visit history
- **Dashboard** — Today's stats at a glance

## Setup

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Build for production
npm run build
```

## Deploy to Netlify
1. Push this repo to GitHub
2. Connect repo on netlify.com
3. Build command: `npm run build`
4. Publish directory: `dist`

## Tech Stack
- React + Vite
- CSS Modules
- localStorage (MVP) → Supabase (production)
- Netlify hosting

## Data Storage
MVP uses localStorage — all data stays in the browser on the same device.
When ready for multi-device / cloud: connect Supabase via `.env` file.
