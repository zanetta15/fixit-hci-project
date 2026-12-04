import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMarketplace } from "../MarketplaceContext.jsx";
import { usePreferences } from "../PreferencesContext.jsx";
import { Button, EmptyState, Field, Icon, PageIntro } from "../components.jsx";

const faqItems = [
  { question: "How do I request a repair?", answer: "Choose Request repair, select the service, describe the issue, add optional photos, then enter your address and preferred time. Review the summary before sending.", keywords: "customer booking request form photos" },
  { question: "How can I follow a booking?", answer: "Open My bookings and choose Track booking. The timeline shows the latest recorded stage and the time of each completed update.", keywords: "customer tracking status progress" },
  { question: "Can I change my appointment?", answer: "You can reschedule while the request is submitted, assigned, or accepted. Open the booking to see whether rescheduling is still available.", keywords: "customer appointment date time reschedule" },
  { question: "How do technicians receive work?", answer: "A technician must complete their profile and receive administrator approval. Approved technicians can review matching requests in Jobs.", keywords: "technician verification jobs request" },
  { question: "How do I update a repair's progress?", answer: "Open Jobs, select the relevant group, and use the next available status button. Customers see the update on their booking timeline.", keywords: "technician accept progress status update" },
  { question: "How do I review a technician?", answer: "After a booking is marked complete, open its tracking page and select Rate this technician. Reviews are limited to completed bookings.", keywords: "customer review rating stars" },
  { question: "How do administrators resolve a complaint?", answer: "Open Complaints, review the linked booking, update the complaint status, and add an outcome. The customer can see the outcome under My reports.", keywords: "administrator complaint dispute resolution" },
  { question: "Are messages delivered in real time?", answer: "No. Messages are stored in this browser as a demonstration. A backend is required for real-time delivery and sharing across devices.", keywords: "messages backend offline" },
  { question: "What if I have a slow or interrupted connection?", answer: "This prototype works from local files after it loads, but it does not sync changes while offline. Keep the tab open until a form confirms it was saved.", keywords: "offline slow connection internet" },
];

function readOnboardingState(userId) {
  try {
    return window.localStorage.getItem(`fixit-onboarding-v1-${userId}`) === "done";
  } catch (error) {
    console.error("Could not read the FixIt onboarding preference.", error);
    return false;
  }
}

function finishOnboarding(userId) {
  try {
    window.localStorage.setItem(`fixit-onboarding-v1-${userId}`, "done");
    return true;
  } catch (error) {
    console.error("Could not save the FixIt onboarding preference.", error);
    return false;
  }
}

const onboardingContent = {
  customer: [
    { title: "Find the right service", body: "Browse verified professionals by service and neighbourhood, or let FixIt help match your repair.", to: "/find-professionals", link: "Browse professionals", icon: "search" },
    { title: "Describe the repair", body: "Add a clear description and optional photos. Your entered details stay in the form if you move between steps.", to: "/request-a-repair", link: "Start a request", icon: "upload" },
    { title: "Follow each update", body: "Your booking timeline shows progress. You can message the assigned technician and review completed work.", to: "/my-bookings", link: "View bookings", icon: "calendar" },
  ],
  technician: [
    { title: "Complete your profile", body: "Add services, experience, qualifications, locations, and your call-out price so customers know what to expect.", to: "/technician/profile", link: "Edit profile", icon: "users" },
    { title: "Set working hours", body: "Choose your working days, hours, and dates when you are unavailable.", to: "/technician/availability", link: "Set availability", icon: "calendar" },
    { title: "Manage repair requests", body: "Review matching jobs and use the next available action to update customers on progress.", to: "/technician/jobs", link: "Open jobs", icon: "wrench" },
  ],
  administrator: [
    { title: "Review technician applications", body: "Check submitted profile details and explicitly approve, reject, or suspend technicians.", to: "/admin-dashboard/technicians", link: "Review technicians", icon: "shield" },
    { title: "Monitor repairs", body: "Search bookings and review their current status and recorded timeline.", to: "/admin-dashboard/bookings", link: "View bookings", icon: "calendar" },
    { title: "Support customers", body: "Review complaints, record notes, and add a resolution outcome customers can see.", to: "/admin-dashboard/complaints", link: "Review complaints", icon: "message" },
  ],
};

