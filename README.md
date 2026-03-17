# Pomelli Social Automator

A specialized Next.js 16 application designed to interface with Google's Pomelli Labs, generating and orchestrating high-end social media campaigns autonomously.

## 🚀 Quick Start

1. **Install Dependencies:**
   ```bash
   npm install
   ```

2. **Environment Variables:**
   Copy `.env.local` or create it in the root with your Clerk credentials.

   ```env
   NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_test_...
   CLERK_SECRET_KEY=sk_test_...
   NEXT_PUBLIC_CLERK_SIGN_IN_URL=/sign-in
   ```

3. **Run the Development Server:**
   ```bash
   npm run dev
   ```

   Navigate to `http://localhost:3000/dashboard` (or port offset). You will be prompted to sign in.

## 🤖 The Vault & Orchestration

Once signed in, direct the client to **The Vault** (`/dashboard/settings`) to securely input their Google AI Studio API Key.

The AI Orchestrator (`/api/generate`) will rely on this key to prompt Gemini 2.0 Flash, which in turn outputs optimal generation strings for the POM-Bridge execution.

## 🌉 Running POM-Bridge

The POM-Bridge script leverages Headless Chrome (Playwright) to map the Gemini outputs autonomously into the Pomelli interface.

To test the bridge:
```bash
node scripts/pomelli-bridge.js
```

## 🏗️ Architecture Stack
- **Engine**: Next.js 16 (App Router)
- **UI**: Tailwind CSS 4, React Lucide, Framer Motion
- **Authentication**: Clerk
- **Automation**: Playwright (Headless Chromium)
- **Aesthetic**: v8.1-Refined Standard (Dark Mode Native, Glass Cards)
