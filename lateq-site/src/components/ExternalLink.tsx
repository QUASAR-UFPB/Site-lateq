import type { ReactNode } from 'react'

const caminhos = {
  'arrow-down': 'M10 3.5v12m-5-5 5 5 5-5',
  'arrow-left': 'M16 10H4m5-5-5 5 5 5',
  'arrow-right': 'M4 10h12m-5-5 5 5-5 5',
  'arrow-out': 'M5 15 15 5M6 5h9v9',
  copy: 'M7 7h9v9H7zM4 13V4h9',
  close: 'M5 5l10 10M15 5 5 15',
  play: 'M7 5.25 15.25 10 7 14.75Z',
}

export function Icon({ name }: { name: keyof typeof caminhos }) {
  return (
    <svg className="icon" viewBox="0 0 20 20" aria-hidden="true" focusable="false">
      <path d={caminhos[name]} />
    </svg>
  )
}

interface Props {
  href: string
  children: ReactNode
  className?: string
  hideIcon?: boolean
  ariaLabel?: string
}

export function ExternalLink({ href, children, className, hideIcon, ariaLabel }: Props) {
  return (
    <a href={href} className={className} aria-label={ariaLabel} target="_blank" rel="noopener noreferrer">
      {children}
      {!hideIcon && (
        <>
          {' '}
          <Icon name="arrow-out" />
        </>
      )}
    </a>
  )
}
