import { ExternalLink } from './ExternalLink'
import { RamificacoesHero } from './RamificacoesHero'

interface PerfilProfessor {
  nome: string
  funcao: string
  afiliacao?: string
  foto: string
  largura: number
  altura: number
  recorte?: string
  lattes?: string
}

const professores: PerfilProfessor[] = [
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

const pesquisadoresAssociados: PerfilProfessor[] = [
  {
    nome: 'Jane de Almeida, Ph.D.',
    funcao: 'Pesquisadora associada',
    afiliacao: 'Professora Associada da PUC-SP e Unicamp',
    foto: 'jane.jpg',
    largura: 600,
    altura: 750,
    recorte: 'centralizado',
    lattes: 'https://busca-cv-lattes.cnpq.br/curriculo/8328548533414301',
  },
  {
    nome: 'Cicero Inacio da Silva, Ph.D.',
    funcao: 'Pesquisador associado',
    afiliacao: 'Professor Associado da Escola Paulista de Medicina/Unifesp',
    foto: 'cicero.jpg',
    largura: 600,
    altura: 750,
    recorte: 'topo',
    lattes: 'https://busca-cv-lattes.cnpq.br/curriculo/3383998229403423',
  },
]

function CartaoProfessor({ perfil, nivelTitulo }: { perfil: PerfilProfessor; nivelTitulo: 'h3' | 'h4' }) {
  const { nome, funcao, afiliacao, foto, largura, altura, recorte, lattes } = perfil
  const Titulo = nivelTitulo

  return (
    <li className="professor fundo-quantico" data-coordenacao={funcao === 'Coordenador' || funcao === 'Vice-coordenador' || undefined}>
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
        <Titulo>{nome}</Titulo>
        {afiliacao && <p className="professor-afiliacao">{afiliacao}</p>}
        {lattes
          ? <ExternalLink href={lattes} className="professor-lattes">Currículo Lattes</ExternalLink>
          : <span className="professor-lattes">Currículo Lattes em breve</span>}
      </div>
    </li>
  )
}

export function Professores() {
  return (
    <section className="section professores" id="professores" tabIndex={-1} aria-labelledby="professores-titulo">
      <RamificacoesHero mostrarMolecula={false} />
      <div className="wrap">
        <h2 id="professores-titulo">Professores</h2>
        <ul className="professores-lista" role="list" aria-labelledby="professores-titulo">
          {professores.map((perfil) => (
            <CartaoProfessor key={perfil.nome} perfil={perfil} nivelTitulo="h3" />
          ))}
        </ul>
        <div className="professores-associados" data-reveal>
          <h3 id="associados-titulo" className="professores-subtitulo">Pesquisadores associados</h3>
          <p className="professores-area">Linha de pesquisa em cultura e informação quântica.</p>
          <ul className="professores-lista professores-lista--associados" role="list" aria-labelledby="associados-titulo">
            {pesquisadoresAssociados.map((perfil) => (
              <CartaoProfessor key={perfil.nome} perfil={perfil} nivelTitulo="h4" />
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
