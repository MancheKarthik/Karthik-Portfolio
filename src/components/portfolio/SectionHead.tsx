import type { ReactNode } from "react"

/** The opening every section shares: a rule, the title on the left, a short line on the right. */
export function SectionHead({ title, children }: { title: ReactNode; children?: ReactNode }) {
  return (
    <header className="head">
      <span className="rule" data-reveal="rule" aria-hidden="true" />
      <h2 className="head__title" data-reveal="lines">
        {title}
      </h2>
      {children && (
        <p className="head__note" data-reveal="up">
          {children}
        </p>
      )}
    </header>
  )
}
