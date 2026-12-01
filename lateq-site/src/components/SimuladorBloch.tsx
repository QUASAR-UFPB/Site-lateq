import { useEffect, useId, useRef, useState, type ReactNode } from 'react'
import type {
  criarSimuladorBloch, Complexo, EstadoPreparado, InicioCircuito, LeituraQubit,
  OperacaoCircuito, PassoCircuito, PortaQuantica,
} from '../lib/bloch-simulator-scene'

const Ket = ({ children }: { children: ReactNode }) => <span className="ket">|{children}⟩</span>

const preparos: { id: EstadoPreparado; simbolo: string }[] = [
  { id: '|0>', simbolo: '0' },
  { id: '|1>', simbolo: '1' },
  { id: '|+>', simbolo: '+' },
  { id: '|->', simbolo: '−' },
  { id: '|+i>', simbolo: '+i' },
  { id: '|-i>', simbolo: '−i' },
]

const portas: { id: PortaQuantica; nome: string; eixo?: 'x' | 'y' | 'z'; descricao: string }[] = [
  { id: 'H', nome: 'Hadamard', descricao: 'A partir de |0⟩ ou |1⟩, deixa os dois resultados igualmente prováveis.' },
  { id: 'X', nome: 'Pauli X', eixo: 'x', descricao: 'Troca |0⟩ por |1⟩ e vice-versa com um giro de 180° no eixo X.' },
  { id: 'Y', nome: 'Pauli Y', eixo: 'y', descricao: 'Gira o qubit 180° no eixo Y, invertendo os polos e alterando a fase.' },
  { id: 'Z', nome: 'Pauli Z', eixo: 'z', descricao: 'Gira 180° no eixo Z e troca o sinal da componente |1⟩.' },
  { id: 'S', nome: 'Fase S', eixo: 'z', descricao: 'Faz um quarto de volta no eixo Z e muda a fase de |1⟩ em 90°.' },
  { id: 'T', nome: 'Fase T', eixo: 'z', descricao: 'Faz um oitavo de volta no eixo Z e muda a fase de |1⟩ em 45°.' },
]

type Circuito = { inicio: InicioCircuito; passos: PassoCircuito[] }

const LIMIAR = 0.005

const arredondar = (n: number) => {
  const r = Math.round(n * 100) / 100
  return Object.is(r, -0) ? 0 : r
}

const formatarNumero = (n: number) => {
  const r = arredondar(n)
  const texto = Number.isInteger(r) ? String(r) : r.toFixed(2).replace(/0$/, '')
  return texto.replace('-', '−')
}

const formatarComplexo = ({ re, im }: Complexo) => {
  const r = arredondar(re)
  const i = arredondar(im)
  const temReal = Math.abs(r) >= LIMIAR
  const temIm = Math.abs(i) >= LIMIAR
  if (!temReal && !temIm) return '0'

  const real = temReal ? formatarNumero(r) : ''
  const imaginario = temIm ? `${Math.abs(i) === 1 ? '' : formatarNumero(Math.abs(i))}i` : ''
  if (!temIm) return real
  if (!temReal) return `${i < 0 ? '−' : ''}${imaginario}`
  return `(${real} ${i < 0 ? '−' : '+'} ${imaginario})`
}

type Termo = { sinal: '+' | '−'; coeficiente: string; base: '0' | '1' }

const formatarTermo = (complexo: Complexo, base: '0' | '1'): Termo | null => {
  const coeficiente = formatarComplexo(complexo)
  if (coeficiente === '0') return null
  if (coeficiente === '1') return { sinal: '+', coeficiente: '', base }
  if (coeficiente === '−1') return { sinal: '−', coeficiente: '', base }
  if (coeficiente.startsWith('−')) return { sinal: '−', coeficiente: coeficiente.slice(1), base }
  return { sinal: '+', coeficiente, base }
}

const formatarTermos = (leitura: LeituraQubit) =>
  [formatarTermo(leitura.alpha, '0'), formatarTermo(leitura.beta, '1')].filter(
    (t): t is Termo => t !== null,
  )

