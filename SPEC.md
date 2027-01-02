# REzurge Web — Specification

Frontend for the REzurge fitness tracker. Next.js 16 (App Router) + React 19 + TypeScript + Tailwind CSS v4 + shadcn/ui.

A separate repo from the API (`../api`). It is built to be used **mid-workout on a phone**: one hand, between sets, often on a bad connection. Every screen decision below follows from that.

---

## Architecture

The browser never talks to the Express API. The Next.js server sits in between.

```
Browser ──── cookie (httpOnly) ────▶ Next.js server ──── Authorization: Bearer ────▶ Express API
                                     Server Components (reads)                       :8800
                                     Server Actions   (writes)
```

- **Reads** happen in Server Components, which call the API server-to-server and render HTML.
- **Writes** happen in Server Actions, called from `<form action={...}>`. After a write, the action either `redirect`s to the next screen or calls `refresh()` from `next/cache` to re-render the current page. Not `revalidatePath`: that clears cached data, and nothing here is cached — every API call is `no-store`.
- **The JWT lives in an httpOnly cookie** named `token`. Browser JavaScript can't read it, so an XSS bug can't steal it.
- **No CORS.** Because every API call is server-to-server, the API's `cors` package stays unmounted, and `API_URL` is a server-only variable with no `NEXT_PUBLIC_` prefix.

No client-side data library (TanStack Query, SWR). Server Components fetch, Server Actions mutate, and Next.js re-renders. Client Components are only for interactivity the server can't do: pending states on buttons, dialogs, and `useActionState` for showing form errors.

---

## User Flow

The screens map onto what actually happens in a gym:

1. **Arrive** → the home page at `/`, which greets you by name → tap **Start a session** (or **Resume session** if one is still active) → `/sessions/new`, where you choose PUSH, PULL or LEGS → land on the new, empty session's page. A note can be added afterwards with *Edit* on the session page.
2. **Pick an exercise** → *＋ Add exercise* on the session page → the exercise library, opened for that session → tap an exercise, or create a new one with *＋ New exercise* → land straight on that exercise's logging screen.
3. **Log a set** → a *Last time* card shows the sets from the last session with this exercise, and the fields start from its first set → enter reps and weight → *Add set*. The form stays on the page and **keeps the last weight and reps filled in**, because most sets repeat them. Repeat.
4. **Next exercise** → tap *Add exercise* at the bottom of the logging screen → the library again, for the same session → step 3 again. *Previous* and *Next* links move between exercises already in the session.
5. **Mistake** → tap a set on the logging screen to fix its reps or weight, or delete it; the sets after it move up a number. Swapping the exercise if the wrong one was picked is still to come.
6. **Finish** → *End session* on the session page → a summary of duration, total weight, exercises and sets. The session is then read-only until you tap *Reopen session*.

---

## Pages

