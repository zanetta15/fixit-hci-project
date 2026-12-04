import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import { useMarketplace } from "../MarketplaceContext.jsx";
import { getNotificationCategory, usePreferences } from "../PreferencesContext.jsx";
import { BOOKING_STAGES } from "../model.js";
import { Avatar, Button, EmptyState, Field, Icon, Modal, PageIntro, StatusBadge, formatDate, formatTime } from "../components.jsx";

const IMAGE_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const MAX_PHOTOS = 3;
const MAX_FILE_SIZE = 2 * 1024 * 1024;
const timeOptions = ["08:00 AM", "10:00 AM", "12:00 PM", "02:00 PM", "04:00 PM"];

function minutesSinceMidnight(value) {
  const match = String(value ?? "").match(/^(\d{1,2}):(\d{2})(?:\s*(AM|PM))?$/i);
  if (!match) return null;
  let hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (match[3]) {
    const period = match[3].toUpperCase();
    if (hours < 1 || hours > 12 || minutes > 59) return null;
    hours = hours % 12 + (period === "PM" ? 12 : 0);
  }
  if (hours > 23 || minutes > 59) return null;
  return hours * 60 + minutes;
}

function toDataUrl(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error(`Could not read ${file.name}.`));
    reader.onload = () => {
      const image = new Image();
      image.onerror = () => reject(new Error(`Could not preview ${file.name}.`));
      image.onload = () => {
        const scale = Math.min(1, 1200 / Math.max(image.width, image.height));
        const canvas = document.createElement("canvas");
        canvas.width = Math.max(1, Math.round(image.width * scale));
        canvas.height = Math.max(1, Math.round(image.height * scale));
        const context = canvas.getContext("2d");
        if (!context) {
          reject(new Error("Your browser cannot process this photo."));
          return;
        }
        context.fillStyle = "#ffffff";
        context.fillRect(0, 0, canvas.width, canvas.height);
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", 0.72));
      };
      image.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

function getCustomerBookings(bookings, userId) {
  return bookings.filter((booking) => booking.customerId === userId);
}

export function RequestPage() {
  const { currentUser, categories, technicians, users, createBooking, setNotice } = useMarketplace();
  const location = useLocation();
  const navigate = useNavigate();
  const selectedTechnician = technicians.find((profile) => profile.userId === location.state?.technicianId);
  const [category, setCategory] = useState(location.state?.category ?? selectedTechnician?.categories[0] ?? "");
  const [description, setDescription] = useState("");
  const [area, setArea] = useState("");
  const [address, setAddress] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [photos, setPhotos] = useState([]);
  const [step, setStep] = useState(0);
  const [errors, setErrors] = useState({});
  const [uploadErrors, setUploadErrors] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const photosRef = useRef(photos);
  photosRef.current = photos;
  const today = new Date();
  const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
  const availableTechnicians = technicians.filter((profile) =>
    profile.verificationStatus === "approved" &&
    profile.categories.includes(category) &&
    users.find((user) => user.id === profile.userId)?.status === "active",
  );
  const chosenTechnician = availableTechnicians.find((profile) => profile.userId === location.state?.technicianId);
  const requestedWeekday = date
    ? new Date(`${date}T12:00:00`).toLocaleDateString("en-US", { weekday: "long" })
    : "";

  useEffect(() => () => photosRef.current.forEach((photo) => URL.revokeObjectURL(photo.preview)), []);

  const addFiles = (fileList) => {
    const incoming = Array.from(fileList);
    const nextErrors = [];
    const accepted = [];
    for (const file of incoming) {
      if (!IMAGE_TYPES.has(file.type)) {
        nextErrors.push(`${file.name}: use a JPEG, PNG, or WebP image.`);
      } else if (file.size > MAX_FILE_SIZE) {
        nextErrors.push(`${file.name}: image must be 2 MB or smaller.`);
      } else if (photos.length + accepted.length >= MAX_PHOTOS) {
        nextErrors.push(`You can attach up to ${MAX_PHOTOS} photos.`);
      } else {
        accepted.push({ file, preview: URL.createObjectURL(file) });
      }
    }
    setPhotos((current) => [...current, ...accepted]);
    setUploadErrors(nextErrors);
  };

  const removePhoto = (index) => {
    setPhotos((current) => {
      URL.revokeObjectURL(current[index].preview);
      return current.filter((_, itemIndex) => itemIndex !== index);
    });
  };

  const errorsForStep = (stepNumber) => {
    const nextErrors = {};
    if (stepNumber === 0 && !category) nextErrors.category = "Choose a service to continue.";
    if (stepNumber === 1 && description.trim().length < 10) {
      nextErrors.description = "Describe the repair using at least 10 characters.";
    }
    if (stepNumber === 2) {
      if (!area) nextErrors.area = "Choose the neighbourhood for this repair.";
      if (!address.trim()) nextErrors.address = "Enter the house number and street address.";
    }
    if (stepNumber === 3) {
      if (!date) nextErrors.date = "Choose a preferred appointment date.";
      else if (date < minDate) nextErrors.date = "Choose a date that is today or later.";
      if (!time) nextErrors.time = "Choose a preferred appointment time.";
      if (chosenTechnician && requestedWeekday && chosenTechnician.availableDays.length > 0 &&
        !chosenTechnician.availableDays.includes(requestedWeekday)) {
        nextErrors.date = `${users.find((user) => user.id === chosenTechnician.userId)?.name ?? "This professional"} is not available on ${requestedWeekday}. Choose another date or let FixIt match you.`;
      }
      if (chosenTechnician?.unavailableDates.includes(date)) {
        nextErrors.date = "This professional has marked that date unavailable. Choose another date or let FixIt match you.";
      }
      const requestedMinutes = minutesSinceMidnight(time);
      const startMinutes = minutesSinceMidnight(chosenTechnician?.hours?.start);
      const endMinutes = minutesSinceMidnight(chosenTechnician?.hours?.end);
      if (chosenTechnician && requestedMinutes !== null && startMinutes !== null && endMinutes !== null &&
        (requestedMinutes < startMinutes || requestedMinutes >= endMinutes)) {
        nextErrors.time = `Choose an appointment during this professional's working hours (${chosenTechnician.hours.start}–${chosenTechnician.hours.end}).`;
      }
    }
    return nextErrors;
  };

  const validateStep = (stepNumber) => {
    const nextErrors = errorsForStep(stepNumber);
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const submitBooking = async () => {
    for (let stepNumber = 0; stepNumber < 4; stepNumber += 1) {
      const nextErrors = errorsForStep(stepNumber);
      if (Object.keys(nextErrors).length) {
        setStep(stepNumber);
        setErrors(nextErrors);
        return;
      }
    }
    setSubmitting(true);
    try {
      const storedPhotos = await Promise.all(photos.map(async ({ file }) => ({
        name: file.name,
        dataUrl: await toDataUrl(file),
      })));
      const booking = createBooking({
        customerId: currentUser.id,
        technicianId: chosenTechnician?.userId ?? null,
        category,
        description: description.trim(),
        photos: storedPhotos,
        area,
        address: address.trim(),
        appointmentDate: date,
        appointmentTime: time,
        amount: chosenTechnician?.price ?? 0,
      });
      navigate(`/bookings/${booking.id}/confirmation`);
    } catch (error) {
      setUploadErrors([error instanceof Error ? error.message : "Photos could not be prepared. Try again."]);
      setStep(1);
      setNotice("Repair request was not submitted. Review the photo error and try again.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (step === 4) {
      void submitBooking();
      return;
    }
    goNext();
  };

  const goNext = () => {
    if (validateStep(step)) {
      setErrors({});
      setStep((current) => Math.min(4, current + 1));
    }
  };

  const goBack = () => {
    setErrors({});
    setStep((current) => Math.max(0, current - 1));
  };

  const stepTitles = ["Service", "Issue and photos", "Location", "Appointment", "Review"];
  const technicianName = users.find((user) => user.id === chosenTechnician?.userId)?.name ?? "FixIt matching";

  return (
    <main className="page-width page-main page-main--narrow">
      <PageIntro eyebrow="REPAIR REQUEST" title="Tell us what needs fixing" description="Complete five short steps. Your answers stay here if you go back to change something." />
      <div className="form-layout">
        <form className="request-form card request-wizard" onSubmit={handleSubmit}>
          <div className="request-wizard__progress">
            <p className="eyebrow" role="status" aria-live="polite">STEP {step + 1} OF {stepTitles.length}</p>
            <progress aria-label={`Repair request progress: ${stepTitles[step]}, step ${step + 1} of ${stepTitles.length}`} max={stepTitles.length} value={step + 1} />
            <ol aria-label="Repair request steps">{stepTitles.map((title, index) => <li key={title} aria-current={index === step ? "step" : undefined} className={index < step ? "is-complete" : ""}><span>{index < step ? <Icon name="check" size={13} /> : index + 1}</span><small>{title}</small></li>)}</ol>
          </div>
          {Object.keys(errors).length > 0 && <p className="form-error-summary" role="alert">Please correct the highlighted information before continuing.</p>}
          {step === 0 && <section className="form-section" aria-labelledby="request-step-heading"><span className="form-step">01</span><div className="form-section__content">
            <h2 id="request-step-heading">What kind of repair?</h2><p>Choose the service that best describes the issue.</p>
            <Field label="Service category" id="repair-category" required error={errors.category}><select id="repair-category" aria-invalid={Boolean(errors.category)} aria-describedby={errors.category ? "repair-category-error" : undefined} required value={category} onChange={(event) => setCategory(event.target.value)}><option value="">Select a service</option>{categories.filter((item) => item.active).map((item) => <option key={item.id}>{item.name}</option>)}</select></Field>
            {category && <><Field label="Choose a professional" id="repair-technician" hint="Leave this on FixIt matching if you want help finding someone."><select id="repair-technician" value={chosenTechnician?.userId ?? ""} onChange={(event) => { const tech = availableTechnicians.find((profile) => profile.userId === event.target.value); navigate(".", { replace: true, state: { category, technicianId: tech?.userId } }); }}><option value="">Let FixIt match me</option>{availableTechnicians.map((profile) => { const user = users.find((item) => item.id === profile.userId); return <option key={profile.userId} value={profile.userId}>{user?.name} · GHS {profile.price}/visit</option>; })}</select></Field>{chosenTechnician && <p className="availability-hint"><Icon name="calendar" size={15} /> Available {chosenTechnician.availableDays.join(", ") || "by request"}, {chosenTechnician.hours.start}–{chosenTechnician.hours.end}. We’ll check your date and time.</p>}</>}
          </div></section>}
          {step === 1 && <section className="form-section" aria-labelledby="request-step-heading"><span className="form-step">02</span><div className="form-section__content">
            <h2 id="request-step-heading">Describe the issue</h2><p>Helpful details make it easier to prepare the right fix.</p>
            <Field label="What needs attention?" id="repair-description" required error={errors.description}><textarea id="repair-description" aria-invalid={Boolean(errors.description)} aria-describedby={errors.description ? "repair-description-error" : undefined} required minLength={10} maxLength={1000} rows={4} value={description} onChange={(event) => setDescription(event.target.value)} placeholder="For example: The kitchen sink pipe is leaking under the cabinet." /></Field>
            <h3>Add photos <span className="optional-label">Optional</span></h3><p>Photos help your professional understand the problem before arriving.</p>
            <div className="upload-zone" onDragOver={(event) => event.preventDefault()} onDrop={(event) => { event.preventDefault(); addFiles(event.dataTransfer.files); }}>
              <Icon name="upload" size={25} /><strong>Drop photos here or browse</strong>
              <span>JPEG, PNG or WebP · up to 2 MB each · max 3 photos</span>
              <label className="button button--outline upload-zone__button" htmlFor="repair-photos">Choose photos</label>
              <input id="repair-photos" type="file" accept="image/jpeg,image/png,image/webp" multiple aria-label="Choose repair photos" onChange={(event) => { addFiles(event.target.files); event.target.value = ""; }} />
            </div>
            {uploadErrors.length > 0 && <ul className="upload-errors" role="alert">{uploadErrors.map((error) => <li key={error}>{error}</li>)}</ul>}
            {photos.length > 0 && <div className="photo-grid">{photos.map((photo, index) => <figure className="photo-preview" key={`${photo.file.name}-${index}`}><img src={photo.preview} alt={`Repair photo ${index + 1}: ${photo.file.name}`} /><figcaption>{photo.file.name}</figcaption><button type="button" aria-label={`Remove ${photo.file.name}`} onClick={() => removePhoto(index)}><Icon name="close" size={15} /></button></figure>)}</div>}
          </div></section>}
          {step === 2 && <section className="form-section" aria-labelledby="request-step-heading"><span className="form-step">03</span><div className="form-section__content">
            <h2 id="request-step-heading">Where should we go?</h2><p>Your address is shared with the assigned technician for this repair.</p>
            <div className="field-row">
              <Field label="Neighbourhood" id="repair-area" required error={errors.area}><select id="repair-area" aria-invalid={Boolean(errors.area)} aria-describedby={errors.area ? "repair-area-error" : undefined} required value={area} onChange={(event) => setArea(event.target.value)}><option value="">Select an area</option>{["East Legon", "Osu", "Cantonments", "Spintex", "Airport Residential", "Labone", "Other Accra area"].map((item) => <option key={item}>{item}</option>)}</select></Field>
              <Field label="Street address" id="repair-address" required error={errors.address}><input id="repair-address" aria-invalid={Boolean(errors.address)} aria-describedby={errors.address ? "repair-address-error" : undefined} required maxLength={160} value={address} onChange={(event) => setAddress(event.target.value)} placeholder="House number and street" autoComplete="street-address" /></Field>
            </div>
          </div></section>}
          {step === 3 && <section className="form-section" aria-labelledby="request-step-heading"><span className="form-step">04</span><div className="form-section__content">
            <h2 id="request-step-heading">Choose an appointment</h2><p>We’ll confirm the appointment through your booking updates.</p>
            <div className="field-row">
              <Field label="Preferred date" id="repair-date" required error={errors.date}><input id="repair-date" aria-invalid={Boolean(errors.date)} aria-describedby={errors.date ? "repair-date-error" : undefined} required type="date" min={minDate} value={date} onChange={(event) => setDate(event.target.value)} /></Field>
              <Field label="Preferred time" id="repair-time" required error={errors.time}><select id="repair-time" aria-invalid={Boolean(errors.time)} aria-describedby={errors.time ? "repair-time-error" : undefined} required value={time} onChange={(event) => setTime(event.target.value)}><option value="">Select a time</option>{timeOptions.map((option) => <option key={option}>{option}</option>)}</select></Field>
            </div>
          </div></section>}
          {step === 4 && <section className="form-section" aria-labelledby="request-step-heading"><span className="form-step">05</span><div className="form-section__content">
            <h2 id="request-step-heading">Review your repair request</h2><p>Check these details before you send your request.</p>
            <dl className="request-summary">
              <div><dt>Service</dt><dd>{category}</dd></div>
              <div><dt>Professional</dt><dd>{technicianName}{chosenTechnician ? ` · GHS ${chosenTechnician.price}/visit` : ""}</dd></div>
              <div><dt>Repair details</dt><dd>{description}</dd></div>
              <div><dt>Photos</dt><dd>{photos.length ? photos.map((photo) => photo.file.name).join(", ") : "No photos added"}</dd></div>
              <div><dt>Address</dt><dd>{address}, {area}</dd></div>
              <div><dt>Preferred appointment</dt><dd>{formatDate(date)} · {formatTime(time)}</dd></div>
            </dl>
            <p className="privacy-note">Your request is free. Confirm the estimate with your professional before work begins.</p>
          </div></section>}
          <div className="form-actions request-wizard__actions">
            {step > 0 ? <Button variant="outline" type="button" onClick={goBack}>Back</Button> : <span />}
            {step < 4
              ? <Button type="button" onClick={goNext}>Continue to {stepTitles[step + 1]} <Icon name="arrow" size={17} /></Button>
              : <Button type="submit" disabled={submitting}>{submitting ? "Preparing your request…" : "Submit repair request"} <Icon name="arrow" size={17} /></Button>}
          </div>
        </form>
        <aside className="request-aside"><div className="assurance-card"><span className="assurance-card__icon"><Icon name="check" size={20} /></span><h2>What happens next?</h2><ol><li>We review your repair details.</li><li>A suitable professional is assigned.</li><li>Track every update from your bookings.</li></ol></div><p className="privacy-note">Demo data and uploaded photos are stored in this browser only. Don’t upload sensitive documents.</p></aside>
      </div>
    </main>
  );
}

function BookingPhotos({ photos = [] }) {
  if (!photos.length) return <p className="muted">No repair photos attached.</p>;
  return <div className="photo-grid">{photos.map((photo, index) => <figure className="photo-preview" key={`${photo.name}-${index}`}><img src={photo.dataUrl} alt={`Uploaded repair photo ${index + 1}`} /><figcaption>{photo.name}</figcaption></figure>)}</div>;
}

export function BookingConfirmationPage() {
  const { id } = useParams();
  const { currentUser, bookings, users } = useMarketplace();
  const booking = bookings.find((item) => item.id === id && item.customerId === currentUser.id);
  const technician = users.find((item) => item.id === booking?.technicianId);
  if (!booking) return <main className="page-width page-main"><EmptyState title="Booking not found" description="This confirmation may have expired or the reference is incorrect." action={<Link className="button button--primary" to="/my-bookings">View my bookings</Link>} /></main>;
  return (
    <main className="page-width page-main page-main--narrow">
      <div className="confirmation-banner"><span className="confirmation-banner__check"><Icon name="check" size={24} /></span><p className="eyebrow">REQUEST RECEIVED</p><h1>Your repair is in motion</h1><p>We’ve saved the details. You can follow updates from My Bookings.</p></div>
      <article className="confirmation-card card">
        <div className="booking-card__header"><div><p className="eyebrow mono">{booking.reference}</p><h2>{booking.category}</h2></div><StatusBadge status={booking.status} /></div>
        <p>{booking.description}</p>
        <div className="booking-details"><span><Icon name="location" size={16} />{booking.address}, {booking.area}</span><span><Icon name="calendar" size={16} />{formatDate(booking.appointmentDate)} · {formatTime(booking.appointmentTime)}</span><span><Icon name="wrench" size={16} />{technician?.name ?? "FixIt matching in progress"}</span></div>
        <BookingPhotos photos={booking.photos} />
        <div className="next-steps"><h2>What happens next</h2><p>We’ll update you when a technician is assigned and as the repair progresses. Your reference is <strong>{booking.reference}</strong>.</p></div>
        <div className="confirmation-actions"><Link className="button button--primary" to={`/bookings/${booking.id}`}>View booking</Link><Link className="button button--outline" to="/my-bookings">Return to dashboard</Link><Link className="button button--text" to="/messages" state={{ bookingId: booking.id }}>Contact support</Link></div>
      </article>
    </main>
  );
}

function RatingForm({ booking, onSubmit }) {
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  return <form className="review-form" onSubmit={(event) => { event.preventDefault(); onSubmit(rating, text); }}>
    <Field label="Your rating" id={`rating-${booking.id}`}><select id={`rating-${booking.id}`} value={rating} onChange={(event) => setRating(Number(event.target.value))}>{[5, 4, 3, 2, 1].map((score) => <option key={score} value={score}>{score} star{score === 1 ? "" : "s"}</option>)}</select></Field>
    <Field label="Your feedback" id={`review-${booking.id}`}><textarea id={`review-${booking.id}`} rows={3} maxLength={1000} value={text} onChange={(event) => setText(event.target.value)} placeholder="Share how the repair went." /></Field>
    <Button type="submit" disabled={!text.trim()}>Submit review</Button>
  </form>;
}

export function BookingDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { currentUser, bookings, users, technicians, reviews, updateBookingStatus, rescheduleBooking, submitReview } = useMarketplace();
  const [dialog, setDialog] = useState("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [cancelReason, setCancelReason] = useState("");
  const booking = bookings.find((item) => item.id === id && item.customerId === currentUser.id);
  if (!booking) return <main className="page-width page-main"><EmptyState title="Booking not found" description="Return to your bookings to choose an active request." action={<Link className="button button--primary" to="/my-bookings">My bookings</Link>} /></main>;
  const technician = users.find((user) => user.id === booking.technicianId);
  const profile = technicians.find((item) => item.userId === booking.technicianId);
  const existingReview = reviews.find((review) => review.bookingId === booking.id);
  const currentStage = BOOKING_STAGES.findIndex((stage) => stage.id === booking.status);
  const canCancel = ["submitted", "assigned", "accepted"].includes(booking.status);
  const canReschedule = canCancel;

  return <main className="page-width page-main">
    <Link className="back-link" to="/my-bookings"><Icon name="arrow" size={16} /> Back to bookings</Link>
    <PageIntro eyebrow={booking.reference} title={`${booking.category} repair`} description={booking.description} action={<StatusBadge status={booking.status} />} />
    <div className="tracking-layout">
      <section className="card tracking-card">
        <h2>Repair progress</h2>
        <ol className="timeline">
          {BOOKING_STAGES.map((stage, index) => {
            const event = booking.timeline.find((item) => item.stage === stage.id);
            return <li className={index <= currentStage ? "timeline__item timeline__item--done" : "timeline__item"} key={stage.id}>
              <span className="timeline__marker">{event && <Icon name="check" size={14} />}</span>
              <span className="timeline__content"><strong>{stage.label}</strong>{event ? <time dateTime={event.at}>{new Date(event.at).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</time> : <span>Waiting for this step</span>}{event?.note && <small>{event.note}</small>}</span>
            </li>;
          })}
        </ol>
        {booking.status === "declined" && <p className="field__error">Technician declined: {booking.declineReason || "FixIt will help find another match."}</p>}
        {booking.status === "cancelled" && <p className="field__error">This booking has been cancelled. {booking.cancellationReason}</p>}
        <div className="booking-actions">
          {canReschedule && <Button variant="outline" onClick={() => { setDate(booking.appointmentDate); setTime(booking.appointmentTime); setDialog("reschedule"); }}>Reschedule</Button>}
          {canCancel && <Button variant="text" onClick={() => setDialog("cancel")}>Cancel booking</Button>}
          {booking.status === "completed" && !existingReview && <Button onClick={() => setDialog("review")}>Rate this technician</Button>}
          {existingReview && <span className="verified-label">You rated this repair {existingReview.rating}/5</span>}
        </div>
      </section>
      <aside className="tracking-aside">
        <section className="card detail-card"><h2>Appointment</h2><p><Icon name="calendar" size={17} />{formatDate(booking.appointmentDate)} · {formatTime(booking.appointmentTime)}</p><p><Icon name="location" size={17} />{booking.address}, {booking.area}</p><p className="mono">{booking.reference}</p>{booking.appointmentConfirmedAt ? <StatusBadge status="accepted" /> : <small>Appointment confirmation pending</small>}</section>
        <section className="card detail-card"><h2>Assigned technician</h2>{technician ? <div className="technician-summary"><Avatar name={technician.name} src={profile?.profilePhoto} /><div><strong>{technician.name}</strong><span>{profile?.categories.join(" · ")}</span><span>{profile?.phone ?? technician.phone}</span></div></div> : <p>A professional will be assigned shortly.</p>}{technician && <Link className="text-link" to="/messages" state={{ bookingId: booking.id }}>Message technician <Icon name="arrow" size={15} /></Link>}</section>
        <section className="card detail-card"><h2>Problem photos</h2><BookingPhotos photos={booking.photos} /></section>
        <section className="support-card"><strong>Need help?</strong><p>Report an issue with this repair and our demo admin can review it.</p><Link className="button button--outline" to={`/complaints/new?booking=${booking.id}`}>Report a problem</Link></section>
      </aside>
    </div>
    {dialog === "cancel" && <Modal title="Cancel this booking?" onClose={() => setDialog("")} actions={<><Button variant="outline" onClick={() => setDialog("")}>Keep booking</Button><Button variant="danger" onClick={() => { const ok = updateBookingStatus(booking.id, "cancelled", currentUser.id, { cancellationReason: cancelReason || "Cancelled by customer" }); if (ok) setDialog(""); }}>Cancel booking</Button></>}><p>Cancellation is available before the technician starts travelling. Tell the technician why you need to cancel.</p><Field label="Reason (optional)" id="cancel-reason"><textarea id="cancel-reason" value={cancelReason} onChange={(event) => setCancelReason(event.target.value)} rows={3} /></Field></Modal>}
    {dialog === "reschedule" && <Modal title="Choose a new appointment" onClose={() => setDialog("")} actions={<><Button variant="outline" onClick={() => setDialog("")}>Keep current time</Button><Button onClick={() => { if (rescheduleBooking(booking.id, date, time)) setDialog(""); }}>Save new time</Button></>}><Field label="New date" id="new-date" required><input id="new-date" type="date" min={new Date().toISOString().slice(0, 10)} value={date} onChange={(event) => setDate(event.target.value)} /></Field><Field label="New time" id="new-time" required><select id="new-time" value={time} onChange={(event) => setTime(event.target.value)}>{timeOptions.map((option) => <option key={option}>{option}</option>)}</select></Field></Modal>}
    {dialog === "review" && <Modal title="Rate your technician" onClose={() => setDialog("")}><RatingForm booking={booking} onSubmit={(rating, text) => { if (submitReview(booking.id, currentUser.id, rating, text)) setDialog(""); }} /></Modal>}
  </main>;
}

export function BookingsPage() {
  const { currentUser, bookings } = useMarketplace();
  const ownBookings = getCustomerBookings(bookings, currentUser.id);
  return <main className="page-width page-main"><PageIntro eyebrow="YOUR REPAIR REQUESTS" title="My bookings" description="Follow your repair from the first request through completion." action={<Link className="button button--primary" to="/request-a-repair"><Icon name="wrench" size={17} /> Request a repair</Link>} />
    {ownBookings.length === 0 ? <EmptyState title="No bookings yet" description="Your repair requests and updates will appear here." action={<Link className="button button--primary" to="/request-a-repair">Start a repair request</Link>} /> : <div className="booking-list">{ownBookings.map((booking) => <article className="booking-card card" key={booking.id}><div className="booking-card__header"><div><p className="eyebrow mono">{booking.reference}</p><h2>{booking.category}</h2></div><StatusBadge status={booking.status} /></div><p className="booking-card__description">{booking.description}</p><div className="booking-details"><span><Icon name="location" size={16} />{booking.area}</span><span><Icon name="calendar" size={16} />{formatDate(booking.appointmentDate)} · {formatTime(booking.appointmentTime)}</span></div><div className="booking-card__footer"><span>{booking.photos.length} photo{booking.photos.length === 1 ? "" : "s"} · Created {formatDate(booking.createdAt)}</span><Link className="button button--outline" to={`/bookings/${booking.id}`}>Track booking</Link></div></article>)}</div>}
  </main>;
}

export function MessagesPage() {
  const location = useLocation();
  const { currentUser, users, bookings, messages, sendMessage, markConversationRead } = useMarketplace();
  const conversations = bookings.filter((booking) =>
    currentUser.role === "customer" ? booking.customerId === currentUser.id && booking.technicianId : booking.technicianId === currentUser.id,
  );
  const [selectedId, setSelectedId] = useState(location.state?.bookingId ?? conversations[0]?.id ?? "");
  const [draft, setDraft] = useState("");
  const selected = conversations.find((booking) => booking.id === selectedId);
  const otherUserId = selected?.customerId === currentUser.id ? selected?.technicianId : selected?.customerId;
  const otherUser = users.find((user) => user.id === otherUserId);
  const thread = messages.filter((message) => message.bookingId === selectedId);
  const unreadCount = (bookingId) => messages.filter((message) => message.bookingId === bookingId && message.senderId !== currentUser.id && !message.readBy?.includes(currentUser.id)).length;
  useEffect(() => { if (selectedId) markConversationRead(selectedId, currentUser.id); }, [selectedId, currentUser.id]);
  const submit = (event) => { event.preventDefault(); if (!draft.trim() || !selectedId) return; sendMessage(selectedId, currentUser.id, draft); setDraft(""); };

  return <main className="page-width page-main"><PageIntro eyebrow="FIXIT INBOX" title="Messages" description="Conversations are attached to a booking. Messages are simulated and saved in this browser; real-time delivery needs a backend." />
    <div className="message-layout card">
      <aside className="conversation-list"><h2>Conversations</h2>{conversations.length === 0 ? <p className="muted">No conversations yet. A conversation appears after a technician is assigned.</p> : conversations.map((booking) => { const userId = booking.customerId === currentUser.id ? booking.technicianId : booking.customerId; const person = users.find((user) => user.id === userId); return <button className={`conversation-item${selectedId === booking.id ? " conversation-item--active" : ""}`} type="button" key={booking.id} onClick={() => setSelectedId(booking.id)}><Avatar name={person?.name ?? "FixIt"} /><span><strong>{person?.name ?? "FixIt team"}</strong><small>{booking.reference} · {booking.category}</small></span>{unreadCount(booking.id) > 0 && <span className="unread-dot" aria-label={`${unreadCount(booking.id)} unread messages`} />}</button>; })}</aside>
      <section className="message-thread" aria-label="Message thread">{selected && otherUser ? <><header className="message-thread__header"><Avatar name={otherUser.name} /><div><strong>{otherUser.name}</strong><span>{selected.reference} · {selected.category}</span></div><Link className="text-link" to={`/bookings/${selected.id}`}>View booking</Link></header><div className="message-thread__body">{thread.length === 0 ? <EmptyState icon="message" title="Start the conversation" description="Send a message about the repair, access, or appointment." /> : thread.map((message) => { const own = message.senderId === currentUser.id; return <div className={`chat-message${own ? " chat-message--own" : ""}`} key={message.id}><p>{message.text}</p><time dateTime={message.createdAt}>{new Date(message.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</time></div>; })}</div><form className="message-compose" onSubmit={submit}><label className="sr-only" htmlFor="message-draft">Write a message</label><input id="message-draft" value={draft} onChange={(event) => setDraft(event.target.value)} maxLength={1000} placeholder="Write a message…" /><Button type="submit" disabled={!draft.trim()}>Send</Button></form></> : <EmptyState icon="message" title="No conversation selected" description="Choose a booking conversation or create a repair request." action={<Link className="button button--primary" to="/my-bookings">View bookings</Link>} />}</section>
    </div>
  </main>;
}

export function NotificationsPage() {
  const { currentUser, notifications, markNotificationRead, markAllNotificationsRead } = useMarketplace();
  const { notifications: notificationPreferences } = usePreferences();
  const allOwn = notifications.filter((item) => item.userId === currentUser.id);
  const own = allOwn.filter((item) => notificationPreferences[getNotificationCategory(item.type)]);
  const unread = own.filter((item) => !item.read).length;
  return <main className="page-width page-main"><PageIntro eyebrow="UPDATES" title="Notifications" description="Booking updates, appointment reminders, and new messages." action={unread > 0 ? <Button variant="outline" onClick={() => markAllNotificationsRead(currentUser.id)}>Mark all as read</Button> : null} />
    {own.length === 0 ? <EmptyState icon="bell" title={allOwn.length ? "No updates in selected categories" : "You’re all caught up"} description={allOwn.length ? "Your notification settings currently hide these updates." : "Important booking and message updates will appear here."} action={allOwn.length ? <Link className="button button--outline" to="/settings">Change notification settings</Link> : null} /> : <div className="notification-list">{own.map((item) => <article className={`notification-card card${item.read ? "" : " notification-card--unread"}`} key={item.id}><span className="notification-card__icon"><Icon name={item.type === "new_message" ? "message" : "bell"} size={19} /></span><div><h2>{item.title}</h2><p>{item.body}</p><time dateTime={item.createdAt}>{new Date(item.createdAt).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}</time>{item.bookingId && <Link className="text-link" to={`/bookings/${item.bookingId}`}>View booking</Link>}</div><div>{!item.read && <span className="unread-dot" aria-label="Unread" />}<Button variant="text" onClick={() => markNotificationRead(item.id, !item.read)}>{item.read ? "Mark unread" : "Mark read"}</Button></div></article>)}</div>}
  </main>;
}

export function ReviewsPage() {
  const { currentUser, reviews, bookings, users, editReview, deleteReview } = useMarketplace();
  const own = reviews.filter((review) => review.customerId === currentUser.id);
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [rating, setRating] = useState(5);
  const [text, setText] = useState("");
  return <main className="page-width page-main"><PageIntro eyebrow="YOUR FEEDBACK" title="My reviews" description="Reviews can only be written for completed bookings. You can update or remove your own reviews." />
    {own.length === 0 ? <EmptyState icon="star" title="No reviews yet" description="When a booking is completed, you can leave a review from its tracking page." action={<Link className="button button--outline" to="/my-bookings">View bookings</Link>} /> : <div className="review-list">{own.map((review) => { const booking = bookings.find((item) => item.id === review.bookingId); const technician = users.find((user) => user.id === review.technicianId); return <article className="card review-card" key={review.id}><div className="booking-card__header"><div><h2>{technician?.name ?? "Technician"}</h2><span className="mono">{booking?.reference}</span></div><strong className="review-rating">★ {review.rating}/5</strong></div><p>{review.text}</p><time>{formatDate(review.createdAt)}</time><div className="review-actions"><Button variant="outline" onClick={() => { setEditing(review.id); setRating(review.rating); setText(review.text); }}>Edit</Button><Button variant="text" onClick={() => setDeleting(review)}>Delete</Button></div>{editing === review.id && <form className="review-form" onSubmit={(event) => { event.preventDefault(); if (editReview(review.id, currentUser.id, rating, text)) setEditing(null); }}><Field label="Rating" id={`edit-rating-${review.id}`}><select id={`edit-rating-${review.id}`} value={rating} onChange={(event) => setRating(Number(event.target.value))}>{[5, 4, 3, 2, 1].map((value) => <option key={value}>{value}</option>)}</select></Field><Field label="Feedback" id={`edit-text-${review.id}`}><textarea id={`edit-text-${review.id}`} required minLength={1} value={text} onChange={(event) => setText(event.target.value)} /></Field><Button type="submit">Save review</Button></form>}</article>; })}</div>}
    {deleting && <Modal title="Delete your review?" onClose={() => setDeleting(null)} actions={<><Button variant="outline" onClick={() => setDeleting(null)}>Keep review</Button><Button variant="danger" onClick={() => { deleteReview(deleting.id, currentUser.id); setDeleting(null); }}>Delete review</Button></>}><p>This removes your rating and feedback from the demonstration data.</p></Modal>}
  </main>;
}

export function CustomerComplaintPage() {
  const { currentUser, bookings, addComplaint } = useMarketplace();
  const location = useLocation();
  const navigate = useNavigate();
  const bookingId = new URLSearchParams(location.search).get("booking") ?? "";
  const owned = getCustomerBookings(bookings, currentUser.id);
  const initialBooking = owned.find((booking) => booking.id === bookingId)?.id ?? owned[0]?.id ?? "";
  const [selectedBooking, setSelectedBooking] = useState(initialBooking);
  const [category, setCategory] = useState("Poor service");
  const [description, setDescription] = useState("");
  const submit = (event) => { event.preventDefault(); const complaint = addComplaint({ bookingId: selectedBooking, customerId: currentUser.id, category, description: description.trim() }); if (complaint) navigate("/my-complaints"); };
  return <main className="page-width page-main page-main--narrow"><PageIntro eyebrow="CUSTOMER SUPPORT" title="Report a problem" description="Tell us what happened. An administrator can review your complaint in the demo." action={<Link className="button button--outline" to="/my-complaints">My reports</Link>} /><form className="card request-form" onSubmit={submit}><Field label="Related booking" id="complaint-booking" required><select id="complaint-booking" required value={selectedBooking} onChange={(event) => setSelectedBooking(event.target.value)}>{owned.map((booking) => <option key={booking.id} value={booking.id}>{booking.reference} · {booking.category}</option>)}</select></Field><Field label="Issue type" id="complaint-category" required><select id="complaint-category" value={category} onChange={(event) => setCategory(event.target.value)}>{["Poor service", "Missed appointment", "Unprofessional conduct", "Incorrect charges", "Incomplete work"].map((item) => <option key={item}>{item}</option>)}</select></Field><Field label="What happened?" id="complaint-description" required><textarea id="complaint-description" required minLength={10} maxLength={1500} rows={5} value={description} onChange={(event) => setDescription(event.target.value)} /></Field><div className="form-actions"><p>FixIt staff will review your description. Do not include payment card details.</p><Button type="submit" disabled={!owned.length}>Submit complaint</Button></div></form></main>;
}

export function CustomerComplaintsPage() {
  const { currentUser, bookings, complaints } = useMarketplace();
  const own = complaints.filter((item) => item.customerId === currentUser.id);
  return <main className="page-width page-main"><PageIntro eyebrow="CUSTOMER SUPPORT" title="My reports" description="Track the status and resolution of issues reported to the FixIt admin team." action={<Link className="button button--primary" to="/complaints/new">Report a problem</Link>} />
    {own.length === 0 ? <EmptyState icon="message" title="No reports submitted" description="If something goes wrong with a repair, create a report and follow its status here." action={<Link className="button button--outline" to="/my-bookings">View bookings</Link>} /> : <div className="complaint-list">{own.map((item) => { const booking = bookings.find((record) => record.id === item.bookingId); return <article className="card complaint-card customer-complaint-card" key={item.id}><div className="job-card__header"><div><p className="eyebrow mono">{item.reference}</p><h2>{item.category}</h2></div><StatusBadge status={item.status} /></div><p>{item.description}</p><p className="muted">{booking?.reference ?? "Booking"} · {booking?.category ?? ""} · Submitted {formatDate(item.createdAt)}</p>{item.resolution ? <div className="complaint-resolution"><strong>Resolution outcome</strong><p>{item.resolution}</p></div> : <p className="muted">The admin team has not recorded an outcome yet.</p>}</article>; })}</div>}
  </main>;
}
