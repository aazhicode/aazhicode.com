<div align="center">

# ஆழி · Aazhi Code

**Where ideas run deep. The website and admin panel of Aazhi Code, a software studio from Sri Lanka.**

[Live site](https://aazhicode.vercel.app) · [The ocean](#the-ocean) · [Admin panel](#the-admin-panel) · [How it is built](#how-it-is-built) · [Run it locally](#running-it-locally) · [Deploy](#deploying)

<img src=".github/screenshots/hero-light.png" alt="Homepage in the light theme: the headline 'Software built with depth.' over an ocean of moving points" width="820" />

</div>

## Why the ocean

ஆழி (aazhi) is a Tamil word for ocean. We chose it because it describes how we
like to work: understand what is under the surface of a problem before writing
the first line of code.

The site is built around that name. You arrive at the surface, and the page ends
in deep water. It also has to be practical for a small studio, so everything a
visitor reads about us, from the headline to the phone number, can be changed in
the admin panel without touching the code.

## The ocean

The water on the page is drawn in code. There are no videos or stock photos.

**The hero.** 9,800 points move like open water behind the headline, rendered
with Three.js. The view shifts gently as you move your pointer.

**The navbar.** A floating capsule with two slow waves along the bottom. It
highlights the section you are reading.

<img src=".github/screenshots/footer-light.png" alt="Contact section and footer in the light theme, with waves leading into pale blue water" width="820" />

**The footer.** Three layers of waves lead into water that gets deeper towards
the end of the page.

**Two themes.** Foam is the light theme, the colour of sea spray. Deep is the
dark theme, the ocean at night. The site follows the visitor's system setting
until they choose one.

<img src=".github/screenshots/hero-dark.png" alt="The same homepage in the dark theme, with cyan points on deep navy" width="820" />

If a visitor's device asks for reduced motion, the water stands still.

## The admin panel

Sign in at `/admin` to run the site:

| Page | What it does |
|---|---|
| **Dashboard** | Shows counts and the latest messages |
| **Site & contact** | Edits the site name, tagline, headline, about text, contact details, working hours and social links. Also changes your password. |
| **Services** | Adds, edits, reorders, hides or deletes service cards, with an icon picker |
| **Projects** | Manages portfolio items with tags, live and source links, and a featured flag |
| **Messages** | Contact form inbox: filter unread, mark as read, reply by email, delete |

Changes appear on the site as soon as you save. The Work section stays hidden
until at least one project is published, and contact details or social links left
empty are not shown.

<img src=".github/screenshots/services-dark.png" alt="Services section in the dark theme, showing six service cards" width="820" />

## How it is built

The site is Next.js 16 with the App Router, React 19 and TypeScript. Forms use
server actions, so there is no separate API to maintain.

| Part | Built with |
|---|---|
| Styling | Tailwind CSS v4, shadcn/ui |
| Motion and 3D | CSS, Framer Motion, Three.js with React Three Fiber |
| Database | Neon Postgres with Drizzle ORM |
| Cache and rate limits | Upstash Redis (optional) |
| Interface state | Zustand |

**Caching.** Settings, services and projects are read from Redis and kept for up
to an hour. Saving in the admin panel clears the matching entry. If the database
cannot be reached, the homepage shows its built-in default text and services
instead of an error.

**Security.** Admin sessions are signed tokens in an `httpOnly` cookie and last
7 days. `src/proxy.ts` redirects signed-out visitors, and every admin page and
action checks the session again with `requireAdmin()`. Passwords are hashed with
bcrypt, and form input is validated on the server with Zod. The contact form has
a honeypot field. With Redis connected, it accepts 5 messages per 10 minutes and
the login accepts 10 attempts per 15 minutes from one IP address.

```
src/
  app/(site)/          Public homepage
  app/admin/           Login and admin pages
  app/globals.css      Theme colours and water animation
  components/site/     Navbar, hero, ocean scene, sections, footer
  components/admin/    Admin forms and lists
  components/ui/       shadcn/ui components
  lib/                 Data, caching, sessions, server actions
  lib/db/              Drizzle schema and database client
  store/               Zustand stores
scripts/seed.ts        First admin account and default content
drizzle/               SQL migrations
```

## Running it locally

You need Node.js 20.9 or newer and a Postgres database.

**1. Install**

```sh
npm install
cp .env.example .env.local
```

**2. Fill in `.env.local`**

| Variable | Value |
|---|---|
| `DATABASE_URL` | The pooled connection string from [Neon](https://neon.tech), or a local Postgres URL |
| `AUTH_SECRET` | At least 32 characters. Generate one with `openssl rand -base64 48`. |
| `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Your first admin account. The password needs 10 or more characters. |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | From [Upstash](https://console.upstash.com). Leave both empty to run without caching and rate limits. |
| `NEXT_PUBLIC_SITE_URL` | The public address of the site, used for link previews |

If `DATABASE_URL` points to `localhost`, the app uses the standard Postgres
driver, so a Docker database works too.

**3. Create the tables and first content**

```sh
npm run db:push    # create the tables
npm run db:seed    # add the admin account, default settings and services
```

The seed only fills in what is missing, so it is safe to run again.

**4. Start**

```sh
npm run dev        # http://localhost:3000, admin at /admin
```

Other commands:

```sh
npm run build        # production build
npm start            # serve the production build
npm run lint         # ESLint
npm run typecheck    # TypeScript
npm run db:studio    # browse the database
npm run db:generate  # create a migration from schema changes
npm run db:migrate   # apply migrations
```

## Deploying

1. Import the repository in [Vercel](https://vercel.com).
2. Add the variables from `.env.example`, with `NEXT_PUBLIC_SITE_URL` set to your domain.
3. Run `npm run db:push` and `npm run db:seed` once from your machine, with `DATABASE_URL` pointing to the production database.

## Contact

Have an idea that needs depth? Write to [hello@aazhicode.com](mailto:hello@aazhicode.com).

<div align="center">

Made with depth in Sri Lanka 🇱🇰

</div>
