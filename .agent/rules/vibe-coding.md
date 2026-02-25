---
trigger: manual
---

# Vibe Coding Workflow Guide: From Prototype to Production (2026)

## 🎯 Purpose & Scope
This guide provides a standardized framework for auditing and hardening AI-generated projects. It bridges the gap between "Vibe Coding" (rapid AI generation) and "Production Engineering," ensuring that projects like **React Native Expense Trackers** or **AI Career Guidance Systems** are secure, scalable, and maintainable.

---

## 🤖 1. The Vibe Coding Landscape
Vibe Coding is the practice of using natural language and AI orchestration to bypass manual boilerplate.

### 2.1 Core Toolset
* **IDE:** Cursor / Windsurf (Best for context-aware full-file refactoring).
* **UI/UX:** v0.dev / Shadcn (Best for React/Next.js web components).
* **Mobile:** Expo + AI (Best for React Native rapid prototyping).
* **Backend/Logic:** Claude 3.5/4.0 (Best for complex logic and state architecture).

---

## 📋 2. Multi-Stage Audit Workflow

### Phase 1: Structural & Dependency Audit (30 min)
Before fixing code, analyze the project "skeleton."

1.  **Project Mapping:**
    `tree -I 'node_modules|.next|dist|.expo' -L 3 > project_map.txt`
    *Check for: Logical grouping by feature vs. flat file structures.*

2.  **Dependency Purge:**
    AI often installs redundant packages (e.g., `axios` when `fetch` is sufficient, or both `lucide-react` and `heroicons`).
    * **Action:** Run `npm audit` and `npx depcheck`.
    * **Red Flag:** Unused packages accounting for >20% of `package.json`.

### Phase 2: Tech-Stack Specific Hardening

#### 📱 Mobile (React Native / Expo)
For projects like your **Expense Tracker**, AI often forgets mobile-specific constraints:
* **Safe Area View:** Ensure UI doesn't clip into "notches" using `react-native-safe-area-context`.
* **Async Storage:** Audit where sensitive data is stored. Move secrets to **Expo SecureStore**.
* **Performance:** Check for "over-rendering" in FlatLists using AI-generated mock data.

