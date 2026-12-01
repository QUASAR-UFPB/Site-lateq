import type { MouseEvent } from 'react'
import { ExternalLink, Icon } from '../components/ExternalLink'
import { Logo } from '../components/Logo'
import { GaleriaMembros } from '../components/GaleriaMembros'
import { Professores } from '../components/Professores'
import { RamificacoesHero } from '../components/RamificacoesHero'
import { RecursosQuanticos } from '../components/recursos/RecursosQuanticos'
import { useScrollMotion } from './useScrollMotion'

const exibirMembros = false

const menu = [
  { id: 'sobre', rotulo: 'Sobre' },
  { id: 'professores', rotulo: 'Professores' },
  { id: 'membros', rotulo: 'Membros' },
  { id: 'aprendizado', rotulo: 'Aprendizado' },
  { id: 'recursos', rotulo: 'Simulador' },
  { id: 'algoritmos', rotulo: 'Algoritmos' },
  { id: 'noticias', rotulo: 'Notícias' },
  { id: 'contato', rotulo: 'Contato' },
  { id: 'parceiros', rotulo: 'Parceiros' },
].filter(({ id }) => exibirMembros || id !== 'membros')
const idsSecoes = menu.map((m) => m.id)

const parceiros = [
  {
    nome: 'Universidade Federal da Paraíba (UFPB)',
    href: 'https://www.ufpb.br/',
    logo: 'logo-ufpb.png',
    largura: 34,
    altura: 40,
  },
  {
    nome: 'Núcleo LAVID',
    href: 'https://www.ci.ufpb.br/lavid/',
    logo: 'logo-lavid.png',
    largura: 54,
    altura: 36,
  },
  {
    nome: 'Centro de Informática (CI)',
    href: 'https://www.ci.ufpb.br/',
    logo: 'logo-ci.png',
    largura: 32,
    altura: 32,
  },
  {
    nome: 'Quasar',
    href: 'https://www.instagram.com/ufpbquantum',
    logo: 'logo-quasar-branco.png',
    largura: 46,
    altura: 43,
  },
]

