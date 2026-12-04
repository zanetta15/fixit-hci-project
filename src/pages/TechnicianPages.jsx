import React, { useState } from "react";
import { Link } from "react-router-dom";
import { useMarketplace } from "../MarketplaceContext.jsx";
import { Avatar, Button, EmptyState, Field, Icon, Modal, PageIntro, StatusBadge, formatDate, formatTime } from "../components.jsx";

const weekDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const imageTypes = new Set(["image/jpeg", "image/png", "image/webp"]);

function readImage(file) {
  return new Promise((resolve, reject) => {
    if (!imageTypes.has(file.type) || file.size > 500 * 1024) {
      reject(new Error("Choose a JPEG, PNG, or WebP image smaller than 500 KB."));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error("The image could not be read."));
    reader.readAsDataURL(file);
  });
}

function technicianJobs(bookings, profile, userId) {
  if (!profile) return [];
  return bookings.filter((booking) =>
    booking.technicianId === userId ||
    (booking.status === "submitted" && profile.categories.includes(booking.category)),
  );
}

export function TechnicianDashboardPage() {
  const { currentUser, technicians, bookings, reviews } = useMarketplace();
  const profile = technicians.find((item) => item.userId === currentUser.id);
  const jobs = technicianJobs(bookings, profile, currentUser.id);
  const completed = jobs.filter((job) => job.status === "completed");
  const ratingSet = reviews.filter((review) => review.technicianId === currentUser.id);
  const rating = ratingSet.length ? (ratingSet.reduce((sum, review) => sum + review.rating, 0) / ratingSet.length).toFixed(1) : "New";
  if (!profile || profile.verificationStatus !== "approved") return <main className="page-width page-main"><PageIntro eyebrow="TECHNICIAN WORKSPACE" title={`Akwaaba, ${currentUser.name.split(" ")[0]}`} description="Finish your profile and submit credentials for review before accepting work." /><div className="card admin-panel"><StatusBadge status={profile?.verificationStatus ?? "pending"} /><h2>Verification required</h2><p>Your demo technician account is not approved to receive customer bookings yet. Add profile details, then wait for an administrator to review your application.</p><Link className="button button--primary" to="/technician/profile">Complete profile</Link></div></main>;
  return <main className="page-width page-main"><PageIntro eyebrow="PROFESSIONAL WORKSPACE" title={`Akwaaba, ${currentUser.name.split(" ")[0]}`} description="Review repair requests and keep your customers updated." action={<span className="availability-chip"><span /> Available for work</span>} />
    <div className="metric-grid"><Metric label="Open jobs" value={jobs.filter((job) => ["submitted", "assigned", "accepted", "on_the_way", "in_progress"].includes(job.status)).length} icon="wrench" /><Metric label="Completed jobs" value={completed.length} icon="check" /><Metric label="Customer rating" value={`${rating}${rating === "New" ? "" : " / 5"}`} icon="star" /><Metric label="Simulated earnings" value={`GHS ${completed.reduce((sum, job) => sum + job.amount, 0)}`} icon="chart" /></div>
    <div className="dashboard-shortcuts"><Link className="card shortcut-card" to="/technician/jobs"><Icon name="wrench" /><span><strong>Manage jobs</strong><small>Review requests and update progress</small></span><Icon name="arrow" /></Link><Link className="card shortcut-card" to="/technician/availability"><Icon name="calendar" /><span><strong>Set availability</strong><small>Manage days and working hours</small></span><Icon name="arrow" /></Link><Link className="card shortcut-card" to="/technician/profile"><Icon name="edit" /><span><strong>Edit profile</strong><small>Improve your professional profile</small></span><Icon name="arrow" /></Link></div>
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">UP NEXT</p><h2>Upcoming appointments</h2></div><Link className="text-link" to="/technician/jobs">View all jobs</Link></div>{jobs.filter((job) => ["accepted", "on_the_way"].includes(job.status)).length === 0 ? <EmptyState icon="calendar" title="No appointments scheduled" description="Accepted jobs and appointment times will appear here." /> : jobs.filter((job) => ["accepted", "on_the_way"].includes(job.status)).map((job) => <Link className="card appointment-row" key={job.id} to="/technician/jobs"><span className="appointment-row__date">{formatDate(job.appointmentDate)}</span><span><strong>{job.category} · {job.area}</strong><small>{job.reference} · {formatTime(job.appointmentTime)}</small></span><StatusBadge status={job.status} /></Link>)}</section>
  </main>;
}

