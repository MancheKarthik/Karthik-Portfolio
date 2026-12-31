import { NAME } from "@/data/portfolio"
import { isExternal, socialLinks } from "./socialLinks"

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <p className="site-footer__copy">© {new Date().getFullYear()} {NAME}. Built in Navi Mumbai.</p>
        <div className="site-footer__links">
          {socialLinks.map(({ href, label }) => (
            <a
              key={label}
              href={href}
              target={isExternal(href) ? "_blank" : undefined}
              rel={isExternal(href) ? "noopener noreferrer" : undefined}
              className="site-footer__link"
            >
              {label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  )
}
