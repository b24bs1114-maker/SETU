<div align="center">

# SETU — सेतु

### **The bridge between a student's confusion and a teacher's insight.**

**AI-powered · NCERT-aligned · Personalized learning · Teacher intelligence**

[![Live Prototype](https://img.shields.io/badge/Live%20Prototype-Vercel-black?style=for-the-badge&logo=vercel)](https://oosc-frontend.vercel.app/)
[![GitHub](https://img.shields.io/badge/GitHub-Repository-181717?style=for-the-badge&logo=github)](https://github.com/b24bs1114-maker/SETU)
[![Next.js](https://img.shields.io/badge/Next.js-14-black?style=for-the-badge&logo=next.js)](https://nextjs.org/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=for-the-badge&logo=typescript)](https://www.typescriptlang.org/)

</div>

---

## ✦ What is SETU?

SETU is an AI-powered classroom learning system built around a simple idea:

> **A student's private confusion should become meaningful, actionable learning insight.**

A student asks a doubt in their own words. SETU works through the learning loop:

**Doubt → Misconception → Grounded Explanation → Quick Check → Practice → Mastery → Teacher Insight**

The student gets personalized support.  
The teacher gets a clearer picture of **who is struggling, what they misunderstand, and what to do next**.

---

## 🚀 Try SETU

### Option 1 — Open the live prototype

**No installation required.**

👉 **[Open the live SETU prototype](https://oosc-frontend.vercel.app/)**

Useful routes:

| Route | Experience |
|---|---|
| `/` | Product landing page |
| `/learn` | Student learning journey |
| `/class` | Teacher classroom intelligence |

### Option 2 — Run it locally

**Requirement:** Node.js **≥ 18.18**

```bash
git clone https://github.com/b24bs1114-maker/SETU.git
cd SETU
npm install
cp .env.example .env.local
npm run dev
```

Then open:

**http://localhost:3000**

> **Demo mode works out of the box.**  
> The default `.env.example` configuration lets you explore the complete prototype without external API keys.

---

## 🧠 The SETU Learning Loop

```text
┌─────────────────┐
│  Student Doubt  │
└────────┬────────┘
         ↓
┌──────────────────────┐
│ Misconception        │
│ Diagnosis            │
└────────┬─────────────┘
         ↓
┌──────────────────────┐
│ Grounded Explanation │
│ + Citation           │
└────────┬─────────────┘
         ↓
┌──────────────────────┐
│     Quick Check      │
└────────┬─────────────┘
         ↓
┌──────────────────────┐
│  3 Adaptive Practice │
│ Recognition →        │
│ Contrast →           │
│ Application          │
└────────┬─────────────┘
         ↓
┌──────────────────────┐
│       Mastery        │
└────────┬─────────────┘
         ↓
┌──────────────────────┐
│   Teacher Insight    │
│   → Intervention     │
└──────────────────────┘
```

---

## 🎓 Two Experiences, One System

### 👩‍🎓 Student — `/learn`

SETU is designed to feel like a guided learning journey rather than a generic chatbot.

- Ask a natural-language doubt
- Detect the underlying misconception
- Explain the concept at the right level
- Ground the explanation in textbook / NCERT content
- Show a source citation
- Check understanding
- Deliver **exactly 3** targeted practice questions
- Move through **Recognition → Contrast → Application**
- Update the student's mastery state
- Support **English / हिंदी**

### 👨‍🏫 Teacher — `/class`

The teacher side turns individual learning interactions into classroom intelligence.

- Class-level mastery
- Misconception patterns
- Outbreak detection
- Student drill-down
- Prioritized insights
- Learning activity
- Suggested intervention
- Realtime updates where implemented
- Exit-ticket workflow where implemented

The dashboard is designed around four questions:

> **Who needs help?**  
> **What are they struggling with?**  
> **Why are they struggling?**  
> **What should the teacher do next?**

---

## 🔍 Why SETU is Different

Most learning tools stop at:

**Question → Answer**

SETU goes further:

**Question → Misconception → Explanation → Evidence → Practice → Mastery → Teacher Action**

The core idea is simple:

> **SETU doesn't just answer the question. It identifies what the student misunderstood.**

---

## 🛠️ Tech Stack

| Layer | Technology |
|---|---|
| Frontend | **Next.js 14 · React 18 · TypeScript 5** |
| Styling | **Tailwind CSS v3 · Design tokens** |
| UI | **Radix UI / shadcn-style primitives** |
| Icons | **lucide-react** |
| Client state | **Zustand** |
| Data / Realtime | **Supabase JS** |
| Testing | **Playwright** |

---

## 🗂️ Project Structure

```text
SETU/
├── app/
│   ├── page.tsx                 # Landing page
│   ├── learn/                   # Student experience
│   ├── class/                   # Teacher dashboard
│   └── api/                    # Server-side API routes
│
├── components/
│   ├── layout/                  # Shared layout
│   ├── setu/                    # SETU domain components
│   └── ui/                      # UI primitives
│
├── lib/
│   ├── ai/                      # AI providers + generation
│   ├── api/                     # API client + realtime
│   ├── data/                    # Taxonomy / textbook data
│   ├── db/                      # Database access
│   ├── mock/                    # Deterministic demo mode
│   ├── server/                  # Backend-for-frontend adapters
│   ├── types/                   # Shared contracts
│   └── mastery.ts               # Mastery logic
│
├── supabase/
│   └── migrations/              # Database schema
│
├── e2e/                         # Playwright tests
├── package.json
└── README.md
```

---

## ⚡ Demo Mode

SETU includes a deterministic demo mode so the prototype remains usable without external AI keys or a live backend.

Default:

```env
NEXT_PUBLIC_DEMO_MODE=true
```

This lets judges explore the core learning experience immediately.

---

## 🔐 Environment Variables

Create your local environment:

```bash
cp .env.example .env.local
```

Common variables:

```env
NEXT_PUBLIC_DEMO_MODE=true
NEXT_PUBLIC_API_BASE_URL=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
```

### Security

**Never commit `.env.local`.**

Never expose:

- Supabase `service_role` keys
- AI/model API keys
- Other server-side secrets

Only intentionally public `NEXT_PUBLIC_*` variables should reach the browser.

---

## 🧪 Development & Testing

```bash
npm run dev
npm run build
npm run start
npm run lint
npm run typecheck
npm test
```

Recommended pre-push gate:

```bash
npm run typecheck && npm run lint && npm test
```

For first-time Playwright setup:

```bash
npm run e2e:install
npm test
```

---

## 🏆 OOSC 4.0 Hackathon

**Problem area:** AI for Equitable Education Access

SETU directly addresses:

- Doubt resolution
- Personalized learning
- Grounded educational content
- Language access
- Adaptive practice
- Teacher-facing learning insights

### Team Catalyst

| Member | Role |
|---|---|
| **Daksh Jain** | Team Leader · Product & Full-Stack |
| **Suyash** | Full-Stack · Product |
| **Dev Vyas** | Full-Stack · AI |

---

## 🔗 Links

- 🌐 **Live Prototype:** https://oosc-frontend.vercel.app/
- 💻 **GitHub:** https://github.com/b24bs1114-maker/SETU

---

<div align="center">

### **SETU**
**Building the bridge from one student's confusion to the whole class's understanding.**

</div>