function Metric({ label, value, icon }) {
  return <article className="metric-card card"><span className="metric-card__icon"><Icon name={icon} size={19} /></span><p>{label}</p><strong>{value}</strong></article>;
}

export function TechnicianJobsPage() {
  const { currentUser, technicians, users, bookings, updateBookingStatus, confirmAppointment } = useMarketplace();
  const profile = technicians.find((item) => item.userId === currentUser.id);
  const jobs = technicianJobs(bookings, profile, currentUser.id);
  const [filter, setFilter] = useState("Pending requests");
  const [declining, setDeclining] = useState(null);
  const [declineReason, setDeclineReason] = useState("");
  const [error, setError] = useState("");
  const groups = {
    "Pending requests": jobs.filter((job) => ["submitted", "assigned"].includes(job.status)),
    "Accepted jobs": jobs.filter((job) => job.status === "accepted"),
    "Upcoming appointments": jobs.filter((job) => job.status === "accepted" || job.status === "on_the_way"),
    "Active jobs": jobs.filter((job) => ["on_the_way", "in_progress"].includes(job.status)),
    "Completed jobs": jobs.filter((job) => job.status === "completed"),
    "Declined / cancelled": jobs.filter((job) => ["declined", "cancelled"].includes(job.status)),
  };
  const actions = (job) => {
    if (job.status === "submitted") return [["Claim request", () => updateBookingStatus(job.id, "assigned", currentUser.id, { technicianId: currentUser.id })]];
    if (job.status === "assigned") return [["Accept request", () => updateBookingStatus(job.id, "accepted", currentUser.id, { technicianId: currentUser.id })]];
    if (job.status === "accepted") return [
      ...(!job.appointmentConfirmedAt ? [["Confirm appointment", () => confirmAppointment(job.id, currentUser.id)]] : []),
      ["Mark travelling", () => updateBookingStatus(job.id, "on_the_way", currentUser.id)],
    ];
    if (job.status === "on_the_way") return [["Start work", () => updateBookingStatus(job.id, "in_progress", currentUser.id)]];
    if (job.status === "in_progress") return [["Mark work complete", () => updateBookingStatus(job.id, "completed", currentUser.id)]];
    return [];
  };
  if (profile?.verificationStatus !== "approved") return <main className="page-width page-main"><EmptyState title="Verification pending" description="You can manage jobs after an administrator approves your technician profile." action={<Link className="button button--primary" to="/technician/profile">Complete profile</Link>} /></main>;
  return <main className="page-width page-main"><PageIntro eyebrow="JOB MANAGEMENT" title="Your jobs" description="Accept requests and keep booking status up to date for customers." />
    <div className="admin-tabs" role="tablist" aria-label="Filter jobs">{Object.keys(groups).map((name) => <button key={name} type="button" role="tab" aria-selected={filter === name} className={filter === name ? "admin-tab admin-tab--active" : "admin-tab"} onClick={() => setFilter(name)}>{name} <span className="tab-count">{groups[name].length}</span></button>)}</div>
    {groups[filter].length === 0 ? <EmptyState icon="wrench" title="Nothing here yet" description={`${filter} will appear here when the booking status changes.`} /> : <div className="job-list">{groups[filter].map((job) => { const customer = users.find((user) => user.id === job.customerId); return <article className="card job-card" key={job.id}><div className="job-card__header"><div><p className="eyebrow mono">{job.reference}</p><h2>{job.category} repair</h2></div><StatusBadge status={job.status} /></div><p>{job.description}</p><div className="job-details"><span><Icon name="users" size={16} />{customer?.name} · {customer?.phone}</span><span><Icon name="location" size={16} />{job.address}, {job.area}</span><span><Icon name="calendar" size={16} />{formatDate(job.appointmentDate)} · {formatTime(job.appointmentTime)}</span></div><details className="job-card__details"><summary>Repair details and photos</summary><p><strong>Customer:</strong> {customer?.name} · {customer?.email} · {customer?.phone}</p>{job.photos.length ? <div className="photo-grid">{job.photos.map((photo) => <figure className="photo-preview" key={photo.name}><img src={photo.dataUrl} alt="Customer repair issue" /><figcaption>{photo.name}</figcaption></figure>)}</div> : <p className="muted">No photos attached.</p>}</details><div className="job-card__actions">{actions(job).map(([label, action]) => <Button key={label} onClick={action}>{label}</Button>)}{["submitted", "assigned"].includes(job.status) && <Button variant="text" onClick={() => { setDeclining(job); setDeclineReason(""); setError(""); }}>Decline</Button>}{job.customerId && <Link className="button button--outline" to="/messages" state={{ bookingId: job.id }}>Message customer</Link>}</div></article>; })}</div>}
    {declining && <Modal title={`Decline ${declining.reference}`} onClose={() => setDeclining(null)} actions={<><Button variant="outline" onClick={() => setDeclining(null)}>Keep request</Button><Button variant="danger" onClick={() => { if (!declineReason.trim()) { setError("Please add a brief reason so the customer knows what happens next."); return; } if (updateBookingStatus(declining.id, "declined", currentUser.id, { declineReason: declineReason.trim() })) setDeclining(null); }}>Decline request</Button></>}><Field label="Reason for declining" id="decline-reason" required><textarea id="decline-reason" rows={3} value={declineReason} onChange={(event) => setDeclineReason(event.target.value)} /></Field>{error && <p className="field__error" role="alert">{error}</p>}</Modal>}
  </main>;
}

