import React, { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { useMarketplace } from "../MarketplaceContext.jsx";
import { BOOKING_TRANSITIONS } from "../model.js";
import { Avatar, Button, EmptyState, Field, Icon, Modal, PageIntro, StatusBadge, formatDate, formatTime } from "../components.jsx";

const adminSections = [
  ["overview", "Overview"],
  ["users", "Customers"],
  ["technicians", "Technicians"],
  ["bookings", "Bookings"],
  ["complaints", "Complaints"],
  ["categories", "Services"],
];
const categoryIcons = ["wrench", "bolt", "hammer", "paint", "appliance", "cleaning", "snow", "home"];

function AdminTabs({ active }) {
  return <nav className="admin-tabs" aria-label="Administrator sections">{adminSections.map(([slug, label]) => <Link key={slug} className={slug === active ? "admin-tab admin-tab--active" : "admin-tab"} to={slug === "overview" ? "/admin-dashboard" : `/admin-dashboard/${slug}`} aria-current={slug === active ? "page" : undefined}>{label}</Link>)}</nav>;
}

function AdminPageFrame({ section, title, description, children }) {
  return <main className="page-width page-main"><PageIntro eyebrow="FIXIT ADMIN" title={title} description={description} /><AdminTabs active={section} />{children}</main>;
}

function AdminMetric({ label, value, icon, to }) {
  const content = <><span className="metric-card__icon"><Icon name={icon} size={19} /></span><p>{label}</p><strong>{value}</strong></>;
  return to ? <Link className="metric-card card metric-card--link" to={to}>{content}</Link> : <article className="metric-card card">{content}</article>;
}

export function AdminDashboardPage() {
  const { users, technicians, bookings, complaints, reviews, categories } = useMarketplace();
  const months = useMemo(() => Array.from({ length: 6 }, (_, index) => {
    const date = new Date();
    date.setDate(1);
    date.setMonth(date.getMonth() - (5 - index));
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
    return { key, label: new Intl.DateTimeFormat("en", { month: "short" }).format(date), count: bookings.filter((booking) => booking.createdAt?.startsWith(key)).length };
  }), [bookings]);
  const maxCount = Math.max(1, ...months.map((month) => month.count));
  const ratings = reviews.length ? reviews.reduce((sum, review) => sum + Number(review.rating), 0) / reviews.length : 0;
  const categoryCounts = categories.map((category) => ({ ...category, count: bookings.filter((booking) => booking.category === category.name).length })).sort((a, b) => b.count - a.count);
  return <AdminPageFrame section="overview" title="Marketplace overview" description="Monitor the demonstration marketplace. Counts include seeded sample records and data saved in this browser.">
    <div className="metric-grid admin-metrics">
      <AdminMetric label="Registered customers" value={users.filter((user) => user.role === "customer").length} icon="users" to="/admin-dashboard/users" />
      <AdminMetric label="Registered technicians" value={technicians.length} icon="wrench" to="/admin-dashboard/technicians" />
      <AdminMetric label="Pending applications" value={technicians.filter((item) => item.verificationStatus === "pending").length} icon="clock" to="/admin-dashboard/technicians" />
      <AdminMetric label="Total bookings" value={bookings.length} icon="calendar" to="/admin-dashboard/bookings" />
      <AdminMetric label="Completed bookings" value={bookings.filter((item) => item.status === "completed").length} icon="check" to="/admin-dashboard/bookings" />
      <AdminMetric label="Cancelled bookings" value={bookings.filter((item) => item.status === "cancelled").length} icon="close" to="/admin-dashboard/bookings" />
      <AdminMetric label="Open complaints" value={complaints.filter((item) => ["open", "under_review"].includes(item.status)).length} icon="message" to="/admin-dashboard/complaints" />
      <AdminMetric label="Customer satisfaction" value={reviews.length ? `${ratings.toFixed(1)} / 5` : "No reviews"} icon="star" />
    </div>
    <div className="analytics-grid">
      <section className="card analytics-panel"><div className="section-heading"><div><p className="eyebrow">REQUEST ACTIVITY</p><h2>Monthly bookings</h2></div><span className="muted">Last 6 months</span></div><div className="bar-chart" role="img" aria-label={`Monthly bookings: ${months.map(({ label, count }) => `${label} ${count}`).join(", ")}`}>{months.map((month) => <div className="bar-chart__column" key={month.key}><span className="bar-chart__value">{month.count}</span><div className="bar-chart__track"><span style={{ height: `${Math.max(4, month.count / maxCount * 100)}%` }} /></div><small>{month.label}</small></div>)}</div></section>
      <section className="card analytics-panel"><div className="section-heading"><div><p className="eyebrow">TOP SERVICES</p><h2>Most requested</h2></div></div>{categoryCounts.slice(0, 5).map((category, index) => <div className="service-rank" key={category.id}><span>{index + 1}</span><strong>{category.name}</strong><span>{category.count} booking{category.count === 1 ? "" : "s"}</span></div>)}</section>
    </div>
    <div className="data-note"><Icon name="shield" size={17} /> This frontend demonstration uses sample records and browser-local data. It does not represent live customer activity or payments.</div>
  </AdminPageFrame>;
}

export function AdminUsersPage() {
  const { users, bookings, setUserStatus } = useMarketplace();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");
  const [selected, setSelected] = useState(null);
  const customers = useMemo(() => users.filter((user) => user.role === "customer" && (status === "all" || user.status === status) && `${user.name} ${user.email} ${user.phone}`.toLowerCase().includes(query.toLowerCase())), [users, status, query]);
  return <AdminPageFrame section="users" title="Customer management" description="Search customer accounts, review their booking history, and manage account access.">
    <div className="filter-bar admin-filter"><label className="search-field"><Icon name="search" size={18} /><span className="sr-only">Search customers</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Name, email, or phone" /></label><label className="select-field"><span className="sr-only">Filter accounts by status</span><select value={status} onChange={(event) => setStatus(event.target.value)}><option value="all">All account statuses</option><option value="active">Active</option><option value="inactive">Inactive</option></select></label></div>
    <div className="table-scroll card"><table className="admin-table"><thead><tr><th>Customer</th><th>Contact</th><th>Registered</th><th>Bookings</th><th>Status</th><th>Actions</th></tr></thead><tbody>{customers.map((customer) => <tr key={customer.id}><td><strong>{customer.name}</strong></td><td>{customer.email}<br /><span className="muted">{customer.phone}</span></td><td>{formatDate(customer.registeredAt)}</td><td>{bookings.filter((booking) => booking.customerId === customer.id).length}</td><td><StatusBadge status={customer.status === "active" ? "approved" : "inactive"} /></td><td><div className="table-actions"><Button variant="text" onClick={() => setSelected(customer)}>View</Button><Button variant="outline" onClick={() => setUserStatus(customer.id, customer.status === "active" ? "inactive" : "active")}>{customer.status === "active" ? "Deactivate" : "Activate"}</Button></div></td></tr>)}</tbody></table>{customers.length === 0 && <EmptyState title="No customers found" description="Try another search or account status." />}</div>
    {selected && <Modal title={selected.name} onClose={() => setSelected(null)} actions={<Button onClick={() => setSelected(null)}>Close</Button>}><dl className="detail-list"><dt>Email</dt><dd>{selected.email}</dd><dt>Phone</dt><dd>{selected.phone}</dd><dt>Registered</dt><dd>{formatDate(selected.registeredAt)}</dd><dt>Account status</dt><dd><StatusBadge status={selected.status === "active" ? "approved" : "inactive"} /></dd><dt>Total bookings</dt><dd>{bookings.filter((booking) => booking.customerId === selected.id).length}</dd></dl></Modal>}
  </AdminPageFrame>;
}

export function AdminTechniciansPage() {
  const { users, technicians, bookings, reviews, setVerificationStatus } = useMarketplace();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [rejecting, setRejecting] = useState(null);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const rows = technicians.filter((profile) => filter === "all" || profile.verificationStatus === filter).map((profile) => ({ ...profile, user: users.find((item) => item.id === profile.userId) })).filter((item) => item.user);
  return <AdminPageFrame section="technicians" title="Technician verification" description="Review sample applications and explicitly approve, reject, or suspend technicians. No identity document is stored in this prototype.">
    <div className="admin-tabs" role="tablist" aria-label="Filter technicians">{["all", "pending", "approved", "rejected", "suspended"].map((item) => <button key={item} type="button" className={filter === item ? "admin-tab admin-tab--active" : "admin-tab"} aria-selected={filter === item} role="tab" onClick={() => setFilter(item)}>{item === "all" ? "All" : item[0].toUpperCase() + item.slice(1)}<span className="tab-count">{item === "all" ? technicians.length : technicians.filter((tech) => tech.verificationStatus === item).length}</span></button>)}</div>
    <div className="table-scroll card"><table className="admin-table"><thead><tr><th>Technician</th><th>Services</th><th>Qualifications</th><th>Application</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map((profile) => <tr key={profile.userId}><td><strong>{profile.user.name}</strong><br /><span className="muted">{profile.user.email}</span></td><td>{profile.categories.join(", ") || "Not added"}</td><td>{profile.qualifications.join(", ") || "Not provided"}</td><td>{formatDate(profile.user.registeredAt)}</td><td><StatusBadge status={profile.verificationStatus} /></td><td><div className="table-actions"><Button variant="text" onClick={() => setSelected(profile)}>Review</Button>{profile.verificationStatus === "pending" && <><Button variant="outline" onClick={() => setVerificationStatus(profile.userId, "approved")}>Approve</Button><Button variant="text" onClick={() => { setRejecting(profile); setReason(""); setError(""); }}>Reject</Button></>}{profile.verificationStatus === "approved" && <Button variant="outline" onClick={() => setVerificationStatus(profile.userId, "suspended")}>Suspend</Button>}{profile.verificationStatus === "suspended" && <Button variant="outline" onClick={() => setVerificationStatus(profile.userId, "approved")}>Reinstate</Button>}</div></td></tr>)}</tbody></table>{rows.length === 0 && <EmptyState title="No applications in this group" description="Applications and status changes will appear here." />}</div>
    {selected && <Modal title={`Application: ${selected.user.name}`} onClose={() => setSelected(null)} actions={<><Button variant="outline" onClick={() => setSelected(null)}>Close</Button>{selected.verificationStatus === "pending" && <Button onClick={() => { setVerificationStatus(selected.userId, "approved"); setSelected(null); }}>Approve application</Button>}</>}><div className="application-summary"><Avatar name={selected.user.name} src={selected.profilePhoto} large /><p>{selected.bio || "Professional biography not provided."}</p><dl className="detail-list"><dt>Contact</dt><dd>{selected.user.email} · {selected.user.phone}</dd><dt>Experience</dt><dd>{selected.experience || "Not provided"}</dd><dt>Services</dt><dd>{selected.categories.join(", ") || "Not provided"}</dd><dt>Qualifications</dt><dd>{selected.qualifications.join(", ") || "Not provided"}</dd><dt>Service areas</dt><dd>{selected.locations.join(", ") || "Not provided"}</dd><dt>Sample identification record</dt><dd>Demo record only · No actual identification document is collected.</dd><dt>Completed demo jobs</dt><dd>{bookings.filter((booking) => booking.technicianId === selected.userId && booking.status === "completed").length}</dd><dt>Customer rating</dt><dd>{(() => { const own = reviews.filter((review) => review.technicianId === selected.userId); return own.length ? `${(own.reduce((sum, item) => sum + item.rating, 0) / own.length).toFixed(1)} / 5` : "No reviews"; })()}</dd></dl>{selected.rejectionReason && <p className="field__error">Previous rejection reason: {selected.rejectionReason}</p>}</div></Modal>}
    {rejecting && <Modal title={`Reject ${rejecting.user.name}'s application?`} onClose={() => setRejecting(null)} actions={<><Button variant="outline" onClick={() => setRejecting(null)}>Keep pending</Button><Button variant="danger" onClick={() => { if (!reason.trim()) { setError("Enter a reason for rejection."); return; } setVerificationStatus(rejecting.userId, "rejected", reason.trim()); setRejecting(null); }}>Reject application</Button></>}><Field label="Reason for rejection" id="verification-reason" required><textarea id="verification-reason" rows={3} value={reason} onChange={(event) => setReason(event.target.value)} /></Field>{error && <p className="field__error" role="alert">{error}</p>}</Modal>}
  </AdminPageFrame>;
}