<!-- prettier-ignore -->
| Path | Auth | Purpose |
|---|---|---|
| `/` | Yes | **The home page.** Below the app bar: a panel with *Player identified: {name}* and the total number of sessions and exercises, then a full-width *Start a session* button that links to `/sessions/new` — or, while a session is active, a *Session in progress* card with *Resume session* — then *Recent sessions*: the **five** newest, each with its type, date (with weekday), exercise count, *Active* or *Finished*, and note, and a *Show all* link beside the heading. Signed-out visitors are sent to `/login` by `proxy.ts`. |
| `/login` | No | Username + password. On success sets the cookie and redirects to `/`. |
| `/register` | No | Name, username, email, password (at least 8 characters). On success **signs the user straight in** — the API returns a token on registration — and redirects to `/`. |
| `/sessions` | Yes | Every session, newest first, in the same cards as the home page. Reached from the *Sessions* tab or *Show all*. |
| `/sessions/new` | Yes | **Start a session.** PUSH, PULL or LEGS as three large choices and a *Start session* button. It creates the session only — exercises are added from the session page — and lands on that session's page. If a session is already active, the API's `409` shows as an inline error. |
| `/sessions/[id]` | Yes | **Built: view, edit, delete, end, reopen.** One session in full: type, the date written out, the note, a count of exercises and sets, then every exercise with its muscle group and a table of its sets — set number, reps, weight. Reached by tapping any session card; *All sessions* goes back. An *＋ Add exercise* button under the list opens the library for this session, `/exercises?session=[id]`. An *Edit* button beside the heading opens an *Edit session* dialog: the type as the same three large choices as *Start a session*, the note, *Save*, and *Delete session*, which asks *Delete this PUSH session?* and says how many exercises and sets go with it. Deleting lands on `/`. The date can't be edited — the API doesn't accept it. *End session* asks first and names any exercise with no sets; a session with no sets at all offers to delete it instead. Once ended, the page shows a *Session complete* summary — duration (left out when unknown or over 6 hours), total weight, exercises, sets — its exercises stop being links, and *Reopen session* replaces the add and end buttons. |
| `/sessions/[id]/exercises/[weId]` | Yes | **The logging screen. Built: logging, editing and deleting sets, removing the exercise, last time.** The exercise name and muscle group, then a *Last time · Sun, Nov 30, 2026* card listing that session's sets as `8 × 60 kg` (absent the first time an exercise is done), then large *Reps* and *Weight (kg)* fields and an *Add set N* button, then the sets so far. After each set the fields keep its reps and weight, so a repeated set is one tap. Each set is a row you tap to open an *Edit set N* dialog with its reps and weight, *Save*, and *Delete set*, which asks *Delete set N?* before deleting. Adding an exercise to a session lands here, and each exercise card on the session page opens it. A back link returns to the session. Under the sets, *Previous* and *Next* link to the neighbouring exercises, and *Add exercise* opens the library for the session. The bottom tabs are hidden here. An ended session redirects to its own page. Below a divider at the bottom, *Remove this exercise from session* asks *Remove BENCH PRESS?*, says how many sets go with it and that the exercise stays in the library, then lands on the session page. Still to add: *Swap exercise*. |
| `/exercises` | Yes | **The exercise library. Built: view and add.** Every exercise the user has created, grouped by muscle group in alphabetical order, each group with its count, plus a total like "6 exercises · 4 muscle groups". A *＋ New exercise* button opens a name field and a muscle-group picker; *Add to library* creates it and keeps the form open for the next one. An empty library shows the form open from the start. Reached from the *Exercises* tab. **With `?session=[id]`** it is how exercises get into a session: the back link returns to that session, every row is a button that adds that exercise and lands on its logging screen, rows already in the session say *In session* and open their logging screen instead, and the form's button becomes *Add to library and session*. A non-numeric `session` is ignored; a session that doesn't exist, or isn't yours, is a 404, and an ended one redirects to its page. Still to add: rename, change muscle group, delete. |

Signed-in pages share a layout: a header with the logo (a link home) and an account menu holding *Log out*, and at the bottom three tabs — *Home*, *Sessions*, *Exercises*. While a session is active, a *session in progress · Resume* bar sits above the tabs, except on the home page and inside that session.

The logging screen nests under its session (`/sessions/[id]/exercises/[weId]`) rather than living at `/workoutExercises/[weId]` because the API's PATCH and DELETE for a workout exercise both need the `sessionId`, and because it keeps *back* meaning "back to the session".

---

## API Integration

Which API calls each page and action makes. Every call goes through `lib/api.ts`.

<!-- prettier-ignore -->
| Page / action | API calls |
|---|---|
| Layout, active-session bar | `GET /sessions`, searched for the one with `endedAt: null` — a reopened session can be older than the newest |
| `/sessions` | `GET /sessions` |
| `/` (home) | `GET /verify` for the name, `GET /sessions` and `GET /exercises` for the totals and the active session, and `GET /sessions?limit=5` for the list |
| `/sessions/new` | none |
| Start session | `POST /sessions` → redirect to `/sessions/[id]` |
| `/sessions/[id]` | `GET /sessions/:id` |
| Edit session | `PATCH /sessions/:id` with `sessionType` and `note` — a blank note is sent as `null`, which removes it; the API rejects `""` |
| Delete session | `DELETE /sessions/:id` → redirect to `/` |
| End session | `POST /sessions/:id/end` → refresh |
| Reopen session | `POST /sessions/:id/reopen` → refresh |
| Add exercise to session | `POST /sessions/:id/workoutExercises` → redirect to the logging screen |
| Logging screen | `GET /sessions/:id`, which carries every exercise's sets, and `GET /workoutExercises/:weId/previous` for *Last time*, in parallel |
| Add set | `POST /workoutExercises/:weId/sets` |
| Edit set | `PATCH /workoutExercises/:weId/sets/:setId` |
| Delete set | `DELETE /workoutExercises/:weId/sets/:setId` — the API renumbers the sets after it |
| Swap exercise | `GET /exercises` for the picker, then `PATCH /sessions/:id/workoutExercises/:weId` |
| Remove from session | `DELETE /sessions/:id/workoutExercises/:weId` → redirect to `/sessions/[id]` |
| `/exercises` | `GET /exercises`, plus `GET /sessions/:id` in parallel with `?session=` (for the back link and the *In session* rows) |
| New exercise | `POST /exercises` → refresh. With `?session=`, then `POST /sessions/:id/workoutExercises` → redirect to the logging screen |
| Edit / delete exercise | `PATCH /exercises/:id`, `DELETE /exercises/:id` |
| Log in | `POST /login` → set cookie |
| Register | `POST /users` → set cookie |
| Log out | none — deletes the cookie |

