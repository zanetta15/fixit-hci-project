import React, { useEffect, useState } from "react";
import {
  Link,
  NavLink,
  Navigate,
  Route,
  Routes,
  useLocation,
  useNavigate,
} from "react-router-dom";
import { MarketplaceProvider, useMarketplace } from "./MarketplaceContext.jsx";
import { getNotificationCategory, PreferencesProvider, usePreferences } from "./PreferencesContext.jsx";
import { Avatar, Button, Field, Icon } from "./components.jsx";
import {
  BookingConfirmationPage,
  BookingDetailPage,
  BookingsPage,
  CustomerComplaintsPage,
  CustomerComplaintPage,
  MessagesPage,
  NotificationsPage,
  RequestPage,
  ReviewsPage,
} from "./pages/CustomerPages.jsx";
import {
  HomePage,
  ProfessionalsPage,
} from "./pages/PublicPages.jsx";
import {
  TechnicianAvailabilityPage,
  TechnicianDashboardPage,
  TechnicianHistoryPage,
  TechnicianJobsPage,
  TechnicianProfilePage,
} from "./pages/TechnicianPages.jsx";
import {
  AdminBookingsPage,
  AdminCategoriesPage,
  AdminComplaintsPage,
  AdminDashboardPage,
  AdminTechniciansPage,
  AdminUsersPage,
} from "./pages/AdminPages.jsx";
import { HelpPage, OnboardingBanner, SettingsPage } from "./pages/SupportPages.jsx";

const roleHome = {
  customer: "/my-bookings",
  technician: "/technician",
  administrator: "/admin-dashboard",
};

function ProtectedRoute({ roles, children }) {
  const { currentUser } = useMarketplace();
  const location = useLocation();
  if (!currentUser) return <Navigate to="/login" replace state={{ from: location }} />;
  if (roles && !roles.includes(currentUser.role)) return <Navigate to={roleHome[currentUser.role]} replace />;
  return children;
}

function SiteHeader() {
  const { currentUser, logout, notifications, messages } = useMarketplace();
  const { theme, resolvedTheme, cycleTheme, notifications: notificationPreferences } = usePreferences();
  const unreadNotifications = notifications.filter((item) =>
    item.userId === currentUser?.id &&
    !item.read &&
    notificationPreferences[getNotificationCategory(item.type)],
  ).length;
  const unreadMessages = messages.filter((message) => message.senderId !== currentUser?.id && !message.readBy?.includes(currentUser?.id)).length;
  const links = currentUser?.role === "customer"
    ? [["/", "Home", true], ["/find-professionals", "Find pros"], ["/request-a-repair", "Request repair"], ["/my-bookings", "My bookings"], ["/messages", "Messages"], ["/notifications", "Updates"], ["/reviews", "Reviews"], ["/my-complaints", "My reports"]]
    : currentUser?.role === "technician"
      ? [["/technician", "Dashboard", true], ["/technician/jobs", "Jobs"], ["/technician/availability", "Availability"], ["/technician/profile", "Profile"], ["/technician/history", "Earnings"], ["/messages", "Messages"], ["/notifications", "Updates"]]
      : currentUser?.role === "administrator"
        ? [["/admin-dashboard", "Admin overview", true], ["/admin-dashboard/users", "Customers"], ["/admin-dashboard/technicians", "Technicians"], ["/admin-dashboard/bookings", "Bookings"], ["/admin-dashboard/complaints", "Complaints"], ["/admin-dashboard/categories", "Services"]]
        : [["/", "Home", true], ["/find-professionals", "Find professionals"], ["/login", "Sign in"]];

  return <header className="site-header">
    <div className="site-header__inner">
      <Link className="brand" to="/" aria-label="FixIt home"><span className="brand__mark"><Icon name="wrench" size={19} /></span><span>FixIt</span></Link>
      <nav className="main-nav" aria-label="Main navigation">
        {links.map(([to, label, end]) => <NavLink key={to} to={to} end={end} className={({ isActive }) => `main-nav__link${isActive ? " main-nav__link--active" : ""}`}>
          {label}
          {label === "Messages" && unreadMessages > 0 && <span className="nav-count" aria-label={`${unreadMessages} unread messages`}>{unreadMessages}</span>}
          {label === "Updates" && unreadNotifications > 0 && <span className="nav-count" aria-label={`${unreadNotifications} unread notifications`}>{unreadNotifications}</span>}
        </NavLink>)}
      </nav>
      <div className="header-tools">
        <Button className="theme-toggle" variant="outline" onClick={cycleTheme} aria-label={`Appearance: ${theme === "system" ? `System Default, currently ${resolvedTheme} mode` : `${theme} mode`}. Activate to change appearance.`} title="Change appearance">
          <Icon name={theme === "system" ? "system" : resolvedTheme === "dark" ? "moon" : "sun"} size={17} />
          <span>{theme === "system" ? `System · ${resolvedTheme === "dark" ? "Dark" : "Light"}` : resolvedTheme === "dark" ? "Dark" : "Light"}</span>
        </Button>
        <Link className="header-tool-link" to="/help">Help</Link>
        {currentUser ? <>
          <Link className="header-tool-link" to="/settings">Settings</Link>
          <div className="account-nav"><Avatar name={currentUser.name} /><span className="account-nav__name">{currentUser.name.split(" ")[0]}</span><Button variant="text" onClick={logout}>Sign out</Button></div>
        </> : <Link className="header-cta" to="/register">Create account <Icon name="arrow" size={16} /></Link>}
      </div>
    </div>
  </header>;
}