export function AdminBookingsPage() {
  const { users, bookings, technicians, cancelBookingAsAdmin } = useMarketplace();
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [cancelling, setCancelling] = useState(null);
  const [reason, setReason] = useState("");
  const [cancelError, setCancelError] = useState("");
  const rows = bookings.filter((booking) => (filter === "all" || booking.status === filter) && `${booking.reference} ${booking.category} ${booking.description}`.toLowerCase().includes(query.toLowerCase()));
  return <AdminPageFrame section="bookings" title="Booking management" description="Monitor marketplace requests and their current workflow statuses.">
    <div className="filter-bar admin-filter"><label className="search-field"><Icon name="search" size={18} /><span className="sr-only">Search bookings</span><input type="search" value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Reference, service, or description" /></label><label className="select-field"><span className="sr-only">Filter bookings by status</span><select value={filter} onChange={(event) => setFilter(event.target.value)}><option value="all">All statuses</option>{["submitted", "assigned", "accepted", "on_the_way", "in_progress", "completed", "cancelled", "declined"].map((status) => <option value={status} key={status}>{status.replaceAll("_", " ")}</option>)}</select></label></div>
    <div className="table-scroll card"><table className="admin-table"><thead><tr><th>Reference</th><th>Customer / technician</th><th>Service</th><th>Appointment</th><th>Status</th><th>Actions</th></tr></thead><tbody>{rows.map((booking) => <tr key={booking.id}><td><strong className="mono">{booking.reference}</strong></td><td>{users.find((user) => user.id === booking.customerId)?.name ?? "Unknown"}<br /><span className="muted">{users.find((user) => user.id === booking.technicianId)?.name ?? "Unassigned"}</span></td><td>{booking.category}</td><td>{formatDate(booking.appointmentDate)}<br /><span className="muted">{formatTime(booking.appointmentTime)}</span></td><td><StatusBadge status={booking.status} /></td><td><div className="table-actions"><Button variant="text" onClick={() => setSelected(booking)}>Details</Button>{BOOKING_TRANSITIONS[booking.status]?.includes("cancelled") && <Button variant="outline" onClick={() => { setCancelling(booking); setReason(""); setCancelError(""); }}>Cancel</Button>}</div></td></tr>)}</tbody></table>{rows.length === 0 && <EmptyState title="No bookings match" description="Try another status or search term." />}</div>
    {selected && <Modal title={`Booking ${selected.reference}`} onClose={() => setSelected(null)} actions={<Button onClick={() => setSelected(null)}>Close</Button>}><div className="admin-booking-detail"><StatusBadge status={selected.status} /><p><strong>{selected.category}</strong> · {selected.description}</p><dl className="detail-list"><dt>Customer</dt><dd>{users.find((user) => user.id === selected.customerId)?.name ?? "Unknown"}</dd><dt>Technician</dt><dd>{users.find((user) => user.id === selected.technicianId)?.name ?? "Unassigned"}</dd><dt>Appointment</dt><dd>{formatDate(selected.appointmentDate)} · {formatTime(selected.appointmentTime)}</dd><dt>Service address</dt><dd>{selected.address}, {selected.area}</dd></dl><ol className="admin-timeline">{selected.timeline.map((event) => <li key={`${event.stage}-${event.at}`}><StatusBadge status={event.stage} /> <time>{new Date(event.at).toLocaleString()}</time></li>)}</ol></div></Modal>}
    {cancelling && <Modal title={`Cancel ${cancelling.reference}?`} onClose={() => setCancelling(null)} actions={<><Button variant="outline" onClick={() => setCancelling(null)}>Go back</Button><Button variant="danger" onClick={() => { if (!reason.trim()) { setCancelError("Add a reason before cancelling."); return; } if (cancelBookingAsAdmin(cancelling.id, reason.trim(), "admin-ama")) setCancelling(null); }}>Cancel booking</Button></>}><Field label="Administrative reason" id="admin-cancel-reason" required><textarea id="admin-cancel-reason" rows={3} value={reason} onChange={(event) => { setReason(event.target.value); setCancelError(""); }} /></Field>{cancelError && <p className="field__error" role="alert">{cancelError}</p>}</Modal>}
  </AdminPageFrame>;
}

