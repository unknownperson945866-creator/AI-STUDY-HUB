# AI STUDY HUB

Mobile-first student learning platform starter.

## Included
- Supabase email/password registration and login
- Private student profiles and preferences
- AI question-paper generation API (server-side AI key)
- Class, board, exam, subject, topic, difficulty and question-count settings
- Per-question countdown timer
- Save generated papers to a private account
- Daily study-task checklist and dark/light theme

## Setup
1. Install Node.js 20+.
2. Create a Supabase project and run `supabase/schema.sql` in its SQL Editor.
3. Copy `client/.env.example` to `client/.env.local`; add the Supabase URL and anon key.
4. Copy `server/.env.example` to `server/.env`; add Supabase URL, service-role key and AI provider API key.
5. Run `npm install` and then `npm run dev` from the repository root.

Never commit `.env` files. Never expose the Supabase service-role key or AI key in browser code. Configure email confirmation and recovery before public launch. Add rate limits, abuse protection, privacy policy, monitoring and backups before production deployment.

## Status
Initial source code has been committed. It has not yet been built, end-to-end tested, or deployed. AI generation requires a configured server-side API key; provider usage may have costs and free-tier limits.