**The logging screen reads its exercise out of the session.** `GET /sessions/:id` returns every exercise with its sets, so the logging screen finds `weId` among the session's `workoutExercises` instead of making a second call. If `weId` isn't in that session, the page is a `404` — which also stops a URL from pairing a session with another session's workout exercise.

---

## Data Types

The shapes the API actually returns, defined once in `lib/types.ts`. Dates arrive as ISO strings, not `Date` objects.

```typescript
type User = {
    id: number
    name: string
    email: string
    username: string
    createdAt: string
}

type Exercise = {
    id: number
    name: string           // always uppercase — the API uppercases it
    muscleGroup: string
    userId: number
}

type Session = {
    id: number
    sessionType: string    // "PUSH" | "PULL" | "LEGS" by convention; the API doesn't enforce it
    note: string | null
    date: string
    endedAt: string | null // null while active; equal to date when the length is unknown
    userId: number
}

type SessionSummary = Session & {
    _count: { workoutExercises: number }
}

type WorkoutExercise = {
    id: number
    sessionId: number
    exerciseId: number
}

type SessionDetail = Session & {
    workoutExercises: (WorkoutExercise & {
        exercise: Exercise
        sets: WorkoutSet[]        // in setNumber order
    })[]
}

type WorkoutSet = {
    id: number
    setNumber: number      // assigned by the server; never sent
    reps: number           // integer, 1 or more
    weight: number         // float, 0 or more — 7.5 is valid, 0 is bodyweight
    workoutExerciseId: number
}

type PreviousResponse = {
    previous: (WorkoutExercise & {
        session: Pick<Session, "id" | "date" | "sessionType">
        sets: WorkoutSet[]
    }) | null               // null the first time an exercise is done
}

type AuthResponse = {
    safeUser: User
    token: string
}
```

Error bodies are `{ msg: string }`. They aren't a type in `lib/types.ts`: `lib/api.ts` turns them into an `ApiError` **class**, which carries the HTTP `status` as well as the message, so callers can tell a `400` from a `404`.

<!-- prettier-ignore -->
| Endpoint | Returns |
|---|---|
| `POST /login` | `AuthResponse` |
| `POST /users` | `AuthResponse` — the same as login |
| `GET /verify` | `User` |
| `GET /sessions` | `SessionSummary[]` |
| `GET /sessions/:id` | `SessionDetail` |
| `GET /workoutExercises/:id/sets` | `WorkoutSet[]` |
| `GET /workoutExercises/:id/previous` | `PreviousResponse` |
| Any create / update / delete | The affected record |
| Any failure | `{ msg }`, thrown by `lib/api.ts` as an `ApiError` |

---

## Auth

**Signing in.** The login and register Server Actions call `POST /login` or `POST /users`, which both return `{ safeUser, token }`, then set the cookie through `startSession`, a helper in `app/actions/auth.ts` that is deliberately **not exported**. In a `"use server"` file every export can be called from the browser, so exporting it would let anyone set an arbitrary token cookie. The cookie:

<!-- prettier-ignore -->
| Attribute | Value | Why |
|---|---|---|
| `httpOnly` | `true` | Unreadable from browser JavaScript |
| `secure` | `true` when the page was reached over HTTPS | Never sent over plain HTTP. Decided from the Server Action's `Origin` header, which Next has already checked against the `Host`, not from `NODE_ENV`: Safari drops a `Secure` cookie set over plain HTTP — even on `localhost`, where Chrome and Firefox make an exception — so tying it to the build mode broke `npm run start` on `http://localhost` in Safari. The user was signed in for exactly one page |
| `sameSite` | `lax` | Sent on normal navigation, not on cross-site POSTs |
| `path` | `/` | Every page needs it |
| `maxAge` | 30 days | Matches the token's own 30-day expiry |