export function OnboardingBanner({ pathname }) {
  const { currentUser } = useMarketplace();
  const content = currentUser ? onboardingContent[currentUser.role] : null;
  const [step, setStep] = useState(0);
  const [dismissed, setDismissed] = useState(() => currentUser ? readOnboardingState(currentUser.id) : true);
  useEffect(() => {
    setDismissed(currentUser ? readOnboardingState(currentUser.id) : true);
    setStep(0);
  }, [currentUser?.id]);

  const isHomeRoute = pathname === roleHomePath(currentUser?.role);
  if (!content || dismissed || !isHomeRoute) return null;
  const current = content[step];
  const close = () => {
    finishOnboarding(currentUser.id);
    setDismissed(true);
  };
  return <section className="onboarding-banner" aria-labelledby="onboarding-title">
    <span className="onboarding-banner__icon"><Icon name={current.icon} size={22} /></span>
    <div className="onboarding-banner__content">
      <p className="eyebrow">QUICK START · STEP {step + 1} OF {content.length}</p>
      <h2 id="onboarding-title">{current.title}</h2>
      <p>{current.body}</p>
      <div className="onboarding-banner__actions">
        <Link className="text-link" to={current.to}>{current.link}<Icon name="arrow" size={15} /></Link>
        <div>
          <Button variant="text" disabled={step === 0} onClick={() => setStep((value) => Math.max(0, value - 1))}>Back</Button>
          {step < content.length - 1
            ? <Button variant="outline" onClick={() => setStep((value) => value + 1)}>Next tip</Button>
            : <Button onClick={close}>Finish guide</Button>}
          <Button variant="text" onClick={close}>Skip guide</Button>
        </div>
      </div>
      <progress aria-label={`Quick start progress: step ${step + 1} of ${content.length}`} max={content.length} value={step + 1} />
    </div>
  </section>;
}

function roleHomePath(role) {
  return role === "customer" ? "/my-bookings"
    : role === "technician" ? "/technician"
      : role === "administrator" ? "/admin-dashboard"
        : "";
}

export function SettingsPage() {
  const { currentUser, updateProfile } = useMarketplace();
  const {
    theme,
    setTheme,
    largeText,
    reduceMotion,
    setPreference,
    notifications,
    setNotificationPreference,
  } = usePreferences();
  const [profile, setProfile] = useState({ name: currentUser.name, phone: currentUser.phone });
  const [error, setError] = useState("");

  useEffect(() => {
    setProfile({ name: currentUser.name, phone: currentUser.phone });
  }, [currentUser.id, currentUser.name, currentUser.phone]);

  const saveProfile = (event) => {
    event.preventDefault();
    const name = profile.name.trim();
    const phone = profile.phone.trim();
    if (name.length < 2) {
      setError("Enter your name using at least two characters.");
      return;
    }
    if (!/^\+?[\d\s()-]{7,20}$/.test(phone)) {
      setError("Enter a phone number with 7 to 20 digits, spaces, or + ( ) - characters.");
      return;
    }
    updateProfile(currentUser.id, { name, phone });
    setError("");
  };

  return <main className="page-width page-main">
    <PageIntro eyebrow="YOUR PREFERENCES" title="Settings" description="Choose how FixIt looks, reads, and notifies you on this browser." />
    <div className="settings-layout">
      <section className="card settings-section">
        <h2><Icon name="sun" size={19} /> Appearance</h2>
        <p>System Default follows the appearance setting on your device.</p>
        <Field label="Colour theme" id="settings-theme"><select id="settings-theme" value={theme} onChange={(event) => setTheme(event.target.value)}><option value="system">System Default</option><option value="light">Light Mode</option><option value="dark">Dark Mode</option></select></Field>
      </section>
      <section className="card settings-section">
        <h2><Icon name="edit" size={19} /> Profile details</h2>
        <p>These details are saved only in this browser's demonstration data.</p>
        <form className="settings-profile-form" onSubmit={saveProfile}>
          <Field label="Full name" id="settings-name" required><input id="settings-name" autoComplete="name" required minLength={2} maxLength={100} value={profile.name} onChange={(event) => setProfile((current) => ({ ...current, name: event.target.value }))} /></Field>
          <Field label="Phone number" id="settings-phone" hint="Ghana country code +233 is supported." required><input id="settings-phone" autoComplete="tel" type="tel" required value={profile.phone} onChange={(event) => setProfile((current) => ({ ...current, phone: event.target.value }))} /></Field>
          {error && <p className="field__error" role="alert">{error}</p>}
          <Button type="submit">Save contact details</Button>
        </form>
        {currentUser.role === "technician" && <p className="settings-note">For services, qualifications, pricing, and your professional biography, use <Link to="/technician/profile">Technician profile</Link>.</p>}
      </section>
      <section className="card settings-section">
        <h2><Icon name="bell" size={19} /> In-app updates</h2>
        <p>Choose which update groups appear in your notifications and unread count.</p>
        <PreferenceToggle id="pref-bookings" checked={notifications.bookings} onChange={(value) => setNotificationPreference("bookings", value)} title="Booking updates" description="Submitted, accepted, cancelled, and completed repairs" />
        <PreferenceToggle id="pref-messages" checked={notifications.messages} onChange={(value) => setNotificationPreference("messages", value)} title="New messages" description="Messages related to your assigned bookings" />
        <PreferenceToggle id="pref-reminders" checked={notifications.reminders} onChange={(value) => setNotificationPreference("reminders", value)} title="Appointment reminders" description="Upcoming appointment and schedule notices" />
        <p className="settings-note">These preferences filter in-app notifications only. Email and push delivery are not connected in this demo.</p>
      </section>
      <section className="card settings-section">
        <h2><Icon name="check" size={19} /> Accessibility</h2>
        <p>Adjust text size and motion for this browser. You can also use your browser's zoom controls.</p>
        <PreferenceToggle id="pref-large-text" checked={largeText} onChange={(value) => setPreference("largeText", value)} title="Larger interface" description="Scale the interface up for easier reading and touch." />
        <PreferenceToggle id="pref-reduced-motion" checked={reduceMotion} onChange={(value) => setPreference("reduceMotion", value)} title="Reduce motion" description="Minimise interface animation and smooth scrolling." />
      </section>
      <section className="card settings-section settings-section--language">
        <h2><Icon name="location" size={19} /> Language and location</h2>
        <p>FixIt is currently available in English. Services and prices use Accra neighbourhoods and Ghana cedis (GHS).</p>
        <span className="settings-static-value">English · Ghana (GHS)</span>
      </section>
      <section className="card settings-section">
        <h2><Icon name="message" size={19} /> Help and guidance</h2>
        <p>Find short answers about requests, bookings, technician jobs, and complaints.</p>
        <Link className="button button--outline" to="/help">Open FixIt help</Link>
      </section>
    </div>
  </main>;
}

