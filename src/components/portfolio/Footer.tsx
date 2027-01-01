import { NAME, profiles } from "@/data/portfolio"
import { asset } from "@/lib/utils"

export function Footer() {
  return (
    <footer className="footer wrap">
      <p>
        © {new Date().getFullYear()} {NAME}
      </p>
      <p className="footer__links">
        <a href={asset("/cv/")} className="link">
          Resume
        </a>
        {profiles.map((p) => (
          <a key={p.label} href={p.href} target="_blank" rel="noopener noreferrer" className="link">
            {p.label}
          </a>
        ))}
        <a href="#top" className="link">
          Back to top
        </a>
      </p>
    </footer>
  )
}
