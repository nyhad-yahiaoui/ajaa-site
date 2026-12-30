# AJAA, the digital home

![Association Jeunes et Adultes Autistes, with its three-piece puzzle house logo](public/og.png)

The website of the **Association Jeunes et Adultes Autistes (AJAA)**, which supports autistic young people and adults in Béjaïa, Algeria.

**Live site: [ajaa-bejaia.netlify.app](https://ajaa-bejaia.netlify.app)**, in French, Arabic and English.

> **En français.** Ce dépôt contient le site de l'AJAA, à Béjaïa. Pour modifier les textes, les photos ou les coordonnées, suivez le [guide de mise à jour](docs/GUIDE.fr.md).

## Purpose

The site gives AJAA a clear, calm place online for the people it matters to:

- **Autistic people** can see the house room by room before they come.
- **Families** learn what the association does, where it is and how to ask for support.
- **Professionals** find an introduction to autism and local figures.
- **Volunteers, donors and partners** see how they can help and write to the association directly.

Its story starts with the logo, a house made of three puzzle pieces: blue for autistic people, orange for the board members, green for the professionals who work with them.

## Features

- **Explore the house.** An interactive drawing, a 3D model and a floor plan show the same rooms, and a small mascot walks to the room you choose. If the browser can't show 3D, the drawing still works.
- **Activities by category.** Ten categories, each opening on its own photos.
- **Understand autism.** Short texts with animated mascot scenes, a sensory profile to draw, a room whose light, noise and clutter you can adjust, and census figures for Béjaïa.
- **Help us grow.** Visitors choose AJAA calendars, and a plant grows with each choice. The order goes through the contact form; no payment is taken on the site.
- **Contact form.** It opens with the right subject already chosen, checks the entries, and thanks people according to what they sent. If sending fails, it offers the same message by email.
- **Three languages.** French by default, Arabic laid out from right to left, and English.

### Accessibility

- A **calm mode** stops the animations and is remembered. The system's "reduce motion" setting is respected too.
- The site works with the keyboard, with a skip link and visible focus.
- The content can be read without JavaScript.
- The main text uses Atkinson Hyperlegible Next, a typeface designed for legibility.
- The layout adapts to phones, tablets and computers.

## Technologies

| Tool | Used for |
|---|---|
| [Astro](https://astro.build) 7 | Static pages, built in three languages |
| [TypeScript](https://www.typescriptlang.org) | Interactions and content data |
| Plain CSS | Design system and responsive layout, no CSS framework |
| [GSAP](https://gsap.com) | Scroll storytelling and mascot scenes |
| [three.js](https://threejs.org) | 3D model of the house, loaded only when someone asks for it |
| SVG | Logo, mascot and house drawing |
| [Fontsource](https://fontsource.org) | Self-hosted fonts |
| [Playwright](https://playwright.dev) | Tests in a real browser |
| [Netlify](https://www.netlify.com) | Hosting and form messages |

There is no database and no server to maintain.

## Getting started

You need [Node.js](https://nodejs.org) 22 or later.

```bash
git clone https://github.com/nyhad-yahiaoui/ajaa-site.git
cd ajaa-site
npm install
npm run dev
```

| Command | What it does |
|---|---|
| `npm run dev` | Runs the site locally and reloads on changes |
| `npm run build` | Builds the final site in `dist/` |
| `npm run preview` | Serves the built site at `localhost:4321` |
| `npm run check` | Checks types and missing translations |
| `npm test` | Runs the browser tests (first time: `npx playwright install chromium`) |
| `npm run apercu` | Puts the whole site in one HTML file, handy for sharing a preview |

## Project structure

```text
src/
  pages/[...lang]/   the seven pages, shared by the three languages
  components/        header, house, activities, mascot and its scenes
  i18n/              texts in French, Arabic and English
  data/              contact details, activities, calendars, figures
  scripts/           browser interactions
  styles/            design system
public/img/          photos
tests/               browser tests
docs/GUIDE.fr.md     how to update the content (in French)
DESIGN.md            design decisions (in French)
```

## Deployment

The site is hosted on Netlify, and `netlify.toml` holds the build settings. To receive the messages, turn on form detection in Netlify, deploy again, then add an email notification for the `contact` form.

## Contributing

Issues and suggestions are welcome, especially about accessibility and translations. Before proposing a change, run `npm run check` and `npm test`. Never add a photo of a recognisable person without their written agreement.

## Licence

The **code** is open source under the [MIT licence](LICENSE): you may use, change and share it, as long as you keep the copyright notice.

The **photos, name, logo, mascot, calendars, house plan and texts are not included**. All rights are reserved, as explained in [LICENSE-CONTENT.md](LICENSE-CONTENT.md).

Main third-party packages keep their own licences:

| Package | Licence |
|---|---|
| Astro, three.js | MIT |
| Atkinson Hyperlegible Next, El Messiri, IBM Plex Sans Arabic, Young Serif | SIL Open Font License 1.1 |
| GSAP | [GSAP standard "no charge" licence](https://gsap.com/standard-license), which is free to use but not open source |
