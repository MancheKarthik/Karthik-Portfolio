import { ArrowUpRight, Download } from "lucide-react"
import { CV_FILENAME, CV_PATH, TITLE, hero } from "@/data/portfolio"
import { asset } from "@/lib/utils"
import { Button } from "../Button"
import { ConnectedSystems } from "./ConnectedSystems"

/** The introduction is plain markup and CSS, on screen from the first paint. Only the drawing waits for scripts. */
export function Hero() {
  return (
    <section id="top" className="hero">
      <div className="hero__grid wrap">
        <div className="hero__intro">
          <p className="hero__greeting">{hero.greeting}</p>
          <h1 className="hero__heading">{hero.heading}</h1>
          <p className="hero__role">{TITLE}</p>
          <p className="hero__text">{hero.text}</p>
          <div className="hero__actions">
            <Button href="#projects" label="View Projects" />
            <Button href={asset(CV_PATH)} download={CV_FILENAME} className="button--line" label="Download Resume">
              <Download size={18} aria-hidden="true" />
            </Button>
          </div>
          <p className="hero__links">
            {hero.links.map((l) => (
              <a key={l.label} href={l.href} target="_blank" rel="noopener noreferrer" className="link">
                {l.label} <ArrowUpRight size={16} aria-hidden="true" />
              </a>
            ))}
          </p>
        </div>
        <ConnectedSystems />
      </div>
    </section>
  )
}