export function Site() {
  const { raiz, ativa, irPara } = useScrollMotion(idsSecoes)

  const ir = (id: string) => (e: MouseEvent<HTMLAnchorElement>) => {
    e.preventDefault()
    irPara(id)
  }

  return (
    <div className="site" data-fundo="atual" ref={raiz}>
      <a className="skip" href="#conteudo" onClick={ir('conteudo')}>
        Pular para o conteúdo
      </a>

      <header className="topbar">
        <div className="topbar-inner">
          <a className="brand" href="#inicio" onClick={ir('inicio')} aria-label="LATEQ, voltar ao início">
            <Logo className="lateq--topo" />
          </a>
          <nav className="menu" aria-label="Menu principal">
            {menu.map((m) => (
              <a
                key={m.id}
                href={`#${m.id}`}
                onClick={ir(m.id)}
                aria-current={ativa === m.id ? 'true' : undefined}
              >
                {m.rotulo}
              </a>
            ))}
          </nav>
        </div>
      </header>

      <div id="smooth-wrapper">
        <div id="smooth-content">
          <main id="conteudo" tabIndex={-1}>
            <section
              className="hero sem-arte fundo-quantico"
              id="inicio"
              tabIndex={-1}
              aria-labelledby="titulo"
            >
              <RamificacoesHero />
              <div className="hero-copy">
                <h1 id="titulo" data-intro>
                  <Logo className="lateq--hero" />
                </h1>
                <div className="actions" data-intro>
                  <a className="pill" href="#sobre" onClick={ir('sobre')}>
                    Conhecer o laboratório <Icon name="arrow-down" />
                  </a>
                </div>
              </div>
            </section>

            <section className="section section--ampla" id="sobre" tabIndex={-1} aria-labelledby="sobre-titulo">
              <div className="wrap">
                <h2 id="sobre-titulo">
                  Sobre o LATEQ
                </h2>
                <p data-reveal>
                  O Laboratório de Tecnologias Quânticas (LATEQ) integra o Núcleo LAVID do Centro de Informática
                  da Universidade Federal da Paraíba (UFPB). Realiza pesquisas fundamentais e aplicadas em
                  computação e informação quântica.
                </p>
                <p data-reveal>
                  O laboratório reúne diferentes áreas do conhecimento, contribui para a formação de estudantes
                  de graduação e pós-graduação e busca parcerias com instituições de pesquisa, empresas e órgãos
                  públicos para desenvolver aplicações de interesse da sociedade.
                </p>
              </div>
            </section>

            <Professores />

            {exibirMembros && (
              <section className="section band" id="membros" tabIndex={-1} aria-labelledby="membros-titulo">
                <div className="membros-aurora" aria-hidden="true" />
                <div className="onda-membros" aria-hidden="true" />
                <div className="wrap">
                  <h2 id="membros-titulo">Membros</h2>
                  <GaleriaMembros />
                </div>
              </section>
            )}

            <RecursosQuanticos
              irAoSimulador={() => irPara('recursos', 'bancada-simulador')}
              irAoAprendizado={() => irPara('aprendizado')}
            />

            <section className="section" id="noticias" tabIndex={-1} aria-labelledby="noticias-titulo">
              <div className="wrap">
                <h2 id="noticias-titulo">
                  Notícias
                </h2>
                <div className="noticias-lista">
                  <article className="noticia" data-reveal>
                    <ExternalLink
                      className="noticia-link"
                      href="https://paraiba.pb.gov.br/diretas/secretaria-da-ciencia-tecnologia-inovacao-e-ensino-superior/noticias/lucas-ribeiro-recebe-primeiros-computadores-quanticos-da-america-latina-na-paraiba"
                      hideIcon
                    >
                      <img
                        src="/assets/computador-quantico-pb.jpg"
                        width="984"
                        height="738"
                        alt="Caixas com equipamentos em um contêiner aberto na chegada a João Pessoa"
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="noticia-fonte">
                        Governo da Paraíba · <time dateTime="2026-11-16">16 nov. 2026</time>
                      </span>
                      <h3 className="noticia-titulo">
                        Equipamentos de dois computadores quânticos chegam a João Pessoa <Icon name="arrow-out" />
                      </h3>
                    </ExternalLink>
                  </article>
                  <article className="noticia" data-reveal>
                    <ExternalLink
                      className="noticia-link"
                      href="https://paraibabusiness.com.br/ciquanta-abrira-computadores-quanticos-para-empresas-da-paraiba-e-negocia-parcerias-com-bancos/"
                      hideIcon
                    >
                      <img
                        src="/assets/ciquanta-empresas-pb.webp"
                        width="1200"
                        height="675"
                        alt="Fachada do Centro Internacional de Computação e Tecnologias Quânticas (Ciquanta), em João Pessoa"
                        loading="lazy"
                        decoding="async"
                      />
                      <span className="noticia-fonte">
                        Paraíba Business · <time dateTime="2026-11-18">18 nov. 2026</time>
                      </span>
                      <h3 className="noticia-titulo">
                        Ciquanta detalha plano de acesso a computadores quânticos para empresas{' '}
                        <Icon name="arrow-out" />
                      </h3>
                    </ExternalLink>
                  </article>
                </div>
              </div>
            </section>
          </main>

          <footer className="footer fundo-quantico" id="parceiros" tabIndex={-1}>
            <RamificacoesHero mostrarMolecula={false} />
            <div className="wrap footer-inner">
              <Logo className="lateq--rodape" />
              <div className="footer-contato" id="contato" tabIndex={-1} role="group" aria-labelledby="contato-titulo">
                <h2 className="footer-titulo" id="contato-titulo">Fale com o LATEQ</h2>
                <address>
                  <span>E-mail da coordenação</span>
                  <a href="mailto:leandro@ci.ufpb.br">leandro@ci.ufpb.br</a>
                </address>
              </div>
              <div className="footer-parceiros">
                <h2 className="footer-titulo" id="parceiros-titulo">Parceiros</h2>
                <ul role="list" aria-labelledby="parceiros-titulo">
                  {parceiros.map(({ nome, href, logo, largura, altura }) => (
                    <li key={href}>
                      <ExternalLink href={href}>
                        <img src={'/assets/' + logo} width={largura} height={altura} alt="" loading="lazy" decoding="async" />
                        <span>{nome}</span>
                      </ExternalLink>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </footer>
        </div>
      </div>
    </div>
  )
}
