import React, { useEffect, useRef } from "react";

const paths = {
  wrench: "M14.7 6.3a5 5 0 0 0-6.4 6.4l-5.6 5.6a2 2 0 0 0 2.8 2.8l5.6-5.6a5 5 0 0 0 6.4-6.4l-3 3-3-3 3.2-2.8Z",
  bolt: "m13 2-3 8h6l-5 12 1-9H7l6-11Z",
  hammer: "m14 4 6 6-2 2-6-6 2-2ZM4 20l9-9 2 2-9 9H4v-2Z",
  paint: "M4 20h4l10-10-4-4L4 16v4Zm12-14 2-2 4 4-2 2-4-4Z",
  appliance: "M6 3h12v18H6zM9 6h6M9 10h.01M12 17v1",
  cleaning: "M5 4l5 2-4 14H3L5 4Zm6 4h8l2 12H9l2-12Zm2-4h4v4h-4z",
  snow: "M12 2v20M4 7l16 10M20 7 4 17m8-15-2 3m2-3 2 3m-2 17-2-3m2 3 2-3",
  home: "m3 10 9-7 9 7v10a1 1 0 0 1-1 1h-5v-6H9v6H4a1 1 0 0 1-1-1V10Z",
  search: "m20 20-4.5-4.5M18 10.5a7.5 7.5 0 1 1-15 0 7.5 7.5 0 0 1 15 0Z",
  check: "m5 12 4 4L19 6",
  arrow: "M5 12h14m-6-6 6 6-6 6",
  clock: "M12 7v5l3 2m6-2a9 9 0 1 1-18 0 9 9 0 0 1 18 0Z",
  location: "M20 10c0 5-8 11-8 11S4 15 4 10a8 8 0 1 1 16 0Zm-5 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z",
  bell: "M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9m-8 13h4",
  message: "M21 11.5a8.4 8.4 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.4 8.4 0 0 1-3.8-.9L3 21l1.9-5.7a8.4 8.4 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.4 8.4 0 0 1 3.8-.9h.5a8.5 8.5 0 0 1 8 8v.5Z",
  calendar: "M8 2v4m8-4v4M3 10h18M5 4h14a2 2 0 0 1 2 2v14H3V6a2 2 0 0 1 2-2Z",
  upload: "M12 16V4m-5 5 5-5 5 5M4 16v4h16v-4",
  trash: "M3 6h18m-2 0-1 14H6L5 6m3 0V4h8v2m-7 4v6m4-6v6",
  edit: "m12 20 9-9-4-4-9 9-1 5 5-1ZM14 6l4 4",
  close: "m6 6 12 12M18 6 6 18",
  users: "M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m6-10a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm10 10v-2a4 4 0 0 0-3-3.9m-1-12a4 4 0 0 1 0 7.8",
  shield: "M12 22s8-4 8-11V5l-8-3-8 3v6c0 7 8 11 8 11Zm-3-11 2 2 4-4",
  chart: "M3 3v18h18M8 15l4-4 3 3 6-7",
  star: "m12 3 2.8 5.7 6.2.9-4.5 4.4 1.1 6.2L12 17.3l-5.6 2.9 1.1-6.2L3 9.6l6.2-.9L12 3Z",
  plus: "M12 5v14m-7-7h14",
  sun: "M12 3v2m0 14v2M5.64 5.64l1.42 1.42m9.88 9.88 1.42 1.42M3 12h2m14 0h2M5.64 18.36l1.42-1.42m9.88-9.88 1.42-1.42M16 12a4 4 0 1 1-8 0 4 4 0 0 1 8 0Z",
  moon: "M20.9 13A9 9 0 0 1 11 3.1 9 9 0 1 0 20.9 13Z",
  system: "M4 5h16v11H4zM8 20h8m-4-4v4",
};

export function Icon({ name = "wrench", size = 20, className = "" }) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={paths[name] ?? paths.wrench} />
    </svg>
  );
}

export function Button({ children, variant = "primary", className = "", type = "button", ...props }) {
  return (
    <button type={type} className={`button button--${variant} ${className}`.trim()} {...props}>
      {children}
    </button>
  );
}

export function Avatar({ name = "FixIt", src = "", large = false }) {
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase();
  return (
    <span className={`avatar${large ? " avatar--large" : ""}`}>
      {src ? <img src={src} alt="" /> : initials}
    </span>
  );
}

