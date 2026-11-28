# AI STUDY HUB

A mobile-first AI learning platform for school students and competitive-exam preparation.

## Planned modules
- Student registration, login and private profiles
- Class, board, subject and exam preferences
- AI-generated practice papers and mock tests
- Configurable per-question timers and whole-paper timers
- Daily study tasks, revision and progress tracking
- Saved papers and quiz history
- Dark and light themes

## Initial stack
- React + Vite + TypeScript + Tailwind CSS
- Node.js + Express API
- Supabase Auth + PostgreSQL with Row Level Security
- Server-side AI provider integration

## Security notes
Never commit `.env` files, AI provider keys, or Supabase service-role keys. Keep secrets only in server environment variables. Student profiles and saved papers must be protected by per-user Row Level Security.

## Project status
Starter source is being added. Deployment and end-to-end testing are not yet complete.