function Notice() {
  const { notice, setNotice } = useMarketplace();
  if (!notice) return null;
  return <div className="notice" role="status"><Icon name="check" size={18} /><span>{notice}</span><button className="notice__dismiss" type="button" aria-label="Dismiss notification" onClick={() => setNotice("")}>×</button></div>;
}

function DemoAccounts() {
  return <aside className="demo-accounts"><strong>Demonstration accounts</strong><span>Customer: akosua@example.test</span><span>Technician: kwame@example.test</span><span>Administrator: admin@example.test</span><small>Use any non-empty password. Authentication is simulated and is not secure.</small></aside>;
}

function LoginPage() {
  const { login } = useMarketplace();
  const location = useLocation();
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const destination = location.state?.from?.pathname;
  const submit = (event) => {
    event.preventDefault();
    if (!password) { setError("Enter a password to continue."); return; }
    const result = login(email, role);
    if (!result.ok) { setError(result.error); return; }
    navigate(destination && destination !== "/login" ? destination : roleHome[result.user.role], { replace: true });
  };
  return <main className="page-width page-main auth-layout"><section className="auth-card card"><p className="eyebrow">WELCOME BACK</p><h1>Sign in to FixIt</h1><p className="muted">Access your bookings and service dashboard.</p><form onSubmit={submit}><Field label="Account role" id="login-role" required><select id="login-role" value={role} onChange={(event) => setRole(event.target.value)}><option value="customer">Customer</option><option value="technician">Technician</option><option value="administrator">Administrator</option></select></Field><Field label="Email address" id="login-email" required><input id="login-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="you@example.com" /></Field><Field label="Password" id="login-password" required><span className="password-field"><input id="login-password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button></span></Field>{error && <p className="field__error" role="alert">{error}</p>}<Button className="button--wide" type="submit">Sign in</Button></form><Link className="auth-link" to="/forgot-password">Forgot your password?</Link><p className="auth-switch">New to FixIt? <Link to="/register">Create an account</Link></p><DemoAccounts /></section></main>;
}

