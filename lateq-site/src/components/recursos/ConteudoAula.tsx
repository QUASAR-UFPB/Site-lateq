import type { Trecho, VisualAula } from './cursos-quanticos'

function VisualDaAula({ visual }: { visual: VisualAula }) {
  return (
    <figure className="rq-visual-aula">
      <figcaption>{visual.legenda}</figcaption>
      {visual.tipo === 'etapas' && (
        <ol className="rq-visual-etapas">
          {visual.etapas.map(({ simbolo, titulo, descricao }) => (
            <li key={titulo}>
              <span className="rq-visual-simbolo" aria-hidden="true">
                {typeof simbolo === 'string' ? simbolo : <span className="rq-medidor" />}
              </span>
              <strong>{titulo}</strong>
              <span>{descricao}</span>
            </li>
          ))}
        </ol>
      )}
      {visual.tipo === 'tabela' && (
        <table className="rq-visual-tabela">
          <thead>
            <tr>{visual.colunas.map((coluna) => <th key={coluna} scope="col">{coluna}</th>)}</tr>
          </thead>
          <tbody>
            {visual.linhas.map(([cabecalho, ...celulas]) => (
              <tr key={cabecalho}>
                <th scope="row">{cabecalho}</th>
                {celulas.map((celula, i) => <td key={i}>{celula}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {visual.tipo === 'probabilidades' && (
        <div className="rq-visual-probabilidades">
          {visual.valores.map(({ estado, amplitude, percentual }) => (
            <div key={estado}>
              <code>{estado}</code>
              <span>Amplitude {amplitude}</span>
              <div className="rq-probabilidade">
                <meter value={percentual} min={0} max={100} aria-label={'Probabilidade de ' + estado} />
                <strong>{percentual}%</strong>
              </div>
            </div>
          ))}
        </div>
      )}
      {visual.tipo === 'bloch' && (
        <div className="rq-visual-bloch">
          <div className="rq-bloch-corte" aria-hidden="true">
            <span className="rq-bloch-corte-norte">|0⟩</span>
            <span className="rq-bloch-corte-sul">|1⟩</span>
            <span className="rq-bloch-corte-equador">|+⟩</span>
            <span className="rq-bloch-corte-vetor" />
          </div>
          <dl>
            <div><dt>Rotação em Y</dt><dd>60°</dd></div>
            <div><dt>Medir 0</dt><dd>75%</dd></div>
            <div><dt>Medir 1</dt><dd>25%</dd></div>
          </dl>
        </div>
      )}
    </figure>
  )
}

export function ConteudoAula({ trechos }: { trechos: Trecho[] }) {
  return trechos.map((trecho, i) => {
    if (typeof trecho === 'string') return <p key={i}>{trecho}</p>
    if ('formula' in trecho) return <div key={i} className="rq-formula">{trecho.formula}</div>
    if ('subtitulo' in trecho) return <h5 key={i}>{trecho.subtitulo}</h5>
    if ('visual' in trecho) return <VisualDaAula key={i} visual={trecho.visual} />
    return <ul key={i}>{trecho.lista.map((item) => <li key={item}>{item}</li>)}</ul>
  })
}