export function TechnicianProfilePage() {
  const { currentUser, technicians, updateProfile, setVerificationStatus, categories } = useMarketplace();
  const profile = technicians.find((item) => item.userId === currentUser.id);
  const [form, setForm] = useState(profile);
  const [userForm, setUserForm] = useState({ name: currentUser.name, email: currentUser.email, phone: currentUser.phone });
  const [error, setError] = useState("");
  if (!profile) return <main className="page-width page-main"><EmptyState title="Profile unavailable" description="This account does not have a technician profile." /></main>;
  const fields = [userForm.name, userForm.phone, form.bio, form.categories.length > 0, form.experience, form.qualifications.length > 0, form.locations.length > 0, form.price > 0];
  const completion = Math.round(fields.filter(Boolean).length / fields.length * 100);
  const update = (key, value) => setForm((current) => ({ ...current, [key]: value }));
  const save = (event) => { event.preventDefault(); updateProfile(currentUser.id, userForm, form); };
  const uploadProfilePhoto = async (file) => { try { update("profilePhoto", await readImage(file)); setError(""); } catch (issue) { setError(issue.message); } };
  const uploadPortfolio = async (files) => { try { const images = await Promise.all(Array.from(files).slice(0, 5 - form.portfolio.length).map(readImage)); update("portfolio", [...form.portfolio, ...images]); setError(""); } catch (issue) { setError(issue.message); } };
  return <main className="page-width page-main"><PageIntro eyebrow="TECHNICIAN PROFILE" title="Your professional profile" description="Keep your experience, service areas, and rates accurate for customers." action={<StatusBadge status={profile.verificationStatus} />} />
    <div className="profile-completion card"><div><strong>Profile completeness</strong><span>{completion}%</span></div><progress max="100" value={completion}>{completion}%</progress><small>Complete your profile before requesting technician verification.</small></div>
    {error && <p className="field__error" role="alert">{error}</p>}
    <form className="profile-form card" onSubmit={save}>
      <section><h2>Contact information</h2><div className="profile-photo-row"><Avatar name={userForm.name} src={form.profilePhoto} large /><label className="button button--outline" htmlFor="profile-photo">Upload profile photo</label><input id="profile-photo" className="visually-hidden-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={(event) => event.target.files[0] && uploadProfilePhoto(event.target.files[0])} /></div><div className="field-row"><Field label="Full name" id="profile-name" required><input id="profile-name" required value={userForm.name} onChange={(event) => setUserForm({ ...userForm, name: event.target.value })} /></Field><Field label="Phone number" id="profile-phone" required><input id="profile-phone" required value={userForm.phone} onChange={(event) => setUserForm({ ...userForm, phone: event.target.value })} /></Field><Field label="Email" id="profile-email" required><input id="profile-email" type="email" required value={userForm.email} onChange={(event) => setUserForm({ ...userForm, email: event.target.value })} /></Field><Field label="Experience" id="profile-experience" required><select id="profile-experience" required value={form.experience} onChange={(event) => update("experience", event.target.value)}><option value="">Select experience</option>{["Under 2 years", "2–4 years", "5–8 years", "9+ years"].map((item) => <option key={item}>{item}</option>)}</select></Field></div></section>
      <section><h2>Professional details</h2><Field label="Professional biography" id="profile-bio" required><textarea id="profile-bio" required maxLength={700} rows={4} value={form.bio} onChange={(event) => update("bio", event.target.value)} placeholder="Describe the work you do and what customers can expect." /></Field><fieldset className="check-options"><legend>Service categories</legend>{categories.filter((item) => item.active).map((item) => <label key={item.id}><input type="checkbox" checked={form.categories.includes(item.name)} onChange={(event) => update("categories", event.target.checked ? [...form.categories, item.name] : form.categories.filter((name) => name !== item.name))} />{item.name}</label>)}</fieldset><Field label="Qualifications and certifications (one per line)" id="profile-qualifications"><textarea id="profile-qualifications" rows={3} value={form.qualifications.join("\n")} onChange={(event) => update("qualifications", event.target.value.split("\n").filter(Boolean))} /></Field><Field label="Service locations (comma separated)" id="profile-locations" required><input id="profile-locations" required value={form.locations.join(", ")} onChange={(event) => update("locations", event.target.value.split(",").map((item) => item.trim()).filter(Boolean))} /></Field><Field label="Estimated call-out price (GHS)" id="profile-price" required><input id="profile-price" type="number" min="1" required value={form.price} onChange={(event) => update("price", Number(event.target.value))} /></Field></section>
      <section><h2>Portfolio photographs</h2><p className="muted">Use your own work photos only. Files are stored locally in this prototype.</p><label className="button button--outline" htmlFor="portfolio-files">Add portfolio photos</label><input id="portfolio-files" className="visually-hidden-file" type="file" accept="image/jpeg,image/png,image/webp" multiple onChange={(event) => uploadPortfolio(event.target.files)} /><div className="photo-grid">{form.portfolio.map((src, index) => <figure className="photo-preview" key={`${index}-${src.slice(0, 24)}`}><img src={src} alt={`Portfolio work ${index + 1}`} /><button type="button" aria-label={`Remove portfolio image ${index + 1}`} onClick={() => update("portfolio", form.portfolio.filter((_, itemIndex) => index !== itemIndex))}><Icon name="close" size={14} /></button></figure>)}</div></section>
      <div className="form-actions"><span className="muted">Never upload identity numbers. Verification uses simulated sample records.</span><div className="job-card__actions"><Button type="submit">Save profile</Button>{profile.verificationStatus === "rejected" && <Button type="button" variant="outline" onClick={() => { updateProfile(currentUser.id, userForm, form); setVerificationStatus(currentUser.id, "pending"); }}>Resubmit for verification</Button>}</div></div>
    </form>
  </main>;
}

