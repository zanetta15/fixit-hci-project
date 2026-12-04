# FixIt home services marketplace

FixIt is a responsive React/Vite demonstration marketplace for home repairs in Accra. The prototype includes customer, technician, and administrator journeys and stores demonstration data in the current browser.

## Run locally

```bash
npm install
npm run dev
```

Open the URL printed by Vite (normally `http://localhost:5173`). To create a production build, run `npm run build`; to run the workflow tests, run `npm test`.

## Demonstration accounts

Choose the matching role on the sign-in page and enter any non-empty password:

| Role | Email |
| --- | --- |
| Customer | `akosua@example.test` |
| Technician | `kwame@example.test` |
| Administrator | `admin@example.test` |

You can also register a customer or technician account. New technicians start with pending verification and cannot accept jobs until an administrator approves them.

## Included workflows

- Customers can submit repair requests with up to three JPEG, PNG, or WebP photos, view confirmation and booking milestones, reschedule or cancel eligible requests, message an assigned technician, submit complaints, and review completed work.
- Technicians can manage profile and availability information, review and accept work, update job progress, message customers, and see simulated job history and earnings.
- Administrators can manage customer access, technician verification, bookings, complaints, and service categories, and review marketplace summary metrics.
- The home page and professional directory remain available without signing in.
- The repair request is split into five guided steps with inline validation, a progress indicator, optional compressed photos, and a review summary before submission.
- Light Mode, Dark Mode, and System Default are available in the header and settings. Theme, larger-interface, reduced-motion, and in-app notification preferences persist in this browser.
- First-use, role-specific quick-start guidance can be skipped. The help centre includes searchable answers for customer, technician, and administrator workflows.

## Usability and accessibility

The interface includes semantic labels and headings, keyboard focus indicators, a skip link, status text, responsive layouts, and controls for appearance, text scaling, and reduced motion. See [HCI_EVALUATION.md](./HCI_EVALUATION.md) for a task-based usability/accessibility protocol and blank results log. No participant study has been conducted; the documented changes are based on implementation review, not measured user research.

These features are not a certification of WCAG 2.2 AA conformance. Screen-reader, contrast, zoom, and cross-browser checks should be completed with representative assistive technologies before production use.

## Prototype limitations

- Authentication is simulated. Passwords are not checked against a server or saved, and browser storage is not secure authentication or access control.
- Bookings, profile data, messages, reviews, complaints, and notifications are local to this browser. Messaging is not real-time and data is not shared between users or devices.
- Earnings and marketplace analytics are demonstration estimates. No payment processing, email delivery, identity verification, or backend service is connected.
- Uploaded photos are stored in browser-local data. Do not upload identity documents or other sensitive material.
- To restore the sample data, remove the `fixit-marketplace-v2` entry from this site's browser local storage.

A production launch needs a backend for authentication and authorization, shared persistence, media storage, real-time messaging, notifications, payments, and secure verification/document handling.
