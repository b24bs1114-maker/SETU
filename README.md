SETU — सेतु

The bridge between a student's confusion and a teacher's insight.

Live Prototype → oosc-frontend.vercel.app

SETU is an AI-powered, NCERT-aligned classroom learning system for Indian schools. A student asks a doubt in their own words; SETU diagnoses the misconception underneath it, explains the idea simply and grounded in textbook content, checks understanding, and gives targeted practice. Those learning moments become signals on the teacher dashboard, turning private confusion into actionable classroom insight.

Try SETU

You have two ways to use the project:

Option 1 — Open the live prototype

No installation required.

Open SETU on Vercel →

Useful routes:

/ — landing page

/learn — student learning experience

/class — teacher dashboard

Option 2 — Run SETU locally

Requires Node.js ≥ 18.18.

# 1. Clone
git clone https://github.com/b24bs1114-maker/SETU.git
cd SETU

# 2. Install dependencies
npm install

# 3. Create local environment
cp .env.example .env.local

# 4. Start the app
npm run dev

Then open:

http://localhost:3000

The default .env.example configuration runs SETU in demo mode, so the complete prototype can be explored without a backend API key.

The Learning Loop

Student doubt
    ↓
Misconception diagnosis
    ↓
Simple, textbook-grounded explanation + citation
    ↓
Quick Check
    ↓
3 adaptive practice questions
    ↓
Mastery update
    ↓
Learning event
    ↓
Teacher dashboard
    ↓
Class misconception patterns
    ↓
Outbreak detection
    ↓
Suggested intervention / exit ticket

The Three Surfaces

Route

Who

What it does

/

Everyone

Introduces the SETU bridge and entry points

/learn

Students

Ask → diagnosis → grounded explanation → Quick Check → 3 practice questions → mastery

/class

Teachers

Class overview, misconception outbreaks, prioritised insights, mastery heat map, student details, and live activity

Both product surfaces support English / हिंदी.

Why SETU?

SETU focuses on the misconception behind a student's question rather than only producing an answer.

A typical interaction looks like:

Student: "Do plants get food from soil?"
        ↓
SETU identifies the likely misconception
        ↓
Explains photosynthesis in simple language
        ↓
Grounds the explanation in textbook/NCERT material
        ↓
Checks understanding
        ↓
Creates targeted practice
        ↓
Updates mastery
        ↓
Surfaces the learning signal to the teacher

Tech Stack

Next.js 14 — App Router

React 18

TypeScript 5 — strict mode

Tailwind CSS v3

Radix UI / shadcn-style primitives

lucide-react

Zustand

Supabase JS — realtime consumption

Playwright — end-to-end tests

Project Structure

app/
  page.tsx                 # /
  learn/                   # /learn
  class/                   # /class
  api/                     # server-side API routes

components/
  layout/                  # shared layout
  setu/                    # SETU domain components
  ui/                      # UI primitives

lib/
  ai/                      # AI providers and generation
  api/                     # frontend API client + realtime
  data/                    # taxonomy / textbook data
  db/                      # database access
  mock/                    # deterministic demo mode
  server/                  # backend-for-frontend adapters
  types/                   # shared contracts
  mastery.ts               # mastery logic

supabase/
  migrations/              # database schema

Demo Mode

SETU can run as a deterministic demo without a live backend.

.env.example defaults to:

NEXT_PUBLIC_DEMO_MODE=true

Demo mode uses the local mock/data layer so judges can explore the full product without external API keys.

Environment Variables

Copy .env.example to .env.local.

Important:

NEXT_PUBLIC_DEMO_MODE=true
NEXT_PUBLIC_API_BASE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=

Only NEXT_PUBLIC_* variables are safe for browser exposure.

Never commit:

.env.local

Supabase service_role keys

AI/model API keys

other server-side secrets

For production backend configuration, keep private secrets server-side.

Development Scripts

npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm test

Recommended pre-push check:

npm run typecheck && npm run lint && npm test

Testing

The Playwright suite covers the major product flows in deterministic demo mode.

npm install
npm run e2e:install
npm test

Hackathon

Built for the OOSC 4.0 Hackathon — IIIT Allahabad.

Problem focus

AI for Equitable Education Access

SETU addresses:

doubt resolution

personalized learning

grounded educational content

language access

adaptive practice

teacher-facing learning insights

Team

Daksh Jain — Team Leader / Product & Full-Stack

Suyash — Full-Stack / Product

Dev Vyas — Full-Stack / AI

Repository

GitHub: https://github.com/b24bs1114-maker/SETU

Live Prototype: https://oosc-frontend.vercel.app/

SETU — building the bridge from one student's confusion to the whole class's understanding.