function RegisterPage() {
  const { register, categories } = useMarketplace();
  const navigate = useNavigate();
  const [role, setRole] = useState("customer");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "", category: "" });
  const set = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const submit = (event) => {
    event.preventDefault();
    if (form.password.length < 8) { setError("Use at least 8 characters for the demonstration password."); return; }
    const result = register({ ...form, role });
    if (!result.ok) { setError(result.error); return; }
    navigate(roleHome[role], { replace: true });
  };
  return <main className="page-width page-main auth-layout"><section className="auth-card card"><p className="eyebrow">JOIN FIXIT</p><h1>Create your account</h1><p className="muted">Choose how you’d like to use the marketplace.</p><form onSubmit={submit}><Field label="I’m joining as" id="register-role" required><select id="register-role" value={role} onChange={(event) => setRole(event.target.value)}><option value="customer">Customer</option><option value="technician">Technician</option></select></Field><Field label="Full name" id="register-name" required><input id="register-name" required minLength={2} maxLength={100} value={form.name} onChange={(event) => set("name", event.target.value)} /></Field><Field label="Email address" id="register-email" required><input id="register-email" type="email" required autoComplete="email" value={form.email} onChange={(event) => set("email", event.target.value)} /></Field><Field label="Phone number" id="register-phone" required><input id="register-phone" type="tel" required value={form.phone} onChange={(event) => set("phone", event.target.value)} /></Field>{role === "technician" && <Field label="Primary service" id="register-category"><select id="register-category" value={form.category} onChange={(event) => set("category", event.target.value)}><option value="">Choose later</option>{categories.filter((item) => item.active).map((item) => <option key={item.id}>{item.name}</option>)}</select></Field>}<Field label="Password (demo only)" id="register-password" hint="At least 8 characters; it is not saved or used for real authentication." required><span className="password-field"><input id="register-password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} value={form.password} onChange={(event) => set("password", event.target.value)} /><button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>{showPassword ? "Hide" : "Show"}</button></span></Field>{error && <p className="field__error" role="alert">{error}</p>}<Button className="button--wide" type="submit">Create {role} account</Button></form><p className="auth-switch">Already registered? <Link to="/login">Sign in</Link></p></section></main>;
}

function ForgotPasswordPage() {
  const [sent, setSent] = useState(false);
  const [email, setEmail] = useState("");
  return <main className="page-width page-main auth-layout"><section className="auth-card card"><p className="eyebrow">ACCOUNT HELP</p><h1>Reset your password</h1>{sent ? <div className="inline-success" role="status"><Icon name="check" />Password reset is not connected in this demo. No email was sent.</div> : <><p className="muted">This prototype does not send password reset emails. Submit your email to see the demonstration state.</p><form onSubmit={(event) => { event.preventDefault(); setSent(true); }}><Field label="Email address" id="forgot-email" required><input id="forgot-email" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} /></Field><Button className="button--wide" type="submit">Continue</Button></form></>}<Link className="auth-link" to="/login">Back to sign in</Link></section></main>;
}

