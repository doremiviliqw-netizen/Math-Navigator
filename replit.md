# MathKZ - Образовательный математический портал

## Overview

Full-stack educational math platform for Kazakhstan students (grades 1-11). Built with React + Vite frontend, Express backend, and PostgreSQL database.

## Stack

- **Monorepo tool**: pnpm workspaces
- **Node.js version**: 24
- **Package manager**: pnpm
- **TypeScript version**: 5.9
- **Frontend**: React 19 + Vite + TailwindCSS + shadcn/ui
- **Backend**: Express 5
- **Database**: PostgreSQL + Drizzle ORM
- **Validation**: Zod, drizzle-zod
- **API codegen**: Orval (from OpenAPI spec)
- **AI**: OpenAI GPT (via Replit AI Integrations)
- **3D Graphics**: Three.js + @react-three/fiber
- **Animations**: Framer Motion
- **Math Rendering**: KaTeX
- **State Management**: Zustand
- **Auth**: Express Session + bcryptjs

## Structure

```text
artifacts-monorepo/
├── artifacts/
│   ├── api-server/       # Express API server
│   └── mathkz/           # React + Vite frontend (at /)
├── lib/
│   ├── api-spec/         # OpenAPI spec + Orval codegen
│   ├── api-client-react/ # Generated React Query hooks
│   ├── api-zod/          # Generated Zod schemas
│   └── db/               # Drizzle ORM schema + DB
└── scripts/              # Utility scripts
```

## Developer Account

- **Email**: developer@mathkz.kz
- **Password**: dinamalika_luchshie_aitishniki2
- Access: admin dashboard with user stats, task completions

## Features

- Grades 1-11 with Algebra, Geometry, Trigonometry, Arithmetic, Functions & Graphs
- Formulas with LaTeX rendering, notes/conspects, practice problems
- Interactive 2D graph viewer (mathjs-powered)
- 3D geometry models (Three.js)
- Scientific calculator
- Community forum
- Exam prep: ENT, SAT, OGE
- Tutoring services (prices in KZT)
- Daily equations with XP/level system
- AI math chat (GPT-5-mini)
- Image import to solve math problems (like Photomath)
- User registration + progress tracking
- Language switcher: Russian, Kazakh, English
- Instagram link in footer: https://www.instagram.com/lioqllii

## API Routes

All routes prefixed with `/api`:
- Auth: `/auth/register`, `/auth/login`, `/auth/logout`, `/auth/me`
- Users: `/users` (dev only)
- Progress: `/users/:id/progress`, `/progress/complete-task`
- Daily: `/daily/equation`, `/daily/solve`
- Community: `/community/posts`, `/community/posts/:id/like`
- AI: `/ai/chat`, `/ai/solve-image`
- Tutoring: `/tutoring/services`, `/tutoring/book`
- Stats: `/stats/dashboard` (dev only)

## Level System

- 100 XP = 1 level
- XP earned from: completing topics, daily equations, tests
- Daily streak tracking