export function AdminComplaintsPage() {
  const { complaints, bookings, users, updateComplaint } = useMarketplace();
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const rows = complaints.filter((item) => filter === "all" || item.status === filter);
  const edit = (id, field, value) => updateComplaint(id, { [field]: value });
  return <AdminPageFrame section="complaints" title="Complaints & disputes" description="Review customer issues, link them to the reported booking, and record a resolution.">
    <div className="admin-tabs" role="tablist" aria-label="Filter complaints">{["all", "open", "under_review", "resolved", "closed"].map((item) => <button key={item} type="button" className={filter === item ? "admin-tab admin-tab--active" : "admin-tab"} aria-selected={filter === item} role="tab" onClick={() => setFilter(item)}>{item === "all" ? "All" : item.replace("_", " ")}<span className="tab-count">{item === "all" ? complaints.length : complaints.filter((complaint) => complaint.status === item).length}</span></button>)}</div>
    {rows.length === 0 ? <EmptyState icon="message" title="No complaints in this group" description="Customer reports will appear here for administrative review." /> : <div className="complaint-list">{rows.map((complaint) => { const booking = bookings.find((item) => item.id === complaint.bookingId); const customer = users.find((item) => item.id === complaint.customerId); return <article className="card complaint-card" key={complaint.id}><div className="job-card__header"><div><p className="eyebrow mono">{complaint.reference}</p><h2>{complaint.category}</h2></div><StatusBadge status={complaint.status} /></div><p>{complaint.description}</p><p className="muted">{customer?.name ?? "Unknown customer"} · {booking?.reference ?? "Booking unavailable"} · {formatDate(complaint.createdAt)}</p><div className="complaint-controls"><Field label="Status" id={`complaint-status-${complaint.id}`}><select id={`complaint-status-${complaint.id}`} value={complaint.status} onChange={(event) => edit(complaint.id, "status", event.target.value)}>{["open", "under_review", "resolved", "closed"].map((status) => <option value={status} key={status}>{status.replace("_", " ")}</option>)}</select></Field><Field label="Administrative notes" id={`complaint-notes-${complaint.id}`}><textarea id={`complaint-notes-${complaint.id}`} rows={2} defaultValue={complaint.adminNotes} onBlur={(event) => edit(complaint.id, "adminNotes", event.target.value)} placeholder="Internal review notes" /></Field><Field label="Resolution outcome" id={`complaint-resolution-${complaint.id}`}><textarea id={`complaint-resolution-${complaint.id}`} rows={2} defaultValue={complaint.resolution} onBlur={(event) => edit(complaint.id, "resolution", event.target.value)} placeholder="Customer-facing outcome" /></Field></div><Button variant="outline" onClick={() => setSelected({ complaint, booking, customer })}>Review linked booking</Button></article>; })}</div>}
    {selected && <Modal title={`Complaint ${selected.complaint.reference}`} onClose={() => setSelected(null)} actions={<Button onClick={() => setSelected(null)}>Close</Button>}><p><strong>Customer:</strong> {selected.customer?.name ?? "Unknown"}</p><p><strong>Booking:</strong> {selected.booking?.reference ?? "Unavailable"} · {selected.booking?.category ?? ""}</p><p><strong>Details:</strong> {selected.complaint.description}</p><p><strong>Resolution:</strong> {selected.complaint.resolution || "Not recorded yet"}</p>{selected.booking && <Link className="button button--outline" to="/admin-dashboard/bookings" onClick={() => setSelected(null)}>Open booking management</Link>}</Modal>}
  </AdminPageFrame>;
}

