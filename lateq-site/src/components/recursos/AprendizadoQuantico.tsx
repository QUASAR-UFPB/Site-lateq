import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react'
import type { Circuito } from '../../lib/circuito-quantico'
import { ConteudoAula } from './ConteudoAula'
import { cursos, type Aula, type Curso, type Pergunta } from './cursos-quanticos'
import { demonstracoes } from './exemplos-quanticos'

const CHAVE_PROGRESSO = 'quantumlab-learn-progress'
const sinais = ['|ψ⟩', 'H', 'U', '|Φ⁺⟩']
type Progresso = { completed: number[]; last: number }
type Selecao = { curso: Curso; destino: number | 'exercicios' }
export type RoteiroAula = { titulo: string; passos: string[]; voltar: () => void }
const inicio: Progresso = { completed: [], last: 0 }

function lerProgresso(): Record<string, Progresso> {
  try {
    const salvo = JSON.parse(localStorage.getItem(CHAVE_PROGRESSO) ?? '{}')
    return Object.fromEntries(cursos.map(({ id, aulas }) => {
      const dados = salvo?.[id]
      const valido = (indice: unknown) =>
        typeof indice === 'number' && Number.isInteger(indice) && indice >= 0 && indice < aulas.length
      return [id, {
        completed: Array.isArray(dados?.completed) ? [...new Set<number>(dados.completed.filter(valido))] : [],
        last: valido(dados?.last) ? dados.last : 0,
      }]
    }))
  } catch {
    return {}
  }
}

function Questoes({ perguntas }: { perguntas: Pergunta[] }) {
  const nome = useId()
  const [respostas, setRespostas] = useState<Record<number, number>>({})
  const [corrigido, setCorrigido] = useState(false)
  const acertos = perguntas.filter(({ correta }, i) => respostas[i] === correta).length

  return (
    <form className="rq-quiz" onSubmit={(e) => { e.preventDefault(); setCorrigido(true) }}>
      {perguntas.map(({ enunciado, opcoes, correta, explicacao }, i) => (
        <fieldset key={enunciado}>
          <legend>{enunciado}</legend>
          {opcoes.map((opcao, j) => {
            const feedback = corrigido && (correta === j ? 'Resposta correta' : respostas[i] === j && 'Resposta incorreta')
            return (
              <label key={opcao} data-resposta={feedback || undefined}>
                <input
                  type="radio"
                  name={nome + '-' + i}
                  checked={respostas[i] === j}
                  onChange={() => {
                    setRespostas((atuais) => ({ ...atuais, [i]: j }))
                    setCorrigido(false)
                  }}
                />
                <span>{opcao}</span>
                {feedback && <small>{feedback}</small>}
              </label>
            )
          })}
          {corrigido && <p className="rq-quiz-explicacao">{explicacao}</p>}
        </fieldset>
      ))}
      <div className="rq-botoes">
        <button type="submit" className="rq-botao rq-botao-primario">Conferir respostas</button>
        <span role="status">{corrigido ? acertos + ' de ' + perguntas.length + ' respostas corretas' : ''}</span>
      </div>
    </form>
  )
}

function PraticaAula({ pratica, dica, passos, testar }: {
  pratica: NonNullable<Aula['pratica']>
  dica?: string
  passos?: string[]
  testar: (circuito: Circuito, passos?: string[]) => void
}) {
  return (
    <div className={passos ? 'rq-aula-pratica rq-aula-pratica-guiada' : 'rq-aula-pratica'}>
      {passos && (
        <>
          <h5>Prática no simulador</h5>
          <ol>{passos.map((passo) => <li key={passo}>{passo}</li>)}</ol>
        </>
      )}
      {dica && <p>{dica}</p>}
      <button type="button" className="rq-botao" onClick={() => {
        testar(typeof pratica === 'string' ? demonstracoes[pratica].circuito() : pratica, passos)
      }}>
        Testar no simulador
      </button>
    </div>
  )
}

