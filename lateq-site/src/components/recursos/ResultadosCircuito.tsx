import { useState, type KeyboardEvent } from 'react'
import { vetorDeBloch, type Resultado } from '../../lib/circuito-quantico'
import { EsferaResultado } from './EsferaResultado'

const abas = [
  { id: 'vetor', nome: 'Vetor de estado' },
  { id: 'probabilidades', nome: 'Probabilidades' },
  { id: 'bloch', nome: 'Esfera de Bloch' },
] as const
type Aba = typeof abas[number]['id']
const porcentagem = new Intl.NumberFormat('pt-BR', { style: 'percent', maximumFractionDigits: 2 })
const numero = new Intl.NumberFormat('pt-BR', { maximumFractionDigits: 4 })

function amplitude([real, imaginaria]: Resultado['vetor'][number]['amplitude']) {
  const re = Math.abs(real) < 0.00005 ? 0 : real
  const im = Math.abs(imaginaria) < 0.00005 ? 0 : imaginaria
  if (im === 0) return numero.format(re)
  const termo = numero.format(Math.abs(im)) + 'i'
  if (re === 0) return (im < 0 ? '−' : '') + termo
  return numero.format(re) + (im < 0 ? ' − ' : ' + ') + termo
}

function BarraProbabilidade({ valor }: { valor: number }) {
  return (
    <div className="rq-probabilidade">
      <meter min={0} max={1} value={Math.min(1, valor)} aria-label="Probabilidade" />
      <span>{porcentagem.format(valor)}</span>
    </div>
  )
}

function HistogramaVetor({ vetor }: { vetor: Resultado['vetor'] }) {
  return (
    <figure className="rq-histograma-vetor">
      <figcaption>Probabilidade por estado</figcaption>
      <div className="rq-histograma">
        <div className="rq-histograma-eixo" aria-hidden="true">
          <div className="rq-histograma-marcas">
            {[100, 75, 50, 25, 0].map((valor) => <span key={valor}>{valor}%</span>)}
          </div>
          <span className="rq-histograma-legenda">Amplitude</span>
        </div>
        <div className="rq-histograma-janela" role="region" aria-label="Histograma do vetor de estado" tabIndex={0}>
          <ul className="rq-histograma-colunas" role="list">
            {vetor.map(({ ket, amplitude: coeficiente, probabilidade }) => {
              const valor = amplitude(coeficiente)
              const percentual = porcentagem.format(probabilidade)
              const descricao = ket + ', amplitude ' + valor + ', probabilidade ' + percentual
              return (
                <li className="rq-histograma-estado" key={ket} aria-label={descricao} title={descricao}>
                  <div className="rq-histograma-trilho" aria-hidden="true">
                    <span className="rq-histograma-barra" style={{ height: Math.min(probabilidade * 100, 100) + '%' }}>
                      {probabilidade >= 0.00005 && <span className="rq-histograma-valor">{percentual}</span>}
                    </span>
                  </div>
                  <code className="rq-histograma-ket">{ket}</code>
                  <code className="rq-histograma-amplitude">{valor}</code>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </figure>
  )
}

function ResultadoAba({ aba, resultado }: { aba: Aba; resultado: Resultado }) {
  const [qubit, setQubit] = useState(0)

  if (aba === 'bloch') {
    const atual = Math.min(qubit, resultado.circuito.qubits - 1)
    return (
      <>
        <div className="rq-bloch-selecao">
          <span className="rq-bloch-rotulo" id="rq-bloch-rotulo">Qubit na esfera</span>
          <div className="rq-bloch-qubits" role="group" aria-labelledby="rq-bloch-rotulo">
            {Array.from({ length: resultado.circuito.qubits }, (_, i) => (
              <button
                key={i}
                type="button"
                className={i === atual ? 'rq-botao rq-botao-primario' : 'rq-botao'}
                aria-pressed={i === atual}
                onClick={() => setQubit(i)}
              >
                q{i}
              </button>
            ))}
          </div>
        </div>
        <EsferaResultado vetor={vetorDeBloch(resultado.vetor, atual)} />
      </>
    )
  }

  if (aba === 'probabilidades') {
    return (
      <ul className="rq-distribuicao" aria-label="Distribuição de probabilidades">
        {resultado.vetor.filter(({ probabilidade }) => probabilidade > 1e-10).map(({ ket, probabilidade }) => (
          <li key={ket}>
            <code>{ket}</code>
            <BarraProbabilidade valor={probabilidade} />
          </li>
        ))}
      </ul>
    )
  }

  return <HistogramaVetor vetor={resultado.vetor} />
}

export function ResultadosCircuito({ resultado }: { resultado: Resultado | null }) {
  const [aba, setAba] = useState<Aba>('vetor')

  function navegar(e: KeyboardEvent<HTMLDivElement>) {
    const atual = abas.findIndex(({ id }) => id === aba)
    const destino = {
      ArrowLeft: (atual + abas.length - 1) % abas.length,
      ArrowRight: (atual + 1) % abas.length,
      Home: 0,
      End: abas.length - 1,
    }[e.key]
    if (destino === undefined) return
    e.preventDefault()
    setAba(abas[destino].id)
    e.currentTarget.querySelectorAll<HTMLButtonElement>('button')[destino].focus()
  }

  return (
    <div className="rq-resultados">
      <div className="rq-abas" role="tablist" aria-label="Resultados da simulação" onKeyDown={navegar}>
        {abas.map(({ id, nome }) => (
          <button
            id={'rq-aba-' + id}
            key={id}
            type="button"
            role="tab"
            aria-selected={aba === id}
            aria-controls={'rq-painel-' + id}
            tabIndex={aba === id ? 0 : -1}
            onClick={() => setAba(id)}
          >
            {nome}
          </button>
        ))}
      </div>
      {abas.map(({ id }) => (
        <div
          id={'rq-painel-' + id}
          key={id}
          role="tabpanel"
          className="rq-painel-aba"
          aria-labelledby={'rq-aba-' + id}
          tabIndex={0}
          hidden={aba !== id}
        >
          {aba === id && (
            resultado
              ? <ResultadoAba aba={aba} resultado={resultado} />
              : <p className="rq-sem-resultado">Execute o circuito para ver o estado atualizado.</p>
          )}
        </div>
      ))}
      {resultado && (
        <div className="rq-notas-resultado">
          <p>Nos estados da base, q0 é o bit mais à direita.</p>
          {resultado.medicoes.length > 0 && (
            <div>
              <strong>Medições desta execução</strong>
              <ul>{resultado.medicoes.map(({ passo, alvo, resultado: bit }) => (
                <li key={passo}>Passo {passo} · q{alvo} = {bit}</li>
              ))}</ul>
              <p>As abas mostram o estado final desta execução, com o efeito dos resultados de medição acima.</p>
            </div>
          )}
        </div>
      )}
    </div>
  )
}
