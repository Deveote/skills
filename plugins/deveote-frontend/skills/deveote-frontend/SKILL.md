---
name: deveote-frontend
description: Deveote's opinionated frontend engineering standards for Next.js/React/TypeScript projects. Covers Tailwind v4 canonical class rules, Huge Icons usage (not Lucide), the 350-line file limit, interactive element UX baselines (cursor-pointer, focus rings, hover/disabled states), responsive design patterns (breakpoints, tables, tabs, modals, forms, spacing), shadcn/ui usage conventions, the `src/app/` route-files-only rule, and the rule that all non-shadcn custom components live under `components/custom/` with feature-based subfolders. Use this skill whenever the user asks to build, edit, style, review, or refactor frontend code — pages, components, layouts, forms, tables, modals, dashboards, UI work — in any Next.js, React, or TypeScript project, even if they don't explicitly mention these standards. Also use it when reviewing existing frontend code for consistency, responsiveness, or Tailwind class hygiene.
---

# Deveote's Frontend Standards

These are opinionated standards for building frontend applications. Apply them in any Next.js / React / TypeScript project unless the project's own `CLAUDE.md` or the user explicitly overrides them.

If a project uses a different stack (e.g., Vue, plain CSS, Lucide instead of Huge Icons), adapt the spirit of the rules rather than forcing the exact conventions. Stack-specific rules (like Tailwind canonical classes) only apply when that stack is in use.

## Package Manager

**Always use `pnpm`.** Never use `npm` or `yarn`, even if a project has a `package-lock.json` or `yarn.lock` — flag the mismatch and switch to pnpm. All install, add, remove, run, and dlx commands go through pnpm (e.g., `pnpm install`, `pnpm add <pkg>`, `pnpm dlx shadcn@latest add <component>`, `pnpm build`, `pnpm dev`).

## Core Rules

1. **Max 350 lines per file.** When a file approaches this, split it into smaller components in the same directory. Long files are hard to review, navigate, and reason about.
2. **Modern, efficient TypeScript.** Prefer `satisfies`, `as const`, `Record`, mapped types, and discriminated unions. No `any`. Use inference over redundant annotations.
3. **Validate every implementation.** Run `pnpm build` to confirm no type errors or build failures before claiming work is done. Visually verify UI when possible.
4. **Ask when unclear.** If requirements or implementation details are ambiguous, ask rather than assume.
5. **Push back on bad ideas.** If an instruction conflicts with conventions, adds unnecessary complexity, or is a bad practice, say so and suggest a better approach. Do not blindly agree.
6. **100% design fidelity.** When a design (Figma, mock, screenshot) is provided, replicate it exactly — spacing, colors, typography, radii, shadows, layout. Do not approximate.
7. **Follow established patterns.** When no design is provided, study existing pages and components in the codebase to match the established patterns, spacing, and component usage. Be consistent with what is already built.
8. **Fully responsive.** Every component and page must work across mobile, tablet, and desktop. Never build desktop-only layouts. See the Responsive Design section below.
9. **Wire up navigation and interactions.** Pages that relate (list → detail, form → success) must be linked with proper routing (`<Link>`, `useRouter`). Interactive elements (dropdowns, modals, tabs, accordions, tooltips) must be fully functional — never leave them as static/visual-only.
10. **No em-dashes anywhere.** Never output the em-dash character (`—`, U+2014) in frontend work. This applies to all UI copy (headings, labels, buttons, placeholders, empty states, error messages, toasts, tooltips), JSX text, string literals, JSDoc, and code comments. Also avoid en-dashes (`–`, U+2013) in copy — use a regular hyphen (`-`), a colon, a semicolon, parentheses, or rewrite the sentence. Before finishing any frontend task, scan your diff for `—` and `–` and remove them. This rule applies only to output you produce — do not rewrite unrelated existing content just to strip em-dashes.

## Icons

Prefer **Huge Icons** (`@hugeicons/react`, `@hugeicons/core-free-icons`) for all icons. Do not use Lucide React.

If a project is already standardized on Lucide or another icon library, match that — don't mix libraries in a single project. When starting a new project, default to Huge Icons.

