import "@testing-library/jest-dom/vitest";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  cleanup,
  fireEvent,
  render,
  screen,
  waitFor,
} from "@testing-library/react";
import { HeroAuthForm } from "@/components/forms/hero-auth-form";
import { registerAction, loginAction } from "@/actions/auth";

vi.mock("@/actions/auth", () => ({
  registerAction: vi.fn(),
  loginAction: vi.fn(),
}));

afterEach(cleanup);
beforeEach(() => vi.clearAllMocks());

describe("Homepage account access", () => {
  it("keeps the selected family relationship and gender in the registration payload", async () => {
    vi.mocked(registerAction).mockResolvedValue({
      error: "Please try again later",
    });
    render(<HeroAuthForm defaultTab="register" />);
    fireEvent.change(screen.getByLabelText("This profile is for"), {
      target: { value: "Daughter" },
    });
    expect(screen.getByRole("button", { name: "Female" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "family@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Create a password"), {
      target: { value: "ValidPass123!" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Create account" }));
    await waitFor(() => expect(registerAction).toHaveBeenCalledOnce());
    const payload = vi.mocked(registerAction).mock.calls[0][0];
    expect(Object.fromEntries(payload.entries())).toMatchObject({
      email: "family@example.com",
      gender: "Female",
      profile_created_for: "Daughter",
    });
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Please try again later",
    );
  });

  it("allows switching and password visibility without submitting disabled account forms", () => {
    render(<HeroAuthForm defaultTab="register" disabled />);
    expect(
      screen.getByRole("button", { name: "Create account" }),
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Member login" }));
    expect(screen.getByLabelText("Password")).toBeDisabled();
    expect(screen.getByRole("button", { name: "Sign in" })).toBeDisabled();
    expect(registerAction).not.toHaveBeenCalled();
    expect(loginAction).not.toHaveBeenCalled();
  });

  it("shows login errors and keeps the password visibility control keyboard accessible", async () => {
    vi.mocked(loginAction).mockResolvedValue({ error: "Invalid credentials" });
    render(<HeroAuthForm defaultTab="login" />);
    fireEvent.change(screen.getByLabelText("Email address"), {
      target: { value: "member@example.com" },
    });
    fireEvent.change(screen.getByLabelText("Password"), {
      target: { value: "SomePassword123" },
    });
    const reveal = screen.getByRole("button", { name: "Show password" });
    expect(reveal).not.toHaveAttribute("tabindex", "-1");
    fireEvent.click(reveal);
    expect(screen.getByLabelText("Password")).toHaveAttribute("type", "text");
    fireEvent.click(screen.getByRole("button", { name: "Sign in" }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Invalid credentials",
    );
  });

  it("keeps login available while registrations are paused", () => {
    render(<HeroAuthForm defaultTab="login" registrationsOpen={false} />);
    expect(
      screen.getByRole("button", { name: "Create a profile" }),
    ).toBeDisabled();
    expect(screen.getByRole("button", { name: "Sign in" })).not.toBeDisabled();
  });
});
