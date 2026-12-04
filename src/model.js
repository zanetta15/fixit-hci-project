export const STORAGE_KEY = "fixit-marketplace-v2";

export const BOOKING_STAGES = [
  { id: "submitted", label: "Request submitted" },
  { id: "assigned", label: "Technician assigned" },
  { id: "accepted", label: "Technician accepted" },
  { id: "on_the_way", label: "Technician on the way" },
  { id: "in_progress", label: "Work in progress" },
  { id: "completed", label: "Work completed" },
];

export const BOOKING_STATUSES = [
  "submitted",
  "assigned",
  "accepted",
  "on_the_way",
  "in_progress",
  "completed",
  "cancelled",
  "declined",
];

export const BOOKING_TRANSITIONS = {
  submitted: ["assigned", "cancelled", "declined"],
  assigned: ["accepted", "cancelled", "declined"],
  accepted: ["on_the_way", "cancelled"],
  on_the_way: ["in_progress", "cancelled"],
  in_progress: ["completed"],
  completed: [],
  cancelled: [],
  declined: [],
};

const now = Date.now();
const at = (daysAgo, hours = 10) =>
  new Date(now - daysAgo * 86400000 + hours * 3600000).toISOString();
const dateIn = (days) => {
  const date = new Date(now + days * 86400000);
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
};

export const initialCategories = [
  { id: "plumbing", name: "Plumbing", icon: "wrench", active: true },
  { id: "electrical", name: "Electrical Repairs", icon: "bolt", active: true },
  { id: "carpentry", name: "Carpentry", icon: "hammer", active: true },
  { id: "painting", name: "Painting", icon: "paint", active: true },
  { id: "appliance", name: "Appliance Repairs", icon: "appliance", active: true },
  { id: "cleaning", name: "Cleaning", icon: "cleaning", active: true },
  { id: "air-conditioning", name: "Air Conditioning", icon: "snow", active: true },
  { id: "maintenance", name: "General Maintenance", icon: "home", active: true },
];

