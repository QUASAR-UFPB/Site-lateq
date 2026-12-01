import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { useLayoutEffect, useMemo, useRef, useState, type DragEvent, type FormEvent } from 'react'
import type { Circuito, Operacao, Porta, Resultado } from '../../lib/circuito-quantico'
import { ExportarQiskit } from './ExportarQiskit'
import { ResultadosCircuito } from './ResultadosCircuito'

const LIMITE_QUBITS = 8
const ANGULO_PADRAO_GRAUS = 45
const ARRASTE_PORTA = 'application/x-lateq-porta'
const grupos: { titulo: string; portas: Porta[] }[] = [
  { titulo: 'Single-qubit', portas: ['H', 'X', 'Y', 'Z', 'S', 'T', 'SX', 'Rx', 'Ry', 'Rz'] },
  { titulo: 'Multi-qubit', portas: ['CNOT', 'CZ', 'CP', 'SWAP', 'Toffoli'] },
  { titulo: 'Medição', portas: ['M'] },
]
const portas: Record<Porta, { titulo: string; descricao: string; controles?: number; angulo?: boolean }> = {
  H: { titulo: 'Hadamard', descricao: 'Leva |0⟩ a |+⟩ e |1⟩ a |−⟩. Uma segunda H desfaz a transformação.' },
  X: { titulo: 'Pauli X', descricao: 'Troca |0⟩ e |1⟩.' },
  Y: { titulo: 'Pauli Y', descricao: 'Leva |0⟩ a i|1⟩ e |1⟩ a −i|0⟩.' },
  Z: { titulo: 'Pauli Z', descricao: 'Inverte o sinal da amplitude de |1⟩.' },
  S: { titulo: 'Fase S', descricao: 'Adiciona uma fase de 90° à amplitude de |1⟩.' },
  T: { titulo: 'Fase T', descricao: 'Adiciona uma fase de 45° à amplitude de |1⟩.' },
  SX: { titulo: 'Raiz de X', descricao: 'Duas aplicações equivalem a uma porta X.' },
  Rx: { titulo: 'Rotação em X', descricao: 'Gira o estado em torno do eixo X.', angulo: true },
  Ry: { titulo: 'Rotação em Y', descricao: 'Gira o estado em torno do eixo Y.', angulo: true },
  Rz: { titulo: 'Rotação em Z', descricao: 'Gira o estado em torno do eixo Z.', angulo: true },
  CNOT: { titulo: 'X controlada', descricao: 'Aplica X ao alvo no ramo em que o controle vale 1.', controles: 1 },
  CZ: { titulo: 'Z controlada', descricao: 'Inverte o sinal da amplitude de |11⟩ nos dois qubits selecionados.', controles: 1 },
  CP: { titulo: 'Fase controlada', descricao: 'Adiciona uma fase ajustável ao estado |11⟩.', controles: 1, angulo: true },
  SWAP: { titulo: 'swap', descricao: 'Troca os estados de dois qubits.', controles: 1 },
  Toffoli: { titulo: 'Toffoli', descricao: 'Aplica X ao alvo no ramo em que os dois controles valem 1.', controles: 2 },
  M: { titulo: 'Medição', descricao: 'Sorteia 0 ou 1 na base computacional e atualiza o estado conforme o resultado.' },
}
const simbolos: Partial<Record<Porta, string>> = { CNOT: '⊕', Toffoli: '⊕', CZ: 'Z' }
const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 2 })

type ParametrosPorta = { alvo: number; controle: number; segundo: number; graus: string }
type SelecaoPorta = ParametrosPorta & { porta: Porta; circuito: Circuito; versao: number }

function operacaoConfigurada({ porta, alvo, controle, segundo, graus }: SelecaoPorta): Operacao {
  const { controles = 0, angulo } = portas[porta]
  const radianos = Number(graus) / 180 * Math.PI
  return [
    porta, alvo, controles ? controle : null, controles === 2 ? segundo : null,
    angulo && graus !== '' && Number.isFinite(radianos) ? radianos : undefined,
  ]
}