## File & Directory Conventions

- Follow standard Next.js App Router conventions (layouts, pages, route groups, server components by default, `"use client"` only when needed).
- **`src/app/` contains only Next.js route files.** The only files allowed inside `src/app/` are Next.js special files: `page.tsx`, `layout.tsx`, `loading.tsx`, `error.tsx`, `not-found.tsx`, `route.ts`. Never place component files (tabs, modals, tables, headers, etc.) alongside page files in the app directory — they belong in `src/components/custom/`.
- **Two-folder component rule — this is strict:**
  - `@/components/ui/` — shadcn/ui foundation components ONLY. Added via `pnpm dlx shadcn@latest add <component>`. Nothing else ever goes here.
  - `@/components/custom/` — EVERY other component. If a component is not a shadcn foundation primitive, it MUST live under `components/custom/`, no exceptions. This includes composite components, domain/feature components, layout pieces (headers, sidebars, shells), auth components, forms, modals, tables, charts, empty states, skeletons, providers, wrappers, and one-off page sections.
  - Never create sibling folders like `components/auth/`, `components/dashboard/`, `components/forms/`, `components/layout/`, etc. directly under `components/`. They all nest inside `components/custom/` (e.g., `components/custom/auth/`, `components/custom/dashboard/`, `components/custom/forms/`).
  - **Subgroup freely inside `custom/` for separation of concern.** Organize by feature, route, or domain — e.g., `components/custom/auth/`, `components/custom/learning/group-lessons/detail/`, `components/custom/dashboard/stats/`. Mirror the `src/app/` route structure for feature components when it helps, but pure cross-cutting pieces (e.g., `components/custom/layout/`, `components/custom/providers/`) are fine.
  - When refactoring an existing project that has components outside `custom/`, flag it and move them into `components/custom/<subgroup>/` unless the project's `CLAUDE.md` explicitly says otherwise.
- Use `cn()` from `@/lib/utils` for conditional class merging.

## Tailwind v4 Canonical Classes

When the project uses Tailwind (especially v4 with CSS-only config), always use canonical Tailwind classes instead of arbitrary values when a theme token or standard utility exists. This keeps styling centralized, readable, and consistent.

- **Use theme color tokens** instead of raw hex values. If the project defines `--color-button-primary-hover`, use `hover:bg-button-primary-hover`, not `hover:bg-[#38206f]`.
- **Use shadow tokens** defined in `globals.css` (e.g., `shadow-card`, `shadow-button-primary`, `shadow-dropdown`) instead of inline arbitrary shadows.
- **Use bare numbers for ring width**: `ring-3`, not `ring-[3px]`.
- **Use named radius tokens** where defined: `rounded-xs`, `rounded-sm`, `rounded-md`, `rounded-lg` — not `rounded-[4px]` or `rounded-[10px]`.
- **Use canonical negative prefix**: `-outline-offset-1`, not `outline-offset-[-1px]`.
- **Use the spacing scale** for dimensions: `max-w-150`, `left-2.5`, `gap-0.75` — not `max-w-[600px]`, `left-[10px]`, `gap-[3px]`.
- **Use border width scale**: `border-5`, not `border-[5px]`.
- **No arbitrary `[...]` values when a token or utility exists.** Only use arbitrary values when no matching theme token or standard utility is available. Before adding one, search `globals.css` thoroughly.
- **Promote repeated arbitrary values to tokens.** If an arbitrary value appears (or would appear) across multiple files, don't inline it — define a new theme token in `globals.css` and use the canonical class.

**Why this matters:** arbitrary values scatter styling decisions across the codebase and break the design system. Tokens make global changes possible (change one var, every usage updates) and make code reviews much faster.

## Interactive Element Standards

Baseline UX behaviors for all interactive elements. Do not rely on browser defaults — enforce them explicitly.