const statusNames = {
  submitted: "Request submitted",
  assigned: "Technician assigned",
  accepted: "Technician accepted",
  on_the_way: "On the way",
  in_progress: "Work in progress",
  completed: "Completed",
  cancelled: "Cancelled",
  declined: "Declined",
  pending: "Pending",
  approved: "Approved",
  rejected: "Rejected",
  suspended: "Suspended",
  inactive: "Inactive",
  open: "Open",
  under_review: "Under review",
  resolved: "Resolved",
  closed: "Closed",
};

export function StatusBadge({ status }) {
  const tone =
    ["completed", "approved", "resolved"].includes(status) ? "success"
      : ["in_progress", "on_the_way", "under_review"].includes(status) ? "warning"
        : ["cancelled", "declined", "rejected", "suspended", "inactive", "closed"].includes(status) ? "error"
          : "info";
  return <span className={`status-badge status-badge--${tone}`}>{statusNames[status] ?? status}</span>;
}

export function PageIntro({ eyebrow, title, description, action }) {
  return (
    <div className="page-intro">
      <div>
        {eyebrow && <p className="eyebrow">{eyebrow}</p>}
        <h1>{title}</h1>
        {description && <p className="page-intro__description">{description}</p>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({ title, description, action, icon = "home" }) {
  return (
    <div className="empty-state">
      <span className="empty-state__icon"><Icon name={icon} size={24} /></span>
      <h2>{title}</h2>
      <p>{description}</p>
      {action}
    </div>
  );
}

export function Modal({ title, children, onClose, actions }) {
  const dialogRef = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  useEffect(() => {
    const previousFocus = document.activeElement;
    const focusable = () => dialogRef.current?.querySelectorAll(
      'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
    ) ?? [];
    const handleKeyDown = (event) => {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }
      if (event.key !== "Tab") return;
      const items = [...focusable()];
      if (!items.length) {
        event.preventDefault();
        dialogRef.current?.focus();
        return;
      }
      if (event.shiftKey && (document.activeElement === items[0] || document.activeElement === dialogRef.current)) {
        event.preventDefault();
        items.at(-1).focus();
      } else if (!event.shiftKey && document.activeElement === items.at(-1)) {
        event.preventDefault();
        items[0].focus();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    const firstItem = focusable()[0];
    (firstItem ?? dialogRef.current)?.focus();
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      if (previousFocus instanceof HTMLElement && previousFocus.isConnected) previousFocus.focus();
    };
  }, []);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => event.target === event.currentTarget && onClose()}>
      <section
        aria-labelledby="modal-heading"
        aria-modal="true"
        className="modal card"
        ref={dialogRef}
        role="dialog"
        tabIndex={-1}
      >
        <div className="modal__header">
          <h2 id="modal-heading">{title}</h2>
          <button className="icon-button" type="button" aria-label="Close dialog" onClick={onClose}>
            <Icon name="close" />
          </button>
        </div>
        <div className="modal__body">{children}</div>
        {actions && <div className="modal__actions">{actions}</div>}
      </section>
    </div>
  );
}

export function Field({ label, hint, error, id, children, required = false }) {
  return (
    <div className="field">
      <label htmlFor={id}>{label}{required && <span className="required"> *</span>}</label>
      {children}
      {hint && <small className="field__hint">{hint}</small>}
      {error && <small className="field__error" id={`${id}-error`} role="alert">{error}</small>}
    </div>
  );
}

export function formatDate(value) {
  if (!value) return "Not scheduled";
  const date = new Date(`${String(value).slice(0, 10)}T12:00:00`);
  if (Number.isNaN(date.valueOf())) return String(value);
  return new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "short", year: "numeric" }).format(date);
}

export function formatTime(value) {
  if (!value) return "Time to be confirmed";
  if (value.includes("AM") || value.includes("PM")) return value;
  const [hours, minutes] = value.split(":").map(Number);
  if (!Number.isFinite(hours) || !Number.isFinite(minutes)) return value;
  return new Intl.DateTimeFormat("en-GH", { hour: "2-digit", minute: "2-digit" }).format(new Date(2000, 0, 1, hours, minutes));
}
