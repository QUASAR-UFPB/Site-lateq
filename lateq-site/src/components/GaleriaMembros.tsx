import { useRef } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'

export function GaleriaMembros() {
  const quadro = useRef<HTMLDivElement>(null)
  const { contextSafe } = useGSAP({ scope: quadro })

  const animarHover = contextSafe((escala: number) => {
    const palco = quadro.current
    if (!palco) return
    gsap.to(palco, {
      scale: escala,
      duration: 0.35,
      ease: 'power2.out',
      overwrite: 'auto',
    })
  })

  return (
    <div className="galeria-membros" role="region" aria-label="Galeria de Membros">
      <div
        className="galeria-quadro"
        ref={quadro}
        onMouseEnter={() => animarHover(1.03)}
        onMouseLeave={() => animarHover(1)}
      >
        <img
          src="/assets/membros/grupo.jpg"
          alt="Foto do grupo no Centro de Informática da UFPB"
          width={1060}
          height={1060}
          loading="lazy"
          decoding="async"
        />
      </div>
    </div>
  )
}
