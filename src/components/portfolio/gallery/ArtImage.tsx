import Image from "next/image"
import type { Artwork } from "@/data/gallery"
import { asset } from "@/lib/utils"

/** The artwork, or an unmistakable empty frame when there is no image yet. */
export function ArtImage({ art, sizes }: { art: Artwork; sizes: string }) {
  if (art.src) {
    return (
      <Image
        src={asset(art.src)}
        alt={art.alt ?? art.title}
        fill
        sizes={sizes}
        draggable={false}
        className="art-image"
      />
    )
  }
  return (
    <div className="art-blank" role="img" aria-label={`Empty frame reserved for: ${art.medium}`}>
      <span className="art-blank__label">
        Artwork
        <br />
        goes here
      </span>
      <span className="art-blank__meta">
        {art.width}:{art.height}
      </span>
    </div>
  )
}
