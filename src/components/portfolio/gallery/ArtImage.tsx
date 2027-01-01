import Image from "next/image"
import type { Artwork } from "@/data/gallery"
import { asset } from "@/lib/utils"

export function ArtImage({ art, sizes }: { art: Artwork; sizes: string }) {
  return <Image src={asset(art.src)} alt={art.alt ?? art.title} fill sizes={sizes} draggable={false} className="art-image" />
}
