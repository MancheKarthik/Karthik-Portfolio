/**
 * Beyond the Code: the gallery.
 *
 * To add an artwork:
 *   1. Put the image in /public/art (WebP, AVIF or JPG, about 2000px on the long edge).
 *   2. Add an entry below with its path and pixel dimensions.
 *
 * That is all. Layout, filters, counts, lightbox and navigation follow from this file.
 * Entries without `src` render as clearly marked placeholders; delete them as real work arrives.
 */

export const artCategories = [
  { id: "sketch", label: "Pencil Sketches" },
  { id: "portrait", label: "Portraits" },
  { id: "painting", label: "Paintings" },
  { id: "digital", label: "Digital Art" },
  { id: "other", label: "Other Creative Work" },
] as const

export type ArtCategory = (typeof artCategories)[number]["id"]

export type Artwork = {
  id: string
  title: string
  category: ArtCategory
  medium: string
  description: string
  /** Pixel dimensions of the image. Only the ratio matters for placeholders. */
  width: number
  height: number
  /** e.g. "/art/my-drawing.webp". Leave out for a placeholder. */
  src?: string
  /** Describes the picture for people who cannot see it. Falls back to the title. */
  alt?: string
  /** Optional timelapse of the drawing, e.g. "/art/my-drawing.mp4". */
  video?: string
  /** How much wall it gets on desktop. Defaults to "medium". */
  size?: "small" | "medium" | "large"
}

const placeholder = (
  id: string,
  category: ArtCategory,
  width: number,
  height: number,
  size: Artwork["size"] = "medium",
): Artwork => ({
  id,
  category,
  width,
  height,
  size,
  title: "Reserved",
  medium: artCategories.find((c) => c.id === category)!.label,
  description: "This frame is waiting for an original piece.",
})

export const artworks: Artwork[] = [
  // {
  //   id: "my-drawing",
  //   title: "Title",
  //   category: "sketch",
  //   medium: "Graphite on paper",
  //   description: "A sentence about the piece.",
  //   width: 1600,
  //   height: 2000,
  //   src: "/art/my-drawing.webp",
  //   video: "/art/my-drawing.mp4",
  //   size: "large",
  // },
  placeholder("reserved-sketch-1", "sketch", 4, 5, "large"),
  placeholder("reserved-portrait-1", "portrait", 3, 4),
  placeholder("reserved-painting-1", "painting", 4, 3, "medium"),
  placeholder("reserved-digital-1", "digital", 1, 1, "small"),
  placeholder("reserved-sketch-2", "sketch", 3, 4, "small"),
  placeholder("reserved-painting-2", "painting", 16, 10, "large"),
  placeholder("reserved-other-1", "other", 4, 5, "medium"),
]
