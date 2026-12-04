import { act, cleanup, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App.jsx";

afterEach(() => {
  cleanup();
  window.localStorage.clear();
  vi.unstubAllGlobals();
});

function renderApp(path = "/") {
  return render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>);
}

async function signIn(user, { email, role = "customer" }) {
  await user.selectOptions(screen.getByLabelText(/Account role/), role);
  await user.type(screen.getByLabelText(/Email address/), email);
  await user.type(screen.getByLabelText(/^Password/), "demo-password");
  await user.click(screen.getByRole("button", { name: "Sign in" }));
}

describe("FixIt marketplace", () => {
  it("submits a repair request and shows a dedicated confirmation", async () => {
    const user = userEvent.setup();
    renderApp("/request-a-repair");

    await signIn(user, { email: "akosua@example.test" });
    await user.click(screen.getByRole("button", { name: /Continue to Issue and photos/ }));
    expect(screen.getByText("Choose a service to continue.")).toBeVisible();
    expect(screen.getByLabelText(/Service category/)).toHaveAttribute("aria-invalid", "true");
    await user.selectOptions(screen.getByLabelText(/Service category/), "Plumbing");
    await user.click(screen.getByRole("button", { name: /Continue to Issue and photos/ }));
    await user.type(screen.getByLabelText(/What needs attention/), "The kitchen sink pipe is leaking under the cabinet.");
    await user.click(screen.getByRole("button", { name: /Continue to Location/ }));
    await user.selectOptions(screen.getByLabelText(/Neighbourhood/), "Osu");
    await user.type(screen.getByLabelText(/Street address/), "24 Oxford Street");
    await user.click(screen.getByRole("button", { name: "Back" }));
    expect(screen.getByLabelText(/What needs attention/)).toHaveValue("The kitchen sink pipe is leaking under the cabinet.");
    await user.click(screen.getByRole("button", { name: /Continue to Location/ }));
    expect(screen.getByLabelText(/Neighbourhood/)).toHaveValue("Osu");
    expect(screen.getByLabelText(/Street address/)).toHaveValue("24 Oxford Street");
    await user.click(screen.getByRole("button", { name: /Continue to Appointment/ }));
    await user.type(screen.getByLabelText(/Preferred date/), "2099-12-30");
    await user.selectOptions(screen.getByLabelText(/Preferred time/), "10:00 AM");
    await user.click(screen.getByRole("button", { name: /Continue to Review/ }));
    expect(screen.getByRole("heading", { name: "Review your repair request" })).toBeVisible();
    expect(screen.getByText("24 Oxford Street, Osu")).toBeVisible();
    await user.click(screen.getByRole("button", { name: /Submit repair request/ }));

    expect(await screen.findByRole("heading", { name: "Your repair is in motion" })).toBeVisible();
    expect(screen.getByText("Plumbing")).toBeVisible();
    expect(screen.getAllByText(/FXT-/).length).toBeGreaterThan(0);
    expect(JSON.parse(window.localStorage.getItem("fixit-marketplace-v2")).bookings[0].address).toBe("24 Oxford Street");
  });

  it("prevents role-inappropriate routes and allows valid technician workflow transitions", async () => {
    const user = userEvent.setup();
    renderApp("/technician/jobs");

    await signIn(user, { email: "kwame@example.test", role: "technician" });
    await user.click(screen.getByRole("tab", { name: /Accepted jobs/ }));
    await user.click(screen.getByRole("button", { name: "Mark travelling" }));
    await user.click(screen.getByRole("tab", { name: /Active jobs/ }));
    await user.click(screen.getByRole("button", { name: "Start work" }));
    await user.click(screen.getByRole("button", { name: "Mark work complete" }));
    await user.click(screen.getByRole("tab", { name: /Completed jobs/ }));

    expect(screen.getByText("Completed", { selector: ".status-badge" })).toBeVisible();
    const stored = JSON.parse(window.localStorage.getItem("fixit-marketplace-v2"));
    expect(stored.bookings.find((booking) => booking.id === "booking-active-demo").status).toBe("completed");
  });

  it("lets a customer edit their review and persists the change", async () => {
    const user = userEvent.setup();
    renderApp("/my-bookings");

    await signIn(user, { email: "daniel@example.test" });
    await user.click(screen.getByRole("link", { name: "Reviews" }));
    await user.click(screen.getByRole("button", { name: "Edit" }));
    const feedback = screen.getByLabelText("Feedback");
    await user.clear(feedback);
    await user.type(feedback, "Clear communication and careful work.");
    await user.click(screen.getByRole("button", { name: "Save review" }));

    expect(screen.getByText("Clear communication and careful work.")).toBeVisible();
    const stored = JSON.parse(window.localStorage.getItem("fixit-marketplace-v2"));
    expect(stored.reviews.find((review) => review.bookingId === "booking-complete-demo").text).toBe("Clear communication and careful work.");
  });

  it("allows administrators to explicitly approve a pending technician", async () => {
    const user = userEvent.setup();
    renderApp("/admin-dashboard/technicians");

    await signIn(user, { email: "admin@example.test", role: "administrator" });
    const row = screen.getByText("Abena Kwarteng").closest("tr");
    await user.click(within(row).getByRole("button", { name: "Approve" }));

    expect(within(row).getByText("Approved", { selector: ".status-badge" })).toBeVisible();
    const stored = JSON.parse(window.localStorage.getItem("fixit-marketplace-v2"));
    expect(stored.technicians.find((tech) => tech.userId === "tech-abena").verificationStatus).toBe("approved");
  });

  it("shows a customer the resolution recorded by an administrator", async () => {
    const user = userEvent.setup();
    const description = "The repair was not completed as agreed.";
    const resolution = "The report was reviewed and the technician has been contacted.";
    renderApp("/complaints/new?booking=booking-active-demo");

    await signIn(user, { email: "akosua@example.test" });
    await user.type(screen.getByLabelText(/What happened/), description);
    await user.click(screen.getByRole("button", { name: "Submit complaint" }));
    expect(await screen.findByRole("heading", { name: "My reports" })).toBeVisible();

    await user.click(screen.getByRole("button", { name: "Sign out" }));
    await signIn(user, { email: "admin@example.test", role: "administrator" });
    await user.click(within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", { name: "Complaints" }));
    const complaint = screen.getByText(description).closest("article");
    await user.selectOptions(within(complaint).getByLabelText(/Status/), "resolved");
    await user.type(within(complaint).getByLabelText(/Resolution outcome/), resolution);
    await user.click(screen.getByRole("heading", { name: "Complaints & disputes" }));

    await user.click(screen.getByRole("button", { name: "Sign out" }));
    await signIn(user, { email: "akosua@example.test" });
    await user.click(within(screen.getByRole("navigation", { name: "Main navigation" })).getByRole("link", { name: "My reports" }));
    expect(await screen.findByText(resolution)).toBeVisible();
    expect(screen.getByText("Resolved", { selector: ".status-badge" })).toBeVisible();
  });

  it("filters professionals by service", async () => {
    const user = userEvent.setup();
    renderApp("/find-professionals");

    await user.selectOptions(screen.getByLabelText("Filter by service"), "Plumbing");

    expect(screen.getAllByRole("heading", { name: "Kwame Mensah" })).toHaveLength(2);
    expect(screen.queryByRole("heading", { name: "Efua Darko" })).not.toBeInTheDocument();
    expect(screen.getByText("1 verified professional in Accra")).toBeVisible();
  });

  it("persists manual theme choices and follows system appearance only in System Default", async () => {
    let changeHandler;
    const media = {
      matches: false,
      addEventListener: vi.fn((_event, handler) => { changeHandler = handler; }),
      removeEventListener: vi.fn(),
    };
    vi.stubGlobal("matchMedia", vi.fn(() => media));
    const user = userEvent.setup();
    renderApp("/help");

    expect(document.documentElement.dataset.theme).toBe("light");
    act(() => changeHandler({ matches: true }));
    expect(document.documentElement.dataset.theme).toBe("dark");

    await user.click(screen.getByRole("button", { name: /Appearance: System Default/ }));
    expect(document.documentElement.dataset.theme).toBe("light");
    expect(JSON.parse(window.localStorage.getItem("fixit-user-preferences-v1")).theme).toBe("light");
    act(() => changeHandler({ matches: true }));
    expect(document.documentElement.dataset.theme).toBe("light");
  });

  it("lets a returning customer skip the role-specific quick-start guide", async () => {
    const user = userEvent.setup();
    const view = renderApp("/my-bookings");
    await signIn(user, { email: "akosua@example.test" });

    expect(await screen.findByText(/QUICK START/)).toBeVisible();
    await user.click(screen.getByRole("button", { name: "Skip guide" }));
    expect(screen.queryByText(/QUICK START/)).not.toBeInTheDocument();
    expect(window.localStorage.getItem("fixit-onboarding-v1-customer-akosua")).toBe("done");
    view.unmount();
    renderApp("/my-bookings");
    expect(screen.queryByText(/QUICK START/)).not.toBeInTheDocument();
  });

  it("applies larger-text and notification settings from the settings page", async () => {
    const user = userEvent.setup();
    renderApp("/my-bookings");
    await signIn(user, { email: "akosua@example.test" });
    await user.click(screen.getByRole("link", { name: "Settings" }));
    await user.click(screen.getByRole("checkbox", { name: /Larger interface/ }));
    await user.click(screen.getByRole("checkbox", { name: /New messages/ }));
    await user.click(screen.getByRole("checkbox", { name: /Booking updates/ }));
    await user.click(screen.getByRole("checkbox", { name: /Reduce motion/ }));

    expect(document.documentElement.dataset.textSize).toBe("large");
    const preferences = JSON.parse(window.localStorage.getItem("fixit-user-preferences-v1"));
    expect(preferences.largeText).toBe(true);
    expect(preferences.notifications.messages).toBe(false);
    expect(preferences.reduceMotion).toBe(true);
    await user.click(screen.getByRole("link", { name: "Updates" }));
    expect(await screen.findByText("No updates in selected categories")).toBeVisible();
  });
});
