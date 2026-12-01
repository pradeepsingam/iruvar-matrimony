import "@testing-library/jest-dom/vitest";
import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { FeaturedProfilesSection } from "@/components/public/featured-profiles-section";
import type { HomepageMemberProfile } from "@/actions/homepage-profiles";

const originalScroll = Object.getOwnPropertyDescriptor(
  Element.prototype,
  "scrollIntoView",
);
const originalMatchMedia = Object.getOwnPropertyDescriptor(
  window,
  "matchMedia",
);

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  if (originalScroll)
    Object.defineProperty(Element.prototype, "scrollIntoView", originalScroll);
  else Reflect.deleteProperty(Element.prototype, "scrollIntoView");
  if (originalMatchMedia)
    Object.defineProperty(window, "matchMedia", originalMatchMedia);
  else Reflect.deleteProperty(window, "matchMedia");
});

const profile: HomepageMemberProfile = {
  id: "first",
  public_id: "IR001",
  first_name: "Arun",
  last_name: "Sivam",
  gender: "Male",
  age: 30,
  height_cm: null,
  mother_tongue: "Tamil",
  location: "Colombo",
  city: null,
  district: null,
  country: "Sri Lanka",
  religion: null,
  community: null,
  occupation: null,
  education: null,
  bio: null,
  photo_url: null,
};

describe("Homepage featured members", () => {
  it("shows only real supplied profiles and preserves pagination and private display names", () => {
    const scroll = vi.fn();
    Object.defineProperty(Element.prototype, "scrollIntoView", {
      configurable: true,
      value: scroll,
    });
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      value: vi.fn(() => ({ matches: true })),
    });
    render(
      <FeaturedProfilesSection
        pageSize={1}
        initialProfiles={[
          profile,
          { ...profile, id: "second", public_id: "IR002", first_name: "Meena" },
        ]}
      />,
    );
    expect(
      screen.getByRole("heading", { name: "Arun S." }),
    ).toBeInTheDocument();
    expect(screen.queryByText("Arun Sivam")).not.toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "Previous page" }),
    ).toBeDisabled();
    fireEvent.click(screen.getByRole("button", { name: "Next page" }));
    expect(
      screen.getByRole("heading", { name: "Meena S." }),
    ).toBeInTheDocument();
    expect(
      screen.queryByRole("heading", { name: "Arun S." }),
    ).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Next page" })).toBeDisabled();
    expect(scroll).toHaveBeenCalledWith({
      behavior: "instant",
      block: "start",
    });
    expect(
      screen.getByRole("link", { name: "View profile & connect" }),
    ).toHaveAttribute("href", "/register?redirect=/member/search/IR002");
  });

  it("leaves the section absent when there are no featured members", () => {
    const { container } = render(
      <FeaturedProfilesSection initialProfiles={[]} />,
    );
    expect(container).toBeEmptyDOMElement();
  });
});
