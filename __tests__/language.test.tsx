import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { LanguageProvider, T } from "@/components/i18n/language-provider";
import { LanguageSwitch } from "@/components/i18n/language-switch";
import { HeroAuthForm } from "@/components/forms/hero-auth-form";
import { LoginForm } from "@/components/forms/login-form";
import { getLocale, translate, LANGUAGE_COOKIE } from "@/lib/i18n";
import { registerAction, loginAction } from "@/actions/auth";

vi.mock("@/actions/auth", () => ({ registerAction: vi.fn(), loginAction: vi.fn() }));

afterEach(() => {
  cleanup();
  document.cookie = `${LANGUAGE_COOKIE}=; Path=/; Max-Age=0`;
  document.documentElement.lang = "en";
  vi.clearAllMocks();
});

describe("English and Tamil language selection", () => {
  it("switches page copy and forms without losing entries or changing stored option values", async () => {
    vi.mocked(registerAction).mockResolvedValue({ error: "Please try again later" });
    render(
      <LanguageProvider initialLocale="en">
        <LanguageSwitch />
        <h1><T>Tamil matrimony</T></h1>
        <HeroAuthForm defaultTab="register" />
      </LanguageProvider>,
    );
    fireEvent.change(screen.getByLabelText("Email address"), { target: { value: "family@example.com" } });
    fireEvent.change(screen.getByLabelText("Create a password"), { target: { value: "ValidPass123!" } });
    fireEvent.change(screen.getByLabelText("This profile is for"), { target: { value: "Daughter" } });
    fireEvent.click(screen.getByRole("button", { name: "Switch to Tamil" }));
    expect(screen.getByRole("heading", { name: "தமிழ் திருமண சேவை" })).toBeVisible();
    expect(document.documentElement.lang).toBe("ta");
    expect(screen.getByLabelText("மின்னஞ்சல் முகவரி")).toHaveValue("family@example.com");
    expect(screen.getByLabelText("இந்தச் சுயவிவரம் யாருக்காக?")).toHaveValue("Daughter");
    expect(screen.getByRole("button", { name: "பெண்" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "கணக்கை உருவாக்குங்கள்" }));
    await waitFor(() => expect(registerAction).toHaveBeenCalledOnce());
    expect(Object.fromEntries(vi.mocked(registerAction).mock.calls[0][0])).toMatchObject({
      email: "family@example.com", password: "ValidPass123!", profile_created_for: "Daughter", gender: "Female",
    });
    fireEvent.click(screen.getByRole("button", { name: "Switch to English" }));
    expect(screen.getByRole("heading", { name: "Tamil matrimony" })).toBeVisible();
    expect(document.documentElement.lang).toBe("en");
  });

  it("remembers the preference on another page or reload and renders Tamil immediately", () => {
    const first = render(<LanguageProvider initialLocale="en"><LanguageSwitch /></LanguageProvider>);
    fireEvent.click(screen.getByRole("button", { name: "Switch to Tamil" }));
    const saved = document.cookie.split("; ").find(cookie => cookie.startsWith(`${LANGUAGE_COOKIE}=`))?.split("=")[1];
    expect(saved).toBe("ta");
    first.unmount();
    render(<LanguageProvider initialLocale={getLocale(saved)}><LanguageSwitch /><T>Privacy Policy</T></LanguageProvider>);
    expect(screen.getByText("தனியுரிமைக் கொள்கை")).toBeVisible();
    expect(screen.getByRole("button", { name: "Switch to English" })).toBeVisible();
  });

  it("shows form validation in Tamil without calling the login action", async () => {
    render(<LanguageProvider initialLocale="ta"><LoginForm /></LanguageProvider>);
    fireEvent.submit(screen.getByRole("button", { name: "உள்நுழையுங்கள்" }).closest("form")!);
    expect(await screen.findByText("சரியான மின்னஞ்சல் முகவரியை உள்ளிடுங்கள்")).toBeVisible();
    expect(await screen.findByText("கடவுச்சொல் அவசியம்")).toBeVisible();
    expect(loginAction).not.toHaveBeenCalled();
  });

  it("formats translated messages while preserving names, punctuation and whitespace", () => {
    expect(translate("ta", "Page {number}", { number: 2 })).toBe("பக்கம் 2");
    expect(translate("ta", "Resend code in {seconds}s", { seconds: 45 })).toBe("45 வினாடிகளில் மீண்டும் அனுப்பலாம்");
    expect(translate("ta", " Register ")).toBe(" பதிவு செய்யுங்கள் ");
    expect(translate("ta", "Arun Sivam")).toBe("Arun Sivam");
    expect(translate("en", "Photo not available for {name}", { name: "Arun" })).toBe("Photo not available for Arun");
    expect(getLocale("unsupported")).toBe("en");
  });
});
