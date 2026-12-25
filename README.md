# Dimple Bansal — Software Engineer & AI Systems Portfolio

Editorial software engineering portfolio built with **Next.js (App Router)**, **TypeScript**, **Three.js (WebGL)**, **Framer Motion**, and **Tailwind CSS**, featuring an interactive F1 carbon-chassis studio intro, aerodynamic WebGL wind-tunnel background, top-view F1 scrollbar, interactive project workbenches, and live GitHub repository synchronization.

> **Live Website:** [portfolio-eight-sigma-j4um04nbmh.vercel.app](https://portfolio-eight-sigma-j4um04nbmh.vercel.app)

## Architecture & Features

- **Interactive 3D F1 Intro & Wind-Tunnel Streamlines:** Cursor/touch-reactive 3D carbon F1 turntable (`RoomEnvironment` PBR reflections), circular tire-smoke donut physics, reference glass shatter transition, custom top-view F1 scrollbar, and reactive `HeroWindTunnel3D` WebGL streamlines.
- **Interactive Project Workbenches:** Live deterministic priority calculator (**Plannr**), stateful LangGraph tool-calling trace (**AI Agents Lab**), document-to-JSON pipeline viewer (**Resume Parser**), constraint meal simulator (**Diet Recommendation System**), and regression spending preview (**Expense Tracker & Forecaster**).
- **Capabilities Evidence Matrix & Built-In Print CV:** Interactive stack tracer paired with a print-ready white-paper **Curriculum Vitae** modal (`window.print()`).
- **Automatic GitHub Sync:** Automatically fetches newly published public repositories from [@Dimple-Bansal-003](https://github.com/Dimple-Bansal-003) on load alongside scheduled static snapshot updates.

## Tech Stack

- **Framework:** Next.js 15 (`output: "export"`), React 19, TypeScript
- **3D & Motion:** Three.js (`MeshPhysicalMaterial`, `ACESFilmicToneMapping`, `RoomEnvironment`), Framer Motion
- **Styling:** Tailwind CSS v4, Radix UI, Lucide Icons

## Run Locally

```bash
npm install
npm run dev
```

Build static export output (`out/`):

```bash
npm run build
```

## Contact

- **Email:** [dimple03bansal@gmail.com](mailto:dimple03bansal@gmail.com)
- **GitHub:** [github.com/Dimple-Bansal-003](https://github.com/Dimple-Bansal-003)
- **LinkedIn:** [linkedin.com/in/dimple-369-bansal](https://www.linkedin.com/in/dimple-369-bansal)