- **Cursor pointer on all clickable elements.** Buttons, links, CTAs, icon buttons, tabs, dropdown triggers, clickable table rows, and any element with an `onClick` handler must have `cursor-pointer`.
- **No default focus outlines on inputs during interaction.** Remove the default browser outline/ring on inputs, textareas, and selects when focused. Use `focus-visible:outline-none` or `focus:ring-0 focus:outline-none` as appropriate. If a custom focus indicator is needed (e.g., border color change on focus), apply it explicitly instead of relying on the browser default.
- **Visible hover/active states.** Buttons, links, and clickable elements must have distinct `hover:` and/or `active:` styles (background shift, opacity change) so users get clear feedback.
- **Disabled states.** Disabled buttons and inputs must use `cursor-not-allowed` with visually muted styles (`opacity-50` or disabled color tokens). Never leave disabled elements looking identical to active ones.
- **Transition smoothing.** Apply `transition-colors` or `transition-all duration-150` to interactive elements for polished hover/focus/active state changes. Avoid jarring instant style flips.

## Responsive Design Standards

Since designs are often desktop-only, mobile and tablet responsiveness must be inferred using the rules below. Apply them consistently across every page and component.

### Breakpoint Strategy

- **Mobile-first.** Write base styles for mobile (`< 640px`), then layer `sm:` (640px), `md:` (768px), `lg:` (1024px), `xl:` (1280px) overrides.
- **Key breakpoints:** `md:` is the primary breakpoint separating mobile from desktop layouts. Use `sm:` for minor tweaks. Use `lg:` and `xl:` for wide desktop refinements.
- **Never hide critical content.** Use layout changes (stacking, collapsing, scrolling) rather than `hidden` to remove important info on smaller screens. Only hide secondary/decorative elements.

### Layout & Containers

- **Page padding:** `px-4 sm:px-6 lg:px-8`. Never use fixed large padding that wastes mobile space.
- **Stack on mobile, row on desktop.** Multi-column layouts (`flex-row`, `grid-cols-*`) must stack vertically on mobile: `flex-col md:flex-row` or `grid-cols-1 md:grid-cols-2 lg:grid-cols-3`.
- **Full-width on mobile.** Cards, forms, and content blocks should be `w-full` on mobile. Only constrain width (`max-w-*`) at larger breakpoints.
- **Sidebar layout.** The sidebar is hidden on mobile and toggled via a hamburger menu. Main content takes full width on mobile. Sidebar visible by default only on `lg:` and above.
- **Gap scaling.** Smaller gaps on mobile: `gap-3 md:gap-4 lg:gap-6`. Don't use desktop-sized gaps (`gap-8`, `gap-10`) without a smaller mobile default.

### Typography

- **Scale down headings on mobile.** Reduce by 1-2 sizes:
  - Page titles: `text-xl md:text-2xl lg:text-3xl`
  - Section headings: `text-lg md:text-xl`
  - Card titles: `text-base md:text-lg`
- **Body text stays consistent.** Don't scale down `text-sm`/`text-base` — it must stay legible on small screens.
- **Truncate long text.** On mobile, use `truncate` or `line-clamp-*` for long names, descriptions, or emails that would break layouts. Provide the full value via `title` or tooltip.

### Tables

- **Horizontal scroll wrapper.** Every data table must be wrapped in a `div` with `overflow-x-auto` so it scrolls horizontally on mobile. Never let columns squish to unreadable widths.
- **Minimum column widths.** Apply `min-w-*` (e.g., `min-w-32`, `min-w-40`) to columns with meaningful data (names, emails, dates) to prevent collapse.
- **Pin key columns (optional).** For wide tables, consider making the first column sticky (`sticky left-0 bg-white z-10`) so the identifier stays visible while scrolling.
- **Cards on mobile (when appropriate).** For simple data lists (3-5 fields), consider switching from a table to stacked cards on mobile: `hidden md:table` for the table, `md:hidden` for card layout. Only do this for simple lists — complex tables should scroll.

### Tabs & Navigation

- **Scrollable tabs.** With more than 3-4 tabs, wrap in `overflow-x-auto` with `flex-nowrap` so tabs scroll horizontally rather than squish.
- **Wrapping tabs (when appropriate).** For 2-4 short-label tabs, allow `flex-wrap` so they wrap rather than overflow. Use judgement: wrap short labels, scroll long labels.
- **Tab sizing.** Tabs should not have rigid large widths on mobile. Use `whitespace-nowrap` on tab labels and let the container handle overflow.

