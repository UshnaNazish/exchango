# Exchango

Exchango is a student skill exchange. Teach what you know. Learn what you love. Students list skills they can teach and skills they want to learn, find classmates where the trade goes both ways, and complete the exchange without money.

The app runs without a Supabase project. Accounts, profiles, requests, and exchanges are stored in the browser and survive a refresh. When you add Supabase keys, the same screens can use the hosted database.

## How it works

Exchango only connects two students when each one can teach something the other wants.

1. A student lists skills they can teach and skills they want to learn.
2. **Find Matches** shows people where the trade goes both ways. If only one person has what the other wants, they are not a match.
3. One student sends a request. The other accepts or rejects it. The same trade cannot be sent twice while it is still open.
4. After an accept, both students open **Lessons**. They set a time, a public place or a call link, and message each other. Only those two can see that plan and thread.
5. Either student can mark the exchange complete. The plan and messages stay readable after that. Each student can then leave one line, and that review shows on the partner’s profile for every visitor.
6. The bell, **Exchange Requests**, **Lessons**, and **My Exchanges** show a number when something is new. Opening that page clears the number.

## Private chat after a request is accepted

There is no open inbox before a trade is agreed. Chat starts only when one student accepts the other’s exchange request.

- Accepting creates a private **Lessons** page for that pair. Nobody else can open it.
- Each person fills in how they will teach: in person with a public place, or online with a call link, plus the date and time.
- The same page has a message thread. They use it to confirm the place, share the link, or change the time.
- A new message or an updated plan shows a number on the bell and on **Lessons**. Opening that lesson clears it.
- From **My Exchanges**, either student can open the lesson. While the exchange is active they can keep chatting. After one of them marks it complete, the thread stays readable and the message box closes.

## Reviews after a completed swap

A review is proof that the trade happened.

- The review box opens only after the exchange is marked complete, on **My Exchanges** and on the lesson page.
- Each student writes one line about what they learned, such as “Learned Python Programming from Ali.”
- That line is saved on the partner’s profile, not on the writer’s profile.
- Every student who opens that profile can read it, including people who were not part of the exchange.
- The same student can update their one line. They cannot post a second review for the same swap.

## Important notes

- No money changes hands. The trade is a skill for a skill.
- A lesson is private to the two students in that exchange.
- Sample emails and the demo password are listed in this file. They are not shown on the login page.
- Everything in local mode stays in this browser. **Settings → Reset demo data** restores the eight sample students and clears requests, exchanges, lessons, and reviews made during the demo.
- Signing up adds another account in this browser. It is kept when the sample students are refreshed, and removed only by a full demo reset.

## Demo accounts

Every sample student uses the password `Demo1234!`.

| Student | Email | Teaches | Wants to learn |
| --- | --- | --- | --- |
| Ushna Nazish | ushna@exchango.dev | Graphic Designing | Python Programming |
| Ali Hassan | ali@exchango.dev | Python Programming | Graphic Designing |
| Sara Khan | sara@exchango.dev | Web Development, UI/UX Design | Video Editing |
| Faras Ahmed | faras@exchango.dev | Video Editing, Photography | Web Development |
| Hania Noor | hania@exchango.dev | Content Writing, Digital Marketing | Photography, Business Strategy |
| Zain Raza | zain@exchango.dev | Photography | Digital Marketing |
| Ayesha Siddiqui | ayesha@exchango.dev | Python Programming | Graphic Designing, UI/UX Design |
| Omar Qureshi | omar@exchango.dev | Business Strategy, Public Speaking | Digital Marketing, Content Writing |

Log in as Ushna first. Find Matches should show Ali at 100% and Ayesha at 75%. Sara is not a match for Ushna, because that overlap only goes one way.

## Quick start

```bash
npm install
npm run dev
```

Open the URL Vite prints, usually `http://localhost:5173`.

Other commands:

```bash
npm run verify   # reciprocal matching, duplicate-trade, and filter checks
npm run build    # production build
npm run lint
npm run preview  # serve the production build
```

## Suggested live demo

1. Log in as Ushna (`ushna@exchango.dev` / `Demo1234!`).
2. Open **Find Matches**. Ali teaches Python Programming and wants Graphic Designing.
3. Send that request. Send it again and the app blocks the duplicate.
4. Log out, log in as Ali, and accept the request under **Exchange Requests**.
5. Open **Lessons**, set a campus place or a call link, and send a private message. Then mark the swap complete.
6. On **Skill Marketplace**, filter offered skills to Graphic Designing (Ushna only) and desired skills to Graphic Designing (Ali and Ayesha).

Signing up creates a real additional account in this browser. **Settings → Reset demo data** restores the eight sample students and clears requests.

## Reciprocal matching

A match is saved only when both of these are true:

1. Student A offers a skill Student B wants.
2. Student B offers a skill Student A wants.

Comparisons ignore case and extra spaces, and students can match on more than one skill. The percentage is the average of how much of each person’s wishlist the other can teach. One-sided interest is not listed as a match.

The check lives in `src/utils/matchingAlgorithm.js`. `npm run verify` asserts the Ushna/Ali pair, the five demo pairs, the one-sided exclusions, and the marketplace filters.

## What you can do

- Sign up, log in, reset a forgotten password, and log out
- Edit a profile, upload an avatar, and add or remove offered and desired skills
- Search students by name or skill and filter by category, offered skill, and desired skill
- Send, accept, and reject exchange requests
- Track pending, accepted, and completed exchanges for both people in the trade
- Chat on the Lessons page after a request is accepted, with a time, a public place or call link, and a private message thread
- Leave one review after an exchange is complete, and read those reviews on any student’s profile
- Read a dashboard whose counts come from the current profile, matches, requests, and exchanges

## Local data and Supabase

Local mode is the default. Nothing in `.env` is required.

To use Supabase later:

1. Create a project and run `supabase-schema.sql` in the SQL editor.
2. Copy `.env.example` to `.env`.
3. Set `VITE_SUPABASE_URL`, `VITE_SUPABASE_ANON_KEY`, and `VITE_DATA_MODE=supabase`.
4. Restart the dev server.

If Supabase is selected but the project cannot be reached, Exchango falls back to the local demo so the app still opens. Sample students are seeded only in local mode. Supabase accounts are created through Sign up, and a database trigger creates the matching profile row.

## Project layout

```text
src/
  components/   layout, dashboard, marketplace, matching, exchanges, profile, common
  pages/        landing, auth, dashboard, marketplace, matches, requests, exchanges, profile, settings
  context/      AuthContext, AppContext
  services/     auth, students, matching, exchanges, local and Supabase adapters
  utils/        matching algorithm, filters, validation, storage
  lib/          Supabase client and data-mode switch
supabase-schema.sql
```

UI, matching rules, and storage stay separate. Screens talk to services, and services use LocalStorage or Supabase based on the data mode.
