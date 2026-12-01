import { useState, type ReactNode } from 'react'
import { ExternalLink, Icon } from '../ExternalLink'
import { RamificacoesHero } from '../RamificacoesHero'
import { executarCircuito, type Circuito, type Resultado } from '../../lib/circuito-quantico'
import { AprendizadoQuantico, type RoteiroAula } from './AprendizadoQuantico'
import { demonstracoes, exemploBell, exemploShor, type BaseBB84, type Exemplo, type ExplicacaoDemonstracao } from './exemplos-quanticos'
import { MontadorCircuito } from './MontadorCircuito'
import './recursos-quanticos.css'

const figuras: Record<Exemplo, ReactNode> = {
  grover: <div className="rq-figura-grover"><i /><i /><i /><i /><i /><i /><i /><i /></div>,
  shor: (
    <div className="rq-figura-shor">
      <span className="rq-shor-numero">{exemploShor.modulo}</span>
      <i className="rq-shor-ramo" />
      <div className="rq-shor-fatores"><span>{exemploShor.fatores[0]}</span><span>×</span><span>{exemploShor.fatores[1]}</span></div>
    </div>
  ),
  qft: <div className="rq-figura-fourier"><i /><i /><i /><i /><i /><i /><i /><i /><i /></div>,
  vqe: (
    <div className="rq-figura-vqe">
      <span className="rq-vqe-curva" />
      <span className="rq-vqe-minimo" />
      <span className="rq-vqe-ponto" />
    </div>
  ),
  qaoa: <div className="rq-figura-qaoa"><i /><i /><i /><i /></div>,
  bb84: (
    <div className="rq-figura-bb84">
      <span className="rq-bb84-cadeado" />
      <span className="rq-bb84-fotons"><i /><i /><i /></span>
      <span className="rq-bb84-chave" />
    </div>
  ),
}

const exemplos = Object.keys(demonstracoes) as Exemplo[]

type Sessao = {
  circuito: Circuito
  resultado: Resultado | null
  carregado: boolean
  demonstracao?: ExplicacaoDemonstracao & { titulo: string }
}

function FecharPainel({ rotulo, fechar }: { rotulo: string; fechar: () => void }) {
  return (
    <button
      type="button"
      className="rq-botao rq-fechar-roteiro"
      aria-label={rotulo}
      onClick={(evento) => {
        evento.currentTarget.closest('section')?.focus({ preventScroll: true })
        fechar()
      }}
    >
      <Icon name="close" />
    </button>
  )
}

