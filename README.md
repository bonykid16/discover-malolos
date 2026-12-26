# Discover Malolos

An independent city guide for Malolos, Bulacan, the town where the First Philippine Republic was inaugurated in 1899. It covers heritage sites, food, festivals, local businesses and a map, written and designed as a heritage editorial rather than a generic tourism template.

> This is an independent project. It is not an official website of the City Government of Malolos and uses no government seals or logos.

![Homepage hero: Barasoain Church with a scroll parallax](docs/screenshots/hero.jpg)

## Highlights

- **Parallax hero.** The opening photo of Barasoain Church is split into two layers: the sky and the church cut out of the same photo. The sky moves slower than the church as you scroll. Built with CSS scroll-driven animations, no JavaScript, and switched off for visitors who prefer reduced motion.
- **Then and now.** A drag slider compares the Malolos Congress in Barasoain's nave in 1898 with the same nave today.
- **People of Malolos.** The Women of Malolos and their 1888 petition, José Rizal's 1889 letter to them, and portraits of the leaders of the 1898–1899 Congress.
- **Matamis ng Malolos.** A marquee of sweets tied to the town (gorgoria, pastillas de leche, inipit, kakanin, paper pastillas wrappers). It pauses on hover or keyboard focus and turns into a swipeable row when motion is reduced.
- **Map.** Leaflet with OpenStreetMap tiles, a sepia tint that matches the site, and a street-plan background drawn from OpenStreetMap data.
- **Animated logo.** The church-and-wordmark logo draws itself in line art on first load.

## Screenshots

| | |
|---|---|
| ![Then and now slider](docs/screenshots/then-and-now.jpg) | ![Heritage mosaic](docs/screenshots/heritage-mosaic.jpg) |
| ![People of Malolos](docs/screenshots/people-of-malolos.jpg) | ![Festivals and sweets](docs/screenshots/festivals-and-sweets.jpg) |
| ![Heritage walk](docs/screenshots/heritage-walk.jpg) | ![Map section](docs/screenshots/map.jpg) |

<img src="docs/screenshots/phone.jpg" alt="Homepage on a phone" width="260">

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack, Cache Components) and React 19
- TypeScript
- Tailwind CSS v4 with design tokens in `src/app/globals.css`
- Leaflet and React Leaflet with OpenStreetMap
- Supabase (`@supabase/ssr`) and Zod, set up for the content database and admin (see Status)
- Lucide icons, Playfair Display and Inter

## Pages

Home, Explore, Heritage, Things to Do, Food, Events, Businesses, Map, Gallery, Articles, Search, About, Contact, Photo Credits, Privacy and Terms, plus detail pages for destinations, events, businesses and articles.

## Content and sources

Accuracy and licensing came first:

- **Photos.** Every photo comes from Wikimedia Commons under a free licence (public domain, CC0, CC BY or CC BY-SA), with the author, licence and source recorded in [`src/data/photo-credits.json`](src/data/photo-credits.json) and shown on the site. Nothing is AI-generated. The hero photo was split into layers, and its credit says so.
- **Facts.** Historical dates and claims were checked against Wikipedia and its sources. Anything that couldn't be verified was left out.
- **Map data.** Coordinates are verified locations only. Map tiles and the street-plan background are © OpenStreetMap contributors (ODbL), credited on the page.

## Getting started

Requires Node.js 20 or later.

```bash
npm install
cp .env.example .env.local   # optional for now: the site runs on sample data
npm run dev
```

Open http://localhost:3000.

```bash
npm run build   # production build
npm run lint    # ESLint
npx tsc --noEmit
```

### Contact form

Messages are emailed through [Resend](https://resend.com). Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` in `.env.local` (and in your host's settings when you deploy). Until both are set, the form tells visitors that it cannot deliver messages yet.

## Project structure

```
src/
  app/(home)/        homepage, version 2 (3D)
  app/(site)/        public pages
  app/(v1)/          version 1 of the homepage, at /v1
  components/home/   version 1 homepage sections (hero, then-and-now, people, food, map…)
  components/world/  version 2 homepage: the 3D church, flags and the book of old photographs
  components/ui/     shared pieces such as the Photo component
  data/              sample content, photo alt text and credits
  lib/               data access, SEO helpers, types
public/images/       optimised, licensed photos
scripts/             tools that print the pages of the book of old photographs
docs/                case study and screenshots
```

## Status

The public site is built and runs on sample data in `src/data/sample.ts`, read through one data layer (`src/lib/data.ts`).

Still to do:

- Supabase database, authentication and row-level security
- Admin dashboard for editors and administrators
- Live search and map filters backed by the database
- Automated tests

The Supabase variables are listed in [`.env.example`](.env.example). The service-role key is server-only and never sent to the browser.

## More

- [Case study](docs/CASE-STUDY.md): goals, design decisions and how the trickier parts were built.

## Credits

Photographs belong to their authors under the licences listed in [`src/data/photo-credits.json`](src/data/photo-credits.json) and on the site's Photo Credits page. Map data © OpenStreetMap contributors.