**Checking it.** `proxy.ts` (Next.js 16's replacement for `middleware.ts`) redirects to `/login` when a protected path is requested with no `token` cookie, and away from `/login` and `/register` to the home page `/` when one exists. That second redirect skips `POST`s: a login or registration whose reply was lost may already have set the cookie, and its retry has to reach the action. Every path is protected unless it's one of those two auth pages — protected by default, so a page added later can't be left open by forgetting to list it. `/signout` always passes through untouched, since it has to run whether or not a cookie is present. Its matcher excludes `_next/static`, `_next/image` and `favicon.ico`, or the redirect would block CSS and JS from loading on the login page.

This is an **optimistic** check — it only looks for the cookie's presence, so it's for routing, not security. In particular it doesn't protect Server Actions: those are POSTs to whatever page they're used on, and Next.js's own docs warn against relying on Proxy to guard them. What actually protects every read and write is that `lib/api.ts` sends the cookie's token and the API verifies it. A request with no valid token gets nothing from the API, whichever path it arrived by.

**When the API rejects it.** The API answers `401` for a missing, invalid or expired token. `lib/api.ts` treats any `401` as "signed out" and redirects to `/signout`, a Route Handler that deletes the cookie and redirects on to `/login`. The detour is needed because Next.js only allows deleting a cookie in a Server Action or Route Handler — not while a Server Component renders, which is where most API calls happen. Deleting it matters: if the stale cookie survived, `proxy.ts` would see it, bounce `/login` back to `/`, and the user would loop. Because the cookie and the token both last 30 days, the usual way a session ends is the cookie simply disappearing; the `401` path catches the rest.

**Signing out.** A Server Action deletes the cookie and redirects to `/login`.

**What logging out can't do.** The API has no revocation, so deleting the cookie ends the session *in this browser*, but the token itself stays valid until its 30 days run out. Anyone who had copied it could keep using it until then. That's an API-side limit; see API Gaps.

---

## Key Patterns

**One way to reach the API.** `lib/api.ts` is the only file that calls `fetch` against `API_URL`. It starts with `import "server-only"`, so importing it into a Client Component is a build error rather than a token leak. It reads the cookie, adds the `Authorization` header, parses JSON, and turns failures into the outcomes below. Requests use `cache: "no-store"`, because every response belongs to one user and must never be served to another.

`api<T>(path, { method, body, auth })` returns the parsed JSON typed as `T`. That type is a promise the caller makes, not something checked at runtime, which is why `lib/types.ts` has to match what the API actually returns. Login and register pass `auth: false`: no token is sent, and a `401` comes back as an error to show — "invalid username or password" — instead of being taken as a sign-out.

`redirect()` and `notFound()` both work by throwing, so `lib/api.ts` calls them outside any `try` block, and callers must not wrap `api()` in a `try/catch` that swallows them. A caller that catches should check for `ApiError` and rethrow everything else.

**Failures map to one outcome each.**

<!-- prettier-ignore -->
| API answer | What the user sees |
|---|---|
| `400` | An `ApiError` carrying the API's `msg`, shown inline next to the form that caused it |
| `401` | Sent to `/signout`, which deletes the cookie, then to `/login`. Except with `auth: false`, where it's an `ApiError` like a `400` |
| `409` | An `ApiError` shown inline like a `400` — the session has ended, or another is active |
| `429` | An `ApiError` shown inline on the login form — *too many attempts, try again in N minutes* |
| `404` on a read (`GET`) | Next.js `notFound()` — the page's 404 screen, since the thing the page shows doesn't exist |
| `404` on a write | An `ApiError` with the API's `msg`, shown inline — e.g. "exercise not found" from the exercise picker is a form error, not a missing page |
| API unreachable | `lib/api.ts` turns `fetch`'s rejection into an `ApiError` (status `503`, *Can't reach the server…*). In a form that's an inline error like a `400`, and what was typed stays; on a page load it reaches `error.tsx` |
| Next.js server unreachable from the phone | In a form, the same inline error, and what was typed stays — see *A lost request stays in the form*. On a page load, `error.tsx` |
| `500`, or any other thrown error while a page renders | The nearest `error.tsx`: *Couldn't load this page*, *Try again* and *Go home* — see *Errors keep you in the app* |

**The API is the source of truth for validation.** Forms use native HTML constraints for instant feedback — `required`, `min="1"` and `step="1"` on reps, `min="0"` and `step="any"` on weight — but nothing is re-implemented in JavaScript. Whatever the API rejects comes back as a `400` with a `msg`, and `useActionState` puts that message under the form. A rule only has to be written once.

