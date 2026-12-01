export function Logo({ className = '' }: { className?: string }) {
  return (
    <span
      className={`lateq lateq--adobe ${className}`.trim()}
      role="img"
      aria-label="LATEQ, Laboratório de Tecnologias Quânticas"
    >
      <span className="lateq-marca" aria-hidden="true">
        <span className="lateq-marca-base" />
      </span>
      <span className="lateq-sub" aria-hidden="true">
        <span>Laboratório de</span>
        <span>Tecnologias Quânticas</span>
      </span>
    </span>
  )
}