export function AprendizadoQuantico({ carregar }: { carregar: (circuito: Circuito, roteiro?: RoteiroAula) => void }) {
  const [progresso, setProgresso] = useState(lerProgresso)
  const [selecao, setSelecao] = useState<Selecao | null>(null)
  const [indiceAberto, setIndiceAberto] = useState(true)
  const dialogo = useRef<HTMLDialogElement>(null)
  const corpo = useRef<HTMLDivElement>(null)
  const texto = useRef<HTMLElement>(null)
  const titulo = useRef<HTMLHeadingElement>(null)

  useEffect(() => {
    try {
      localStorage.setItem(CHAVE_PROGRESSO, JSON.stringify(progresso))
    } catch {
      // O conteúdo pode ser usado com o armazenamento indisponível.
    }
  }, [progresso])

  useLayoutEffect(() => {
    const modal = dialogo.current
    if (!selecao || !modal) return
    if (!modal.open) modal.showModal()
    if (corpo.current) corpo.current.scrollTop = 0
    if (texto.current) texto.current.scrollTop = 0
    titulo.current?.focus({ preventScroll: true })
  }, [selecao])

  const fechar = () => dialogo.current?.close()
  const curso = selecao?.curso
  const destino = selecao?.destino
  const indice = typeof destino === 'number' ? destino : null
  const aula = indice === null ? undefined : curso?.aulas[indice]
  const nosExercicios = destino === 'exercicios'
  const atual = (curso && progresso[curso.id]) || inicio

  function abrirAula(cursoNovo: Curso, destino: number) {
    if (destino < 0 || destino >= cursoNovo.aulas.length) return
    setSelecao({ curso: cursoNovo, destino })
    setProgresso((existente) => ({
      ...existente,
      [cursoNovo.id]: { completed: existente[cursoNovo.id]?.completed ?? [], last: destino },
    }))
  }

  function abrirExercicios(cursoAtual: Curso) {
    setSelecao({ curso: cursoAtual, destino: 'exercicios' })
  }

  function concluir(cursoAtual: Curso, indiceAtual: number) {
    const completed = atual.completed.includes(indiceAtual) ? atual.completed : [...atual.completed, indiceAtual]
    const proxima = indiceAtual + 1 < cursoAtual.aulas.length
      ? indiceAtual + 1
      : cursoAtual.aulas.findIndex((_, i) => !completed.includes(i))
    setProgresso((existente) => ({
      ...existente, [cursoAtual.id]: { completed, last: proxima < 0 ? indiceAtual : proxima },
    }))
    if (proxima >= 0) setSelecao({ curso: cursoAtual, destino: proxima })
    else if (cursoAtual.exercicios) abrirExercicios(cursoAtual)
    else fechar()
  }

  return (
    <>
      <div className="rq-cartoes rq-cursos">
        {cursos.map((item, i) => {
          const dados = progresso[item.id] ?? inicio
          const feitas = dados.completed.length
          const acao = feitas === item.aulas.length ? 'Revisar minicurso' : feitas || dados.last ? 'Continuar minicurso' : 'Iniciar minicurso'
          return (
            <article className="rq-cartao rq-curso" data-reveal key={item.id}>
              <span className="rq-curso-sinal" aria-hidden="true">{sinais[i]}</span>
              <h3>{item.titulo}</h3>
              <p>{item.descricao}</p>
              <div className="rq-metadados"><span>{item.aulas.length} aulas</span></div>
              <div className="rq-progresso-curso">
                <progress aria-label={'Progresso em ' + item.titulo} max={item.aulas.length} value={feitas} />
                <span>{feitas}/{item.aulas.length} concluídas</span>
              </div>
              <button type="button" className="rq-botao" onClick={() => abrirAula(item, dados.last)}>
                {acao}
              </button>
            </article>
          )
        })}
      </div>
      <dialog
        ref={dialogo}
        className="rq-aulas"
        aria-labelledby="rq-curso-titulo"
        onClose={() => setSelecao(null)}
        onClick={(e) => { if (e.target === e.currentTarget) fechar() }}
      >
        {curso && (
          <div className="rq-aulas-painel">
            <header className="rq-aulas-cabecalho">
              <button
                type="button"
                className="rq-botao rq-alternar-indice"
                aria-label={indiceAberto ? 'Recolher índice' : 'Abrir índice'}
                aria-controls="rq-indice-aulas"
                aria-expanded={indiceAberto}
                title={indiceAberto ? 'Recolher índice' : 'Abrir índice'}
                onClick={() => setIndiceAberto((aberto) => !aberto)}
              >
                <span className="rq-icone-indice" aria-hidden="true" />
              </button>
              <div>
                <h3 id="rq-curso-titulo">{curso.titulo}</h3>
                <span>{atual.completed.length} de {curso.aulas.length} aulas concluídas</span>
              </div>
              <button type="button" className="rq-botao rq-fechar-aulas" aria-label="Fechar minicurso" onClick={fechar}>×</button>
            </header>
            <div className="rq-aulas-corpo" ref={corpo} data-indice-aberto={indiceAberto}>
              <div className="rq-indice-painel">
                <nav
                  id="rq-indice-aulas"
                  className="rq-indice"
                  aria-label={curso.exercicios ? 'Aulas e exercícios do minicurso' : 'Aulas do minicurso'}
                  inert={!indiceAberto}
                >
                  <ol>
                    {curso.aulas.map(({ titulo: nome }, i) => (
                      <li key={nome}>
                        <button
                          type="button"
                          aria-current={i === indice ? 'step' : undefined}
                          onClick={() => abrirAula(curso, i)}
                        >
                          <span className="rq-indice-numero" aria-hidden="true">{atual.completed.includes(i) ? '✓' : i + 1}</span>
                          {nome}
                        </button>
                      </li>
                    ))}
                    {curso.exercicios && (
                      <li className="rq-indice-exercicios">
                        <button
                          type="button"
                          aria-current={nosExercicios ? 'step' : undefined}
                          onClick={() => abrirExercicios(curso)}
                        >
                          Exercícios
                        </button>
                      </li>
                    )}
                  </ol>
                </nav>
              </div>
              <label className="rq-indice-movel">
                {curso.exercicios ? 'Aulas e exercícios' : 'Aula'}
                <select value={destino} onChange={(e) => {
                  const valor = e.currentTarget.value
                  if (valor === 'exercicios') abrirExercicios(curso)
                  else abrirAula(curso, Number(valor))
                }}>
                  {curso.aulas.map(({ titulo: nome }, i) => <option key={nome} value={i}>{i + 1}. {nome}</option>)}
                  {curso.exercicios && <option value="exercicios">Exercícios</option>}
                </select>
              </label>
              {aula && indice !== null && (
                <article className={aula.passosPratica ? 'rq-aula-texto rq-aula-guiada' : 'rq-aula-texto'} ref={texto}>
                  <span className="rq-contagem-aula">Aula {indice + 1} de {curso.aulas.length}</span>
                  <h4 ref={titulo} tabIndex={-1}>{aula.titulo}</h4>
                  <ConteudoAula trechos={aula.texto} />
                  <p className="rq-resumo-aula">{aula.resumo}</p>
                  {aula.pratica && (
                    <PraticaAula
                      pratica={aula.pratica}
                      dica={aula.dica}
                      passos={aula.passosPratica}
                      testar={(circuito, passos) => {
                        fechar()
                        carregar(circuito, passos && { titulo: aula.titulo, passos, voltar: () => abrirAula(curso, indice) })
                      }}
                    />
                  )}
                </article>
              )}
              {curso.exercicios && (
                <section
                  className="rq-painel-exercicios"
                  ref={nosExercicios ? texto : undefined}
                  aria-labelledby="rq-exercicios-titulo"
                  hidden={!nosExercicios}
                >
                  <div className="rq-exercicios-corpo">
                    <h4 id="rq-exercicios-titulo" ref={nosExercicios ? titulo : undefined} tabIndex={-1}>
                      Exercícios do minicurso
                    </h4>
                    <p>Resolva as questões na ordem das aulas. Ao conferir as respostas, leia a explicação de cada questão.</p>
                    <Questoes key={curso.id} perguntas={curso.exercicios} />
                  </div>
                </section>
              )}
            </div>
            {indice !== null && (
              <footer className="rq-aulas-rodape">
                <button type="button" className="rq-botao" disabled={indice === 0} onClick={() => abrirAula(curso, indice - 1)}>
                  Anterior
                </button>
                <button type="button" className="rq-botao rq-botao-primario" onClick={() => concluir(curso, indice)}>
                  {indice === curso.aulas.length - 1 ? 'Concluir aula' : 'Concluir e avançar'}
                </button>
              </footer>
            )}
          </div>
        )}
      </dialog>
    </>
  )
}