**Form values are strings; the API wants numbers.** `FormData` gives every field as a string, and the API rejects `"10"` where it expects `10`. Server Actions convert with `Number()` — but `Number("")` is `0`, so an empty weight field would silently become a bodyweight set. `readNumber` in `lib/form-data.ts` treats an empty string as *missing* before converting, never as zero:

```typescript
function readNumber(form: FormData, field: string): number | undefined {
    const raw = form.get(field)
    if (typeof raw !== "string" || raw.trim() === "") return undefined
    return Number(raw)
}
```

`undefined` is then left out of the request body, and the API answers with its own "required" `400`.

**Weights display the way people say them.** `formatWeight` in `lib/format.ts` writes `7.5 kg`, not `7.50`; `60 kg`, not `60.0`; and float noise like `0.30000000000000004` as `0.3 kg`. Bodyweight sets (`weight: 0`) show as **BW** rather than `0 kg`. Dates go through the same file, so every page writes them the same way.

**Dates follow the phone's timezone.** The server runs on UTC and can't know where the user is, so a workout near midnight would show the wrong day. Every date is a `<LocalDate>` (`components/local-date.tsx`), which formats it in the browser. On a first load the server sends the UTC date hidden — the same text the browser starts from, so hydration matches — and the local one replaces it at once.

**Ids come from the API, never from string building.** A link is only ever built from an id the API returned. The API answers `404` to a non-numeric id, and a URL like `/sessions/undefined` — what a missing variable produces — would otherwise reach it.

**An id from the URL is checked before it reaches the API.** A page like `/sessions/[id]` puts its `id` into an API path, and `fetch` resolves `..` in a URL: an id of `..` — even run through `encodeURIComponent`, which leaves dots alone — turns `/sessions/..` into a request for the API's root instead of a session. So the page accepts only digits and calls `notFound()` for anything else, before any request is made.

**A streamed 404 answers 200.** When `notFound()` runs inside a `<Suspense>` boundary, the page's shell — and its `200` status — has already been sent, so Next swaps in the 404 page and adds a `noindex` tag rather than changing the status. Users see the right page and search engines skip it; only the raw HTTP status is off.

**Session types are a fixed choice.** The API stores any string and uppercases it, but the spec names three types. They're defined once in `lib/session-types.ts` — not in the actions file, because a `"use server"` file may only export async functions. `/sessions/new` offers exactly those three, and the `createSession` action checks the submitted value against the same list, since a Server Action is a public endpoint that can be called without the form.

**Sessions start empty.** *Start session* makes one API call and nothing else. Exercises are added afterwards, all through the library, so there is a single place where an exercise is chosen or created.

**Muscle groups are a fixed list too.** `lib/muscle-groups.ts` holds Chest, Back, Shoulders, Arms, Legs and Core — the names the seed data already uses — so a library doesn't end up with "Chest", "chest" and "Pecs" as three groups. A new exercise's muscle group is a picker from that list, checked again in the action.

**The library is the exercise picker.** With `?session=[id]` the list is one `<form>` whose rows are submit buttons named `exerciseId`, each carrying its exercise's id, so the tapped row's id arrives in the form data and one `useActionState` and one double-tap guard cover every row. The tapped row shows *Adding…*, read from the submit event's `submitter`. Rows are big tap targets rather than a `<select>`, which on a phone hides the library behind a scrolling wheel.

**A new exercise, then the session.** *Add to library and session* takes `POST /exercises` and then `POST /sessions/:id/workoutExercises`. If the second fails, the exercise stays — it's a valid library entry — and the error says it's in the library now, so tapping its row retries.

**Forms rebuild their fields after a failed attempt.** React resets a form after every action, returning each field to its *default*. A field showing what the user just typed is therefore wiped unless its default is that value. Forms with more than text inputs — `/sessions/new` has radios, the new-exercise form a picker — render their fields in a child component keyed by an `attempt` counter, which the action's state carries and bumps on every result. Each failed attempt re-mounts the fields with the values just submitted as their defaults, so React's reset restores exactly them. Two details make it work, each found by a test failing:

- The counter lives **in the action's state**, not in a separate `useState`. A separate counter updates first, re-mounting the fields with the *previous* state's values.
- Every field is **uncontrolled**. A controlled `<select>` (`value=` plus `onChange`) is sent to its first option by the reset and React never corrects it, so the screen and React's state disagree — a picker showing one muscle group while the form would submit another.

