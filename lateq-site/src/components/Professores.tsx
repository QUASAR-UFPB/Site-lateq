import { ExternalLink } from './ExternalLink'
import { RamificacoesHero } from './RamificacoesHero'

const professores = [
  {
    nome: 'Leandro Carlos de Souza',
    funcao: 'Coordenador',
    foto: 'leandro.jpeg',
    largura: 569,
    altura: 570,
    recorte: 'aproximado',
    lattes: 'https://busca-cv-lattes.cnpq.br/curriculo/7894153744845649',
  },
  {
    nome: 'Daniel Faustino Lacerda de Souza',
    funcao: 'Vice-coordenador',
    foto: 'daniel-retrato.png',
    largura: 500,
    altura: 625,
    recorte: 'centralizado',
    lattes: 'https://busca-cv-lattes.cnpq.br/curriculo/7175882793842898',
  },
  {
    nome: 'Derzu Omaia',
    funcao: 'Colaborador',
    foto: 'derzu.jpeg',
    largura: 640,
    altura: 640,
    lattes: 'https://busca-cv-lattes.cnpq.br/curriculo/9344107485273463',
  },
  {
    nome: 'Guido Lemos de Souza Filho',
    funcao: 'Colaborador',
    foto: 'guido.png',
    largura: 581,
    altura: 566,
    lattes: 'https://busca-cv-lattes.cnpq.br/curriculo/6614550860293610',
  },
  {
    nome: 'Lincoln David Nery e Silva',
    funcao: 'Colaborador',
    foto: 'lincoln.jpeg',
    largura: 500,
    altura: 625,
    lattes: 'https://busca-cv-lattes.cnpq.br/curriculo/0721450925602821',
  },
]

export function Professores() {
  return (
    <section className="section professores" id="professores" tabIndex={-1} aria-labelledby="professores-titulo">
      <RamificacoesHero mostrarMolecula={false} />
      <div className="wrap">
        <h2 id="professores-titulo">Professores</h2>
        <ul className="professores-lista" role="list">
          {professores.map(({ nome, funcao, foto, largura, altura, recorte, lattes }) => (
            <li className="professor fundo-quantico" data-coordenacao={funcao !== 'Colaborador' || undefined} key={nome}>
              <RamificacoesHero mostrarMolecula={false} areaPorParticula={5500} />
              <div className="professor-foto" data-recorte={recorte}>
                <img
                  src={'/assets/professores/' + foto}
                  alt={'Retrato de ' + nome}
                  width={largura}
                  height={altura}
                  loading="lazy"
                  decoding="async"
                />
              </div>
              <div className="professor-corpo">
                <p className="professor-funcao">{funcao}</p>
                <h3>{nome}</h3>
                {lattes
                  ? <ExternalLink href={lattes} className="professor-lattes">Currículo Lattes</ExternalLink>
                  : <span className="professor-lattes">Currículo Lattes em breve</span>}
              </div>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}
