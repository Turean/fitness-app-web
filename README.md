# REzurge Web

The frontend for REzurge, a gym workout tracker built to be used mid-workout on a phone: start a session, log sets, and see what you lifted last time.

## Tech Stack

- **Next.js 16** (App Router, Cache Components) + **React 19**
- **TypeScript**
- **Tailwind CSS v4** + **shadcn/ui**

The browser only talks to the Next.js server, which calls the [REzurge API](https://github.com/Turean/fitness-app-api). The auth token stays in an httpOnly cookie.

## Getting Started

Start the API first; its README has the steps. Then:

```bash
npm install
cp .env.example .env.local   # API_URL, http://localhost:8800 by default
npm run dev                  # http://localhost:3000
```

## Scripts

| Command | Does |
|---|---|
| `npm run dev` | Development server |
| `npm run build` | Production build |
| `npm start` | Serves the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | Generates route types, then runs `tsc` |

## Project Structure

```
app/          # pages, and Server Actions in app/actions/
components/   # shared components; components/ui/ is shadcn/ui
lib/          # API client, types, formatting, small helpers
proxy.ts      # redirects signed-out visitors to /login
```

## Documentation

Pages, API calls, auth, design patterns and build status are in **[SPEC.md](./SPEC.md)**.