export const demoState = {
  session: null,
  users: [
    { id: "customer-akosua", name: "Akosua Boateng", email: "akosua@example.test", phone: "+233 24 555 0101", role: "customer", status: "active", registeredAt: at(120) },
    { id: "customer-daniel", name: "Daniel Kwarteng", email: "daniel@example.test", phone: "+233 20 555 0102", role: "customer", status: "active", registeredAt: at(96) },
    { id: "customer-selina", name: "Selina Mensah", email: "selina@example.test", phone: "+233 55 555 0103", role: "customer", status: "active", registeredAt: at(72) },
    { id: "tech-kwame", name: "Kwame Mensah", email: "kwame@example.test", phone: "+233 24 412 3456", role: "technician", status: "active", registeredAt: at(210) },
    { id: "tech-efua", name: "Efua Darko", email: "efua@example.test", phone: "+233 20 412 3457", role: "technician", status: "active", registeredAt: at(180) },
    { id: "tech-abena", name: "Abena Kwarteng", email: "abena@example.test", phone: "+233 55 412 3458", role: "technician", status: "active", registeredAt: at(1) },
    { id: "admin-ama", name: "Ama Owusu", email: "admin@example.test", phone: "+233 30 555 0199", role: "administrator", status: "active", registeredAt: at(300) },
  ],
  technicians: [
    {
      userId: "tech-kwame",
      bio: "Master plumber known for tidy work, clear estimates, and reliable arrival times.",
      categories: ["Plumbing"],
      experience: "9+ years",
      qualifications: ["NVTI Plumbing Certificate"],
      locations: ["East Legon", "Airport Residential", "Shiashie"],
      price: 180,
      verificationStatus: "approved",
      rejectionReason: "",
      availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
      hours: { start: "08:00", end: "17:00" },
      unavailableDates: [],
      profilePhoto: "",
      portfolio: [],
    },
    {
      userId: "tech-efua",
      bio: "Residential electrical repairs, safety checks, and fixture installation.",
      categories: ["Electrical Repairs"],
      experience: "5–8 years",
      qualifications: ["Electrical Wiring Certificate"],
      locations: ["Osu", "Cantonments"],
      price: 200,
      verificationStatus: "approved",
      rejectionReason: "",
      availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      hours: { start: "09:00", end: "17:00" },
      unavailableDates: [],
      profilePhoto: "",
      portfolio: [],
    },
    {
      userId: "tech-abena",
      bio: "Residential painting and careful home finishing.",
      categories: ["Painting"],
      experience: "2–4 years",
      qualifications: ["Trade Skills Certificate (sample)"],
      locations: ["Osu", "Labone"],
      price: 190,
      verificationStatus: "pending",
      rejectionReason: "",
      availableDays: ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"],
      hours: { start: "08:00", end: "16:00" },
      unavailableDates: [],
      profilePhoto: "",
      portfolio: [],
    },
  ],
  bookings: [
    {
      id: "booking-complete-demo",
      reference: "FXT-8492",
      customerId: "customer-daniel",
      technicianId: "tech-efua",
      category: "Electrical Repairs",
      description: "Replace a faulty kitchen light switch and check the wiring.",
      photos: [],
      area: "Airport Residential",
      address: "12 Independence Avenue",
      appointmentDate: dateIn(-7),
      appointmentTime: "10:00 AM",
      status: "completed",
      amount: 310,
      createdAt: at(12),
      timeline: BOOKING_STAGES.map((stage, index) => ({
        stage: stage.id,
        at: at(12 - index, 9 + index),
      })),
      rescheduleHistory: [],
    },
    {
      id: "booking-active-demo",
      reference: "FXT-8514",
      customerId: "customer-akosua",
      technicianId: "tech-kwame",
      category: "Plumbing",
      description: "Kitchen sink drain pipe leaking under the cabinet.",
      photos: [],
      area: "East Legon",
      address: "24 Lagos Avenue, East Legon",
      appointmentDate: dateIn(2),
      appointmentTime: "02:00 PM",
      status: "accepted",
      amount: 240,
      createdAt: at(2, 8),
      timeline: [
        { stage: "submitted", at: at(2, 8) },
        { stage: "assigned", at: at(2, 8.5) },
        { stage: "accepted", at: at(1, 11) },
      ],
      rescheduleHistory: [],
      appointmentConfirmedAt: at(1, 11),
    },
    {
      id: "booking-new-demo",
      reference: "FXT-8521",
      customerId: "customer-selina",
      technicianId: null,
      category: "Cleaning",
      description: "Deep clean the kitchen and two bathrooms.",
      photos: [],
      area: "Spintex",
      address: "8 Flowerpot Road, Spintex",
      appointmentDate: dateIn(5),
      appointmentTime: "09:00 AM",
      status: "submitted",
      amount: 280,
      createdAt: at(0, 7),
      timeline: [{ stage: "submitted", at: at(0, 7) }],
      rescheduleHistory: [],
    },
  ],
  messages: [
    { id: "message-demo-1", bookingId: "booking-active-demo", senderId: "tech-kwame", text: "Akosua, I’ve confirmed your appointment for the 5th. Please let me know if access instructions change.", createdAt: at(0, 8), readBy: ["tech-kwame"] },
  ],
  reviews: [
    { id: "review-demo-1", bookingId: "booking-complete-demo", customerId: "customer-daniel", technicianId: "tech-efua", rating: 5, text: "Arrived on time and explained the repair clearly.", createdAt: at(6) },
  ],
  notifications: [
    { id: "notification-demo-1", userId: "customer-akosua", bookingId: "booking-active-demo", type: "booking_accepted", title: "Technician accepted your request", body: "Kwame Mensah confirmed your appointment.", createdAt: at(1, 11), read: false },
    { id: "notification-demo-2", userId: "tech-kwame", bookingId: "booking-active-demo", type: "appointment_reminder", title: "Upcoming appointment", body: "Plumbing repair in East Legon on your calendar.", createdAt: at(0, 6), read: false },
  ],
  complaints: [
    { id: "complaint-demo-1", reference: "CMP-2401", bookingId: "booking-complete-demo", customerId: "customer-daniel", category: "Incorrect charges", description: "The final amount was higher than the estimate.", status: "under_review", adminNotes: "Reviewing the estimate and completion notes.", resolution: "", createdAt: at(5) },
  ],
  categories: initialCategories,
};

export function createId(prefix = "id") {
  const id = globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
  return `${prefix}-${id}`;
}

