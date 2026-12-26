# Case study: Discover Malolos

> This describes version 1 of the homepage, kept at `/v1`. The current homepage is a 3D walk through Barasoain Church; see the [README](../README.md).

## The brief

Malolos is a small city north of Manila with an outsized place in Philippine history: the Malolos Congress met at Barasoain Church in 1898, and the First Philippine Republic was inaugurated there on 23 January 1899. Most city guides for places like this look the same, with a stock hero, a row of icon cards and a "Learn More" button. The goal was a guide that feels made for Malolos.

Three rules shaped the project:

1. **Be honest about what it is.** An independent guide, clearly labelled, with no government seals or implied affiliation.
2. **Never fabricate.** No AI-generated landmarks, no invented history, no made-up coordinates or contact details. If a real photo or fact couldn't be found, it was left out.
3. **Respect licences.** Every image has a verified free licence and visible credit.

## Design direction: modern Filipino heritage editorial

- **Palette.** Deep teal (#17363A), heritage gold (#E8B84F), warm cream (#FAF7F0) and charcoal, with sand and paper tones for the archival sections.
- **Type.** Playfair Display for headings and Inter for body text. An early version used italics in many places, which read as too cursive, so they were removed site-wide.
- **Layout.** Fewer boxes, more real photographs. Each homepage section has its own layout instead of repeating one card grid: a before-and-after slider, a photo mosaic, a numbered walking route, archival portraits in print frames, a filmstrip and a marquee.

## Homepage, section by section

| Section | What it does |
|---|---|
| Hero | A slideshow of real Malolos photos. The first slide is a two-layer parallax of Barasoain Church. |
| Then and now | Drag to compare the 1898 Congress in Barasoain's nave with the nave today. |
| Heritage mosaic | The main heritage sites as a photo-led grid. |
| Heritage walk | A walking route between landmarks, numbered as stops. |
| People of Malolos | The Women of Malolos (1888–1889) and the leaders of the Malolos Congress. |
| Festivals and sweets | Singkaban festival photos, then a marquee of sweets connected to Malolos. |
| Map | Interactive Leaflet map over a street plan drawn from OpenStreetMap data. |
| Stories | Short guides into the deeper pages. |

## How the trickier parts work

### Two-layer parallax hero

The hero takes one photograph and makes two layers from it:

- **Front:** the church with the sky removed. The mask comes from colour (blue sky, white cloud) and keeps only sky connected to the top edge. A second pass compares each pixel with a blurred copy of the image, which catches thin details like the two iron crosses that a colour test alone would cut away.
- **Back:** the sky only. The church area is filled in from the surrounding sky (OpenCV inpainting).

The first attempt used the full photo as the back layer. While scrolling, any detail the mask missed (a cross, the spire tip, loose leaves) stayed behind in the back layer and slid away from the church. With a sky-only back layer, a small masking mistake can never show up as a broken piece of the building.

Both layers sit in a stage that copies `object-fit: cover` using container query units, so they line up at every screen size:

```css
width:  max(100cqw, 133.4cqh);   /* 2400 × 1799 photo */
height: max(100cqh, 74.96cqw);
```

The motion is a CSS scroll-driven animation (`animation-timeline: scroll(root)`), with no JavaScript, inside `prefers-reduced-motion: no-preference`.

### Sweets marquee

The track holds the list twice and moves by half its width, so the loop is seamless. The copy is `aria-hidden` and `inert`, so screen readers and keyboard users meet each item once. The animation pauses on hover and focus. With reduced motion it becomes a row you can scroll by hand. Gradient masks with a light backdrop blur soften both ends.

### Street-plan background

The map section's background is an SVG drawn from OpenStreetMap data for central Malolos: streets in three widths and the rivers. It replaced a generic grid pattern that looked machine-made. It carries the ODbL attribution.

## Research and sources

- **Photographs:** Wikimedia Commons. Each file's licence and author were checked through the Commons API. One set of "Ensaymada de Malolos" photos was rejected: the author was unknown and the images had been copied from a blog, so their licence couldn't be trusted.
- **History:** Wikipedia articles and their citations for the Women of Malolos, the Malolos Congress and its leaders, and the sweets credited to Alberta Uitangcoy-Santos.
- **Geography:** OpenStreetMap.

## Accessibility and performance

- Every photo has written alt text, and decorative layers are hidden from screen readers.
- All animation respects `prefers-reduced-motion`. The slideshow has pause and slide controls.
- Images are served through `next/image` at responsive sizes.
- The homepage was checked at phone, tablet and desktop widths for horizontal overflow.

## What's next

The public site runs on sample data behind a single data layer, so moving to Supabase only changes that layer. Still planned: the database with row-level security, an admin dashboard with editor and admin roles, database-backed search and map filters, and automated tests.
