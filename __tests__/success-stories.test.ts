import { describe, it, expect } from "vitest"
import {
  successStoryFormSchema,
  MAX_STORY_IMAGES,
  MAX_STORY_IMAGE_SIZE_BYTES,
  ALLOWED_STORY_IMAGE_TYPES,
  ALLOWED_STORY_IMAGE_EXTS,
} from "@/schemas/success-story"

describe("Success Story Schema & Constraints", () => {
  it("enforces image limit of maximum 3 images", () => {
    expect(MAX_STORY_IMAGES).toBe(3)
  })

  it("enforces max file size of 2MB (2097152 bytes)", () => {
    expect(MAX_STORY_IMAGE_SIZE_BYTES).toBe(2 * 1024 * 1024)
  })

  it("allows only jpg, png, and webp image formats", () => {
    expect(ALLOWED_STORY_IMAGE_TYPES).toContain("image/jpeg")
    expect(ALLOWED_STORY_IMAGE_TYPES).toContain("image/png")
    expect(ALLOWED_STORY_IMAGE_TYPES).toContain("image/webp")
    expect(ALLOWED_STORY_IMAGE_EXTS).toEqual([".jpg", ".jpeg", ".png", ".webp"])
  })

  it("validates valid success story data successfully", () => {
    const validData = {
      heading: "Arjun & Priya - A Celestial Match",
      description: "How two professionals from Colombo and Jaffna met on Iruvar.",
      contents: "This is a detailed narrative of how Arjun and Priya connected, shared values, and had their families meet for the formal ceremony.",
      published_date: "2026-10-15",
      is_hidden: false,
      photos: [
        {
          key: "success-stories/test1.jpg",
          url: "/api/media/success-stories/test1.jpg",
          name: "ceremony.jpg",
          size: 1048576,
        },
      ],
    }

    const res = successStoryFormSchema.safeParse(validData)
    expect(res.success).toBe(true)
  })

  it("rejects story with more than 3 photos", () => {
    const invalidData = {
      heading: "Story with 4 photos",
      description: "Description about four photos uploaded in error.",
      contents: "Contents for testing the strict maximum photo boundary constraint.",
      published_date: "2026-10-15",
      is_hidden: false,
      photos: [
        { key: "1.jpg", url: "/api/media/1.jpg" },
        { key: "2.jpg", url: "/api/media/2.jpg" },
        { key: "3.jpg", url: "/api/media/3.jpg" },
        { key: "4.jpg", url: "/api/media/4.jpg" },
      ],
    }

    const res = successStoryFormSchema.safeParse(invalidData)
    expect(res.success).toBe(false)
    if (!res.success) {
      expect(res.error.issues[0].message).toContain("Maximum of 3 photos allowed")
    }
  })

  it("rejects short or empty headings", () => {
    const res = successStoryFormSchema.safeParse({
      heading: "A",
      description: "Valid long description for this test case.",
      contents: "Valid long content for testing short heading rejection.",
      published_date: "2026-10-15",
      is_hidden: false,
      photos: [],
    })

    expect(res.success).toBe(false)
    if (!res.success) {
      expect(res.error.issues[0].message).toContain("Heading must be at least 3 characters")
    }
  })

  it("rejects invalid published_date format", () => {
    const res = successStoryFormSchema.safeParse({
      heading: "Valid Heading",
      description: "Valid long description for this test case.",
      contents: "Valid long content for testing date format rejection.",
      published_date: "15-10-2026", // Should be YYYY-MM-DD
      is_hidden: false,
      photos: [],
    })

    expect(res.success).toBe(false)
    if (!res.success) {
      expect(res.error.issues[0].message).toContain("YYYY-MM-DD")
    }
  })
})
