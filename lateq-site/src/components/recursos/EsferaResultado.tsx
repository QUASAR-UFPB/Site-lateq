import { useEffect, useRef, useState } from 'react'

type Vetor = readonly [x: number, y: number, z: number]
const origem: Vetor = [0, 0, 0]
const eixos = [
  { direcao: [1, 0, 0], rotulos: ['|+⟩', '|−⟩'], cor: '#855617' },
  { direcao: [0, 1, 0], rotulos: ['|+i⟩', '|−i⟩'], cor: '#923e54' },
  { direcao: [0, 0, 1], rotulos: ['|0⟩', '|1⟩'], cor: '#255e83' },
] as const
const tamanho = 320
const raio = 102
const leitura = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 3 })
const inicial = { azimute: -0.76, elevacao: 0.27 }
const limiteElevacao = 1.15

function desenhar(ctx: CanvasRenderingContext2D, vetor: Vetor, azimute: number, elevacao: number) {
  const estilos = getComputedStyle(ctx.canvas)
  const tomClaro = estilos.getPropertyValue('--tom-claro').trim() || '#c8dbef'
  const tomIntenso = estilos.getPropertyValue('--tom-intenso').trim() || '#2d6398'
  const tomEscuro = estilos.getPropertyValue('--tom-escuro').trim() || '#183752'
  const centro = tamanho / 2
  const cosA = Math.cos(azimute)
  const senA = Math.sin(azimute)
  const cosE = Math.cos(elevacao)
  const senE = Math.sin(elevacao)
  const projetar = ([x, y, z]: Vetor) => {
    const horizontal = cosA * x - senA * y
    const profundidade = senA * x + cosA * y
    return [centro + raio * horizontal, centro - raio * (cosE * z - senE * profundidade)] as const
  }
  const tracar = (pontos: Vetor[]) => {
    ctx.beginPath()
    ctx.moveTo(...projetar(pontos[0]))
    pontos.slice(1).forEach((ponto) => ctx.lineTo(...projetar(ponto)))
    ctx.stroke()
  }
  const volta = Array.from({ length: 73 }, (_, i) => i * Math.PI / 36)

  ctx.setTransform(2, 0, 0, 2, 0, 0)
  ctx.clearRect(0, 0, tamanho, tamanho)
  const preenchimento = ctx.createRadialGradient(centro - 37, centro - 46, 5, centro, centro, raio + 6)
  preenchimento.addColorStop(0, '#fff')
  preenchimento.addColorStop(1, tomClaro)
  ctx.beginPath()
  ctx.arc(centro, centro, raio, 0, Math.PI * 2)
  ctx.fillStyle = preenchimento
  ctx.fill()
  ctx.strokeStyle = tomIntenso
  ctx.lineWidth = 1.2
  ctx.stroke()

  ctx.save()
  ctx.lineWidth = 0.8
  ctx.strokeStyle = tomEscuro
  ctx.globalAlpha = 0.48
  for (const altura of [-0.85, -0.58, -0.3, 0, 0.3, 0.58, 0.85]) {
    const secao = Math.sqrt(1 - altura * altura)
    tracar(volta.map((a) => [secao * Math.cos(a), secao * Math.sin(a), altura]))
  }
  for (let i = 0; i < 6; i++) {
    const a = Math.PI * i / 6
    tracar(volta.map((t) => [Math.cos(a) * Math.sin(t), Math.sin(a) * Math.sin(t), Math.cos(t)]))
  }
  ctx.restore()

  const estender = (direcao: Vetor, comprimento: number): Vetor =>
    [direcao[0] * comprimento, direcao[1] * comprimento, direcao[2] * comprimento]
  ctx.font = '600 12px system-ui, sans-serif'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'middle'
  ctx.lineWidth = 1.15
  eixos.forEach(({ direcao, rotulos, cor }) => {
    ctx.strokeStyle = cor
    tracar([estender(direcao, -1.14), estender(direcao, 1.14)])
    ctx.fillStyle = cor
    ctx.fillText(rotulos[0], ...projetar(estender(direcao, 1.29)))
    ctx.fillText(rotulos[1], ...projetar(estender(direcao, -1.29)))
  })

  const [x, y] = projetar(vetor)
  ctx.strokeStyle = tomEscuro
  ctx.lineWidth = 3
  tracar([origem, vetor])
  ctx.beginPath()
  ctx.arc(x, y, 5, 0, Math.PI * 2)
  ctx.fillStyle = '#fff'
  ctx.fill()
  ctx.lineWidth = 2
  ctx.stroke()
}

export function EsferaResultado({ vetor }: { vetor: Vetor }) {
  const canvas = useRef<HTMLCanvasElement>(null)
  const arraste = useRef<{ ponteiro: number; x: number; y: number } | null>(null)
  const [vista, setVista] = useState(inicial)
  const [x, y, z] = vetor
  const coordenada = (valor: number) => leitura.format(Math.abs(valor) < 0.0005 ? 0 : valor)
  const descricao = 'Esfera de Bloch. Vetor x ' + coordenada(x) + ', y ' + coordenada(y)
    + ', z ' + coordenada(z) + '. Use as setas para girar.'
  const girar = (dx: number, dy: number) => {
    setVista(({ azimute, elevacao }) => ({
      azimute: azimute + dx,
      // O eixo vertical da tela cresce para baixo, ao contrário da elevação.
      elevacao: Math.max(-limiteElevacao, Math.min(limiteElevacao, elevacao - dy)),
    }))
  }

  useEffect(() => {
    const ctx = canvas.current?.getContext('2d')
    if (ctx) desenhar(ctx, [x, y, z], vista.azimute, vista.elevacao)
  }, [x, y, z, vista])

  return (
    <div className="rq-bloch-leitura">
      <canvas
        ref={canvas}
        width={tamanho * 2}
        height={tamanho * 2}
        tabIndex={0}
        aria-label={descricao}
        onKeyDown={(e) => {
          const delta = { ArrowLeft: [-0.12, 0], ArrowRight: [0.12, 0], ArrowUp: [0, -0.12], ArrowDown: [0, 0.12] }
          const passo = delta[e.key as keyof typeof delta]
          if (!passo) return
          e.preventDefault()
          girar(passo[0], passo[1])
        }}
        onPointerDown={(e) => {
          if (e.button !== 0 || arraste.current) return
          e.currentTarget.setPointerCapture(e.pointerId)
          arraste.current = { ponteiro: e.pointerId, x: e.clientX, y: e.clientY }
        }}
        onLostPointerCapture={(e) => {
          if (arraste.current?.ponteiro === e.pointerId) arraste.current = null
        }}
        onPointerMove={(e) => {
          const anterior = arraste.current
          if (anterior?.ponteiro !== e.pointerId) return
          girar((e.clientX - anterior.x) * 0.014, (e.clientY - anterior.y) * 0.014)
          arraste.current = { ponteiro: e.pointerId, x: e.clientX, y: e.clientY }
        }}
      />
    </div>
  )
}
