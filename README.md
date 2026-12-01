<div align="center">

<img src="public/badutzy-studio.png" height="120" alt="BadutZY Studio emblem">

# BadutZY Studio

**Official Website of BadutZY Studio - A Solo Indie Game Development Studio**

[![Status](https://img.shields.io/badge/Status-Active%20Development-brightgreen?style=for-the-badge)]()
[![Platform](https://img.shields.io/badge/Platform-Web-0078D6?style=for-the-badge)]()
[![Type](https://img.shields.io/badge/Type-Portfolio%20Website-FF6B35?style=for-the-badge)]()
[![Framework](https://img.shields.io/badge/Framework-Next.js%2016-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)]()
[![Frontend](https://img.shields.io/badge/Frontend-React%2019-61DAFB?style=for-the-badge&logo=react&logoColor=white)]()
[![Language](https://img.shields.io/badge/Language-TypeScript-3178C6?style=for-the-badge&logo=typescript&logoColor=white)]()
[![Hosting](https://img.shields.io/badge/Hosting-Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)]()

[Visit Website](https://badutzy-studio.vercel.app) &nbsp;|&nbsp; [About](#about) &nbsp;|&nbsp; [Features](#core-features) &nbsp;|&nbsp; [Getting Started](#getting-started)

</div>

---

## Table of Contents

- [About](#about)
- [Getting Started](#getting-started)
- [Available Scripts](#available-scripts)
- [Project Structure](#project-structure)
- [Site Sections](#site-sections)
- [Core Features](#core-features)
- [Design System](#design-system)
- [Game Catalogue](#game-catalogue)
- [Managing Content](#managing-content)
- [Adding a New Game Entry](#adding-a-new-game-entry)
- [Technology Stack](#technology-stack)
- [Deployment](#deployment)
- [Roadmap](#roadmap)
- [Contact](#contact)
- [License](#license)

---

## About

BadutZY Studio is the official portfolio and landing website for BadutZY Studio, a solo indie game development studio where every stage of the process, concept, design, programming, art direction, and release, is handled by a single developer.

The website introduces the studio, its vision and mission, its current game catalogue, its development pipeline, the tools used to build each project, and the founder behind it. It is built with the Next.js App Router as a fast, animated, single-page experience that works cleanly across desktop and mobile devices.

All copy, links, and game data are stored in dedicated data files, so the content can be updated without modifying any component code.

---

## Getting Started

### Prerequisites

- Node.js v20.9 or newer (v22 recommended)
- pnpm (recommended, a lockfile is included), or another compatible package manager such as npm or yarn

### Installation

```bash
# Clone the repository
git clone <repository-url>
cd badutzy-studio-website

# Install dependencies
pnpm install
```

### Running the Development Server

```bash
pnpm dev
```

The site will be available at [http://localhost:3000](http://localhost:3000).

### Building for Production

```bash
pnpm build
pnpm start   # serve the production build locally
```

---

## Available Scripts

| Script | Description |
|---|---|
| `pnpm dev` | Starts the Next.js development server with hot module reload |
| `pnpm build` | Creates an optimized production build and type-checks the project |
| `pnpm start` | Serves the production build locally for final review |
| `pnpm lint` | Runs ESLint across the project |
| `pnpm format` | Formats the codebase with Prettier |

> npm users can run the same scripts with `npm run <script>`.

---

## Project Structure

```
badutzy-studio-website/
|-- public/
|   |-- badutzy-logo.png          # Site icon (favicon)
|   |-- badutzy-square.png        # Open Graph and Twitter share image
|   |-- badutzy-studio.png        # Studio emblem
|   |-- BadutZY.png               # Founder avatar
|   `-- games/                    # Cover images for individual game entries
|
|-- src/
|   |-- app/
|   |   |-- layout.tsx            # Root layout, metadata, and global providers
|   |   |-- page.tsx              # Home page, composes all sections in order
|   |   |-- globals.css           # Tailwind CSS and shadcn/ui design tokens
|   |   `-- site.css              # Site-specific styles and theme tokens
|   |
|   |-- components/
|   |   |-- site/
|   |   |   |-- preloader.tsx     # Animated intro shown once per session
|   |   |   |-- nav.tsx           # Site navigation bar with active-link indicator
|   |   |   |-- hero.tsx          # Hero section with interactive hexagon lattice
|   |   |   |-- hex-lattice.tsx   # Hexagon grid that reacts to the pointer
|   |   |   |-- marquee.tsx       # Scroll-speed-reactive discipline marquee
|   |   |   |-- about.tsx         # About section
|   |   |   |-- vision.tsx        # Vision and Mission section
|   |   |   |-- games.tsx         # Game library with detail view
|   |   |   |-- process.tsx       # Five-stage development pipeline
|   |   |   |-- stack.tsx         # Interactive tech stack panels
|   |   |   |-- founder.tsx       # Founder profile and social links
|   |   |   |-- footer.tsx        # Footer with ASCII wordmark and studio links
|   |   |   |-- ascii.tsx         # Canvas-based ASCII art and text effects
|   |   |   |-- cursor.tsx        # Custom cursor ring (mouse and trackpad only)
|   |   |   |-- smooth-scroll.tsx # Lenis smooth scroll integration
|   |   |   |-- primitives.tsx    # Shared motion and layout primitives
|   |   |   `-- icons.tsx         # Custom brand icons
|   |   `-- ui/                   # shadcn/ui component library
|   |
|   |-- data/
|   |   |-- site.ts               # Site copy, navigation, tech stack, and social links
|   |   |-- games.ts              # Single source of truth for the game catalogue
|   |   `-- ascii-art.ts          # Pre-rendered ASCII art for logo and wordmarks
|   |
|   |-- hooks/
|   |   `-- use-mobile.tsx        # Hook for detecting mobile viewports
|   |
|   `-- lib/
|       |-- gsap.ts               # GSAP and ScrollTrigger setup
|       |-- scroll-bus.ts         # Shared scroll listener
|       |-- use-iso-layout-effect.ts
|       `-- utils.ts              # Utility functions
|
|-- next.config.ts
|-- postcss.config.mjs
|-- components.json               # shadcn/ui configuration
|-- eslint.config.mjs
|-- package.json
`-- tsconfig.json
```

---

## Site Sections

The website is a single-page application composed of the following sections, in order.

| Section | Description |
|---|---|
| Preloader | Animated emblem intro with a progress counter, shown once per session and skippable |
| Hero | Studio introduction, tagline, and an interactive hexagon lattice |
| About | Overview of what BadutZY Studio is and how it operates |
| Vision and Mission | The studio's long-term direction and guiding principles |
| Games | Interactive library of current and released game projects |
| Process | The five-stage solo development pipeline, from concept to release |
| Tech Stack | Tools and technologies used across the studio's Unity, Java, and Godot toolchains |
| Founder | Profile of BadutZY, the studio's founder and sole developer |
| Footer | ASCII wordmark and links to official studio channels |

---

## Core Features

| Feature | Description |
|---|---|
| Single-Page Layout | Smooth-scrolling, section-based layout with an active-link navigation bar |
| Interactive Hero | Hexagon lattice that lights up under the pointer, ripples on click, and animates on its own when idle |
| Animated Interface | GSAP-driven reveals, pinned scroll sections, pointer tilt, and magnetic buttons |
| Game Library | Structured game entries with cover images, status badges, and an auto-cycling detail view |
| Interactive Tech Stack | Expandable panels grouped by toolchain, plus a platform table computed from the game data |
| ASCII Art Effects | Canvas-rendered ASCII wordmarks that react to the pointer and animate on entrance |
| Responsive Design | Fully adapted layout for desktop, tablet, and mobile screen sizes |
| Accessibility | All animations respect the `prefers-reduced-motion` setting |
| Search and Social Metadata | Open Graph and Twitter card metadata configured through the Next.js Metadata API |
| Social Integration | Direct links to the studio's and founder's official social and developer profiles |

---

## Design System

| Element | Details |
|---|---|
| Palette | Derived from the studio logo: night violet, hexagon violet, gold, and lavender, with sections alternating between dark and light |
| Display Font | Bricolage Grotesque |
| Body Font | DM Sans |
| Monospace Font | JetBrains Mono, used for ASCII art and technical labels |
| Signature Motif | The hexagon from the studio emblem, repeated across the hero, preloader, and section details |
| Theming | Consistent dark base theme with design tokens defined in `src/app/site.css` and `src/app/globals.css` |

### Motion

- **Preloader:** the emblem draws itself, a counter runs, and a curtain lifts. It plays once per session and can be skipped.
- **Smooth scroll:** Lenis is driven by the GSAP ticker, and ScrollTrigger powers the pinned Process section.
- **Section transitions:** the hero recedes while the next section slides over it.
- **Interactions:** scroll-lit words, pointer tilt, magnetic buttons, a gold cursor ring, and a scroll-speed-reactive marquee.
- **Responsive behavior:** the Process section travels sideways on wide screens and becomes a vertical timeline on small screens.

---

## Game Catalogue

| Game | Genre | Engine | Platform | Status |
|---|---|---|---|---|
| TrashCollector | Educational Game | Java | Windows 10/11 | Released |
| TwinParkour | Puzzle Game | Unity | Windows 10/11 | In Development |
| Super Pixel Bros | 2D Side-scrolling Platformer | Godot | Windows 10/11, Linux, MacOS, Android | Released |

---

## Managing Content

Site content is separated from presentation, so most updates only require editing a data file.

| File | Controls |
|---|---|
| `src/data/site.ts` | Studio name and tagline, navigation links, About, Vision and Mission, pipeline stages, tech stack, founder profile, and all social links |
| `src/data/games.ts` | The game catalogue shown in the Games section and the platform table in the Tech Stack section |
| `src/data/ascii-art.ts` | Pre-rendered ASCII art for the logo and wordmarks |
| `src/app/layout.tsx` | Page title, description, Open Graph, and Twitter metadata |

---

## Adding a New Game Entry

Game entries are managed from a single file, so new projects can be added without touching any component code.

1. Open `src/data/games.ts`.
2. Add a new object to the `games` array with a unique `id`, `title`, `status`, `tagline`, `blurb`, `summary`, and `meta` fields.
3. Optionally add a cover image to `public/games/` and reference it with a leading slash, for example `/games/my-project.png`.
4. Optionally add a `link` field to show a project link once the game has somewhere to link to.

Example entry:

```ts
{
  id: 4,
  title: "My New Game",
  status: "in-development", // "in-development" | "released"
  tagline: "Genre or short label",
  blurb: "A one-line description shown in the list.",
  summary: "A longer description shown in the detail view.",
  meta: [
    { label: "Engine", value: "Godot" },
    { label: "Platform", value: "Windows 10/11" },
    { label: "Release", value: "To be announced" },
  ],
  image: "/games/my-new-game.png",
  link: "https://example.com", // optional
}
```

Both the Games section and the platform table in the Tech Stack section read directly from this file.

---

## Technology Stack

| Layer | Technology | Purpose |
|---|---|---|
| Framework | Next.js 16 (App Router) | Routing, rendering, metadata, and image optimization |
| UI Library | React 19 + TypeScript | Component-based user interface and application logic |
| Styling | Tailwind CSS 4 | Utility-first styling and design tokens |
| UI Components | shadcn/ui + Radix UI | Accessible, composable interface primitives |
| Animation | GSAP + ScrollTrigger | Scroll-based timelines, pinned sections, and interactive effects |
| Smooth Scrolling | Lenis | Inertial scrolling synchronized with the GSAP ticker |
| Motion | Motion (Framer Motion) | Component-level transitions |
| Typography | Fontsource | Self-hosted Bricolage Grotesque, DM Sans, and JetBrains Mono |
| Icons | Lucide React | Icon set used throughout the interface |
| Forms and Validation | React Hook Form + Zod | Form state management and schema validation |
| Linting and Formatting | ESLint + Prettier | Code quality and consistent formatting |
| Hosting and Deployment | Vercel | Continuous deployment and global content delivery |

---

## Deployment

The project is built for deployment on Vercel, which detects Next.js automatically and requires no extra configuration.

1. Push the repository to GitHub.
2. Import the project into [Vercel](https://vercel.com).
3. Deploy. No additional environment variables are required for a standard deployment.
4. Every push to the main branch triggers an automatic redeployment.

---

## Roadmap

The following areas are being considered for future development. This list reflects general direction rather than a fixed release schedule.

- Additional game entries as new projects reach a showable stage
- Expanded project detail pages for released titles
- Further refinement of animations and accessibility across the site
- Official studio domain, replacing the current Vercel subdomain

---

## Contact

BadutZY Studio and its founder can be reached through the official channels listed on the website's Founder and Footer sections, including GitHub, Instagram, YouTube, X, Modrinth, and CurseForge.

| Channel | Link |
|---|---|
| Studio Website | [badutzy-studio.vercel.app](https://badutzy-studio.vercel.app) |
| Studio GitHub | [BadutZY-Studio](https://github.com/BadutZY-Studio) |
| Founder GitHub | [BadutZY](https://github.com/BadutZY) |
| Founder Website | [rizkymp.my.id](https://rizkymp.my.id/) |

---

## License

This project and all associated branding, assets, and game information belong to BadutZY Studio. All rights reserved.

---

<div align="center">

**Built alone, made with dedication - BadutZY Studio**

[Back to Top](#badutzy-studio)

</div>