**Text in form fields is at least 16 px.** iPhone Safari zooms the whole page when a field with smaller text is focused, which on a phone mid-workout means the layout jumps every time a picker is tapped.

**Submit buttons guard against a double tap.** `disabled={pending}` only takes effect after React re-renders, and a second tap that lands before then submits again — a second session, or on the logging screen a duplicate set — measured at 54 ms apart. Every form whose action creates something passes `useSubmitGuard(pending)` from `lib/use-submit-guard.ts` to its `onSubmit`: a `useRef` flag set on the first submit, cancelling further submits with `preventDefault()`, cleared once `pending` goes false.

**The add-set form starts from the last set.** The page passes `startFrom`: today's last set, or — before any are logged — the first set from *Last time*, so the first set of a session is usually one tap too. Today's sets win once there are any, because a lifter who beat last time shouldn't be pulled back to it. Its fields re-mount with a `key` built from the next set number, the last set's reps and weight, and the attempt counter. After a set is logged, edited or deleted that key changes, so the fields start from that set's reps and weight — most sets repeat the last one, so the next is a single tap. After an error the attempt changes instead, and the fields keep what was typed. Reps and weight use `inputMode="numeric"` and `"decimal"`, so phones show a number pad, with a decimal point for weights like 62.5.

**Mobile first, one-handed.** Layouts are designed at 375 px wide and scaled up, not down. Tap targets are at least 44 px. The add-set form is the most-used control in the app and gets the most space on the logging screen.

**One session list, two pages.** `components/session-list.tsx` renders the cards for both the home page and `/sessions`. The home page passes `limit={5}`, which becomes `GET /sessions?limit=5` — the limit is applied by the API, not by slicing a full list in the browser. `/sessions` passes none. Sharing it means the two can't drift apart in how a session is shown.

**Navigation is a link, not a button.** *Start a session* is a `<Link>` styled with `buttonVariants`, not a `<Button>` with a click handler. It looks the same, but it's a real link: Next can prefetch the page behind it, and a long-press opens it in a new tab.

**One lookup per request.** The active-session bar and the home page's resume card both need the active session. `getActiveSession()` in `lib/active-session.ts` is wrapped in React's `cache()`, which shares one result across everything rendered for the same request, so the lookup runs once however many components ask. `getCurrentUser()` in `lib/user.ts` works the same way for `GET /verify`.

**Form field ids come from `useId()`.** With Cache Components, navigating away from a page keeps it mounted but hidden, so it keeps its state if you come back. After going from `/login` to `/register`, both forms are in the document at once. Hard-coded ids like `id="username"` would then appear twice, and a label's `htmlFor` targets the first match in the document, which can be the hidden form's input. Each form calls `useId()` and prefixes its ids with it, so they never collide.

**Errors keep you in the app.** A dropped connection is the likeliest failure mid-workout, so every layer has a way back:

- `app/(signed-in)/error.tsx` sits inside the signed-in layout, so when a page fails the header and tabs stay and the retry screen fills the page.
- `app/error.tsx` catches what that can't: the auth pages and the signed-in layout itself.
- Both render `components/error-screen.tsx`. Its *Try again* calls the boundary's `retry()`, which in Next 16 re-fetches the page from the server — not `reset()`, which re-renders without fetching and would fail the same way. The button spins while the retry runs.
- `components/active-session-bar.tsx` catches an `ApiError` and renders nothing, so a failed lookup in the layout can't blank the whole app; the page shows its own error.
- Messages from server errors are hidden in production, so the screen doesn't show `error.message` — it gives the one explanation that's usually right.

**A lost request stays in the form.** A Server Action is itself a request from the phone, and no `try/catch` inside it can catch that request failing. So every form calls its action through `sendAction` in `lib/send-action.ts`, which turns a failed request into an inline error, hands back what was typed, and marks the state `lost`. Redirects and errors thrown on the server pass through it untouched.

**Trying again after a lost request is safe.** When no reply comes back, the work may have been done anyway, and the phone can't tell. Each form sends its previous state with the next try, so the action sees `lost` and checks first:

- *Add set* — if the set number the form showed already exists with the same reps and weight, it counts as saved; with different values, the form says what was saved, until that set is edited or deleted.
- *Start session* — an active session of the same type is opened.
- *New exercise*, *Add exercise* — the existing exercise, or its entry in the session, is used.
- *Create account* — the same details are tried as a login.
- Deletes treat "not found" as done, with or without `lost`. Edits, *End* and *Reopen* can simply run twice.