export function AdminCategoriesPage() {
  const { categories, saveCategory } = useMarketplace();
  const blank = () => ({ id: "", name: "", icon: "wrench", image: "", active: true });
  const [form, setForm] = useState(blank);
  const [error, setError] = useState("");
  const edit = (category) => { setForm({ ...category }); setError(""); window.scrollTo({ top: 0, behavior: "smooth" }); };
  const uploadImage = (file) => {
    if (!file) return;
    if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 400 * 1024) {
      setError("Choose a JPEG, PNG, or WebP icon image smaller than 400 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => setForm((current) => ({ ...current, image: String(reader.result) }));
    reader.onerror = () => setError("The category image could not be read.");
    reader.readAsDataURL(file);
  };
  const submit = (event) => {
    event.preventDefault();
    if (categories.some((item) => item.name.toLowerCase() === form.name.trim().toLowerCase() && item.id !== form.id)) {
      setError("A service with that name already exists.");
      return;
    }
    saveCategory({ ...form, name: form.name.trim(), id: form.id || undefined });
    setForm(blank());
    setError("");
  };
  return <AdminPageFrame section="categories" title="Service categories" description="Add, edit, and deactivate services shown to customers. Each service needs a name and an icon or image.">
    <div className="category-admin-layout"><form className="card category-editor" onSubmit={submit}><h2>{form.id ? "Edit service" : "Add a service"}</h2><Field label="Service name" id="service-name" required><input id="service-name" required maxLength={70} value={form.name} onChange={(event) => setForm({ ...form, name: event.target.value })} /></Field><Field label="Icon" id="service-icon"><select id="service-icon" value={form.icon} onChange={(event) => setForm({ ...form, icon: event.target.value })}>{categoryIcons.map((icon) => <option key={icon} value={icon}>{icon}</option>)}</select></Field><Field label="Optional category image (JPEG, PNG, WebP; max 400 KB)" id="service-image"><input id="service-image" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => uploadImage(event.target.files[0])} /></Field>{form.image && <img className="category-image-preview" src={form.image} alt="Service category preview" />}<label className="check-inline"><input type="checkbox" checked={form.active} onChange={(event) => setForm({ ...form, active: event.target.checked })} /> Active and visible to customers</label>{error && <p className="field__error" role="alert">{error}</p>}<div className="form-actions"><Button type="submit">{form.id ? "Save changes" : "Add service"}</Button>{form.id && <Button type="button" variant="outline" onClick={() => setForm(blank())}>Cancel edit</Button>}</div></form>
      <section className="category-admin-list"><h2>Current services <span className="muted">{categories.length}</span></h2>{categories.map((category) => <article className="card category-admin-item" key={category.id}><span className="category-card__icon">{category.image ? <img src={category.image} alt="" /> : <Icon name={category.icon} />}</span><div><strong>{category.name}</strong><small>{category.active ? "Visible to customers" : "Inactive"}</small></div><StatusBadge status={category.active ? "approved" : "inactive"} /><Button variant="outline" onClick={() => edit(category)}>Edit</Button><Button variant="text" onClick={() => saveCategory({ ...category, active: !category.active })}>{category.active ? "Deactivate" : "Activate"}</Button></article>)}</section></div>
  </AdminPageFrame>;
}
