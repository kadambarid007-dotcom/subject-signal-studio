# StudySprint – Smart Study Planner

StudySprint is a mobile-friendly, local-first study planner built for the **IAIB 2026 BUILD – Education competition**. It helps students record study sessions, understand their habits, set realistic goals, and decide what to revise next.

## Problem statement

Students often track study time across notebooks, messages, and memory. That makes it difficult to see whether they are meeting a goal, neglecting a subject, or losing confidence in a topic. StudySprint turns simple study entries into clear totals, charts, reminders, and actionable guidance without requiring an account or a paid service.

## Who it helps

- School, college, and independent students who want a simple study log.
- Learners balancing several subjects or preparing for exams.
- Students who benefit from Pomodoro focus sessions, streaks, and revision prompts.
- Anyone who wants private, browser-based tracking without sign-up.

## Six mandatory features

### F1 – Add a study entry

- Date picker with invalid and future-date rejection.
- Maths, Physics, Chemistry, Biology, English, Computer Science, Other, and custom subjects.
- Positive whole-number minutes from 1 to 1,440.
- Required confidence rating from 1 to 5.
- Field-specific errors, duplicate-entry prevention, success feedback, and form reset.

### F2 – Saved history

- All sessions shown newest first with date, subject, minutes, and confidence.
- Persistent `localStorage` storage; no login, backend, or external service.
- Records survive refreshes and browser restarts on the same browser and device.
- Useful empty states.

### F3 – Edit and delete

- Every field can be edited.
- Individual deletion with confirmation.
- Totals, charts, goal progress, streaks, and alerts recalculate immediately.
- Deleted records are removed from every view.

### F4 – Filter and search

- Subject text search and subject-category filter.
- Custom date range plus Today, Last 7 Days, and Last 30 Days presets.
- Filters combine correctly and show the matching-record count.
- Clear Filters restores the full history.

### F5 – Goals and dashboard

- Total, today, and rolling seven-day study time.
- Default editable weekly goal of 15 hours.
- Clamped completion percentage and exact remaining hours/minutes.
- Rolling seven-day bar chart, subject-distribution chart, recent sessions, and streaks.
- **Date rule:** “this week” always means today plus the previous six calendar days.

### F6 – Smart alerts

- Inactivity alerts for previously studied subjects not studied for three or more days.
- Weekly goal reminders and a positive completion message.
- Least-studied-subject suggestion based on the current rolling seven-day window.
- All alerts are calculated from saved records, never hardcoded.

## Optional features

- **Focus timer:** 25-minute Pomodoro, 5-minute short break, 15-minute long break, custom focus durations, start/pause/resume/reset, and saving completed focus time. Breaks are never counted as study.
- **Study streak:** current and best consecutive-day streaks calculated from actual dates.
- **Revision reminders:** data-driven suggestions with same-day “mark revised” controls.
- **Smart Study Coach:** transparent rule-based priorities using study time, confidence, inactivity, and goal progress. No external AI or API key is used or claimed.
- **Exam countdown:** save exam names and dates and see remaining days.
- **Data management:** CSV export, JSON backup, validated JSON import, optional fictional demo data, and confirmed clear-all.
- Light/dark mode, responsive layouts, accessible labels, empty states, and success/error notifications.

## Technology and libraries

- React 19 and TypeScript
- TanStack Start and TanStack Router
- Tailwind CSS 4 with semantic design tokens
- Recharts for charts
- Lucide React for icons
- Sonner for notifications
- Vitest and Testing Library for automated checks
- Browser `localStorage` for persistence

## AI tools and app builders used

Built and upgraded with **Lovable**, including AI-assisted implementation and testing. The Smart Study Coach itself is rule-based application logic; it does not call an AI service.

## Run locally

Prerequisites: a current Node.js release and either npm or Bun.

```sh
git clone <your-repository-url>
cd <repository-name>
npm install
npm run dev
```

Or with Bun:

```sh
bun install
bun run dev
```

Open the local URL printed by the development server.

### Quality checks

```sh
npm run lint
npm test
```

No environment variables, API keys, accounts, database, or backend setup are required.

## Screenshots

### Desktop dashboard

![StudySprint desktop dashboard](docs/screenshots/dashboard-desktop.png)

### Mobile dashboard

![StudySprint mobile dashboard](docs/screenshots/dashboard-mobile.png)

## Live application

**Live URL:** _Add the published application link here after deployment._

## Data and privacy

Study data is stored only in the current browser under `studysprint-v1`. It does not automatically sync between browsers or devices. Clearing browser storage removes it, so use **Tools → Data → Download backup** for a portable copy. The optional demo dataset is fictional and labelled in the interface.

## GitHub and submission checklist

1. Create a GitHub repository and connect or push this project.
2. Replace `<your-repository-url>` in the setup command with the real repository URL.
3. Publish the app and replace the live URL placeholder above.
4. Confirm the screenshots render correctly on GitHub.
5. Test the published link in a fresh browser and on a phone before submission.
