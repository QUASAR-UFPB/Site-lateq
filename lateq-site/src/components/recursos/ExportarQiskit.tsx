import { Fragment, useId, useRef, useState } from 'react'
import { exportarQiskit, type Circuito } from '../../lib/circuito-quantico'
import { Icon } from '../ExternalLink'
import { RamificacoesHero } from '../RamificacoesHero'

const tokensPython = /(#.*|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:from|import|as|QuantumCircuit|AerSimulator|Statevector)\b|\b[a-z_]\w*(?=\()|-?\b\d+(?:\.\d+)?(?:e[+-]?\d+)?\b|=)/g

function tipoTokenPython(trecho: string) {
  if (trecho.startsWith('#')) return 'comentario'
  if (/^["']/.test(trecho)) return 'texto'
  if (/^-?\d/.test(trecho)) return 'numero'
  if (/^[A-Z]/.test(trecho)) return 'tipo'
  if (/^(from|import|as|=)$/.test(trecho)) return 'palavra'
  return 'funcao'
}

export function ExportarQiskit({ circuito }: { circuito: Circuito }) {
  const id = useId()
  const dialogo = useRef<HTMLDialogElement>(null)
  const gatilho = useRef<HTMLButtonElement>(null)
  const bloco = useRef<HTMLPreElement>(null)
  const pedidoCopia = useRef(0)
  const [codigo, setCodigo] = useState('')
  const [aviso, setAviso] = useState('')

  function abrir() {
    const modal = dialogo.current
    if (!modal || modal.open) return
    pedidoCopia.current++
    setCodigo(exportarQiskit(circuito))
    setAviso('')
    modal.showModal()
    if (bloco.current) {
      bloco.current.scrollTop = 0
      bloco.current.scrollLeft = 0
    }
  }

  function fechar() {
    dialogo.current?.close()
  }

  async function copiar() {
    const pedido = ++pedidoCopia.current
    let copiado = false
    try {
      await navigator.clipboard.writeText(codigo)
      copiado = true
    } catch {
      // A seleção manual também funciona quando a área de transferência está indisponível.
    }
    if (pedido !== pedidoCopia.current || !dialogo.current?.open) return
    if (copiado) {
      setAviso('Código copiado.')
      return
    }

    const area = bloco.current
    const selecao = window.getSelection()
    if (area && selecao) {
      area.focus({ preventScroll: true })
      const intervalo = document.createRange()
      intervalo.selectNodeContents(area)
      selecao.removeAllRanges()
      selecao.addRange(intervalo)
      setAviso('Código selecionado. Use o comando de copiar do seu dispositivo.')
    } else {
      setAviso('Selecione o código para copiar manualmente.')
    }
  }

  return (
    <>
      <button
        type="button"
        className="rq-botao"
        aria-haspopup="dialog"
        aria-controls={id}
        ref={gatilho}
        onClick={abrir}
      >
        Exportar em Qiskit
      </button>
      <dialog
        className="rq-exportacao fundo-quantico"
        id={id}
        ref={dialogo}
        aria-labelledby={id + '-titulo'}
        aria-describedby={id + '-instrucoes'}
        onClose={() => gatilho.current?.focus({ preventScroll: true })}
        onClick={(e) => { if (e.target === e.currentTarget) fechar() }}
      >
        <RamificacoesHero mostrarMolecula={false} areaPorParticula={7500} />
        <div className="rq-exportacao-painel">
          <header className="rq-exportacao-cabecalho">
            <div>
              <h3 id={id + '-titulo'}>Exportar em Qiskit</h3>
              <p id={id + '-instrucoes'}>Copie o código e use as dependências indicadas para rodar em Python.</p>
            </div>
            <button type="button" className="rq-botao rq-exportacao-fechar" aria-label="Fechar exportação" onClick={fechar}>
              <Icon name="close" />
            </button>
          </header>
          <div className="rq-exportacao-editor">
            <div className="rq-exportacao-barra">
              <span className="rq-exportacao-linguagem">Python</span>
              <button type="button" className="rq-botao rq-botao-primario rq-exportacao-copiar" onClick={copiar}>
                <Icon name="copy" /> Copiar código
              </button>
            </div>
            <pre ref={bloco} className="rq-exportacao-codigo" role="region" aria-label="Código Python" tabIndex={0}>
              <code>{codigo.split('\n').slice(0, -1).map((linha, indice) => (
                <Fragment key={indice}>
                  <span className="rq-exportacao-linha" data-linha={indice + 1}>
                    {linha.split(tokensPython).map((trecho, i) => (
                      i % 2 === 0 ? trecho : (
                        <span className="rq-exportacao-token" key={i} data-tipo={tipoTokenPython(trecho)}>
                          {trecho}
                        </span>
                      )
                    ))}
                  </span>
                  {'\n'}
                </Fragment>
              ))}</code>
            </pre>
            <div className="rq-exportacao-aviso" role="status">{aviso}</div>
          </div>
        </div>
      </dialog>
    </>
  )
}