function ConfigurarPorta({
  selecao, alterar, adicionar, cancelar,
}: {
  selecao: SelecaoPorta
  alterar: (campos: Partial<ParametrosPorta>) => void
  adicionar: (operacao: Operacao) => void
  cancelar: () => void
}) {
  const { porta, circuito, alvo, controle, segundo, graus } = selecao
  const total = circuito.qubits
  const config = portas[porta]
  const formulario = useRef<HTMLFormElement>(null)
  const repetidos = (config.controles && controle === alvo)
    || (config.controles === 2 && (segundo === alvo || segundo === controle))

  useLayoutEffect(() => {
    const editor = formulario.current
    if (!editor) return

    editor.focus({ preventScroll: true })
    const alturaBarra = Number.parseFloat(getComputedStyle(editor).getPropertyValue('--offset'))
    const deslocamento = editor.getBoundingClientRect().top - alturaBarra - 8
    if (!Number.isFinite(deslocamento) || deslocamento >= 0) return

    const rolagem = ScrollSmoother.get()
    if (rolagem) rolagem.scrollTop(rolagem.scrollTop() + deslocamento)
    else window.scrollBy({ top: deslocamento, behavior: 'instant' })
  }, [])

  function confirmar(e: FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const operacao = operacaoConfigurada(selecao)
    if (repetidos || (config.angulo && operacao[4] === undefined)) return
    adicionar(operacao)
  }

  const opcoes = Array.from({ length: total }, (_, i) => <option key={i} value={i}>q{i}</option>)
  return (
    <form ref={formulario} className="rq-configuracao" tabIndex={-1} aria-label={'Configurar ' + config.titulo} onSubmit={confirmar}>
      <strong>Configurar {porta === 'SWAP' ? config.titulo : porta}</strong>
      {config.controles && (
        <div className="rq-configuracao-qubits">
          <label>
            {porta === 'SWAP' ? 'Primeiro qubit' : 'Qubit alvo'}
            <select value={alvo} onChange={(e) => alterar({ alvo: Number(e.target.value) })}>{opcoes}</select>
          </label>
          <label>
            {porta === 'SWAP' ? 'Segundo qubit' : 'Controle'}
            <select value={controle} onChange={(e) => alterar({ controle: Number(e.target.value) })}>{opcoes}</select>
          </label>
        </div>
      )}
      {config.controles === 2 && (
        <label>
          Segundo controle
          <select value={segundo} onChange={(e) => alterar({ segundo: Number(e.target.value) })}>{opcoes}</select>
        </label>
      )}
      {config.angulo && (
        <label>
          Ângulo (graus)
          <input
            type="number"
            step="any"
            required
            value={graus}
            onChange={(e) => alterar({ graus: e.target.value })}
          />
        </label>
      )}
      <div className="rq-botoes">
        <button type="submit" className="rq-botao rq-botao-primario" disabled={Boolean(repetidos)}>Adicionar</button>
        <button type="button" className="rq-botao" onClick={cancelar}>Cancelar</button>
      </div>
      {repetidos ? <p role="status">Escolha qubits diferentes para esta porta.</p> : null}
    </form>
  )
}

function descreverOperacao([porta, alvo, controle, segundo, angulo]: Operacao) {
  const nome = porta === 'M' ? 'medição' : porta
  const args = [alvo, controle, segundo].filter((qubit) => qubit != null)
  return nome + (angulo == null ? '' : ' (' + numero.format(angulo * 180 / Math.PI) + '°)')
    + ' em ' + args.map((qubit) => 'q' + qubit).join(', ')
}

type PassoNoDiagrama = { operacao: Operacao; indice: number; inicio: number; fim: number }

function distribuirPortas(circuito: Circuito) {
  const colunas: (PassoNoDiagrama | undefined)[][] = []
  const proximas = Array<number>(circuito.qubits).fill(0)

  circuito.portas.forEach((operacao, indice) => {
    const [, alvo, controle, segundo] = operacao
    const qubits = [alvo, controle, segundo].filter((qubit) => qubit != null)
    const inicio = Math.min(...qubits)
    const fim = Math.max(...qubits)
    let coluna = Math.max(...qubits.map((qubit) => proximas[qubit]))

    // Reserve o trajeto inteiro dos conectores para que nunca passem sobre outra porta.
    while (colunas[coluna]?.slice(inicio, fim + 1).some(Boolean)) coluna++
    const celulas = (colunas[coluna] ??= Array<PassoNoDiagrama | undefined>(circuito.qubits).fill(undefined))
    celulas.fill({ operacao, indice, inicio, fim }, inicio, fim + 1)
    qubits.forEach((qubit) => { proximas[qubit] = coluna + 1 })
  })

  return colunas
}

function encaixarPorta(porta: Porta, alvo: number, total: number): Operacao | null {
  const { controles = 0, angulo } = portas[porta]
  if ((!controles && !angulo) || controles >= total) return null

  const inicio = Math.min(alvo, total - controles - 1)
  const [controle, segundo] = Array.from({ length: controles + 1 }, (_, i) => inicio + i).filter((i) => i !== alvo)
  return [porta, alvo, controle ?? null, segundo ?? null, angulo ? ANGULO_PADRAO_GRAUS * Math.PI / 180 : undefined]
}

