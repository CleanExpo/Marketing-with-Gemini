# Pomelli Social Poster Implementation Plan

> **For Antigravity:** REQUIRED WORKFLOW: Use `.agent/workflows/execute-plan.md` to execute this plan in single-flow mode.

**Goal:** Build a secure, Next.js 16 web application that authenticates users, securely stores API keys, orchestration social media generation via Gemini 2.0, and provides a unified dashboard for Pomelli assets.

**Architecture:** A hybrid approach using a Next.js 16 frontend (with Clerk for Auth), a LangChain/Google Cloud Run backend for orchestration, and a local or cloud-proxied Puppeteer/Playwright execution layer for Pomelli interfacing.

**Tech Stack:** Next.js 16 (Turbopack), TailwindCSS, Clerk (Auth), Stripe (Billing), LangChain, Gemini 2.0 Flash, Playwright.

---

### Task 1: Scaffold Next.js Application & Architecture Setup

**Files:**
- Create: `package.json` (auto-generated)
- Create: `src/app/layout.tsx`
- Create: `src/app/page.tsx`
- Create: `tailwind.config.ts`

**Step 1: Create Next.js application**

Run: `npx -y create-next-app@latest ./ --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm`
Expected: Success

**Step 2: Install core dependencies (Clerk, UI, Playwright)**

Run: `npm install @clerk/nextjs lucide-react framer-motion clsx tailwind-merge playwright`
Expected: Success

**Step 3: Commit**

```bash
git add .
git commit -m "chore: scaffold Next.js 16 app with core dependencies"
```

### Task 2: Implement Design System & Taste Skill Guidelines

**Files:**
- Modify: `src/app/globals.css`
- Create: `src/components/ui/glass-card.tsx`

**Step 1: Set up global styles and v8.1-Refined Standard colors**

```css
/* src/app/globals.css */
@tailwind base;
@tailwind components;
@tailwind utilities;

:root {
  --background: 240 10% 3.9%;
  --foreground: 0 0% 98%;
  --card: 240 10% 3.9%;
  --card-foreground: 0 0% 98%;
  --border: 240 3.7% 15.9%;
}

body {
  background-color: hsl(var(--background));
  color: hsl(var(--foreground));
  font-family: 'Inter', sans-serif;
  -webkit-font-smoothing: antialiased;
}
```

**Step 2: Create a premium Glass Card component for UI**

```tsx
// src/components/ui/glass-card.tsx
import { cn } from "@/lib/utils";

export function GlassCard({ className, children }: React.HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cn("rounded-2xl border border-white/5 bg-white/5 backdrop-blur-xl p-6 shadow-2xl", className)}>
      {children}
    </div>
  );
}
```
*(Note: Create `src/lib/utils.ts` if missing during implementation)*

**Step 3: Commit**

```bash
git add src/app/globals.css src/components/ui/glass-card.tsx
git commit -m "feat: setup premium design system and glass card component"
```

### Task 3: Implement Authentication (Clerk)

**Files:**
- Create: `.env.local`
- Modify: `src/app/layout.tsx`
- Create: `src/middleware.ts`
- Create: `src/app/(auth)/sign-in/[[...sign-in]]/page.tsx`

**Step 1: Set up Clerk Provider in Root Layout**

Update `src/app/layout.tsx` to wrap the app in `<ClerkProvider>`.

**Step 2: Add Clerk Middleware**

Create `src/middleware.ts` to protect all routes except public landing pages and webhooks.

**Step 3: Create custom Sign-in Page**

Create `src/app/(auth)/sign-in/[[...sign-in]]/page.tsx` utilizing a styled Clerk `<SignIn />` component.

**Step 4: Commit**

```bash
git add src/app/layout.tsx src/middleware.ts src/app/(auth)/
git commit -m "feat: integrate Clerk authentication"
```

### Task 4: Build the Vault (API Key Management)

**Files:**
- Create: `src/app/dashboard/settings/page.tsx`
- Create: `src/app/api/vault/route.ts`

**Step 1: UI for storing Gemini API Key**

Build the settings page where a user inputs their Gemini API Key. Use the `GlassCard` component.

**Step 2: API Route for Key Storage**

Create an API route `src/app/api/vault/route.ts` that safely encrypts and stores the key in the database (or secure cookie/session for V1).

**Step 3: Commit**

```bash
git add src/app/dashboard/settings/page.tsx src/app/api/vault/route.ts
git commit -m "feat: secure api key vault implementation"
```

### Task 5: Build the Dashboard & Pomelli Orchestration UI

**Files:**
- Create: `src/app/dashboard/page.tsx`
- Create: `src/components/campaign-generator.tsx`

**Step 1: Dashboard Layout**

Create a stunning dashboard displaying active campaigns and generated assets using modern data grids and layout alignment.

**Step 2: Campaign Generator Component**

Build `src/components/campaign-generator.tsx` which collects the client's objective and triggers the AI backend.

**Step 3: Commit**

```bash
git add src/app/dashboard/page.tsx src/components/campaign-generator.tsx
git commit -m "feat: dashboard and campaign generator UI"
```

### Task 6: Implement the AI Orchestration Layer (Gemini)

**Files:**
- Create: `src/app/api/generate/route.ts`

**Step 1: Create Generation API Route**

Create an endpoint that takes the user's objective, retrieves their Gemini API key from the Vault, and calls the Gemini API to formulate the social media copy and the exact Pomelli image generation prompts.

**Step 2: Commit**

```bash
git add src/app/api/generate/route.ts
git commit -m "feat: ai orchestration logic via gemini"
```

### Task 7: Build the POM-Bridge (Pomelli Execution Script)

**Files:**
- Create: `scripts/pomelli-bridge.js`

**Step 1: Create Playwright Automation Script**

Write a Node script (`scripts/pomelli-bridge.js`) utilizing `playwright` that:
1. Opens Pomelli Labs.
2. Accepts authentication context (cookies/session).
3. Inputs the Gemini-generated prompts.
4. Downloads the resulting assets.

**Step 2: Commit**

```bash
git add scripts/pomelli-bridge.js
git commit -m "feat: local playwright script for autonomous pomelli generation"
```