export function TechnicianAvailabilityPage() {
  const { currentUser, technicians, updateAvailability, bookings } = useMarketplace();
  const profile = technicians.find((item) => item.userId === currentUser.id);
  const [unavailable, setUnavailable] = useState("");
  const appointments = bookings.filter((booking) => booking.technicianId === currentUser.id && !["completed", "cancelled", "declined"].includes(booking.status));
  if (!profile) return <main className="page-width page-main"><EmptyState title="Profile unavailable" description="Complete your technician profile to set availability." /></main>;
  const toggleDay = (day) => updateAvailability(currentUser.id, { availableDays: profile.availableDays.includes(day) ? profile.availableDays.filter((item) => item !== day) : [...profile.availableDays, day] });
  return <main className="page-width page-main"><PageIntro eyebrow="WORK SCHEDULE" title="Availability" description="Customers see these regular hours when they choose a professional." />
    <div className="availability-layout"><section className="card availability-editor"><h2>Working days</h2><div className="week-grid">{weekDays.map((day) => <label className={profile.availableDays.includes(day) ? "day-toggle day-toggle--active" : "day-toggle"} key={day}><input type="checkbox" checked={profile.availableDays.includes(day)} onChange={() => toggleDay(day)} />{day.slice(0, 3)}</label>)}</div><div className="field-row"><Field label="Start time" id="work-start"><input id="work-start" type="time" value={profile.hours.start} onChange={(event) => updateAvailability(currentUser.id, { hours: { ...profile.hours, start: event.target.value } })} /></Field><Field label="End time" id="work-end"><input id="work-end" type="time" value={profile.hours.end} onChange={(event) => updateAvailability(currentUser.id, { hours: { ...profile.hours, end: event.target.value } })} /></Field></div><h2>Unavailable dates</h2><div className="unavailable-add"><label className="sr-only" htmlFor="blocked-date">Choose an unavailable date</label><input id="blocked-date" type="date" min={new Date().toISOString().slice(0, 10)} value={unavailable} onChange={(event) => setUnavailable(event.target.value)} /><Button onClick={() => { if (unavailable && !profile.unavailableDates.includes(unavailable)) updateAvailability(currentUser.id, { unavailableDates: [...profile.unavailableDates, unavailable] }); setUnavailable(""); }}>Add date</Button></div><ul className="date-chip-list">{profile.unavailableDates.map((date) => <li key={date}>{formatDate(date)}<button type="button" aria-label={`Remove ${date}`} onClick={() => updateAvailability(currentUser.id, { unavailableDates: profile.unavailableDates.filter((item) => item !== date) })}>×</button></li>)}</ul></section><section className="card availability-editor"><h2>Upcoming appointments</h2>{appointments.length === 0 ? <p className="muted">No upcoming appointments. Accepted jobs will appear here.</p> : appointments.map((booking) => <article className="appointment-row" key={booking.id}><span className="appointment-row__date">{formatDate(booking.appointmentDate)}</span><span><strong>{booking.reference} · {booking.category}</strong><small>{booking.area} · {formatTime(booking.appointmentTime)}</small></span><StatusBadge status={booking.status} /></article>)}</section></div>
  </main>;
}

