/**
 * Beyond the Code: The Creative Studio.
 *
 * To add an artwork:
 *   1. Put the image in /public/art (WebP, AVIF or JPG, about 2000px on the long edge).
 *   2. Add an entry to `artworks` with its path and pixel dimensions.
 *
 * The showcase, filters, thumbnails and lightbox all follow from this file. While the list is
 * empty the section shows a single "coming soon" wall. Filters appear once two categories have work.
 */

export const artCategories = [
  { id: "sketch", label: "Pencil sketches" },
  { id: "portrait", label: "Portraits" },
  { id: "painting", label: "Paintings" },
  { id: "digital", label: "Digital art" },
  { id: "other", label: "Other work" },
] as const

export type ArtCategory = (typeof artCategories)[number]["id"]

export type Artwork = {
  id: string
  /** e.g. "/art/my-drawing.webp" */
  src: string
  /** Pixel dimensions of the image, so the wall never shifts while it loads. */
  width: number
  height: number
  title: string
  category: ArtCategory
  medium: string
  description: string
  /** Shown as written, e.g. "2024" or "March 2024". */
  date?: string
  /** Describes the picture for people who cannot see it. Falls back to the title. */
  alt?: string
  /** Optional timelapse of the drawing, e.g. "/art/my-drawing.mp4". */
  video?: string
}

export const artworks: Artwork[] = [
  {
    id: "fire-bearer",
    src: "/art/fire-bearer.webp",
    width: 804,
    height: 1280,
    title: "Fire Bearer",
    category: "digital",
    medium: "Digital art",
    description: "A figure rises from dark water with a ball of fire in his raised hand, cut in black against red and gold.",
    date: "2025",
    alt: "Woodcut-style illustration of a man in black silhouette, waist-deep in blue waves, holding up a burning orb while flames stream behind his head against a red sky",
  },
  {
    id: "krishna",
    // WebP export of /projects/final-krishna.png for the gallery and lightbox.
    src: "/art/krishna.webp",
    width: 1838,
    height: 2600,
    title: "Krishna",
    category: "digital",
    medium: "Digital art",
    description: "An archer in saffron climbs the stone steps toward Krishna, who extends an open hand.",
    alt: "Blue-skinned Krishna wears a gold crown with peacock feathers and reaches toward a saffron-clad archer on stone steps",
  },
]
