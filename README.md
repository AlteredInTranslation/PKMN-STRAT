# 🧬 Pokémon Infinite Fusion Synergy Analyzer ⚡

A high-performance, visually polished full-stack application designed specifically for **Pokémon Infinite Fusion** players to calculate optimal party type-synergy, visualize core team defenses, and receive mathematically sound fusion recommendations via Gemini API.

This project delivers a real-world demonstration of modular frontend engineering, server-side design, and advanced third-party API error resilience.

---

## 🚀 Live Links & Previews
* **Development Build:** [https://ais-dev-ij7j7trfy5d75fxclqeabp-106610167376.europe-west2.run.app](https://ais-dev-ij7j7trfy5d75fxclqeabp-106610167376.europe-west2.run.app)
* **Shared Workspace:** [https://ais-pre-ij7j7trfy5d75fxclqeabp-106610167376.europe-west2.run.app](https://ais-pre-ij7j7trfy5d75fxclqeabp-106610167376.europe-west2.run.app)

---

## 🎨 Creative Showcase & Purpose
In Pokémon Infinite Fusion, players splice two Pokémon together to create custom typings, abilities, and movepools. Standard competitive team builders (which rely heavily on pre-existing Smogon tiers or static VGC meta lists) break down under millions of prospective fusion combinations. 

The **Pokémon Infinite Fusion Synergy Analyzer** solves this through **pure type-versus-type mathematical calculus**. Instead of relying on rigid, pre-defined tiers, the application evaluates the exact defensive matrix of the active roster, computes its collective weaknesses, and leverages generative model intelligence to calculate perfect mathematical counter-typings and functional fusion suggestions.

---

## 🛠️ High-Performance Tech Stack

The application employs a robust, modular, and modern architecture:

### **Frontend (SPA Presentation)**
* **React 18 + Vite** — High-speed, modern component-driven developer workflow with Hot Module Replacement constraints handled elegantly.
* **TypeScript (Strict Typings)** — Enforces type-safe models across custom Pokémon type matrices, defensive multipliers, and backend synergy response payloads.
* **Tailwind CSS v4** — Framed by a custom slate-grey, high-contrast visual theme emphasizing strong negative space, fluid layout grids, and interactive touch targets (>44px).
* **Framer Motion (`motion/react`)** — Fluid entering transitions, hover state feedback, and staggering slide-ins for dynamic advice cards.
* **Lucide React** — For uniform, highly clean icon assets throughout the sidebar, tooltip, and primary interface.

### **Backend Rest API Proxy**
* **Node.js + Express** — Thin proxy layers keeping secret credentials strictly secure on the server, avoiding any public client-side API key leakage.
* **Google GenAI SDK (`@google/genai`)** — Direct, native integration with Gemini models to construct precise JSON-schema structured synergy outputs.

---

## ✨ Primary Recruiter-Facing Highlights

If you are a technical recruiter or hiring manager reviewing this project, here are some core architectural items highlighting advanced full-stack capability:

### 1. 🛡️ High-Resilience GenAI Integration & Fallbacks
External APIs are prone to transient rate-limiting and temporary unavailability under high demand. This app implements an production-grade API gateway pattern:
* **Exponential Backoff Retries:** Automatically intercepts transient status codes (`503 Status`, `429 Rate Limit`, `Resource Exhausted`) and schedules immediate retries with a growing delay factor (`delay * 2.2`).
* **Multi-Model Fallback Handshake:** If the primary high-tier model (`gemini-3.5-flash`) faces temporary spikes in queue times or availability, the backend gracefully cascades down to a secondary fallback model (`gemini-3.1-flash-lite`). It exhaustively exhausts retries on both models before surfacing user-facing feedback, ensuring maximum up-time.

### 2. 🧮 Interactive Defense Multipliers and Calculus
* Under the hood, a recursive type-matching algorithm evaluates the effectiveness multiplier of all standard Pokémon types against the combined team slots.
* Displays slot-by-slot detail containing **4x weaknesses**, **resistances (including ¼x indicators)**, and **immunities** dynamically calculated on state updates.

### 3. 🎯 Clean User Experience (UX) Enhancements
* **Party Balance Index (%):** A dynamic composite score indicating the overall defensive health of the active team.
* **Interactive Explanatory Tooltips:** Styled cleanly using Tailwind's `group-hover/tooltip` triggers, providing clear context of complex mathematical indices (e.g., explaining exactly what the balance index evaluates on hover of the Help icon).
* **Precise Side-by-Side Viewport:** Generous padding, fully responsive breakpoints, custom-styled utility scrollbars, and clean interactive feedback.

---

## 📁 System Architecture & Directory Structure

```text
├── server.ts                 # Express proxy server with resilient retry handling & Gemini model fallbacks
├── src/
│   ├── App.tsx               # Primary interface, dashboard grid, and reactive state management
│   ├── types.ts              # Contract definitions for Pokemons, Synergies, and API interactions
│   ├── main.tsx              # Application entrypoint
│   └── index.css             # Tailwind imports, typography, and custom core utility themes
├── package.json              # Bundling scripts, server targets, and strict package requirements
└── vite.config.ts            # Development server proxy and asset compiling configurations
```

---

## ⚙️ Running Locally & Dev Setup

Follow these simple steps to spin up the development environment:

### **1. Install Dependencies**
```bash
npm install
```

### **2. Configure Environment Secrets**
Create a `.env` file in the root directory (using `.env.example` as a baseline):
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3000
```

### **3. Start Development Server**
Runs the Express proxy and Vite live reload compiler together:
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) to view the application.

### **4. Build for Production**
Bundles the frontend assets into static files and compiles the backend into a clean, bundled CJS server format inside `dist/`:
```bash
npm run build
npm start
```

---

## 🏆 Summary of Engineering Best Practices
* **No Mock Slop:** Real-world API communication utilizing actual schema verification; no hardcoded simulation delays.
* **Separation of Concerns:** Client remains completely dumb to API structures and secrets; the server serves as the sole math/AI negotiator.
* **Clean Typings:** Strict TypeScript configuration (`noImplicitAny`, parameter audits) eliminates runtime indexing issues.
* **Defensive Design:** Handled edge cases including empty rosters, missing keys, and transient network dropouts with polite fallback states.