**Destructive actions confirm.** Deleting a set swaps the edit dialog's content for a *Delete set N?* step showing the set's reps and weight, with *Keep it* and *Delete*, rather than stacking a second dialog on the first. Deleting a session works the same way from the *Edit session* dialog, and its confirm step says how many exercises and sets go with it, since the API cascades. Removing an exercise from a session confirms the same way, from its own dialog on the logging screen. Deleting an exercise from the library will follow the same pattern.

**Cache Components is on, so session reads stream.** `create-next-app` 16.4 turned on `cacheComponents` and `partialPrefetching` in `next.config.ts`, and the app is written for them. A page renders a static shell — layout, header frame, headings — that appears instantly, and anything that calls the API (which reads the `token` cookie) sits inside a `<Suspense>` boundary with a skeleton fallback and streams in. Reading cookies outside a boundary is a **build error**, not just slower. Two rules follow:

- Never `await` the API at the top level of a layout. That holds the whole segment, `{children}` included, behind the request. Put the read in a small async component inside the layout's boundary instead, as the signed-in layout does with the active-session bar.
- In a page, keep static headings outside the boundary and the data inside it, so the page has a recognisable shape on a slow connection. A heading that itself needs data — the home page's player panel — gets its own small boundary. Skeletons match the layout of what they stand in for.

This is the spec's "bad signal mid-workout" premise paying off: on a slow connection you see the page immediately rather than a frozen screen. `next build` reports such routes as **◐ Partial Prerender**.

**`params` is a promise.** Since Next.js 15, a page's `params` must be awaited — `const { id } = await params` — and so must `cookies()`.

---

## Project Structure

Files marked *(planned)* don't exist yet.

```
app/
  layout.tsx                 # root: html, body, font, title template
  login/
    page.tsx
    login-form.tsx           # Client Component: useActionState form
  register/
    page.tsx
    register-form.tsx
  (signed-in)/               # route group: shares the header and tabs, adds nothing to the URL
    layout.tsx               # header, active-session bar, bottom tabs
    error.tsx                # retry screen under the header
    page.tsx                 # the home page, served at /
    sessions/
      page.tsx               # every session
      new/
        page.tsx             # start a session
        new-session-form.tsx # Client Component: PUSH, PULL or LEGS
      [id]/
        page.tsx             # one session, every set
        edit-session.tsx     # Client Component: Edit button, type and note, delete
        end-session.tsx      # Client Component: End session and its confirm
        reopen-session.tsx   # Client Component: Reopen session
        confirm-delete-session.tsx # Client Component: shared by edit and end
        session-summary.tsx  # duration, total weight, exercises, sets
        exercises/
          [weId]/
            page.tsx         # the logging screen
            add-set-form.tsx # Client Component: reps, weight, Add set
            editable-sets.tsx # Client Component: set rows, edit and delete dialog
            set-fields.tsx   # reps and weight inputs, shared by add and edit
            exercise-nav.tsx # Previous and Next exercise links
            remove-exercise.tsx # Client Component: Remove from session and its confirm
    exercises/
      page.tsx               # the library; with ?session=, adds to that session
      new-exercise-form.tsx  # Client Component: name, muscle group
      add-to-session-list.tsx # Client Component: one form, a submit button per row
  actions/                   # Server Actions, one file per resource
    auth.ts                  # login, register, logout
    sessions.ts              # createSession, updateSession, deleteSession, endSession, reopenSession
    workoutExercises.ts      # addExercise, removeExercise
    sets.ts                  # addSet, updateSet, deleteSet
    exercises.ts             # createExercise — to the library, and optionally a session
  signout/route.ts           # deletes the cookie, then redirects to /login
  error.tsx                  # retry screen for the auth pages and the signed-in layout
components/
  account-menu.tsx           # Client Component: header menu with Log out
  active-session-bar.tsx     # finds the active session for the layout
  active-session-link.tsx    # Client Component: the bar itself, hidden where it isn't needed
  bottom-nav.tsx             # Client Component: Home, Sessions, Exercises
  back-link.tsx              # sticky back link
  start-or-resume.tsx        # home page: Start a session, or the resume card
  local-date.tsx             # Client Component: a date in the phone's timezone
  logo.tsx                   # the REzurge wordmark
  stat.tsx                   # a label and a large number
  system-panel.tsx           # the glowing card style
  session-list.tsx           # session cards, shared by / and /sessions
  session-type-choice.tsx    # PUSH, PULL, LEGS radios, shared by start and edit
  exercise-group.tsx         # a muscle group's heading and list, shared by both library modes
  error-screen.tsx           # Couldn't load this page, Try again, Go home
  set-table.tsx              # a read-only table of sets, on the session page
  ui/                        # shadcn/ui components — generated, owned by this repo
lib/
  api.ts                     # server-only API client and ApiError
  types.ts                   # response types above
  user.ts                    # getCurrentUser(), one GET /verify per request
  active-session.ts          # getActiveSession(), one lookup per request
  session-types.ts           # PUSH, PULL, LEGS
  muscle-groups.ts           # Chest, Back, Shoulders, Arms, Legs, Core
  exercise-groups.ts         # groups and sorts a library by muscle group
  utils.ts                   # re-exports cn()
  form-data.ts               # readNumber and readString for Server Actions
  is-id.ts                   # isId, isIdParam: check an id before it goes into an API path
  use-submit-guard.ts        # double-tap guard for forms
  send-action.ts             # calls an action from a form, surviving a lost request
  session-entry.ts           # findEntry(): an exercise's entry in a session
  messages.ts                # error text shared by server and browser
  format.ts                  # weight and date formatting
proxy.ts                     # optimistic auth redirects
```