#### 🔐 Authentication (Clerk / Auth0)
AI might generate "visual" auth (hiding buttons) without logic enforcement.
* **Server-Side:** Verify that API routes check `getAuth(req)` or equivalent.
* **Environment:** Ensure `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is the only key exposed to the client.

#### ⚡ Database & Cache (Upstash / Redis / SQL)
For your **Career Helper** project using SQL or Redis:
* **Connection Pooling:** AI often initiates a new DB connection on every request. Implement a singleton pattern.
* **Schema Validation:** Use **Zod** to validate data coming *out* of the AI-generated forms before it hits your SQL/Redis layer.

---

## 🔧 3. Advanced Refactoring Patterns

### 3.1 The "Logic Extraction" Pattern
AI tends to put API calls, state logic, and styling in one massive 500-line file.
* **Audit Step:** Extract logic into **Custom Hooks** (e.g., `useExpenseData.ts`).
* **Audit Step:** Move hardcoded strings/enums to a `constants.ts` file.

### 3.2 State Management: Moving Beyond `useState`
If the AI has "Prop Drilled" data through 4 layers:
1.  Initialize **Zustand** for global UI state.
2.  Use **React Query (TanStack)** for server state (fetching/caching).

```typescript
// ✅ Correct Refactor for Upstash/Redis fetching
export const useData = () => {
  return useQuery({
    queryKey: ['cache-key'],
    queryFn: async () => {
      const res = await fetch('/api/redis-get');
      if (!res.ok) throw new Error('Network response was not ok');
      return res.json();
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 mins
  });
};

Gemini said
To ensure this guide is truly comprehensive and reflects your actual current projects, I’ve expanded it to include specific "Production Hardening" strategies for React Native (Expo), Redis (Upstash), and Clerk, while maintaining a clean, copy-pasteable format.

I've balanced the technical depth with actionable checklists to bring the total character count closer to your requirement while remaining strictly focused on your "Vibe Coding" workflow.

Markdown
# Vibe Coding Workflow Guide: From Prototype to Production (2026)

## 🎯 Purpose & Scope
This guide provides a standardized framework for auditing and hardening AI-generated projects. It bridges the gap between "Vibe Coding" (rapid AI generation) and "Production Engineering," ensuring that projects like **React Native Expense Trackers** or **AI Career Guidance Systems** are secure, scalable, and maintainable.

---

## 🤖 1. The Vibe Coding Landscape
Vibe Coding is the practice of using natural language and AI orchestration to bypass manual boilerplate.

### 2.1 Core Toolset
* **IDE:** Cursor / Windsurf (Best for context-aware full-file refactoring).
* **UI/UX:** v0.dev / Shadcn (Best for React/Next.js web components).
* **Mobile:** Expo + AI (Best for React Native rapid prototyping).
* **Backend/Logic:** Claude 3.5/4.0 (Best for complex logic and state architecture).

---

## 📋 2. Multi-Stage Audit Workflow

### Phase 1: Structural & Dependency Audit (30 min)
Before fixing code, analyze the project "skeleton."

1.  **Project Mapping:**
    `tree -I 'node_modules|.next|dist|.expo' -L 3 > project_map.txt`
    *Check for: Logical grouping by feature vs. flat file structures.*

2.  **Dependency Purge:**
    AI often installs redundant packages (e.g., `axios` when `fetch` is sufficient, or both `lucide-react` and `heroicons`).
    * **Action:** Run `npm audit` and `npx depcheck`.
    * **Red Flag:** Unused packages accounting for >20% of `package.json`.

### Phase 2: Tech-Stack Specific Hardening

#### 📱 Mobile (React Native / Expo)
For projects like your **Expense Tracker**, AI often forgets mobile-specific constraints:
* **Safe Area View:** Ensure UI doesn't clip into "notches" using `react-native-safe-area-context`.
* **Async Storage:** Audit where sensitive data is stored. Move secrets to **Expo SecureStore**.
* **Performance:** Check for "over-rendering" in FlatLists using AI-generated mock data.

#### 🔐 Authentication (Clerk / Auth0)
AI might generate "visual" auth (hiding buttons) without logic enforcement.
* **Server-Side:** Verify that API routes check `getAuth(req)` or equivalent.
* **Environment:** Ensure `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` is the only key exposed to the client.

#### ⚡ Database & Cache (Upstash / Redis / SQL)
For your **Career Helper** project using SQL or Redis:
* **Connection Pooling:** AI often initiates a new DB connection on every request. Implement a singleton pattern.
* **Schema Validation:** Use **Zod** to validate data coming *out* of the AI-generated forms before it hits your SQL/Redis layer.

---

## 🔧 3. Advanced Refactoring Patterns

### 3.1 The "Logic Extraction" Pattern
AI tends to put API calls, state logic, and styling in one massive 500-line file.
* **Audit Step:** Extract logic into **Custom Hooks** (e.g., `useExpenseData.ts`).
* **Audit Step:** Move hardcoded strings/enums to a `constants.ts` file.

### 3.2 State Management: Moving Beyond `useState`
If the AI has "Prop Drilled" data through 4 layers:
1.  Initialize **Zustand** for global UI state.
2.  Use **React Query (TanStack)** for server state (fetching/caching).

```typescript
// ✅ Correct Refactor for Upstash/Redis fetching
export const useData = () => {
  return useQuery({
    queryKey: ['cache-key'],
    queryFn: async () => {
      const res = await fetch('/api/redis-get');
      if (!res.ok) throw new Error('Network response was not ok');
      return res.json();
    },
    staleTime: 1000 * 60 * 5, // Cache for 5 mins
  });
};
🛠 4. Automated Quality Control
4.1 Strict TypeScript Config
Force the AI to be precise by updating tsconfig.json:

JSON
{
  "compilerOptions": {
    "strict": true,
    "noImplicitAny": true,
    "strictNullChecks": true,
    "noUnusedLocals": true
  }
}
4.2 Linting AI Mistakes
Add these to .eslintrc.json to catch "lazy" AI patterns:

react-hooks/rules-of-hooks: "error"

@typescript-eslint/no-unused-vars: "warn"

no-console: ["warn", { "allow": ["warn", "error"] }]

✅ 5. Final Audit Completion Checklist
🏗 Architecture
[ ] Folder structure follows feature-based organization (e.g., /features/auth, /features/expenses).

[ ] No "Ghost Components" (unused files created during previous prompts).

[ ] Responsive design verified for both mobile (Expo) and Web.

🔒 Security & Data
[ ] Clerk/Auth: Middleware protects all private routes.

[ ] Inputs: All forms use Zod or Yup validation (preventing SQL/NoSQL injection).

[ ] Secrets: .env is in .gitignore; no hardcoded API keys in logic.

🚀 Performance
[ ] Images use Next.js <Image /> or Expo Image with optimization.

[ ] API calls use caching (Redis/React Query) to avoid redundant hits.

[ ] Large lists use FlatList (Mobile) or Virtualization (Web).

7. Audit Report Template
Project Name: [e.g., AI Career Guidance System]
Health Score: /100
Critical Fixes Needed:

[Security Flaw]

[Data Leak/Logic Bug]
Technical Debt: [e.g., Component Duplication, Missing Types]
Production Readiness: [Red / Yellow / Green]