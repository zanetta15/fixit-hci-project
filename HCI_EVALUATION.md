# FixIt usability and accessibility evaluation plan

## Status and scope

This is a proposed evaluation protocol, not a report of a completed user study. No participant testing or user interviews have been conducted. The interface changes in this project were informed by implementation review and usability heuristics; the results below must remain blank until a study is run.

The evaluation covers customer, technician, and administrator tasks in the FixIt demonstration app. It also checks keyboard and assistive-technology access, theme preferences, browser zoom, and small-screen use. Demo records are stored in the browser and do not represent real service transactions.

## Participants and setup

- Recruit people who can represent the app's three roles, including first-time marketplace users and people with varied ages, device familiarity, vision, hearing, and motor access needs where recruitment permits.
- Explain the prototype's limitations, ask permission before recording, and allow participants to stop or skip any task without penalty.
- Use a seeded demo browser profile and a desktop browser. Repeat responsive tasks at a narrow mobile viewport.
- Offer keyboard-only and screen-reader sessions without requiring participants to disclose a diagnosis.
- Ask participants to think aloud if comfortable. Do not coach them through a task; note any clarification provided.

## Task scenarios

### Customer

1. Find an electrician serving the participant's preferred Accra neighbourhood.
2. Compare two professionals using verification, ratings, service area, and visit price.
3. Submit a repair request with a short description and one photo, then review the request summary before sending.
4. Find the new booking and identify its current status and next stage.
5. Contact the assigned technician about the appointment.
6. After the seeded completed booking, submit a review.

### Technician

1. Find a new repair request and review its service, location, and customer-provided details.
2. Accept an eligible booking.
3. Change working-day availability and add an unavailable date.
4. Update an accepted booking through travel, work-in-progress, and completion states.

### Administrator

1. Review a pending technician application and approve it.
2. Open a complaint, inspect its linked booking, and record a resolution.
3. Find bookings and identify the current status of an active request.

### Accessibility and responsive checks

1. Complete sign-in, discovery, request, and booking navigation using only a keyboard; confirm visible focus, logical order, Enter/Space activation, and no keyboard trap.
2. Inspect accessible names and form labels with a screen reader; check dynamic notices, error associations, dialogs, status text, and image alternatives.
3. Increase browser zoom to 200% and check for clipped content, overlapping controls, and loss of essential actions.
4. Switch between Light Mode, Dark Mode, and System Default; reload the app and change the operating-system preference while System Default is selected.
5. Repeat discovery and booking tracking at a narrow mobile viewport and verify touch targets, text wrapping, and horizontal overflow.
6. Review text, controls, status indicators, focus outlines, and charts for contrast and readability in both themes.

## Measures

For each task, record:

- **Completion:** completed independently, completed with assistance, or not completed.
- **Time on task:** elapsed time from reading the scenario to reaching the defined end state.
- **Errors:** incorrect or repeated actions, invalid submissions, and recovery attempts.
- **Navigation difficulties:** backtracking, missed controls, confusing labels, and requests for help.
- **Satisfaction:** participant rating from 1 (very difficult) to 5 (very easy), plus an optional comment.
- **Accessibility issues:** keyboard, screen-reader, zoom, contrast, motor, cognitive, and responsive barriers, including severity and affected route.

Do not compare completion times across tasks with different assistance or setup conditions without noting the difference. Report counts and task-level observations; avoid generalising from a small convenience sample.

## Blank results log

Complete one row per participant and task. Do not fill in expected results as observed results.

| Participant / role | Task | Completion | Time | Errors / recovery | Navigation difficulty | Satisfaction (1–5) | Accessibility issue / severity |
| --- | --- | --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |  |  |

### Findings and follow-up

| Finding ID | Evidence (quote or observed action) | Impact / heuristic | Proposed change | Implemented? | Retest result |
| --- | --- | --- | --- | --- | --- |
|  |  |  |  |  |  |

After collecting participant evidence, prioritise issues by impact and frequency, implement at least two evidence-led improvements, and retest the affected tasks. Until those steps are completed, do not claim that usability testing occurred or that post-study improvements were made.

## Current inspection-based changes (not participant findings)

The following changes were made from design/code inspection and are not user-research results:

- The repair request was changed from one long form into five short steps with progress, preserved answers when going back, per-step validation, photo upload, and a final summary. This addresses cognitive load and error prevention.
- Appearance and accessibility preferences are persistent and available from the shared header and settings page. System appearance changes are followed only while System Default is selected.
- Role-specific quick-start guidance can be skipped and is not shown again for that browser profile; help answers are searchable.
- Booking status labels remain visible as text, while the interface gains theme-aware status surfaces and focus styles.

These are implementation decisions to validate with the tasks above, not evidence that the changes improved measured user performance.