shadcn/ui components installed: `button`, `card`, `dialog`, `input`, `label`, `skeleton`, `textarea`. Still to add as the pages need them: `sonner` (toasts).

---

## Environment

`.env.local` (gitignored), copied from a tracked `.env.example`:

```
# Base URL of the Express API. Server-only: no NEXT_PUBLIC_ prefix,
# because the browser never calls the API directly.
API_URL=http://localhost:8800
```

The API runs on `8800` and this app on Next.js's default `3000`, so both can run at once.

---

## API Gaps

Things in the API that this app works around or that limit it. None block building the app.

- **No token revocation.** Logging out deletes the cookie, but the token stays valid until its 30-day expiry.
- **No set counts on the session list.** `GET /sessions` includes an exercise count but not a set count, which would need a second query on the API side.
- **No account editing.** There's no API for changing name, email, username or password, so there's no settings page.

---

## Setup

```bash
# 1. Start the API first, in its own terminal — see ../api/README.md
cd ../api && npm run dev

# 2. Then this app, in a second terminal
cd ../web
npm install
cp .env.example .env.local
npm run dev    # http://localhost:3000
```

`npm run typecheck` runs `next typegen` before `tsc`. Next 16 generates route types such as `LayoutProps` into `.next/`, so a bare `tsc` fails on a fresh checkout.

---

## Built So Far

- Next.js 16.4 app scaffolded, with shadcn/ui initialised
- `lib/api.ts` — the server-only API client, and `lib/types.ts`
- `/signout` — the Route Handler a `401` redirects to
- `/login` — page, form and the `login` / `logout` Server Actions
- `/register` — page, form and the `register` Server Action; links between the two auth pages
- Signed-in layout — header with an account menu, bottom tabs, and a bar to resume the active session
- `/` — the home page: a panel with the user's name and totals, a *Start a session* link or a resume card, and the five most recent sessions with a *Show all* link, each part streamed behind its own skeleton
- `/sessions` — every session
- `/sessions/[id]` — one session in full, with every exercise and its sets; opened by tapping any session card; *Edit* changes the type and note or deletes the session; *End session* and *Reopen session*, with a summary once ended
- `lib/format.ts` — `formatWeight` (`7.5 kg`, **BW**) and the date formats
- `error.tsx` — a retry screen when the API can't be reached, and inline errors in forms
- `proxy.ts` — redirects signed-out requests to `/login` before anything renders, and signed-in ones away from the auth pages
- `lib/user.ts` — `getCurrentUser()`, used by the home page
- `/sessions/new` — choose the type; lands on the new session's page
- The logging screen, `/sessions/[id]/exercises/[weId]` — log sets one at a time; the fields keep the last set's reps and weight; a Last time card shows the previous session's sets and fills the first set from it; tap a set to edit or delete it; remove the exercise from the session
- `/exercises` — the exercise library, grouped by muscle group; add exercises to it
- `/exercises?session=[id]` — add exercises to a session, existing or new, from the session page or the logging screen

## Not Yet Built

- On the logging screen — swap the exercise
- On `/exercises` — renaming and deleting exercises
- Optimistic set logging with `useOptimistic`, so a set appears the instant it's tapped rather than after the round trip
- Offline logging — gyms are often basements with no signal; sets would queue locally and sync later
- Streak and attendance views, once the API supports them
- A settings page, once the API supports account editing