function normalizeState(value) {
  const state = { ...demoState, ...value };
  for (const key of ["users", "technicians", "bookings", "messages", "reviews", "notifications", "complaints", "categories"]) {
    if (!Array.isArray(state[key])) state[key] = demoState[key];
  }
  const isRecord = (item) => item !== null && typeof item === "object" && !Array.isArray(item);
  const validUsers = state.users.filter((user) =>
    isRecord(user) && typeof user.id === "string" &&
    ["customer", "technician", "administrator"].includes(user.role),
  ).map((user) => ({
    ...user,
    name: typeof user.name === "string" ? user.name : "FixIt user",
    email: typeof user.email === "string" ? user.email : "",
    phone: typeof user.phone === "string" ? user.phone : "",
    status: ["active", "inactive"].includes(user.status) ? user.status : "active",
  }));
  state.users = validUsers.length ? validUsers : demoState.users;
  const userIds = new Set(state.users.map((user) => user.id));
  const validTechnicians = state.technicians.filter((profile) =>
    isRecord(profile) && typeof profile.userId === "string" &&
    userIds.has(profile.userId) &&
    state.users.some((user) => user.id === profile.userId && user.role === "technician"),
  ).map((profile) => ({
    ...profile,
    bio: typeof profile.bio === "string" ? profile.bio : "",
    categories: Array.isArray(profile.categories) ? profile.categories.filter((item) => typeof item === "string") : [],
    experience: typeof profile.experience === "string" ? profile.experience : "",
    qualifications: Array.isArray(profile.qualifications) ? profile.qualifications.filter((item) => typeof item === "string") : [],
    locations: Array.isArray(profile.locations) ? profile.locations.filter((item) => typeof item === "string") : [],
    price: Number.isFinite(Number(profile.price)) ? Number(profile.price) : 0,
    verificationStatus: ["pending", "approved", "rejected", "suspended"].includes(profile.verificationStatus) ? profile.verificationStatus : "pending",
    availableDays: Array.isArray(profile.availableDays) ? profile.availableDays.filter((item) => typeof item === "string") : [],
    hours: isRecord(profile.hours) ? { start: profile.hours.start ?? "08:00", end: profile.hours.end ?? "17:00" } : { start: "08:00", end: "17:00" },
    unavailableDates: Array.isArray(profile.unavailableDates) ? profile.unavailableDates.filter((item) => typeof item === "string") : [],
    profilePhoto: typeof profile.profilePhoto === "string" ? profile.profilePhoto : "",
    portfolio: Array.isArray(profile.portfolio) ? profile.portfolio.filter((item) => typeof item === "string") : [],
  }));
  state.technicians = validTechnicians.length ? validTechnicians : demoState.technicians;
  const validBookings = state.bookings.filter((booking) =>
    isRecord(booking) && typeof booking.id === "string" &&
    userIds.has(booking.customerId) && BOOKING_STATUSES.includes(booking.status),
  ).map((booking) => ({
    ...booking,
    reference: typeof booking.reference === "string" ? booking.reference : booking.id,
    photos: Array.isArray(booking.photos) ? booking.photos.filter((photo) => isRecord(photo) && typeof photo.dataUrl === "string") : [],
    timeline: Array.isArray(booking.timeline) ? booking.timeline.filter((item) => isRecord(item) && typeof item.stage === "string" && typeof item.at === "string") : [],
    rescheduleHistory: Array.isArray(booking.rescheduleHistory) ? booking.rescheduleHistory.filter(isRecord) : [],
    technicianId: userIds.has(booking.technicianId) ? booking.technicianId : null,
  }));
  state.bookings = validBookings.length ? validBookings : demoState.bookings;
  const bookingIds = new Set(state.bookings.map((booking) => booking.id));
  state.messages = state.messages.filter((message) =>
    isRecord(message) && typeof message.id === "string" && bookingIds.has(message.bookingId) &&
    userIds.has(message.senderId) && typeof message.text === "string",
  ).map((message) => ({ ...message, readBy: Array.isArray(message.readBy) ? message.readBy.filter((id) => userIds.has(id)) : [] }));
  state.reviews = state.reviews.filter((review) =>
    isRecord(review) && typeof review.id === "string" && bookingIds.has(review.bookingId) &&
    userIds.has(review.customerId) && Number.isInteger(review.rating) && review.rating >= 1 && review.rating <= 5,
  );
  state.notifications = state.notifications.filter((item) =>
    isRecord(item) && typeof item.id === "string" && userIds.has(item.userId),
  ).map((item) => ({ ...item, read: Boolean(item.read) }));
  state.complaints = state.complaints.filter((item) =>
    isRecord(item) && typeof item.id === "string" && bookingIds.has(item.bookingId) &&
    userIds.has(item.customerId) && ["open", "under_review", "resolved", "closed"].includes(item.status),
  );
  state.categories = state.categories.filter((item) =>
    isRecord(item) && typeof item.id === "string" && typeof item.name === "string",
  ).map((item) => ({ ...item, active: item.active !== false, icon: typeof item.icon === "string" ? item.icon : "wrench" }));
  if (!isRecord(state.session) || !userIds.has(state.session.userId)) {
    state.session = null;
  } else {
    const user = state.users.find((item) => item.id === state.session.userId);
    state.session = user?.status === "active" ? { userId: user.id, role: user.role } : null;
  }
  return state;
}

export function loadState() {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    if (stored) return normalizeState(JSON.parse(stored));

    const legacy = window.localStorage.getItem("fixit-repair-requests");
    if (legacy) {
      const oldRequests = JSON.parse(legacy);
      if (Array.isArray(oldRequests)) {
        const migrated = oldRequests.map((item, index) => ({
          id: item.id ?? createId("booking"),
          reference: item.reference ?? `FXT-${String(Date.now() + index).slice(-4)}`,
          customerId: "customer-akosua",
          technicianId: item.professionalId ?? null,
          category: item.category ?? "General Maintenance",
          description: item.description ?? "",
          photos: [],
          area: item.area ?? "Accra",
          address: item.address ?? item.area ?? "Accra",
          appointmentDate: item.date ?? "",
          appointmentTime: item.time ?? "",
          status: ({ Received: "submitted", Matched: "accepted", "In progress": "in_progress", Completed: "completed", Cancelled: "cancelled", Rejected: "declined" })[item.status] ?? "submitted",
          amount: 0,
          createdAt: item.createdAt ?? new Date().toISOString(),
          timeline: [{ stage: "submitted", at: item.createdAt ?? new Date().toISOString() }],
          rescheduleHistory: [],
        }));
        return normalizeState({ ...demoState, bookings: [...migrated, ...demoState.bookings] });
      }
    }
    return normalizeState(demoState);
  } catch (error) {
    console.error("Could not load FixIt demo data; starting with sample data.", error);
    return normalizeState(demoState);
  }
}
