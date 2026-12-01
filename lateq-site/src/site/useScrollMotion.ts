import { useRef, useState } from 'react'
import { useGSAP } from '@gsap/react'
import { gsap } from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { ScrollSmoother } from 'gsap/ScrollSmoother'
import { ScrollToPlugin } from 'gsap/ScrollToPlugin'
import { SplitText } from 'gsap/SplitText'

gsap.registerPlugin(useGSAP, ScrollTrigger, ScrollSmoother, ScrollToPlugin, SplitText)

const movimentoReduzido = '(prefers-reduced-motion: reduce)'

function alturaTopo() {
  return document.querySelector<HTMLElement>('.topbar')?.getBoundingClientRect().height ?? 76
}

function topoNoLayout(el: HTMLElement) {
  let topo = 0
  for (let atual: HTMLElement | null = el; atual && atual.id !== 'smooth-content'; atual = atual.offsetParent as HTMLElement | null) {
    topo += atual.offsetTop
  }
  return topo
}

function destinoComMargem(alvo: HTMLElement) {
  const margem = Number.parseFloat(getComputedStyle(alvo).scrollMarginTop)
  const deslocamento = Number.isNaN(margem) ? alturaTopo() : margem
  return Math.max(0, Math.min(topoNoLayout(alvo) - deslocamento, ScrollTrigger.maxScroll(window)))
}