function PortasBloch({ aplicar }: { aplicar: (porta: PortaQuantica) => void }) {
  const prefixoDica = useId()
  const [dica, setDica] = useState<PortaQuantica | null>(null)

  return (
    <div
      className="qubit-grupo qubit-portas"
      onPointerLeave={() => setDica(null)}
      onBlur={(evento) => {
        if (!evento.currentTarget.contains(evento.relatedTarget)) setDica(null)
      }}
      onKeyDown={(evento) => {
        if (evento.key === 'Escape') setDica(null)
      }}
    >
      <span className="qubit-grupo-rotulo">Portas</span>
      <div className="qubit-botoes">
        {portas.map((porta) => {
          const idDica = `${prefixoDica}-${porta.id}`
          return (
            <span key={porta.id} data-eixo={porta.eixo}>
              <button
                type="button"
                className="qubit-porta"
                aria-label={`Aplicar porta ${porta.nome}`}
                aria-describedby={idDica}
                onPointerEnter={(evento) => {
                  if (evento.pointerType !== 'touch') setDica(porta.id)
                }}
                onFocus={(evento) => {
                  if (evento.currentTarget.matches(':focus-visible')) setDica(porta.id)
                }}
                onClick={() => aplicar(porta.id)}
              >
                {porta.id}
              </button>
              <span id={idDica} role="tooltip" className="qubit-dica-porta" hidden={dica !== porta.id}>
                <strong>{porta.nome}</strong>
                <span>{porta.descricao}</span>
              </span>
            </span>
          )
        })}
      </div>
    </div>
  )
}