function PreferenceToggle({ id, checked, onChange, title, description }) {
  return <label className="preference-toggle" htmlFor={id}>
    <span><strong>{title}</strong><small>{description}</small></span>
    <input id={id} type="checkbox" checked={checked} onChange={(event) => onChange(event.target.checked)} />
  </label>;
}

export function HelpPage() {
  const { currentUser } = useMarketplace();
  const [query, setQuery] = useState("");
  const steps = currentUser ? onboardingContent[currentUser.role] : onboardingContent.customer;
  const filteredFaq = useMemo(() => {
    const clean = query.trim().toLowerCase();
    if (!clean) return faqItems;
    return faqItems.filter((item) => `${item.question} ${item.answer} ${item.keywords}`.toLowerCase().includes(clean));
  }, [query]);

  return <main className="page-width page-main">
    <PageIntro eyebrow="FIXIT HELP" title="How can we help?" description="Short answers and role-specific steps for using FixIt." action={<Link className="button button--outline" to="/settings">Accessibility and appearance settings</Link>} />
    <section className="card help-start"><p className="eyebrow">{currentUser ? `${currentUser.role.toUpperCase()} QUICK START` : "GETTING STARTED"}</p><div className="help-start__grid">{steps.map((step, index) => <article key={step.title}><span>{index + 1}</span><div><h2>{step.title}</h2><p>{step.body}</p><Link className="text-link" to={step.to}>{step.link}<Icon name="arrow" size={15} /></Link></div></article>)}</div></section>
    <section className="help-faq">
      <div className="section-heading"><div><p className="eyebrow">HELP CENTRE</p><h2>Frequently asked questions</h2></div></div>
      <label className="search-field help-search"><Icon name="search" size={18} /><span className="sr-only">Search help articles</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search a question or topic" /></label>
      {filteredFaq.length
        ? <div className="faq-list">{filteredFaq.map((item) => <details className="card faq-item" key={item.question}><summary>{item.question}<span aria-hidden="true">+</span></summary><p>{item.answer}</p></details>)}</div>
        : <EmptyState icon="search" title="No help articles found" description="Try a shorter search, such as “booking” or “message”." />}
    </section>
    <div className="help-demo-note"><Icon name="shield" size={18} /><span>FixIt is a local demonstration. Your data stays in this browser and is not shared with a real service team.</span></div>
  </main>;
}