export function TechnicianHistoryPage() {
  const { currentUser, bookings } = useMarketplace();
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const jobs = bookings.filter((booking) => booking.technicianId === currentUser.id && ["completed", "cancelled", "declined"].includes(booking.status));
  const monthly = jobs.filter((job) => job.status === "completed" && job.appointmentDate?.startsWith(month));
  const earnings = monthly.reduce((sum, job) => sum + Number(job.amount || 0), 0);
  return <main className="page-width page-main"><PageIntro eyebrow="JOB HISTORY" title="History & earnings" description="This is a simulated estimate for the HCI demo. No payments are processed." action={<label className="month-picker">Month<input type="month" value={month} onChange={(event) => setMonth(event.target.value)} /></label>} />
    <div className="metric-grid"><Metric label="Completed this month" value={monthly.length} icon="check" /><Metric label="Estimated earnings" value={`GHS ${earnings.toFixed(2)}`} icon="chart" /><Metric label="All-time completions" value={jobs.filter((job) => job.status === "completed").length} icon="clock" /><Metric label="Cancelled / declined" value={jobs.filter((job) => job.status !== "completed").length} icon="close" /></div>
    <section className="content-section"><div className="section-heading"><div><p className="eyebrow">COMPLETED AND CLOSED</p><h2>Job history</h2></div></div>{jobs.length === 0 ? <EmptyState title="No job history yet" description="Completed or cancelled jobs will be listed here." /> : <div className="job-list">{jobs.map((job) => <article className="card job-card" key={job.id}><div className="job-card__header"><div><p className="eyebrow mono">{job.reference}</p><h2>{job.category} · {job.area}</h2></div><StatusBadge status={job.status} /></div><p>{job.description}</p><div className="job-details"><span>{formatDate(job.appointmentDate)}</span><span>{job.status === "completed" ? `Simulated amount: GHS ${job.amount}` : "No earnings recorded"}</span></div></article>)}</div>}</section>
  </main>;
}
