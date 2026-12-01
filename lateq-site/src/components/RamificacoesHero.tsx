// Efeitos adaptados do QuantumLab. Licença em public/assets/quantumlab-LICENSE.txt.
import { useEffect, useRef } from 'react'

type Particula = { x: number; y: number; vx: number; vy: number; raio: number; cor: string }

const distanciaConexao = 150

export function RamificacoesHero({
  mostrarMolecula = true,
  areaPorParticula = 15000,
}: {
  mostrarMolecula?: boolean
  areaPorParticula?: number
}) {
  const fundo = useRef<HTMLDivElement>(null)
  const tela = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const camada = fundo.current
    const canvas = tela.current
    const ctx = canvas?.getContext('2d')
    if (!camada || !canvas || !ctx) return

    const estilos = getComputedStyle(canvas)
    const tomClaro = estilos.getPropertyValue('--tom-claro').trim()
    const tomMedio = estilos.getPropertyValue('--tom-medio').trim()
    const movimentoReduzido = window.matchMedia('(prefers-reduced-motion: reduce)')
    let largura = 0
    let altura = 0
    let escala = 0
    let particulas: Particula[] = []
    let visivel = typeof IntersectionObserver !== 'function'
    let quadro: number | null = null
    let tempoAnterior = 0

    const desenhar = () => {
      ctx.clearRect(0, 0, largura, altura)
      for (const [indice, particula] of particulas.entries()) {
        ctx.strokeStyle = particula.cor
        for (let proxima = indice + 1; proxima < particulas.length; proxima++) {
          const outra = particulas[proxima]
          const distancia = Math.hypot(particula.x - outra.x, particula.y - outra.y)
          if (distancia >= distanciaConexao) continue

          ctx.globalAlpha = (1 - distancia / distanciaConexao) * 0.24
          ctx.beginPath()
          ctx.moveTo(particula.x, particula.y)
          ctx.lineTo(outra.x, outra.y)
          ctx.stroke()
        }

        ctx.globalAlpha = 0.56
        ctx.fillStyle = particula.cor
        ctx.beginPath()
        ctx.arc(particula.x, particula.y, particula.raio, 0, Math.PI * 2)
        ctx.fill()
      }
      ctx.globalAlpha = 1
    }

    const redimensionar = () => {
      const { clientWidth, clientHeight } = canvas
      const proporcao = Math.min(window.devicePixelRatio || 1, 2)
      if (clientWidth === largura && clientHeight === altura && proporcao === escala) return

      largura = clientWidth
      altura = clientHeight
      escala = proporcao
      canvas.width = Math.round(largura * escala)
      canvas.height = Math.round(altura * escala)
      ctx.setTransform(escala, 0, 0, escala, 0, 0)

      const quantidade = Math.min(120, Math.floor(largura * altura / areaPorParticula))
      particulas = Array.from({ length: quantidade }, () => ({
        x: Math.random() * largura,
        y: Math.random() * altura,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        raio: 1 + Math.random() * 2,
        cor: Math.random() > 0.5 ? tomClaro : tomMedio,
      }))
      desenhar()
    }

    const animar = (tempo: number) => {
      const passo = tempoAnterior ? Math.min((tempo - tempoAnterior) / (1000 / 60), 3) : 1
      tempoAnterior = tempo
      for (const particula of particulas) {
        particula.x += particula.vx * passo
        particula.y += particula.vy * passo
        if (particula.x < 0 || particula.x > largura) particula.vx *= -1
        if (particula.y < 0 || particula.y > altura) particula.vy *= -1
      }
      desenhar()
      quadro = requestAnimationFrame(animar)
    }

    const parar = () => {
      if (quadro === null) return
      cancelAnimationFrame(quadro)
      quadro = null
      tempoAnterior = 0
    }

    const sincronizar = () => {
      const animado = visivel && !document.hidden && !movimentoReduzido.matches
      camada.toggleAttribute('data-animado', animado)
      if (!animado) {
        parar()
      } else if (quadro === null) {
        quadro = requestAnimationFrame(animar)
      }
    }

    const intersecao = typeof IntersectionObserver === 'function'
      ? new IntersectionObserver(([entrada]) => {
        visivel = entrada.isIntersecting
        sincronizar()
      })
      : null
    const tamanho = typeof ResizeObserver === 'function' ? new ResizeObserver(redimensionar) : null
    intersecao?.observe(canvas)
    tamanho?.observe(canvas)
    window.addEventListener('resize', redimensionar)
    document.addEventListener('visibilitychange', sincronizar)
    movimentoReduzido.addEventListener('change', sincronizar)
    redimensionar()
    sincronizar()

    return () => {
      parar()
      camada.removeAttribute('data-animado')
      intersecao?.disconnect()
      tamanho?.disconnect()
      window.removeEventListener('resize', redimensionar)
      document.removeEventListener('visibilitychange', sincronizar)
      movimentoReduzido.removeEventListener('change', sincronizar)
    }
  }, [areaPorParticula])

  return (
    <div ref={fundo} className="hero-fundo" aria-hidden="true">
      <canvas ref={tela} className="hero-ramificacoes" />
      {mostrarMolecula && (
        <div className="hero-molecula">
          <div className="hero-molecula-conjunto">
            <span className="hero-molecula-orbita hero-molecula-orbita--circular" />
            <span className="hero-molecula-orbita hero-molecula-orbita--ascendente" />
            <span className="hero-molecula-orbita hero-molecula-orbita--descendente" />
            <span className="hero-molecula-nucleo" />
            <div className="hero-molecula-particulas">
              <span />
              <span />
              <span />
              <span />
              <span />
              <span />
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