export function useScrollMotion(secoes: string[]) {
  const raiz = useRef<HTMLDivElement>(null)
  const smoother = useRef<ScrollSmoother | null>(null)
  const focoProgramatico = useRef(false)
  const selecaoDoMenu = useRef<{ posicao: number | null } | null>(null)
  const [ativa, setAtiva] = useState<string | null>(null)

  const { contextSafe } = useGSAP(() => {
    const el = raiz.current
    if (!el) return

    const topo = el.querySelector<HTMLElement>('.topbar')
    const conteudo = el.querySelector<HTMLElement>('#smooth-content')
    const barra = topo?.querySelector<HTMLElement>('.topbar-inner')
    const secoesTransparentes = el.querySelectorAll<HTMLElement>('#inicio, #membros, #aprendizado')
    const inicio = el.querySelector<HTMLElement>('#inicio')
    const ondaMembros = el.querySelector<HTMLElement>('.onda-membros')
    let alturaOndaInicial = 0
    const atualizarFundoTopo = () => {
      if (!topo || !barra) return
      const { top: linhaTopo, bottom: baseTopo } = barra.getBoundingClientRect()
      const linhaTexto = (linhaTopo + baseTopo) / 2
      let fundo = ''
      let textoClaro = false
      for (const secao of secoesTransparentes) {
        const { top, bottom } = secao.getBoundingClientRect()
        if (top <= linhaTopo && linhaTopo < bottom) fundo = secao.id
        if (linhaTexto < top || linhaTexto >= bottom) continue

        const inicioDaCor = top + (secao.id === 'membros' ? (ondaMembros?.offsetHeight ?? 0) / 2 : 0)
        const fimDaCor = bottom - (secao.id === 'inicio' ? alturaOndaInicial / 2 : 0)
        textoClaro = inicioDaCor <= linhaTexto && linhaTexto < fimDaCor
      }
      if (!fundo) topo.removeAttribute('data-sobre-fundo')
      else if (topo.dataset.sobreFundo !== fundo) topo.dataset.sobreFundo = fundo
      topo.toggleAttribute('data-texto-claro', textoClaro)
    }
    const medirTopo = () => {
      if (inicio && barra?.offsetHeight) {
        alturaOndaInicial = Number.parseFloat(getComputedStyle(inicio, '::after').height) || 0
      }
      const margem = `${Math.round(alturaTopo())}px`
      if (el.style.getPropertyValue('--offset') === margem) return false
      el.style.setProperty('--offset', margem)
      return true
    }
    medirTopo()

    smoother.current = ScrollSmoother.create({
      wrapper: '#smooth-wrapper',
      content: '#smooth-content',
      smooth: window.matchMedia(movimentoReduzido).matches ? 0 : 0.45,
      effects: true,
      onFocusIn: () => (focoProgramatico.current ? false : undefined),
      onUpdate: atualizarFundoTopo,
    })
    atualizarFundoTopo()
    const atualizarTopoNaRolagemNativa = () => {
      if (!smoother.current?.smooth()) atualizarFundoTopo()
    }
    window.addEventListener('scroll', atualizarTopoNaRolagemNativa, { passive: true })

    const alvos = secoes
      .map((id) => el.querySelector<HTMLElement>(`#${id}`))
      .filter((alvo) => alvo !== null)
      .reverse()
    let posicoes: { id: string; inicio: number }[] = []
    const atualizarSecao = () => {
      const y = window.scrollY
      const selecao = selecaoDoMenu.current
      // Âncoras próximas ao fim da página podem chegar à mesma posição de rolagem.
      if (selecao && (selecao.posicao === null || Math.abs(y - selecao.posicao) < 2)) return

      selecaoDoMenu.current = null
      const linha = y + window.innerHeight * 0.45
      setAtiva(posicoes.find(({ inicio }) => inicio <= linha)?.id ?? null)
    }
    ScrollTrigger.create({
      start: 0,
      end: 'max',
      onUpdate: atualizarSecao,
      onRefresh: () => {
        posicoes = alvos.map((alvo) => ({ id: alvo.id, inicio: topoNoLayout(alvo) }))
        atualizarFundoTopo()
        atualizarSecao()
      },
    })

    const media = gsap.matchMedia()
    media.add({ all: 'all', movimentoReduzido }, ({ conditions }) => {
      const reduzirMovimento = conditions?.movimentoReduzido
      el.querySelectorAll<HTMLElement>('.section > .wrap > h2').forEach((titulo) => {
        const { chars } = SplitText.create(titulo, { type: 'words,chars', tag: 'span' })

        gsap.timeline({
          scrollTrigger: {
            trigger: titulo,
            start: 'clamp(top 88%)',
            end: 'clamp(top 58%)',
            scrub: reduzirMovimento ? true : 0.3,
          },
        })
          .fromTo(titulo, { '--progresso-risco': 0 }, {
            '--progresso-risco': 1,
            duration: 1,
            ease: 'none',
          })
          .fromTo(chars, { opacity: 0, yPercent: reduzirMovimento ? 0 : 24 }, {
            opacity: 1,
            yPercent: 0,
            duration: 0.36,
            ease: 'power2.out',
            stagger: { amount: 0.54 },
          }, 0.1)
      })
    })

    media.add('(prefers-reduced-motion: no-preference)', () => {
      el.querySelectorAll<HTMLElement>('[data-reveal]').forEach((elemento) => {
        gsap.from(elemento, {
          opacity: 0,
          y: 40,
          duration: 0.6,
          scrollTrigger: {
            trigger: elemento,
            start: 'top 80%',
            once: true,
          },
        })
      })

      gsap.from('[data-intro]', { y: 32, opacity: 0, duration: 0.9, ease: 'power3.out', stagger: 0.1, delay: 0.1 })
    })

    let alturaConteudo = conteudo?.offsetHeight
    let quadroLayout: number | null = null
    const observador = typeof ResizeObserver === 'function' ? new ResizeObserver(() => {
      if (quadroLayout !== null) return
      quadroLayout = requestAnimationFrame(() => {
        quadroLayout = null
        const topoMudou = medirTopo()
        const novaAltura = conteudo?.offsetHeight
        if (!topoMudou && novaAltura === alturaConteudo) return
        alturaConteudo = novaAltura
        ScrollTrigger.refresh()
      })
    }) : null
    if (topo) observador?.observe(topo)
    if (conteudo) observador?.observe(conteudo)

    const limparHover: (() => void)[] = []
    el.querySelectorAll<HTMLAnchorElement>('.noticia-link').forEach((link) => {
      const imagem = link.querySelector('img')
      if (!imagem) return
      const entrar = () => {
        gsap.to(imagem, { scale: 1.04, duration: 0.35, ease: 'power2.out', overwrite: 'auto' })
      }
      const sair = () => {
        gsap.to(imagem, { scale: 1, duration: 0.35, ease: 'power2.out', overwrite: 'auto' })
      }
      link.addEventListener('mouseenter', entrar)
      link.addEventListener('mouseleave', sair)
      limparHover.push(() => {
        link.removeEventListener('mouseenter', entrar)
        link.removeEventListener('mouseleave', sair)
      })
    })

    const ancoraInicial = document.getElementById(window.location.hash.slice(1))
    const irAncoraInicial = ancoraInicial && el.contains(ancoraInicial)
      ? requestAnimationFrame(() => {
        const destino = destinoComMargem(ancoraInicial)
        selecaoDoMenu.current = { posicao: null }
        smoother.current?.scrollTop(destino)
        atualizarFundoTopo()
        selecaoDoMenu.current.posicao = destino
        setAtiva(ancoraInicial.id)
      })
      : null

    return () => {
      if (irAncoraInicial !== null) cancelAnimationFrame(irAncoraInicial)
      if (quadroLayout !== null) cancelAnimationFrame(quadroLayout)
      limparHover.forEach((fn) => fn())
      observador?.disconnect()
      window.removeEventListener('scroll', atualizarTopoNaRolagemNativa)
      topo?.removeAttribute('data-sobre-fundo')
      topo?.removeAttribute('data-texto-claro')
      selecaoDoMenu.current = null
      smoother.current = null
    }
  }, { scope: raiz, dependencies: [secoes], revertOnUpdate: true })

  const irPara = (id: string, idDestino?: string) => {
    const alvo = document.getElementById(id)
    if (!alvo) return
    const pontoDeRolagem = idDestino ? document.getElementById(idDestino) ?? alvo : alvo
    setAtiva(id)
    const focar = () => {
      focoProgramatico.current = true
      alvo.focus({ preventScroll: true })
      focoProgramatico.current = false
    }
    if (smoother.current) {
      const destino = destinoComMargem(pontoDeRolagem)
      const selecao: { posicao: number | null } = { posicao: null }
      selecaoDoMenu.current = selecao
      const instantaneo = Math.abs(destino - window.scrollY) < 2 || window.matchMedia(movimentoReduzido).matches
      contextSafe(() => {
        gsap.to(window, {
          duration: instantaneo ? 0 : 0.6,
          ease: 'power2.out',
          overwrite: true,
          scrollTo: { y: destino, autoKill: false },
          onComplete: () => { selecao.posicao = window.scrollY },
          onInterrupt: () => {
            if (selecaoDoMenu.current === selecao) selecaoDoMenu.current = null
          },
        })
      })()
    } else {
      pontoDeRolagem.scrollIntoView?.({ block: 'start' })
    }
    focar()
    window.history.replaceState(null, '', `#${id}`)
  }

  return { raiz, ativa, irPara }
}

