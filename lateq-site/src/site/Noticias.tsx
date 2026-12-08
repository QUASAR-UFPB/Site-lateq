import { useRef, useState } from 'react'
import { ExternalLink, Icon } from '../components/ExternalLink'

const noticias = [
  {
    titulo: 'Ciquanta detalha plano de acesso a computadores quânticos para empresas',
    href: 'https://paraibabusiness.com.br/ciquanta-abrira-computadores-quanticos-para-empresas-da-paraiba-e-negocia-parcerias-com-bancos/',
    imagem: '/assets/ciquanta-empresas-pb.webp',
    largura: 1200,
    altura: 675,
    alt: 'Fachada do Centro Internacional de Computação e Tecnologias Quânticas (Ciquanta), em João Pessoa',
    veiculo: 'Paraíba Business',
    dataIso: '2026-11-18',
    dataTexto: '18 nov. 2026',
  },
  {
    titulo: 'Equipamentos de dois computadores quânticos chegam a João Pessoa',
    href: 'https://paraiba.pb.gov.br/diretas/secretaria-da-ciencia-tecnologia-inovacao-e-ensino-superior/noticias/lucas-ribeiro-recebe-primeiros-computadores-quanticos-da-america-latina-na-paraiba',
    imagem: '/assets/computador-quantico-pb.jpg',
    largura: 984,
    altura: 738,
    alt: 'Caixas com equipamentos em um contêiner aberto na chegada a João Pessoa',
    veiculo: 'Governo da Paraíba',
    dataIso: '2026-11-16',
    dataTexto: '16 nov. 2026',
  },
]

const videos = [
  {
    id: '85yYdpg7Tec',
    titulo: 'Cultura Quântica',
    href: 'https://www.youtube.com/watch?v=85yYdpg7Tec',
    imagem: '/assets/videos/cultura-quantica.webp',
    duracao: '9 min',
    veiculo: 'LIC · Minidoc',
    dataIso: '2024-12-08',
    dataTexto: '8 dez. 2024',
    resumo:
      'Minidocumentário dirigido por Jane de Almeida e produzido por Cicero Inacio da Silva com entrevistas de pesquisadores brasileiros da área quântica.',
  },
  {
    id: 'tR9rvEtGMro',
    titulo: 'Conversas Quânticas na SNCT 2025',
    href: 'https://www.youtube.com/live/tR9rvEtGMro',
    imagem: '/assets/videos/conversas-quanticas.webp',
    duracao: '36 min',
    veiculo: 'SECITEC João Pessoa · SNCT 2025',
    dataIso: '2025-10-31',
    dataTexto: '31 out. 2025',
    resumo:
      'Mesa gravada em João Pessoa com participação de Leandro Carlos de Souza e Jane de Almeida sobre ciência, cultura e tecnologias quânticas.',
  },
]

type Video = (typeof videos)[number]

export function Noticias() {
  const dialogo = useRef<HTMLDialogElement>(null)
  const ultimoGatilho = useRef<HTMLButtonElement>(null)
  const [videoAtivo, setVideoAtivo] = useState<Video | null>(null)

  function abrirVideo(video: Video, gatilho: HTMLButtonElement) {
    const player = dialogo.current
    if (!player || player.open) return

    ultimoGatilho.current = gatilho
    setVideoAtivo(video)
    player.showModal()
  }

  function fecharVideo() {
    dialogo.current?.close()
  }

  return (
    <section className="section" id="noticias" tabIndex={-1} aria-label="Vídeos e notícias">
      <div className="wrap">
        <section className="grupo-publicacoes" aria-labelledby="videos-titulo">
          <h2 id="videos-titulo">Vídeos</h2>
          <ul className="publicacoes-lista" role="list" aria-labelledby="videos-titulo" data-reveal>
            {videos.map((video) => (
              <li key={video.id}>
                <button
                  type="button"
                  className="publicacao-link video-botao"
                  aria-label={'Assistir ' + video.titulo + ', ' + video.duracao}
                  aria-haspopup="dialog"
                  aria-controls="video-player"
                  onClick={(evento) => abrirVideo(video, evento.currentTarget)}
                >
                  <span className="publicacao-midia">
                    <img src={video.imagem} width="1280" height="720" alt="" loading="lazy" decoding="async" />
                    <span className="video-play" aria-hidden="true"><Icon name="play" /></span>
                    <span className="video-duracao">{video.duracao}</span>
                  </span>
                  <span className="publicacao-fonte">
                    {video.veiculo} · <time dateTime={video.dataIso}>{video.dataTexto}</time>
                  </span>
                  <span className="publicacao-titulo">{video.titulo}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
        <section className="grupo-publicacoes" aria-labelledby="noticias-titulo">
          <h2 id="noticias-titulo">Notícias</h2>
          <ul className="publicacoes-lista" role="list" aria-label="Na imprensa" data-reveal>
            {noticias.map(({ titulo, href, imagem, largura, altura, alt, veiculo, dataIso, dataTexto }) => (
              <li key={href}>
                <ExternalLink className="publicacao-link" href={href} hideIcon>
                  <div className="publicacao-midia">
                    <img src={imagem} width={largura} height={altura} alt={alt} loading="lazy" decoding="async" />
                  </div>
                  <span className="publicacao-fonte">
                    {veiculo} · <time dateTime={dataIso}>{dataTexto}</time>
                  </span>
                  <h3 className="publicacao-titulo">
                    {titulo} <Icon name="arrow-out" />
                  </h3>
                </ExternalLink>
              </li>
            ))}
          </ul>
        </section>
      </div>
      <dialog
        className="video-player"
        id="video-player"
        ref={dialogo}
        aria-labelledby="video-player-titulo"
        onClick={(evento) => { if (evento.target === evento.currentTarget) fecharVideo() }}
        onClose={() => {
          setVideoAtivo(null)
          ultimoGatilho.current?.focus({ preventScroll: true })
        }}
      >
        <div className="video-player-painel">
          <header className="video-player-cabecalho">
            <h3 id="video-player-titulo">{videoAtivo?.titulo}</h3>
            <button type="button" className="video-player-fechar" aria-label="Fechar vídeo" onClick={fecharVideo}>
              <Icon name="close" />
            </button>
          </header>
          {videoAtivo && (
            <>
              <iframe
                src={'https://www.youtube-nocookie.com/embed/' + videoAtivo.id + '?autoplay=1&playsinline=1'}
                title={'Vídeo: ' + videoAtivo.titulo}
                referrerPolicy="strict-origin-when-cross-origin"
                allow="autoplay; encrypted-media; picture-in-picture"
                allowFullScreen
              />
              <span className="publicacao-fonte">
                {videoAtivo.veiculo} · <time dateTime={videoAtivo.dataIso}>{videoAtivo.dataTexto}</time>
              </span>
              <p className="video-resumo">{videoAtivo.resumo}</p>
              <ExternalLink className="video-player-link" href={videoAtivo.href}>Abrir no YouTube</ExternalLink>
            </>
          )}
        </div>
      </dialog>
    </section>
  )
}