function mostrarPortaNoDiagrama(quadro: HTMLDivElement, seletor: string) {
  const porta = quadro.querySelector(seletor)
  const rotulos = quadro.querySelector('.rq-rotulos')
  if (!porta || !rotulos) return

  const { left, right } = porta.getBoundingClientRect()
  const inicioVisivel = rotulos.getBoundingClientRect().right + 3
  const fimVisivel = quadro.getBoundingClientRect().left + quadro.clientWidth - 3
  if (left < inicioVisivel) quadro.scrollLeft -= inicioVisivel - left
  else if (right > fimVisivel) quadro.scrollLeft += right - fimVisivel
}

type Props = {
  circuito: Circuito
  resultado: Resultado | null
  carregado: boolean
  editar: (circuito: Circuito) => void
  executar: () => void
}

export function MontadorCircuito({ circuito, resultado, carregado, editar, executar }: Props) {
  const [qubit, setQubit] = useState(0)
  const [configuracao, setConfiguracao] = useState<SelecaoPorta | null>(null)
  const [portaArrastada, setPortaArrastada] = useState<Porta | null>(null)
  const [sobreFio, setSobreFio] = useState<number | null>(null)
  const [aviso, setAviso] = useState<{ circuito: Circuito; texto: string } | null>(null)
  const trilhos = useRef<HTMLDivElement>(null)
  const novaOperacao = useRef<number | null>(null)
  const origemConfiguracao = useRef<HTMLElement | null>(null)
  const focoAoFechar = useRef<HTMLElement | null>(null)
  const selecionado = Math.min(qubit, circuito.qubits - 1)
  const fios = Array.from({ length: circuito.qubits }, (_, i) => i)
  const configuracaoAtiva = configuracao?.circuito === circuito ? configuracao : null
  const configurando = configuracaoAtiva !== null
  const previa = useMemo(() => {
    const encaixe = portaArrastada && sobreFio !== null ? encaixarPorta(portaArrastada, sobreFio, circuito.qubits) : null
    return encaixe ?? (configuracaoAtiva ? operacaoConfigurada(configuracaoAtiva) : null)
  }, [portaArrastada, sobreFio, circuito.qubits, configuracaoAtiva])
  const fiosDestacados = previa ? [previa[1], previa[2], previa[3]] : [sobreFio]
  const colunas = useMemo(
    () => distribuirPortas(previa ? { ...circuito, portas: [...circuito.portas, previa] } : circuito),
    [circuito, previa],
  )

  useLayoutEffect(() => {
    const quadro = trilhos.current
    const indice = novaOperacao.current
    novaOperacao.current = null
    if (!quadro) return
    if (carregado) {
      quadro.scrollLeft = 0
      return
    }
    if (indice !== null) mostrarPortaNoDiagrama(quadro, '[data-operacao="' + indice + '"]')
  }, [circuito, carregado])

  useLayoutEffect(() => {
    if (previa && trilhos.current) mostrarPortaNoDiagrama(trilhos.current, '.rq-operacao[data-previa]')
  }, [previa])

  useLayoutEffect(() => {
    focoAoFechar.current?.focus()
    focoAoFechar.current = null
  }, [configurando])

  function adicionar(operacao: Operacao) {
    novaOperacao.current = circuito.portas.length
    editar({ ...circuito, portas: [...circuito.portas, operacao] })
  }

  function escolherPorta(operacao: Operacao) {
    const [porta, alvo, controle, segundo, anguloInicial] = operacao
    const { angulo, controles = 0 } = portas[porta]
    if (controles >= circuito.qubits) {
      setAviso({ circuito, texto: 'A porta ' + porta + ' precisa de ' + (controles + 1) + ' qubits.' })
      return
    }
    setAviso(null)
    if (angulo || controles) {
      origemConfiguracao.current = document.activeElement instanceof HTMLElement ? document.activeElement : null
      setConfiguracao((anterior) => ({
        porta, alvo, circuito,
        controle: controle ?? (alvo + 1) % circuito.qubits,
        segundo: segundo ?? (alvo + 2) % circuito.qubits,
        graus: String(anguloInicial == null ? ANGULO_PADRAO_GRAUS : anguloInicial * 180 / Math.PI),
        versao: (anterior?.versao ?? 0) + 1,
      }))
    } else {
      adicionar(operacao)
    }
  }

  function encerrarArraste() {
    setPortaArrastada(null)
    setSobreFio(null)
  }

  function atualizarPrevia(e: DragEvent<HTMLDivElement>) {
    if (!e.dataTransfer.types.includes(ARRASTE_PORTA)) return
    const fio = (e.target as HTMLElement).closest<HTMLElement>('[data-fio]')
    setSobreFio(fio ? Number(fio.dataset.fio) : null)
    if (!fio) return
    e.preventDefault()
    e.dataTransfer.dropEffect = 'copy'
  }

  function soltar(e: DragEvent<HTMLDivElement>) {
    encerrarArraste()
    const fio = (e.target as HTMLElement).closest<HTMLElement>('[data-fio]')
    const porta = e.dataTransfer.getData(ARRASTE_PORTA) as Porta
    if (!fio || !Object.hasOwn(portas, porta)) return
    e.preventDefault()
    const alvo = Number(fio.dataset.fio)
    setQubit(alvo)
    escolherPorta(encaixarPorta(porta, alvo, circuito.qubits) ?? [porta, alvo])
  }

  function redimensionar(total: number) {
    setQubit(Math.min(qubit, total - 1))
    editar({
      qubits: total,
      portas: circuito.portas.filter(([, alvo, controle, segundo]) =>
        alvo < total && (controle ?? -1) < total && (segundo ?? -1) < total),
    })
  }

  function remover(indice: number) {
    const operacao = circuito.portas[indice]
    editar({ ...circuito, portas: circuito.portas.filter((_, i) => i !== indice) })
    trilhos.current?.querySelector<HTMLButtonElement>('[data-seletor="' + operacao[1] + '"]')?.focus({ preventScroll: true })
  }

  function fecharConfiguracao() {
    focoAoFechar.current = origemConfiguracao.current
    setConfiguracao(null)
  }

  return (
    <div className="rq-montador">
      <div className="rq-barra">
        <div className="rq-qubits" role="group" aria-label="Quantidade de qubits">
          <button type="button" className="rq-qubit-botao" aria-label="Remover o último qubit"
            disabled={circuito.qubits <= 1} onClick={() => redimensionar(circuito.qubits - 1)}>−</button>
          <span>{circuito.qubits} {circuito.qubits === 1 ? 'qubit' : 'qubits'}</span>
          <button type="button" className="rq-qubit-botao" aria-label="Adicionar qubit"
            disabled={circuito.qubits >= LIMITE_QUBITS} onClick={() => redimensionar(circuito.qubits + 1)}>+</button>
        </div>
        <div className="rq-botoes">
          <button type="button" className="rq-botao" disabled={!circuito.portas.length}
            onClick={() => editar({ ...circuito, portas: [] })}>Limpar</button>
          <ExportarQiskit circuito={circuito} />
          <button type="button" className="rq-botao rq-botao-primario" onClick={() => {
            setAviso(null)
            executar()
          }}>
            <span className="rq-executar-icone" aria-hidden="true" /> Executar circuito
          </button>
        </div>
      </div>
      <div className="rq-area-trabalho">
        <aside className="rq-paleta" aria-label="Paleta de portas">
          {grupos.map(({ titulo, portas: nomes }) => (
            <div key={titulo} className="rq-grupo-portas" hidden={configurando}>
              <h3>{titulo}</h3>
              <div className="rq-portas">
                {nomes.map((porta) => (
                  <div className="rq-porta-opcao" key={porta}>
                    <button
                      type="button"
                      className="rq-porta"
                      data-grupo={portas[porta].controles ? 'multi' : porta === 'M' ? 'medida' : 'simples'}
                      aria-label={porta === 'M' ? 'Adicionar medição' : 'Adicionar porta ' + porta}
                      aria-describedby={'rq-dica-' + porta}
                      draggable
                      onDragStart={(e) => {
                        e.dataTransfer.setData(ARRASTE_PORTA, porta)
                        e.dataTransfer.effectAllowed = 'copy'
                        setPortaArrastada(porta)
                      }}
                      onDragEnd={encerrarArraste}
                      onClick={() => escolherPorta([porta, selecionado])}
                    >
                      {porta === 'M' ? <span className="rq-medidor" aria-hidden="true" /> : porta === 'Toffoli' ? 'CCX' : porta}
                    </button>
                    <div className="rq-dica" role="tooltip" id={'rq-dica-' + porta}>
                      <strong>{portas[porta].titulo}</strong>
                      <span>{portas[porta].descricao}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
          {aviso?.circuito === circuito && <p className="rq-aviso-porta" role="alert">{aviso.texto}</p>}
          {configuracaoAtiva && (
            <ConfigurarPorta
              key={configuracaoAtiva.versao}
              selecao={configuracaoAtiva}
              alterar={(campos) => setConfiguracao((atual) => atual && { ...atual, ...campos })}
              adicionar={(operacao) => {
                adicionar(operacao)
                setQubit(operacao[1])
                fecharConfiguracao()
              }}
              cancelar={fecharConfiguracao}
            />
          )}
        </aside>
        <div className="rq-circuito">
          <div className="rq-circuito-topo">
            <h3>Circuito</h3><span>Alvo selecionado <strong>q{previa?.[1] ?? selecionado}</strong></span>
          </div>
          <p>Selecione um fio e clique em uma porta, ou arraste a porta até o fio.</p>
          <div
            className="rq-trilhos"
            ref={trilhos}
            tabIndex={0}
            role="region"
            aria-label="Diagrama do circuito"
            onClick={(e) => {
              const elemento = e.target as HTMLElement
              const fio = elemento.closest<HTMLElement>('[data-fio]')
              if (fio && !elemento.closest('button')) setQubit(Number(fio.dataset.fio))
            }}
            onDragEnter={atualizarPrevia}
            onDragOver={atualizarPrevia}
            onDragLeave={(e) => {
              if (!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget)) setSobreFio(null)
            }}
            onDrop={soltar}
          >
            <div className="rq-colunas">
              <div className="rq-coluna rq-rotulos">
                {fios.map((i) => (
                  <button
                    key={i}
                    type="button"
                    className="rq-fio"
                    data-fio={i}
                    data-seletor={i}
                    aria-label={'Selecionar qubit q' + i}
                    aria-pressed={i === selecionado}
                    data-arraste={fiosDestacados.includes(i) || undefined}
                    onClick={() => setQubit(i)}
                  ><strong>q{i}</strong><span>|0⟩</span></button>
                ))}
              </div>
              {colunas.map((coluna, indiceColuna) => (
                <div className="rq-coluna" key={indiceColuna}>
                  {fios.map((i) => {
                    const passo = coluna[i]
                    const [porta, alvo, controle, segundo, angulo] = passo?.operacao ?? []
                    const simbolo = passo && simbolos[passo.operacao[0]]
                    const marcaTroca = porta === 'SWAP' ? <span className="rq-troca" aria-hidden="true">×</span> : null
                    const esboco = previa !== null && passo?.operacao === previa
                    const MarcaDaPorta = esboco ? 'span' : 'button'
                    const conector = passo && passo.inicio !== passo.fim
                      ? i === passo.inicio ? 'baixo' : i === passo.fim ? 'cima' : 'inteiro'
                      : undefined
                    const titulo = passo && !esboco && i === alvo
                      ? 'Remover ' + descreverOperacao(passo.operacao) + ' · passo ' + (passo.indice + 1)
                      : undefined
                    return (
                      <div
                        className="rq-celula"
                        key={i}
                        data-fio={i}
                        data-linha-ativa={i === selecionado || undefined}
                        data-arraste={fiosDestacados.includes(i) || undefined}
                        data-conector={conector}
                        data-previa={esboco || undefined}
                      >
                        {passo && i === alvo && (
                          <MarcaDaPorta
                            type={esboco ? undefined : 'button'}
                            className="rq-operacao"
                            data-operacao={esboco ? undefined : passo.indice}
                            data-previa={esboco || undefined}
                            data-grupo={controle == null ? porta === 'M' ? 'medida' : 'simples' : 'multi'}
                            data-simbolo={simbolo === '⊕' || undefined}
                            data-troca={marcaTroca ? true : undefined}
                            aria-hidden={esboco || undefined}
                            aria-label={titulo}
                            title={titulo}
                            onClick={esboco ? undefined : () => remover(passo.indice)}
                          >
                            {marcaTroca ?? (porta === 'M' ? <span className="rq-medidor" aria-hidden="true" /> : (simbolo ?? porta))}
                            {angulo != null && <small>{numero.format(angulo * 180 / Math.PI)}°</small>}
                            {!esboco && <span className="rq-remover" aria-hidden="true">×</span>}
                          </MarcaDaPorta>
                        )}
                        {i !== alvo && (i === controle || i === segundo) && (
                          marcaTroca ?? <span className="rq-controle" aria-hidden="true" />
                        )}
                      </div>
                    )
                  })}
                </div>
              ))}
              <div className="rq-coluna rq-coluna-livre">
                {fios.map((i) => (
                  <div key={i} className="rq-celula" data-fio={i} data-linha-ativa={i === selecionado || undefined}
                    data-arraste={fiosDestacados.includes(i) || undefined} />
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
      <ResultadosCircuito resultado={resultado} />
    </div>
  )
}
