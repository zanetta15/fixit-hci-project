import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import {
  BOOKING_TRANSITIONS,
  createId,
  loadState,
  STORAGE_KEY,
} from "./model.js";

const MarketplaceContext = createContext(null);

function notification(userId, bookingId, type, title, body) {
  return {
    id: createId("notification"),
    userId,
    bookingId,
    type,
    title,
    body,
    createdAt: new Date().toISOString(),
    read: false,
  };
}

export function MarketplaceProvider({ children }) {
  const [store, setStore] = useState(loadState);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
    } catch (error) {
      console.error("Could not save FixIt demo data.", error);
      setNotice("Changes could not be saved in this browser.");
    }
  }, [store]);

  const currentUser = store.session
    ? store.users.find((user) => user.id === store.session.userId) ?? null
    : null;

  const createBooking = (details) => {
    const now = new Date().toISOString();
    const assigned = Boolean(details.technicianId);
    const booking = {
      ...details,
      id: createId("booking"),
      reference: `FXT-${String(Date.now()).slice(-6)}`,
      status: assigned ? "assigned" : "submitted",
      createdAt: now,
      timeline: [
        { stage: "submitted", at: now },
        ...(assigned ? [{ stage: "assigned", at: now }] : []),
      ],
      rescheduleHistory: [],
    };
    setStore((current) => ({
      ...current,
      bookings: [booking, ...current.bookings],
      notifications: [
        notification(
          booking.customerId,
          booking.id,
          "booking_submitted",
          "Repair request submitted",
          `${booking.reference} is in your bookings.`,
        ),
        ...current.notifications,
      ],
    }));
    setNotice(`Request ${booking.reference} has been submitted.`);
    return booking;
  };

  const updateBookingStatus = (bookingId, nextStatus, actorId, extra = {}) => {
    const booking = store.bookings.find((item) => item.id === bookingId);
    if (!booking || !BOOKING_TRANSITIONS[booking.status]?.includes(nextStatus)) {
      setNotice("That booking update is no longer available.");
      return false;
    }
    const updatedAt = new Date().toISOString();
    const technicianId = extra.technicianId ??
      (nextStatus === "accepted" ? actorId : booking.technicianId);
    const notifications = [booking.customerId, technicianId]
      .filter((userId) => userId && userId !== actorId)
      .map((userId) =>
        notification(
          userId,
          booking.id,
          `booking_${nextStatus}`,
          `Booking ${booking.reference} updated`,
          `The status is now ${nextStatus.replaceAll("_", " ")}.`,
        ),
      );
    setStore((current) => {
      const latest = current.bookings.find((item) => item.id === bookingId);
      if (!latest || !BOOKING_TRANSITIONS[latest.status]?.includes(nextStatus)) return current;
      const updated = {
        ...latest,
        ...extra,
        technicianId,
        status: nextStatus,
        timeline: [...latest.timeline, { stage: nextStatus, at: updatedAt }],
      };
      return {
        ...current,
        bookings: current.bookings.map((item) => item.id === bookingId ? updated : item),
        notifications: [...notifications, ...current.notifications],
      };
    });
    setNotice(`Booking ${booking.reference} updated.`);
    return true;
  };

  const cancelBookingAsAdmin = (bookingId, reason, actorId) => {
    const booking = store.bookings.find((item) => item.id === bookingId);
    if (!booking || !reason.trim() || !BOOKING_TRANSITIONS[booking.status]?.includes("cancelled")) {
      setNotice("This booking can no longer be cancelled.");
      return false;
    }
    const updated = {
      ...booking,
      status: "cancelled",
      cancellationReason: reason,
      timeline: [...booking.timeline, { stage: "cancelled", at: new Date().toISOString(), note: reason }],
    };
    setStore((current) => ({
      ...current,
      bookings: current.bookings.map((item) => item.id === bookingId ? updated : item),
      notifications: [notification(booking.customerId, booking.id, "booking_cancelled", "Booking cancelled", reason), ...current.notifications],
    }));
    setNotice("Booking cancelled and customer notified.");
    return true;
  };

  const rescheduleBooking = (bookingId, date, time) => {
    const booking = store.bookings.find((item) => item.id === bookingId);
    if (!booking || !["submitted", "assigned", "accepted"].includes(booking.status)) {
      setNotice("This booking can no longer be rescheduled.");
      return false;
    }
    const today = new Date();
    const minDate = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}-${String(today.getDate()).padStart(2, "0")}`;
    if (!date || date < minDate || !time) {
      setNotice("Choose a valid future date and time.");
      return false;
    }
    const rescheduledAt = new Date().toISOString();
    const notifications = [booking.customerId, booking.technicianId]
      .filter(Boolean)
      .map((userId) => notification(userId, booking.id, "booking_rescheduled", "Appointment rescheduled", `New appointment: ${date} at ${time}.`));
    setStore((current) => ({
      ...current,
      bookings: current.bookings.map((item) =>
        item.id === bookingId
          ? {
          ...item,
          appointmentDate: date,
          appointmentTime: time,
          rescheduleHistory: [
            ...(item.rescheduleHistory ?? []),
            { date, time, at: rescheduledAt },
          ],
          }
          : item,
      ),
      notifications: [
        ...notifications,
        ...current.notifications,
      ],
    }));
    setNotice("Appointment rescheduled.");
    return true;
  };

  const confirmAppointment = (bookingId, technicianId) => {
    const booking = store.bookings.find((item) => item.id === bookingId);
    if (!booking || booking.status !== "accepted" || booking.technicianId !== technicianId) {
      setNotice("Only the assigned technician can confirm an accepted appointment.");
      return false;
    }
    const appointmentConfirmedAt = new Date().toISOString();
    const appointmentNotification = notification(
      booking.customerId,
      booking.id,
      "appointment_confirmed",
      "Appointment confirmed",
      `Your technician confirmed ${booking.appointmentDate} at ${booking.appointmentTime}.`,
    );
    setStore((current) => ({
      ...current,
      bookings: current.bookings.map((item) =>
        item.id === bookingId && item.status === "accepted" && item.technicianId === technicianId
          ? { ...item, appointmentConfirmedAt }
          : item,
      ),
      notifications: [appointmentNotification, ...current.notifications],
    }));
    setNotice("Appointment confirmed.");
    return true;
  };

  const sendMessage = (bookingId, senderId, text) => {
    const booking = store.bookings.find((item) => item.id === bookingId);
    const cleanText = text.trim();
    if (!booking || !cleanText || !senderId ||
      ![booking.customerId, booking.technicianId].includes(senderId)) {
      setNotice("This account cannot send messages in that booking.");
      return false;
    }
    const recipientId =
      booking.customerId === senderId ? booking.technicianId : booking.customerId;
    const message = {
      id: createId("message"),
      bookingId,
      senderId,
      text: cleanText,
      createdAt: new Date().toISOString(),
      readBy: [senderId],
    };
    setStore((current) => ({
      ...current,
      messages: [...current.messages, message],
      notifications: recipientId
        ? [notification(recipientId, bookingId, "new_message", "New message", `New message about ${booking.reference}.`), ...current.notifications]
        : current.notifications,
    }));
    setNotice("Message added to this demo conversation.");
    return true;
  };

  const markConversationRead = (bookingId, userId) => {
    setStore((current) => ({
      ...current,
      messages: current.messages.map((message) =>
        message.bookingId === bookingId
          && !message.readBy?.includes(userId)
          ? { ...message, readBy: [...new Set([...(message.readBy ?? []), userId])] }
          : message,
      ),
      notifications: current.notifications.map((item) =>
        item.userId === userId && item.bookingId === bookingId && item.type === "new_message"
          ? { ...item, read: true }
          : item,
      ),
    }));
  };

  const markNotificationRead = (id, read = true) => {
    setStore((current) => ({
      ...current,
      notifications: current.notifications.map((item) =>
        item.id === id ? { ...item, read } : item,
      ),
    }));
  };

  const markAllNotificationsRead = (userId) => {
    setStore((current) => ({
      ...current,
      notifications: current.notifications.map((item) =>
        item.userId === userId ? { ...item, read: true } : item,
      ),
    }));
  };

  const submitReview = (bookingId, customerId, rating, text) => {
    const booking = store.bookings.find((item) => item.id === bookingId);
    if (!booking || booking.status !== "completed" || booking.customerId !== customerId) {
      setNotice("Reviews are available only for your completed bookings.");
      return false;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !text.trim()) {
      setNotice("Choose a rating and write a short review before submitting.");
      return false;
    }
    if (store.reviews.some((review) => review.bookingId === bookingId)) {
      setNotice("A review has already been submitted for this booking.");
      return false;
    }
    const review = {
      id: createId("review"),
      bookingId,
      customerId,
      technicianId: booking.technicianId,
      rating,
      text: text.trim(),
      createdAt: new Date().toISOString(),
    };
    setStore((current) => ({
      ...current,
      reviews: [review, ...current.reviews],
    }));
    setNotice("Thank you. Your review has been saved.");
    return true;
  };

  const editReview = (reviewId, userId, rating, text) => {
    const review = store.reviews.find((item) => item.id === reviewId);
    if (!review || review.customerId !== userId) {
      setNotice("You can only edit your own review.");
      return false;
    }
    if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !text.trim()) {
      setNotice("Choose a rating and write a short review before saving.");
      return false;
    }
    const updatedAt = new Date().toISOString();
    setStore((current) => ({
      ...current,
      reviews: current.reviews.map((review) => {
        if (review.id !== reviewId) return review;
        return { ...review, rating, text: text.trim(), updatedAt };
      }),
    }));
    setNotice("Review updated.");
    return true;
  };

  const deleteReview = (reviewId, userId) => {
    const review = store.reviews.find((item) => item.id === reviewId);
    if (!review || review.customerId !== userId) {
      setNotice("You can only remove your own review.");
      return false;
    }
    setStore((current) => ({ ...current, reviews: current.reviews.filter((item) => item.id !== reviewId) }));
    setNotice("Review removed.");
    return true;
  };

  const addComplaint = (details) => {
    const booking = store.bookings.find((item) => item.id === details.bookingId);
    if (!booking || booking.customerId !== details.customerId || !details.description?.trim()) {
      setNotice("Choose one of your bookings and describe the issue before submitting.");
      return null;
    }
    const complaint = {
      ...details,
      id: createId("complaint"),
      reference: `CMP-${String(Date.now()).slice(-6)}`,
      status: "open",
      adminNotes: "",
      resolution: "",
      createdAt: new Date().toISOString(),
    };
    setStore((current) => ({
      ...current,
      complaints: [complaint, ...current.complaints],
    }));
    setNotice(`Complaint ${complaint.reference} submitted.`);
    return complaint;
  };

  const updateComplaint = (id, updates) => {
    const complaint = store.complaints.find((item) => item.id === id);
    if (!complaint ||
      (updates.status && !["open", "under_review", "resolved", "closed"].includes(updates.status))) {
      setNotice("That complaint update is not valid.");
      return false;
    }
    const updatedAt = new Date().toISOString();
    const resolutionChanged = typeof updates.resolution === "string" &&
      updates.resolution.trim() && updates.resolution !== complaint.resolution;
    const customerNotification = resolutionChanged
      ? notification(complaint.customerId, complaint.bookingId, "complaint_resolution", "Complaint update", `An administrator added an outcome to ${complaint.reference}.`)
      : null;
    setStore((current) => ({
      ...current,
      complaints: current.complaints.map((item) =>
        item.id === id ? { ...item, ...updates, updatedAt } : item,
      ),
      notifications: customerNotification
        ? [customerNotification, ...current.notifications]
        : current.notifications,
    }));
    setNotice(resolutionChanged ? "Complaint updated and customer notified." : "Complaint updated.");
    return true;
  };

  const login = (email, role) => {
    const user = store.users.find(
      (item) => item.email.toLowerCase() === email.trim().toLowerCase() && item.role === role,
    );
    if (!user || user.status !== "active") {
      return { ok: false, error: "No active demo account matches that email and role." };
    }
    setStore((current) => ({ ...current, session: { userId: user.id, role: user.role } }));
    setNotice(`Signed in as ${user.name}. Demo mode only.`);
    return { ok: true, user };
  };

  const register = (details) => {
    if (store.users.some((user) => user.email.toLowerCase() === details.email.trim().toLowerCase())) {
      return { ok: false, error: "An account with that email already exists." };
    }
    if (!["customer", "technician"].includes(details.role)) {
      return { ok: false, error: "Choose customer or technician registration." };
    }
    const user = {
      id: createId(details.role),
      name: details.name.trim(),
      email: details.email.trim().toLowerCase(),
      phone: details.phone.trim(),
      role: details.role,
      status: "active",
      registeredAt: new Date().toISOString(),
    };
    setStore((current) => ({
      ...current,
      users: [user, ...current.users],
      technicians: details.role === "technician"
        ? [{ userId: user.id, bio: "", categories: details.category ? [details.category] : [], experience: "", qualifications: [], locations: [], price: 0, verificationStatus: "pending", rejectionReason: "", availableDays: [], hours: { start: "08:00", end: "17:00" }, unavailableDates: [], profilePhoto: "", portfolio: [] }, ...current.technicians]
        : current.technicians,
      session: { userId: user.id, role: user.role },
    }));
    return { ok: true, user };
  };

  const logout = () => {
    setStore((current) => ({ ...current, session: null }));
    setNotice("You have signed out of the demo.");
  };

  const updateProfile = (userId, userUpdates, technicianUpdates = {}) => {
    setStore((current) => ({
      ...current,
      users: current.users.map((user) => user.id === userId ? { ...user, ...userUpdates } : user),
      technicians: current.technicians.map((profile) => profile.userId === userId ? { ...profile, ...technicianUpdates } : profile),
    }));
    setNotice("Profile saved on this device.");
  };

  const updateAvailability = (userId, updates) => {
    setStore((current) => ({
      ...current,
      technicians: current.technicians.map((profile) => profile.userId === userId ? { ...profile, ...updates } : profile),
    }));
    setNotice("Availability updated.");
  };

  const setVerificationStatus = (userId, status, rejectionReason = "") => {
    if (!["pending", "approved", "rejected", "suspended"].includes(status)) {
      setNotice("That verification status is not supported.");
      return false;
    }
    if (status === "rejected" && !rejectionReason.trim()) {
      setNotice("Add a reason before rejecting an application.");
      return false;
    }
    setStore((current) => ({
      ...current,
      technicians: current.technicians.map((profile) =>
        profile.userId === userId ? { ...profile, verificationStatus: status, rejectionReason } : profile,
      ),
    }));
    setNotice(`Technician marked ${status}.`);
    return true;
  };

  const setUserStatus = (userId, status) => {
    if (!store.users.some((user) => user.id === userId) || !["active", "inactive"].includes(status)) {
      setNotice("That account status is not valid.");
      return false;
    }
    setStore((current) => ({
      ...current,
      users: current.users.map((user) => user.id === userId ? { ...user, status } : user),
    }));
    setNotice(`Account ${status}.`);
    return true;
  };

  const saveCategory = (category) => {
    if (!category.name?.trim()) {
      setNotice("Enter a name for this service category.");
      return false;
    }
    const categoryId = category.id ?? createId("service");
    setStore((current) => {
      const exists = current.categories.some((item) => item.id === categoryId);
      return {
        ...current,
        categories: exists
          ? current.categories.map((item) => item.id === categoryId ? { ...item, ...category, id: categoryId } : item)
          : [{ ...category, id: categoryId }, ...current.categories],
      };
    });
    setNotice("Service category saved.");
    return true;
  };

  const value = useMemo(() => ({
    ...store,
    currentUser,
    notice,
    setNotice,
    createBooking,
    updateBookingStatus,
    cancelBookingAsAdmin,
    rescheduleBooking,
    confirmAppointment,
    sendMessage,
    markConversationRead,
    markNotificationRead,
    markAllNotificationsRead,
    submitReview,
    editReview,
    deleteReview,
    addComplaint,
    updateComplaint,
    login,
    register,
    logout,
    updateProfile,
    updateAvailability,
    setVerificationStatus,
    setUserStatus,
    saveCategory,
  }), [store, currentUser, notice]);

  return <MarketplaceContext.Provider value={value}>{children}</MarketplaceContext.Provider>;
}

export function useMarketplace() {
  const value = useContext(MarketplaceContext);
  if (!value) throw new Error("Marketplace features require MarketplaceProvider.");
  return value;
}