export function RecursosQuanticos({ irAoSimulador, irAoAprendizado }: {
  irAoSimulador: () => void
  irAoAprendizado: () => void
}) {
  const [sessao, setSessao] = useState<Sessao>(() => ({
    circuito: exemploBell, resultado: executarCircuito(exemploBell), carregado: false,
  }))
  const [roteiro, setRoteiro] = useState<RoteiroAula | undefined>()
  const [baseDeBob, setBaseDeBob] = useState<BaseBB84>('X')
  const [explicacaoAberta, setExplicacaoAberta] = useState(true)
  const demonstracao = sessao.demonstracao

  function carregar(circuito: Circuito, atividade?: RoteiroAula, demonstracao?: Sessao['demonstracao']) {
    setRoteiro(atividade)
    const resultado = demonstracao ? null : executarCircuito(circuito)
    setSessao({ circuito, resultado, carregado: true, demonstracao })
    setExplicacaoAberta(true)
    irAoSimulador()
  }

  function carregarDemonstracao(exemplo: Exemplo) {
    if (exemplo === 'bb84') {
      const { circuito, explicacao } = demonstracoes.bb84
      carregar(circuito(baseDeBob), undefined, { titulo: 'Rodada do BB84', ...explicacao(baseDeBob) })
      return
    }

    const { titulo, circuito, explicacao } = demonstracoes[exemplo]
    carregar(circuito(), undefined, { titulo, ...explicacao })
  }

  function executar() {
    const resultado = executarCircuito(sessao.circuito)
    setSessao((atual) => atual.circuito === resultado.circuito ? { ...atual, resultado, carregado: false } : atual)
  }

  return (
    <>
      <section className="section rq-secao rq-aprendizado fundo-quantico" id="aprendizado" tabIndex={-1} aria-labelledby="aprendizado-titulo">
        <RamificacoesHero mostrarMolecula={false} />
        <div className="wrap">
          <h2 id="aprendizado-titulo">Recursos de aprendizagem</h2>
          <p data-reveal>Comece pelos fundamentos ou escolha um tema. Os minicursos incluem atividades no simulador e questionários com explicações.</p>
          <AprendizadoQuantico carregar={carregar} />
        </div>
      </section>
      <section className="section band rq-secao" id="recursos" tabIndex={-1} aria-labelledby="recursos-titulo">
        <div className="wrap" id="experimentos">
          <h2 id="recursos-titulo">Simulador de circuitos quânticos</h2>
          <p data-reveal>Monte circuitos e visualize as amplitudes, as probabilidades de medição e o estado de cada qubit na esfera de Bloch.</p>
          <div id="bancada-simulador">
            {roteiro && (
              <aside className="rq-roteiro-simulador" aria-labelledby="rq-roteiro-titulo">
                <div className="rq-roteiro-topo">
                  <h3 id="rq-roteiro-titulo">{roteiro.titulo}</h3>
                  <button type="button" className="rq-botao" onClick={() => {
                    irAoAprendizado()
                    roteiro.voltar()
                  }}>
                    Voltar à aula
                  </button>
                  <FecharPainel rotulo="Fechar roteiro da aula" fechar={() => setRoteiro(undefined)} />
                </div>
                <details key={roteiro.titulo}>
                  <summary>Passos da atividade</summary>
                  <ol>{roteiro.passos.map((passo) => <li key={passo}>{passo}</li>)}</ol>
                </details>
              </aside>
            )}
            {demonstracao && (
              <aside className="rq-roteiro-simulador" aria-labelledby="rq-demonstracao-titulo">
                <div className="rq-roteiro-topo">
                  <h3 id="rq-demonstracao-titulo">{demonstracao.titulo}</h3>
                  <FecharPainel
                    rotulo="Fechar painel da demonstração"
                    fechar={() => setSessao((atual) => ({ ...atual, demonstracao: undefined }))}
                  />
                </div>
                <details
                  className="rq-explicacao-demonstracao"
                  open={explicacaoAberta}
                  onToggle={(evento) => setExplicacaoAberta(evento.currentTarget.open)}
                >
                  <summary>Como funciona o circuito</summary>
                  <ol>{demonstracao.passos.map((passo) => <li key={passo}>{passo}</li>)}</ol>
                  <p className="rq-observar-demonstracao">{demonstracao.observar}</p>
                </details>
                <details key={demonstracao.titulo} className="rq-aplicacao-demonstracao">
                  <summary>Aplicação</summary>
                  {demonstracao.aplicacao.paragrafos.map((paragrafo) => <p key={paragrafo}>{paragrafo}</p>)}
                  <ul className="rq-aplicacao-referencias" role="list" aria-label="Referências da aplicação">
                    {demonstracao.aplicacao.referencias.map(({ titulo, href }) => (
                      <li key={href}><ExternalLink href={href}>{titulo}</ExternalLink></li>
                    ))}
                  </ul>
                </details>
              </aside>
            )}
            <MontadorCircuito
              circuito={sessao.circuito}
              resultado={sessao.resultado}
              carregado={sessao.carregado}
              editar={(circuito) => setSessao({ circuito, resultado: null, carregado: false })}
              executar={executar}
            />
          </div>
        </div>
      </section>
      <section className="section rq-secao" id="algoritmos" tabIndex={-1} aria-labelledby="algoritmos-titulo">
        <div className="wrap">
          <h2 id="algoritmos-titulo">Demonstrações de algoritmos quânticos</h2>
          <p data-reveal>Carregue um exemplo no simulador para inspecionar as portas e explorar o resultado.</p>
          <div className="rq-cartoes rq-algoritmos">
            {exemplos.map((exemplo) => {
              const { titulo, descricao, categoria, detalhe } = demonstracoes[exemplo]
              return (
                <article key={exemplo} className="rq-cartao" data-reveal>
                  <div className="rq-figura" aria-hidden="true">{figuras[exemplo]}</div>
                  <div className="rq-cartao-corpo">
                    <div className="rq-metadados"><span>{categoria}</span><span>{detalhe}</span></div>
                    <h3>{titulo}</h3>
                    <p>{descricao}</p>
                    {exemplo === 'bb84' && (
                      <label className="rq-bb84-base">
                        Base de Bob
                        <select value={baseDeBob} onChange={(e) => setBaseDeBob(e.currentTarget.value === 'Z' ? 'Z' : 'X')}>
                          <option value="X">X (mesma base)</option>
                          <option value="Z">Z (base diferente)</option>
                        </select>
                      </label>
                    )}
                    <button type="button" className="rq-botao" onClick={() => carregarDemonstracao(exemplo)}>
                      Carregar circuito <Icon name="arrow-right" />
                    </button>
                  </div>
                </article>
              )
            })}
          </div>
        </div>
      </section>
    </>
  )
}
