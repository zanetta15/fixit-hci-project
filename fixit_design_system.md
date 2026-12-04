---
name: "FixIt Ghana Design System"
description: "A trustworthy, high-clarity light-mode design system for FixIt, Accra's hybrid home maintenance and repair marketplace."
---

## Overview

FixIt connects homeowners and property managers in Accra, Ghana with vetted, reliable tradespeople—plumbers, electricians, carpenters, painters, appliance technicians, and cleaners. The interface balances commercial polish with everyday approachability, making both self-service technician discovery and managed repair requests effortless for users of all digital literacy levels.

The design system follows a **Corporate / Modern** aesthetic anchored by deep navy trust, warm off-white breathing room, crisp white cards, and energetic orange calls to action. Layout hierarchy relies on generous whitespace, clear typographic scale, and subtle elevation rather than decorative gradients or visual clutter.

## Colors

FixIt uses a light-mode-first palette built around Deep Navy (`#142B4A`) for authority and navigation, Bright Orange (`#FF8A36`) for high-priority calls to action, and Warm Off-White (`#F8F9FB`) canvas backgrounds that let pure White (`#FFFFFF`) service cards stand out cleanly.

- **Primary (`#142B4A`):** Deep navy blue for primary buttons, active navigation states, headers, and brand trust anchors.
- **Secondary (`#FF8A36`):** Bright orange for key conversion CTAs ("Book This Professional", "Request a Repair"), featured highlights, and active step accents.
- **Background (`#F8F9FB`) & Surface (`#FFFFFF`):** Warm off-white page canvas paired with pure white cards and subtle neutral dividers.
- **Text (`#202938`):** Dark charcoal for crisp, high-contrast legibility on light surfaces.
- **Semantic Status:** Green (`#269B68`) for verified badges and completed jobs, Amber (`#F4B740`) for pending/in-progress states, and Crimson (`#BA1A1A`) for errors and cancellations.

```yaml
colors:
  primary: "#142B4A"
  on-primary: "#FFFFFF"
  primary-container: "#D5E3FF"
  on-primary-container: "#021C3A"
  primary-tint: "#EBF1FF"
  secondary: "#FF8A36"
  on-secondary: "#321300"
  secondary-container: "#FFDBC8"
  on-secondary-container: "#522300"
  secondary-tint: "#FFEDE5"
  secondary-text: "#984700"
  background: "#F8F9FB"
  on-background: "#202938"
  surface: "#FFFFFF"
  on-surface: "#202938"
  surface-container-low: "#F8F9FB"
  surface-container: "#F0F1F3"
  surface-container-high: "#E1E2E4"
  on-surface-variant: "#44474E"
  outline: "#74777E"
  outline-variant: "#E0E2EB"
  success: "#269B68"
  on-success: "#042819"
  success-container: "#E4F5ED"
  on-success-container: "#0E4B30"
  warning: "#F4B740"
  on-warning: "#2A1700"
  warning-container: "#FEF5E1"
  on-warning-container: "#5C3D00"
  error: "#BA1A1A"
  on-error: "#FFFFFF"
  error-container: "#FFDAD6"
  on-error-container: "#410002"
```

## Typography

FixIt pairs **Manrope** for geometric, confident headings with **Inter** for highly legible body copy, form labels, and data tables. **Source Code Pro** is reserved for booking reference codes (e.g., `FXT-8492`) and verification IDs. Currency figures in Ghana Cedis (`GHS`) and timestamps always use `tabular-nums`.

```yaml
typography:
  display-lg:
    fontFamily: "Manrope"
    fontSize: 48px
    fontWeight: 800
    lineHeight: 56px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 32px
    fontWeight: 800
    lineHeight: 38px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Manrope"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.25px
  headline-lg-mobile:
    fontFamily: "Manrope"
    fontSize: 26px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.2px
  headline-md:
    fontFamily: "Manrope"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 32px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Manrope"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 28px
    letterSpacing: 0px
  title-md:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Inter"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 24px
    letterSpacing: 0px
  body-md:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Inter"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  label-md:
    fontFamily: "Inter"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Inter"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.3px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
```

## Layout & Spacing

FixIt uses a **12-column responsive grid** on desktop (`max-w-7xl` / `1280px` container with `24px` gutters) that collapses cleanly to a 4-column fluid grid on mobile (`390px` with `16px` page margins). Dashboards (Customer, Technician, Admin) use a persistent left sidebar on desktop (`240px`) and a clean top header or bottom navigation on mobile.

Spacing adheres strictly to a **4px / 8px base scale**:

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 48px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is communicated through **tonal separation** (White `#FFFFFF` cards resting on `#F8F9FB` backgrounds) paired with **subtle hairline borders** (`outline-variant` `#E0E2EB`) and **soft ambient shadows** (`shadow-sm` for resting cards, `shadow-md` for elevated modals and hover states). Avoid heavy drop shadows, neon glows, or glassmorphic blurs.

## Shapes

FixIt uses friendly, approachable rounded corners that reinforce reliability without feeling cartoonish.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, purposeful, and understated. Interactive controls respond immediately (`100ms`), while drawers and modals enter with a gentle deceleration (`220ms`). No decorative loops or layout-shifting animations are used.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of voice:** Warm, clear, and reassuring—like a dependable operations coordinator in Accra. Plain English without technical jargon (e.g., "Verified Plumber in East Legon" rather than "Tier-1 Hydraulic Specialist").
- **Capitalisation:** Sentence case for headings, form labels, and navigation; clear verb-object labels for actions ("Find a Professional", "Request a Repair", "Book This Professional").
- **Terminology:** Use "Professional" or "Technician" consistently for service providers, "Booking" for confirmed appointments, and "Repair Request" for managed matching submissions.
- **Numbers & Currency:** Prices use Ghana Cedis (`GHS 150 – GHS 300`, `GHS 250/visit`) with `tabular-nums`. Dates use `DD MMM YYYY` (e.g., `04 Dec 2026`) and 12-hour time (`10:00 AM`).
- **Empty & Error States:** Always pair an empty or error state with a clear next action (e.g., "No technicians match those filters. Reset filters or submit a Repair Request.").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