### Buttons & Actions

- **Full-width buttons on mobile.** Primary actions (submit, save, confirm) should be `w-full sm:w-auto` so they're easy to tap.
- **Button groups stack vertically on mobile:** `flex-col sm:flex-row`. Place the primary action first (top when stacked).
- **Icon buttons for space-saving.** On mobile, collapse labeled buttons into icon-only buttons with tooltips where space is tight.
- **Minimum tap target.** Tappable elements must be at least `min-h-11 min-w-11` (44px) on mobile for accessibility.

### Modals & Dialogs

- **Full-screen on mobile.** Modals should be nearly full-screen on mobile (`w-full h-full sm:max-w-lg sm:h-auto sm:rounded-lg`). Use `sm:` to restore the centered floating dialog on larger screens.
- **Scrollable modal content.** Modal body must be scrollable (`overflow-y-auto`) with a max height so long forms don't push buttons off-screen.
- **Sticky modal actions.** Footer buttons (cancel/confirm) must stay visible at the bottom, not scroll away with content.

### Forms

- **Single column on mobile.** Multi-column form layouts collapse to a single column on mobile: `grid-cols-1 md:grid-cols-2`.
- **Full-width inputs.** All inputs, selects, and textareas must be `w-full` on mobile. Never use fixed widths that cause horizontal overflow.
- **Adequate input height.** Comfortable tap height on mobile — at least `h-10` (40px) or `h-11` (44px).

### Images & Media

- **Responsive images.** Use `w-full h-auto` or `object-cover` with responsive container sizing. Never use fixed pixel dimensions that overflow on mobile.
- **Avatar scaling.** Scale down large avatars: `size-8 md:size-10 lg:size-12`.

### Spacing & Padding

- **Reduce padding on mobile.** Desktop values should scale down:
  - Card padding: `p-4 md:p-6 lg:p-8`
  - Section spacing: `py-4 md:py-6 lg:py-8`
  - Element margins: `mb-4 md:mb-6`
- **Never use fixed large spacing as base.** Always set the mobile value first, then increase with breakpoint prefixes.

### Filters & Search

- **Collapsible filters on mobile.** If a page has multiple filter controls, collapse them behind a "Filters" button on mobile instead of showing all inline. Use a sheet/drawer or expandable section.
- **Full-width search.** Search inputs `w-full` on mobile, not constrained to a small fixed width.
- **Stack filter controls.** Filter dropdowns that sit side-by-side on desktop should stack or wrap on mobile: `flex-wrap` or `flex-col sm:flex-row`.

### Stats & Metric Cards

- **Grid adaptation.** Stats grids should flow `grid-cols-1 sm:grid-cols-2 lg:grid-cols-4` so cards stack on mobile and tile on larger screens.
- **Compact stat display.** On mobile, tighter padding and slightly smaller text for stat values while keeping readable.

### Empty States & Illustrations

- **Scale down illustrations.** Large empty-state images should have `max-w-48 md:max-w-64` or similar so they don't dominate the mobile viewport.
- **Center and constrain text.** Empty state messages should be `text-center max-w-sm mx-auto` to avoid long lines on wide screens.

## Working with shadcn/ui

- Base components (Button, Input, Label, Checkbox, etc.) live in `@/components/ui/` and are added via `pnpm dlx shadcn@latest add <component>`.
- Don't write custom base components when a shadcn equivalent exists — add and extend it.
- Style overrides go through the `className` prop using `cn()`, not by forking the component.
- When modifying a shadcn component (e.g., swapping Lucide for Huge Icons), document the change and keep the file under the 350-line limit.

## How to apply this skill

When starting frontend work in a project:

1. Check for a project-level `CLAUDE.md` — project instructions override these defaults.
2. Look at the project's existing components and globals.css to understand the concrete tokens and patterns already in use.
3. Apply the rules above while matching the project's specific tokens, spacing scale, and component library.

When the project is a greenfield/new setup, these standards become the starting defaults.
