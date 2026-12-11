import { render, screen } from "@testing-library/react"
import { describe, expect, it } from "vitest"
import { FeaturedMemberCard } from "@/components/public/featured-member-card"
import { VerifiedBadge } from "@/components/member/verified-badge"
import type { HomepageMemberProfile } from "@/actions/homepage-profiles"

const card = (public_id: string, last_name: string) =>
  <FeaturedMemberCard profile={{ public_id, first_name: "Suresh", last_name } as HomepageMemberProfile} />

describe("demo profiles", () => {
  it("are labelled and named cleanly on the homepage", () => {
    render(card("IRUDEMOM04", "(Demo)"))
    expect(screen.getByRole("heading").textContent).toBe("Suresh")
    expect(screen.getByText("Demo profile")).toBeInTheDocument()
    expect(screen.queryByText("Verified")).toBeNull()
  })

  it("leave real members verified", () => {
    render(card("TB000001", "Kumar"))
    expect(screen.getByRole("heading").textContent).toBe("Suresh K.")
    expect(screen.getByText("Verified")).toBeInTheDocument()
  })

  it("are labelled in the member area", () => {
    const { rerender } = render(<VerifiedBadge publicId="IRUDEMOF01" />)
    expect(screen.getByText("Demo profile")).toBeInTheDocument()
    rerender(<VerifiedBadge publicId="TB000001" />)
    expect(screen.getByText("Verified")).toBeInTheDocument()
  })
})