export function SimuladorBloch({ naAbertura = false }: { naAbertura?: boolean }) {
  const host = useRef<HTMLDivElement>(null)
  const rotulos = useRef<HTMLDivElement>(null)
  const cena = useRef<ReturnType<typeof criarSimuladorBloch> | null>(null)
  const [falhou, setFalhou] = useState(false)
  const [pronto, setPronto] = useState(false)
  const [precessando, setPrecessando] = useState(false)
  const [leitura, setLeitura] = useState<LeituraQubit | null>(null)
  const [circuito, setCircuito] = useState<Circuito>({ inicio: { tipo: 'preparado', estado: '|0>' }, passos: [] })
  const circuitoAtual = useRef(circuito)
  const proximoId = useRef(0)
  const fio = useRef<HTMLOListElement>(null)
  const ultimoPasso = circuito.passos.at(-1)

  const [phiPolo, setPhiPolo] = useState(0)

  useEffect(() => {
    const el = fio.current
    if (el) el.scrollLeft = el.scrollWidth
  }, [ultimoPasso?.id])

  useEffect(() => {
    let cancelado = false
    const falhar = () => {
      if (cancelado) return
      cena.current?.dispose()
      cena.current = null
      setFalhou(true)
      setPronto(false)
      setPrecessando(false)
      setLeitura(null)
    }

    if (typeof WebGL2RenderingContext === 'undefined') {
      falhar()
      return
    }

    import('../lib/bloch-simulator-scene')
      .then(({ criarSimuladorBloch }) => {
        if (cancelado || !host.current || !rotulos.current) return
        const atualizarLeitura = (estado: LeituraQubit) => {
          if (cancelado) return
          setLeitura(estado)
          const thetaGraus = Math.round((estado.theta * 180) / Math.PI)
          if (thetaGraus !== 0 && thetaGraus !== 180) setPhiPolo(Math.round((estado.phi * 180) / Math.PI) % 360)
        }
        cena.current = criarSimuladorBloch(host.current, rotulos.current, falhar, naAbertura ? undefined : atualizarLeitura)
        if (naAbertura) {
          const animar = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
          cena.current.preparar('|+>')
          cena.current.setPrecessao(animar)
          setPrecessando(animar)
          setPronto(true)
        }
      })
      .catch(falhar)

    return () => {
      cancelado = true
      cena.current?.dispose()
      cena.current = null
    }
  }, [naAbertura])

  const alternarPrecessao = () => {
    const proximo = !precessando
    cena.current?.setPrecessao(proximo)
    setPrecessando(proximo)
  }

  const atualizarCircuito = (proximo: Circuito) => {
    circuitoAtual.current = proximo
    setCircuito(proximo)
  }

  const adicionarPasso = (operacao: OperacaoCircuito) => {
    const { inicio, passos } = circuitoAtual.current
    const passo = { ...operacao, id: proximoId.current++ }
    atualizarCircuito({ inicio, passos: [...passos, passo] })
  }

  const preparar = (id: EstadoPreparado) => {
    if (!cena.current) return
    cena.current.preparar(id)
    atualizarCircuito({ inicio: { tipo: 'preparado', estado: id }, passos: [] })
  }

  const aplicarPorta = (porta: PortaQuantica) => {
    if (!cena.current) return
    cena.current.aplicarPorta(porta)
    adicionarPasso({ tipo: 'porta', porta })
  }

  const medir = () => {
    if (!cena.current) return
    const sorteio = Math.random()
    const resultado = cena.current.medir(sorteio)
    adicionarPasso({ tipo: 'medida', sorteio, resultado })
  }

  const mudarAngulos = (thetaGraus: number, phiGraus: number) => {
    if (!cena.current) return
    if (precessando) {
      cena.current.setPrecessao(false)
      setPrecessando(false)
    }
    setPhiPolo(phiGraus)
    const theta = (thetaGraus * Math.PI) / 180
    const phi = (phiGraus * Math.PI) / 180
    cena.current.definirAngulos(theta, phi)
    atualizarCircuito({ inicio: { tipo: 'angulos', theta, phi }, passos: [] })
  }

  const removerPasso = (id: number, botao?: HTMLButtonElement) => {
    if (!cena.current) return
    const { inicio, passos } = circuitoAtual.current
    const restantes = passos.filter((passo) => passo.id !== id)
    if (restantes.length === passos.length) return

    if (inicio.tipo === 'angulos') setPhiPolo(Math.round((inicio.phi * 180) / Math.PI) % 360)
    atualizarCircuito({ inicio, passos: cena.current.reexecutarCircuito(inicio, restantes) })

    if (botao && document.activeElement === botao) {
      const item = botao.closest('li')
      const proximoFoco = item?.nextElementSibling?.querySelector('button')
        ?? item?.previousElementSibling?.querySelector('button')
        ?? fio.current
      proximoFoco?.focus({ preventScroll: true })
    }
  }

  const camadas = (
    <>
      <div className="qubit-glow" aria-hidden="true" />
      <div className="qubit-renderer" ref={host} />
      <div className="qubit-labels" ref={rotulos} aria-hidden="true" />
    </>
  )
  const mensagem = falhou ? 'A visualização 3D está indisponível. Ela requer WebGL 2.' : 'Carregando a esfera de Bloch…'

  if (naAbertura) {
    return (
      <div className="hero-bloch">
        <div
          className="hero-bloch-palco"
          role={pronto ? 'img' : undefined}
          aria-label={pronto ? 'Esfera de Bloch interativa' : undefined}
        >
          {camadas}
          {!pronto && <span className="hero-bloch-status" role="status">{mensagem}</span>}
        </div>
        {pronto && (
          <div className="hero-bloch-acoes">
            <span>Arraste para girar</span>
            <button
              type="button"
              className="qubit-porta"
              aria-label={`${precessando ? 'Pausar' : 'Retomar'} animação do qubit`}
              onClick={alternarPrecessao}
            >
              {precessando ? 'Pausar' : 'Retomar'}
            </button>
          </div>
        )}
      </div>
    )
  }

  const pct0 = leitura ? Math.round(leitura.p0 * 100) : 100
  const pct1 = 100 - pct0
  const theta = leitura ? Math.round((leitura.theta * 180) / Math.PI) : 0
  const phiLido = leitura ? Math.round((leitura.phi * 180) / Math.PI) % 360 : 0
  // Nos polos φ não é definido: o controle mantém o último φ em vez de saltar para 0.
  const phi = theta === 0 || theta === 180 ? phiPolo : phiLido
  const termos = leitura ? formatarTermos(leitura) : []

  return (
    <div className="simulador-bloch" data-reveal>
      <div className="simulador-esfera">
        <div
          className={`simulador-palco${leitura ? ' pronto' : ''}`}
          role={leitura ? 'img' : undefined}
          aria-label={leitura ? 'Simulador interativo da Esfera de Bloch' : undefined}
        >
          {camadas}
          {!leitura && (
            <p className="simulador-status" role="status">
              {mensagem}
            </p>
          )}
        </div>
        {leitura && <p className="simulador-dica">Arraste a esfera para girar em 3D</p>}
      </div>

      <div className="simulador-painel">
        <div className="simulador-cabecalho">
          <span className="recurso-tag">Simulador Interativo</span>
          <h3>Esfera de Bloch</h3>
          <p className="simulador-desc">
            Prepare um estado, aplique portas unitárias e observe a rotação no espaço de Bloch ou realize uma medição.
          </p>
        </div>

        {leitura && (
          <>
            <div className="qubit-leitura" role="group" aria-label="Leitura do estado quântico">
              <div className="qubit-leitura-topo">
                <span className="qubit-ket">
                  <Ket>ψ</Ket> ={' '}
                  {termos.length === 0
                    ? '0'
                    : termos.map((t, i) => (
                        <span className="qubit-termo" key={t.base}>
                          {i === 0 ? (t.sinal === '−' ? '−' : '') : ` ${t.sinal} `}
                          {t.coeficiente}
                          <Ket>{t.base}</Ket>
                        </span>
                      ))}
                </span>
                <span className="qubit-probs">
                  <span>
                    P(<Ket>0</Ket>) <b>{pct0}%</b>
                  </span>
                  <span>
                    P(<Ket>1</Ket>) <b>{pct1}%</b>
                  </span>
                </span>
              </div>
              <div className="qubit-barra" aria-hidden="true">
                <span style={{ width: `${leitura.p0 * 100}%` }} />
                <span style={{ width: `${leitura.p1 * 100}%` }} />
              </div>
              {leitura.ultimoResultado && (
                <div className="qubit-leitura-rodape">
                  <span className="qubit-resultado" role="status">
                    Medido: <Ket>{leitura.ultimoResultado}</Ket>
                  </span>
                </div>
              )}
            </div>

            <div className="qubit-angulos" role="group" aria-label="Ângulos do estado">
              <label className="qubit-angulo">
                <span className="qubit-grupo-rotulo">
                  θ <b>{theta}°</b>
                </span>
                <input
                  type="range"
                  min={0}
                  max={180}
                  step={1}
                  value={theta}
                  aria-label="Ângulo polar θ"
                  aria-valuetext={`${theta} graus`}
                  onChange={(e) => mudarAngulos(Number(e.target.value), phi)}
                />
              </label>
              <label className="qubit-angulo">
                <span className="qubit-grupo-rotulo">
                  φ <b>{phi}°</b>
                </span>
                <input
                  type="range"
                  min={0}
                  max={359}
                  step={1}
                  value={phi}
                  aria-label="Ângulo azimutal φ"
                  aria-valuetext={`${phi} graus`}
                  onChange={(e) => mudarAngulos(theta, Number(e.target.value))}
                />
              </label>
            </div>

            <div className="qubit-circuito">
              <span className="qubit-grupo-rotulo" id="qubit-circuito-rotulo">
                Circuito
              </span>
              <ol className="qubit-circuito-fio" ref={fio} tabIndex={-1} aria-labelledby="qubit-circuito-rotulo">
                <li className="qubit-circuito-inicio">
                  <Ket>{circuito.inicio.tipo === 'preparado' ? circuito.inicio.estado.slice(1, -1).replace('-', '−') : 'ψ'}</Ket>
                </li>
                {circuito.passos.map((passo, i) => {
                  const medida = passo.tipo === 'medida'
                  const eixo = medida ? undefined : portas.find((porta) => porta.id === passo.porta)?.eixo
                  const descricao = medida ? `medição com resultado ${passo.resultado}` : `porta ${passo.porta}`
                  return (
                    <li
                      key={passo.id}
                      className={`qubit-circuito-passo${medida ? ' qubit-circuito-medida' : ''}`}
                      data-eixo={eixo}
                    >
                      <span className="qubit-circuito-simbolo">
                        {medida ? <>M<sub>{passo.resultado}</sub></> : passo.porta}
                      </span>
                      <button
                        type="button"
                        className="qubit-remover-passo"
                        aria-label={`Remover ${descricao} da etapa ${i + 1}`}
                        title="Remover etapa"
                        onClick={(evento) => removerPasso(passo.id, evento.currentTarget)}
                      >
                        <span aria-hidden="true">×</span>
                      </button>
                    </li>
                  )
                })}
              </ol>
            </div>

            <div className="qubit-controles" role="group" aria-label="Controles da esfera de Bloch">
              <div className="qubit-linha">
                <div className="qubit-grupo">
                  <span className="qubit-grupo-rotulo">Preparar</span>
                  <div className="qubit-botoes">
                    {preparos.map((p) => (
                      <button
                        key={p.id}
                        type="button"
                        className="qubit-porta"
                        title={`Preparar o estado |${p.simbolo}⟩ e limpar o circuito`}
                        aria-label={`Preparar o estado |${p.simbolo}⟩ e limpar o circuito`}
                        onClick={() => preparar(p.id)}
                      >
                        <Ket>{p.simbolo}</Ket>
                      </button>
                    ))}
                  </div>
                </div>

                <PortasBloch aplicar={aplicarPorta} />
              </div>

              <div className="qubit-linha">
                <div className="qubit-grupo">
                  <span className="qubit-grupo-rotulo">Ações</span>
                  <div className="qubit-botoes">
                    <button
                      type="button"
                      className="qubit-porta qubit-acao-medicao"
                      title="Medir na base computacional (regra de Born)"
                      aria-label="Medir o qubit na base computacional"
                      onClick={medir}
                    >
                      Medir
                    </button>
                    <button
                      type="button"
                      className="qubit-porta"
                      onClick={alternarPrecessao}
                      aria-label={`${precessando ? 'Pausar' : 'Iniciar'} a precessão de Larmor`}
                      data-ativa={precessando || undefined}
                    >
                      {precessando ? 'Pausar' : 'Precessão'}
                    </button>
                    <button
                      type="button"
                      className="qubit-porta"
                      aria-label="Desfazer a última etapa do circuito"
                      onClick={() => {
                        const passo = circuitoAtual.current.passos.at(-1)
                        if (passo) removerPasso(passo.id)
                      }}
                      disabled={!ultimoPasso}
                    >
                      Desfazer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