function AppLayout() {
  const location = useLocation();
  const { pathname } = location;
  const { resolvedTheme } = usePreferences();
  useEffect(() => {
    const title = pathname.split("/").filter(Boolean).at(-1)?.replaceAll("-", " ") || "Home";
    document.title = `${title.replace(/\b\w/g, (letter) => letter.toUpperCase())} | FixIt`;
  }, [pathname]);
  useEffect(() => {
    document.querySelector('meta[name="theme-color"]')?.setAttribute(
      "content",
      resolvedTheme === "dark" ? "#101820" : "#142b4a",
    );
  }, [resolvedTheme]);

  return <div className="app-shell"><a className="skip-link" href="#main-content">Skip to main content</a><SiteHeader /><OnboardingBanner pathname={pathname} /><div className="app-content" id="main-content" tabIndex={-1}><Routes>
    <Route path="/" element={<HomePage />} />
    <Route path="/find-professionals" element={<ProfessionalsPage />} />
    <Route path="/login" element={<LoginPage />} />
    <Route path="/register" element={<RegisterPage />} />
    <Route path="/forgot-password" element={<ForgotPasswordPage />} />
    <Route path="/help" element={<HelpPage />} />
    <Route path="/settings" element={<ProtectedRoute><SettingsPage /></ProtectedRoute>} />
    <Route path="/request-a-repair" element={<ProtectedRoute roles={["customer"]}><RequestPage /></ProtectedRoute>} />
    <Route path="/bookings/:id/confirmation" element={<ProtectedRoute roles={["customer"]}><BookingConfirmationPage /></ProtectedRoute>} />
    <Route path="/bookings/:id" element={<ProtectedRoute roles={["customer"]}><BookingDetailPage /></ProtectedRoute>} />
    <Route path="/my-bookings" element={<ProtectedRoute roles={["customer"]}><BookingsPage /></ProtectedRoute>} />
    <Route path="/messages" element={<ProtectedRoute roles={["customer", "technician"]}><MessagesPage /></ProtectedRoute>} />
    <Route path="/notifications" element={<ProtectedRoute><NotificationsPage /></ProtectedRoute>} />
    <Route path="/reviews" element={<ProtectedRoute roles={["customer"]}><ReviewsPage /></ProtectedRoute>} />
    <Route path="/complaints/new" element={<ProtectedRoute roles={["customer"]}><CustomerComplaintPage /></ProtectedRoute>} />
    <Route path="/my-complaints" element={<ProtectedRoute roles={["customer"]}><CustomerComplaintsPage /></ProtectedRoute>} />
    <Route path="/technician" element={<ProtectedRoute roles={["technician"]}><TechnicianDashboardPage /></ProtectedRoute>} />
    <Route path="/technician/jobs" element={<ProtectedRoute roles={["technician"]}><TechnicianJobsPage /></ProtectedRoute>} />
    <Route path="/technician/availability" element={<ProtectedRoute roles={["technician"]}><TechnicianAvailabilityPage /></ProtectedRoute>} />
    <Route path="/technician/profile" element={<ProtectedRoute roles={["technician"]}><TechnicianProfilePage /></ProtectedRoute>} />
    <Route path="/technician/history" element={<ProtectedRoute roles={["technician"]}><TechnicianHistoryPage /></ProtectedRoute>} />
    <Route path="/provider-dashboard" element={<Navigate to="/technician" replace />} />
    <Route path="/admin-dashboard" element={<ProtectedRoute roles={["administrator"]}><AdminDashboardPage /></ProtectedRoute>} />
    <Route path="/admin-dashboard/users" element={<ProtectedRoute roles={["administrator"]}><AdminUsersPage /></ProtectedRoute>} />
    <Route path="/admin-dashboard/technicians" element={<ProtectedRoute roles={["administrator"]}><AdminTechniciansPage /></ProtectedRoute>} />
    <Route path="/admin-dashboard/bookings" element={<ProtectedRoute roles={["administrator"]}><AdminBookingsPage /></ProtectedRoute>} />
    <Route path="/admin-dashboard/complaints" element={<ProtectedRoute roles={["administrator"]}><AdminComplaintsPage /></ProtectedRoute>} />
    <Route path="/admin-dashboard/categories" element={<ProtectedRoute roles={["administrator"]}><AdminCategoriesPage /></ProtectedRoute>} />
    <Route path="/admin-dashboard/*" element={<ProtectedRoute roles={["administrator"]}><Navigate to="/admin-dashboard" replace /></ProtectedRoute>} />
    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes></div><Notice /><footer className="site-footer"><div className="site-footer__inner"><Link className="brand brand--footer" to="/"><span className="brand__mark"><Icon name="wrench" size={17} /></span><span>FixIt</span></Link><span>Reliable home repairs across Accra.</span><span>GHS · Demonstration prototype</span></div></footer></div>;
}

export default function App() {
  return <PreferencesProvider><MarketplaceProvider><AppLayout /></MarketplaceProvider></PreferencesProvider>;
}
