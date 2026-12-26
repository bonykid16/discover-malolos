# Discover Malolos

An independent city guide for Malolos, Bulacan, the town where the First Philippine Republic was inaugurated in 1899. It covers heritage sites, food, festivals, local businesses and a map, written and designed as a heritage editorial rather than a generic tourism template.

> This is an independent project. It is not an official website of the City Government of Malolos and uses no government seals or logos.

![Homepage: a 3D Barasoain Church with the headline Walk into Malolos](docs/screenshots/hero.jpg)

## Highlights

- **A homepage you walk through.** Scrolling moves a camera across the plaza of a 3D Barasoain Church, up to the carved stone over the door, among the bells, into the nave and over the rooftops. Flags move as simulated cloth, and one button rings a real church bell.
- **3D landmarks.** Casa Real and Malolos Cathedral can be turned by hand or seen from set viewpoints on their own pages. They are illustrations modelled from photographs, not measured surveys, and the pages say so.
- **A book of old photographs.** 27 pages of Malolos from 1889 to 1929, with pages that turn, a magnifying glass, and the source and licence of every picture.
- **Map.** Leaflet with OpenStreetMap tiles and verified coordinates only.
- **Reduced motion.** Visitors who ask for less motion get still scenes and simple transitions.
- **Version 1 is still here.** The first homepage, a photo-led editorial, is kept at `/v1` and at the tag `v1-original`.

## Screenshots

| | |
|---|---|
| ![Up among the bells of Barasoain](docs/screenshots/bell-tower.jpg) | ![Inside the nave of Barasoain](docs/screenshots/nave.jpg) |
| ![The landmarks in walking order](docs/screenshots/landmarks.jpg) | ![Singkaban festival](docs/screenshots/festivals.jpg) |
| ![Casa Real in 3D](docs/screenshots/casa-real.jpg) | ![Malolos Cathedral in 3D](docs/screenshots/cathedral.jpg) |
| ![The book of old photographs](docs/screenshots/old-photographs.jpg) | ![Map of the landmarks](docs/screenshots/map.jpg) |

<img src="docs/screenshots/phone.jpg" alt="Homepage on a phone" width="260">

## Tech stack

- [Next.js 16](https://nextjs.org) (App Router, Turbopack, Cache Components) and React 19
- TypeScript
- Tailwind CSS v4 with design tokens in `src/app/globals.css`
- Three.js for the 3D church, landmarks and flags
- Leaflet and React Leaflet with OpenStreetMap
- Supabase (`@supabase/ssr`) and Zod, set up for the content database and admin (see Status)
- Lucide icons, Playfair Display and Inter

## Pages

Home, Explore, Heritage, Things to Do, Food, Events, Businesses, Map, Gallery, Old Photographs, Articles, Search, About, Contact, Photo Credits, Privacy and Terms, plus detail pages for destinations, events, businesses and articles.

## Content and sources

Accuracy and licensing came first:

- **Photos.** Every photo's author, licence and source is recorded in [`src/data/photo-credits.json`](src/data/photo-credits.json) and shown on the site. Most come from Wikimedia Commons under free licences. Some old photographs have other terms (see Credits). Nothing is AI-generated.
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

Photographs belong to their authors under the licences listed in [`src/data/photo-credits.json`](src/data/photo-credits.json) and on the site's Photo Credits page. Please check a picture's licence before reusing it:

- 14 old photographs are copies shared by John Tewell under CC BY-NC 2.0, for non-commercial use only.
- *The Women of Malolos* is a painting by Rafael del Casal, all rights reserved, used here with permission. That permission does not extend to other uses.
- A few old photographs are believed to be in the public domain because of their age.

Church bell recorded in Balayan, Batangas by [kevp888 (Kevin Luce)](https://freesound.org/people/kevp888/sounds/835107/), trimmed, [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/).

Map data © OpenStreetMap contributors.
