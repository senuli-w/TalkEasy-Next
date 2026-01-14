# TalkEasy (Next.js MERN PWA)

Mobile-first English learning app (Learn / Talk / Profile) using the FluentFlow/TalkEasy UI style.

## Features

- PWA install (Android prompt + iOS instructions)
- Learn tab: Duolingo-style lesson path
- Talk tab: voice/text chat UI (STT + TTS via Web Speech API)
- Profile tab: register/login (JWT cookie) + stats
- MongoDB-backed unit/lesson CRUD + seed demo content

## Local setup

```bash
cd talkeasy-next
cp .env.example .env.local
npm i
npm run dev
```

### Seed demo lessons

- Open Profile tab
- Click **Seed demo lessons**

(Or POST `http://localhost:3000/api/seed` in dev.)

## Admin / CRUD

- The first account you register becomes `admin` automatically.
- Admins can manage units/lessons in the Profile tab.

## Deployment

### Vercel (recommended)

- Import the repo
- Set env vars in Vercel Project Settings:
	- `MONGODB_URI`
	- `JWT_SECRET`
	- (optional) `OPENROUTER_API_KEY`
	- (optional) `SEED_SECRET`

### Firebase

Firebase can host Next.js via functions or framework support. If you want Firebase Hosting, tell me whether you prefer:

- Firebase web frameworks (recommended), or
- Hosting + Cloud Functions

and I’ll add the exact `firebase.json` + deploy scripts.
