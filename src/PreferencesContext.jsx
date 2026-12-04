import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";

const PREFERENCES_KEY = "fixit-user-preferences-v1";
const DEFAULT_PREFERENCES = {
  theme: "system",
  largeText: false,
  reduceMotion: false,
  notifications: {
    bookings: true,
    messages: true,
    reminders: true,
  },
};

const PreferencesContext = createContext(null);

function readPreferences() {
  try {
    const raw = window.localStorage.getItem(PREFERENCES_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const saved = JSON.parse(raw);
    if (!saved || typeof saved !== "object" || Array.isArray(saved)) return DEFAULT_PREFERENCES;
    return {
      ...DEFAULT_PREFERENCES,
      ...saved,
      theme: ["light", "dark", "system"].includes(saved.theme) ? saved.theme : "system",
      largeText: Boolean(saved.largeText),
      reduceMotion: Boolean(saved.reduceMotion),
      notifications: {
        bookings: saved.notifications?.bookings !== false,
        messages: saved.notifications?.messages !== false,
        reminders: saved.notifications?.reminders !== false,
      },
    };
  } catch (error) {
    console.error("Could not load FixIt appearance preferences.", error);
    return DEFAULT_PREFERENCES;
  }
}

function prefersDark() {
  return typeof window.matchMedia === "function" &&
    window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function PreferencesProvider({ children }) {
  const [preferences, setPreferences] = useState(readPreferences);
  const [systemDark, setSystemDark] = useState(prefersDark);

  useEffect(() => {
    if (typeof window.matchMedia !== "function") return undefined;
    const media = window.matchMedia("(prefers-color-scheme: dark)");
    const updateSystemTheme = (event) => setSystemDark(event.matches);
    setSystemDark(media.matches);
    if (media.addEventListener) {
      media.addEventListener("change", updateSystemTheme);
      return () => media.removeEventListener("change", updateSystemTheme);
    }
    media.addListener?.(updateSystemTheme);
    return () => media.removeListener?.(updateSystemTheme);
  }, []);

  const resolvedTheme = preferences.theme === "system"
    ? systemDark ? "dark" : "light"
    : preferences.theme;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.theme = resolvedTheme;
    root.dataset.textSize = preferences.largeText ? "large" : "normal";
    root.dataset.reduceMotion = preferences.reduceMotion ? "true" : "false";
  }, [resolvedTheme, preferences.largeText, preferences.reduceMotion]);

  useEffect(() => {
    try {
      window.localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
    } catch (error) {
      console.error("Could not save FixIt appearance preferences.", error);
    }
  }, [preferences]);

  const setTheme = useCallback((theme) => {
    if (!["light", "dark", "system"].includes(theme)) return;
    setPreferences((current) => ({ ...current, theme }));
  }, []);

  const cycleTheme = useCallback(() => {
    setPreferences((current) => ({
      ...current,
      theme: current.theme === "system" ? "light" : current.theme === "light" ? "dark" : "system",
    }));
  }, []);

  const setPreference = useCallback((name, value) => {
    if (!["largeText", "reduceMotion"].includes(name)) return;
    setPreferences((current) => ({ ...current, [name]: Boolean(value) }));
  }, []);

  const setNotificationPreference = useCallback((name, enabled) => {
    if (!Object.hasOwn(DEFAULT_PREFERENCES.notifications, name)) return;
    setPreferences((current) => ({
      ...current,
      notifications: { ...current.notifications, [name]: Boolean(enabled) },
    }));
  }, []);

  const value = useMemo(() => ({
    ...preferences,
    resolvedTheme,
    setTheme,
    cycleTheme,
    setPreference,
    setNotificationPreference,
  }), [preferences, resolvedTheme, setTheme, cycleTheme, setPreference, setNotificationPreference]);

  return <PreferencesContext.Provider value={value}>{children}</PreferencesContext.Provider>;
}

export function usePreferences() {
  const value = useContext(PreferencesContext);
  if (!value) throw new Error("Appearance settings require PreferencesProvider.");
  return value;
}

export function getNotificationCategory(type) {
  if (type === "new_message") return "messages";
  if (type === "appointment_reminder") return "reminders";
  return "bookings";
}
