import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import App from '../App'
import { GaleriaMembros } from '../components/GaleriaMembros'
import { RamificacoesHero } from '../components/RamificacoesHero'

const nomeSimulador = 'Simulador de circuitos quânticos'

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <App />
    </MemoryRouter>,
  )
}

describe('site do LATEQ', () => {
  it('mostra o título principal', () => {
    renderAt('/')
    expect(
      screen.getByRole('heading', { level: 1, name: 'LATEQ, Laboratório de Tecnologias Quânticas' }),
    ).toBeInTheDocument()
  })

  it('mantém a ordem das seções e do menu principal', () => {
    renderAt('/')
    const nav = screen.getByRole('navigation', { name: /menu principal/i })
    expect(within(nav).getAllByRole('link').map((a) => a.textContent)).toEqual([
      'Sobre',
      'Professores',
      'Aprendizado',
      'Simulador',
      'Algoritmos',
      'Notícias',
      'Contato',
      'Parceiros',
    ])
    const rodape = screen.getByRole('contentinfo')
    const sobre = screen.getByRole('region', { name: 'Sobre o LATEQ' })
    const professores = screen.getByRole('region', { name: 'Professores e pesquisadores' })
    const aprendizado = screen.getByRole('region', { name: 'Recursos de aprendizagem' })
    const algoritmos = screen.getByRole('region', { name: 'Demonstrações de algoritmos quânticos' })
    const simulador = screen.getByRole('region', { name: nomeSimulador })
    const noticias = screen.getByRole('region', { name: 'Vídeos e notícias' })
    const principal = screen.getByRole('main')
    const contato = within(rodape).getByRole('group', { name: 'Fale com o LATEQ' })
    expect(professores.previousElementSibling).toBe(sobre)
    expect(screen.queryByRole('region', { name: 'Membros' })).not.toBeInTheDocument()
    expect(aprendizado.previousElementSibling).toBe(professores)
    expect(simulador.previousElementSibling).toBe(aprendizado)
    expect(algoritmos.previousElementSibling).toBe(simulador)
    expect(noticias.previousElementSibling).toBe(algoritmos)
    expect(principal.lastElementChild).toBe(noticias)
    expect(principal).not.toContainElement(contato)
    expect(principal.nextElementSibling).toBe(rodape)
    expect(rodape).toHaveAttribute('id', 'parceiros')
    expect(within(rodape).queryByRole('button', { name: 'Voltar ao topo' })).not.toBeInTheDocument()
    expect(within(contato).getByRole('link', { name: 'leandro@ci.ufpb.br' })).toHaveAttribute('href', 'mailto:leandro@ci.ufpb.br')
  })

  it('mostra professores e pesquisadores associados em uma única lista com retratos e funções', () => {
    renderAt('/')
    const secao = within(screen.getByRole('region', { name: 'Professores e pesquisadores' }))
    const lista = within(secao.getByRole('list', { name: 'Professores e pesquisadores' }))
    const perfis = lista.getAllByRole('listitem').map((perfil) => within(perfil))
    const nomes = [
      'Leandro Carlos de Souza',
      'Daniel Faustino Lacerda de Souza',
      'Derzu Omaia',
      'Guido Lemos de Souza Filho',
      'Lincoln David Nery e Silva',
      'Jane de Almeida',
      'Cicero Inacio da Silva',
    ]
    expect(perfis).toHaveLength(nomes.length)
    nomes.forEach((nome, i) => {
      expect(perfis[i].getByRole('heading', { level: 3, name: nome })).toBeInTheDocument()
      expect(perfis[i].getByRole('img', { name: 'Retrato de ' + nome })).toBeInTheDocument()
    })
    expect(perfis[0].getByText('Coordenador')).toBeInTheDocument()
    expect(perfis[1].getByText('Vice-coordenador')).toBeInTheDocument()
    expect(lista.getAllByText('Colaborador')).toHaveLength(3)
    expect(secao.queryByRole('heading', { name: 'Pesquisadores associados' })).not.toBeInTheDocument()

    expect(perfis[5].getByText('Pesq. Associada · PUC-SP e Unicamp', {
      selector: '.professor-funcao',
    })).toBeInTheDocument()
    expect(perfis[5].getByRole('img', { name: 'Retrato de Jane de Almeida' })).toHaveAttribute(
      'src',
      '/assets/professores/jane.jpg',
    )
    expect(perfis[5].getByRole('link', { name: /Currículo Lattes/i })).toHaveAttribute(
      'href',
      'https://busca-cv-lattes.cnpq.br/curriculo/8328548533414301',
    )

    expect(perfis[6].getByText('Pesq. Associado · EPM/Uniesp', {
      selector: '.professor-funcao',
    })).toBeInTheDocument()
    expect(perfis[6].getByRole('img', { name: 'Retrato de Cicero Inacio da Silva' })).toHaveAttribute(
      'src',
      '/assets/professores/cicero.jpg',
    )
    expect(perfis[6].getByRole('link', { name: /Currículo Lattes/i })).toHaveAttribute(
      'href',
      'https://busca-cv-lattes.cnpq.br/curriculo/3383998229403423',
    )
  })

  it('exporta o circuito montado e copia o código da janela', async () => {
    const usuario = userEvent.setup()
    renderAt('/')
    const simulador = within(screen.getByRole('region', { name: nomeSimulador }))
    const exportar = simulador.getByRole('button', { name: 'Exportar em Qiskit' })
    expect(exportar.previousElementSibling).toBe(simulador.getByRole('button', { name: 'Limpar' }))

    await usuario.click(simulador.getByRole('button', { name: 'Selecionar qubit q1' }))
    await usuario.click(simulador.getByRole('button', { name: 'Adicionar medição' }))
    await usuario.click(simulador.getByRole('button', { name: 'Adicionar porta X' }))
    await usuario.click(simulador.getByRole('button', { name: 'Adicionar porta Rz' }))
    await usuario.click(exportar)

    const modal = screen.getByRole('dialog', { name: 'Exportar em Qiskit' })
    const janela = within(modal)
    const codigo = janela.getByRole('region', { name: 'Código Python' }).textContent
    expect(codigo).toContain([
      'qc = QuantumCircuit(3, 1)',
      'qc.h(0)',
      'qc.cx(0, 1)',
      'qc.measure(1, 0)',
      'qc.x(1)',
      '',
      '# VISUALIZAR O CIRCUITO',
    ].join('\n'))
    await usuario.click(janela.getByRole('button', { name: 'Copiar código' }))
    expect(await navigator.clipboard.readText()).toBe(codigo)
    expect(await janela.findByText('Código copiado.')).toBeVisible()

    await usuario.click(janela.getByRole('button', { name: 'Fechar exportação' }))
    expect(modal).not.toHaveAttribute('open')
    expect(exportar).toHaveFocus()
  })

  it('leva o foco ao simulador e permite editar e medir', async () => {
    const usuario = userEvent.setup()
    renderAt('/fundo')
    const nav = within(screen.getByRole('navigation', { name: 'Menu principal' }))
    const link = nav.getByRole('link', { name: 'Simulador' })
    const secao = screen.getByRole('region', { name: nomeSimulador })
    const simulador = within(secao)

    expect(link).toHaveAttribute('href', '#recursos')
    await usuario.click(link)
    expect(secao).toHaveFocus()
    expect(simulador.queryByText('Clique em uma porta no circuito para removê-la.')).not.toBeInTheDocument()
    await usuario.click(simulador.getByRole('tab', { name: 'Esfera de Bloch' }))
    const esfera = simulador.getByLabelText(/^Esfera de Bloch\. Vetor/)
    expect(esfera).toHaveAccessibleName(/x 0, y 0, z 0/)
    expect(simulador.queryByText('Arraste a esfera ou use as setas para girar.')).not.toBeInTheDocument()
    expect(simulador.getByText('Qubit na esfera', { exact: true })).toBeVisible()
    const qubits = within(simulador.getByRole('group', { name: 'Qubit na esfera' }))
    expect(qubits.getAllByRole('button').map((botao) => botao.textContent)).toEqual(['q0', 'q1', 'q2'])
    await usuario.click(qubits.getByRole('button', { name: 'q2' }))
    expect(qubits.getByRole('button', { name: 'q2' })).toHaveAttribute('aria-pressed', 'true')
    expect(qubits.getByRole('button', { name: 'q0' })).toHaveAttribute('aria-pressed', 'false')
    expect(esfera).toHaveAccessibleName(/x 0, y 0, z 1/)
    await usuario.click(simulador.getByRole('button', { name: 'Limpar' }))
    await usuario.click(simulador.getByRole('button', { name: 'Adicionar porta X' }))
    await usuario.click(simulador.getByRole('button', { name: 'Adicionar medição' }))
    await usuario.click(simulador.getByRole('button', { name: 'Selecionar qubit q1' }))
    await usuario.click(simulador.getByRole('button', { name: 'Adicionar porta X' }))
    const colunaDaPorta = (nome: RegExp) => simulador.getByRole('button', { name: nome }).closest('.rq-coluna')
    expect(colunaDaPorta(/remover X em q0/i)).toBe(colunaDaPorta(/remover X em q1/i))
    expect(colunaDaPorta(/remover medição em q0/i)).not.toBe(colunaDaPorta(/remover X em q0/i))
    await usuario.click(simulador.getByRole('button', { name: 'Executar circuito' }))
    expect(simulador.getByText('Passo 2 · q0 = 1')).toBeInTheDocument()
    expect(simulador.getByText('Medições desta execução')).toBeInTheDocument()
    await usuario.click(simulador.getByRole('button', { name: /remover medição em q0/i }))
    expect(simulador.queryByRole('button', { name: /remover medição em q0/i })).not.toBeInTheDocument()
    expect(simulador.queryByText(/^Removida:/)).not.toBeInTheDocument()
    expect(simulador.queryByRole('button', { name: 'Desfazer' })).not.toBeInTheDocument()
    await usuario.click(simulador.getByRole('button', { name: 'Executar circuito' }))
    expect(simulador.queryByText('Medições desta execução')).not.toBeInTheDocument()
  })

  it('mostra a prévia durante o arraste e atualiza o esboço até adicionar a porta', () => {
    renderAt('/')
    const simulador = within(screen.getByRole('region', { name: nomeSimulador }))
    const paleta = within(simulador.getByRole('complementary', { name: 'Paleta de portas' }))
    const diagrama = simulador.getByRole('region', { name: 'Diagrama do circuito' })
    const origem = paleta.getByRole('button', { name: 'Adicionar porta CNOT' })
    const q0 = within(diagrama).getByRole('button', { name: 'Selecionar qubit q0' })
    const q2 = within(diagrama).getByRole('button', { name: 'Selecionar qubit q2' })
    const dados = new Map<string, string>()
    const dataTransfer = {
      types: ['application/x-lateq-porta'],
      setData: (tipo: string, valor: string) => dados.set(tipo, valor),
      getData: (tipo: string) => dados.get(tipo) ?? '',
    }
    const fioDoEsboco = () => diagrama.querySelector('.rq-operacao[data-previa]')?.closest('[data-fio]')

    fireEvent.dragStart(origem, { dataTransfer })
    fireEvent.dragEnter(q0, { dataTransfer })
    expect(fioDoEsboco()).toHaveAttribute('data-fio', '0')
    fireEvent.dragOver(q2, { dataTransfer })
    expect(fioDoEsboco()).toHaveAttribute('data-fio', '2')
    expect(diagrama.querySelector('[data-fio="1"][data-previa] .rq-controle')).toBeInTheDocument()

    fireEvent.drop(q2, { dataTransfer })
    expect(fioDoEsboco()).toHaveAttribute('data-fio', '2')
    expect(simulador.queryByRole('button', { name: /Remover CNOT em q2/ })).not.toBeInTheDocument()
    const formulario = paleta.getByRole('form', { name: 'Configurar X controlada' })
    const janela = within(formulario)
    expect(formulario).toHaveFocus()
    expect(origem).not.toBeVisible()
    const alvo = janela.getByRole('combobox', { name: 'Qubit alvo' })
    const controle = janela.getByRole('combobox', { name: 'Controle' })
    const adicionar = janela.getByRole('button', { name: 'Adicionar' })
    expect(alvo).toHaveValue('2')
    expect(controle).toHaveValue('1')
    fireEvent.change(alvo, { target: { value: '1' } })
    expect(fioDoEsboco()).toHaveAttribute('data-fio', '1')
    expect(adicionar).toBeDisabled()
    fireEvent.change(controle, { target: { value: '2' } })
    expect(diagrama.querySelector('[data-fio="2"][data-previa] .rq-controle')).toBeInTheDocument()
    fireEvent.click(adicionar)
    expect(fioDoEsboco()).toBeUndefined()
    expect(simulador.queryByRole('form', { name: 'Configurar X controlada' })).not.toBeInTheDocument()
    expect(origem).toBeVisible()
    expect(simulador.getByRole('button', { name: /Remover CNOT em q1, q2/ })).toBeInTheDocument()
  })

  it('configura somente o ângulo de uma rotação e mantém a prévia no qubit escolhido', async () => {
    const usuario = userEvent.setup()
    renderAt('/')
    const simulador = within(screen.getByRole('region', { name: nomeSimulador }))
    const paleta = within(simulador.getByRole('complementary', { name: 'Paleta de portas' }))
    const diagrama = simulador.getByRole('region', { name: 'Diagrama do circuito' })
    const esboco = () => diagrama.querySelector('.rq-operacao[data-previa]')
    const origem = paleta.getByRole('button', { name: 'Adicionar porta Ry' })
    const nomeEditor = 'Configurar Rotação em Y'

    fireEvent.click(simulador.getByRole('button', { name: 'Selecionar qubit q2' }))
    fireEvent.click(origem)
    const formulario = paleta.getByRole('form', { name: nomeEditor })
    const janela = within(formulario)
    expect(formulario).toHaveFocus()
    expect(janela.queryByRole('combobox')).not.toBeInTheDocument()
    const angulo = janela.getByRole('spinbutton', { name: 'Ângulo (graus)' })
    expect(angulo).toHaveValue(45)
    expect(esboco()?.closest('[data-fio]')).toHaveAttribute('data-fio', '2')
    await usuario.tab()
    expect(angulo).toHaveFocus()
    fireEvent.change(angulo, { target: { value: '180' } })
    expect(esboco()).toHaveTextContent('180°')
    expect(simulador.queryByRole('button', { name: /Remover Ry/ })).not.toBeInTheDocument()
    fireEvent.click(janela.getByRole('button', { name: 'Adicionar' }))
    expect(esboco()).not.toBeInTheDocument()
    expect(simulador.getByRole('button', { name: /Remover Ry \(180°\) em q2/ })).toBeInTheDocument()

    origem.focus()
    fireEvent.click(origem)
    const editorReaberto = within(paleta.getByRole('form', { name: nomeEditor }))
    expect(esboco()).toBeInTheDocument()
    expect(origem).not.toBeVisible()
    fireEvent.click(editorReaberto.getByRole('button', { name: 'Cancelar' }))
    expect(simulador.queryByRole('form', { name: nomeEditor })).not.toBeInTheDocument()
    expect(esboco()).not.toBeInTheDocument()
    expect(origem).toBeVisible()
    expect(origem).toHaveFocus()
    expect(simulador.getAllByRole('button', { name: /Remover Ry/ })).toHaveLength(1)
  })

  it('carrega a demonstração e aguarda a execução no simulador', async () => {
    const usuario = userEvent.setup()
    renderAt('/')
    const demonstracoes = within(screen.getByRole('region', { name: 'Demonstrações de algoritmos quânticos' }))
    expect(demonstracoes.getAllByRole('article')).toHaveLength(6)
    const grover = demonstracoes.getByRole('heading', { name: 'Busca de Grover' }).closest('article')!
    const carregar = within(grover).getByRole('button', { name: 'Carregar circuito' })
    await usuario.click(carregar)
    const secao = screen.getByRole('region', { name: nomeSimulador })
    expect(secao).toHaveFocus()
    const simulador = within(secao)
    expect(simulador.getByText('Execute o circuito para ver o estado atualizado.')).toBeVisible()
    const painel = simulador.getByRole('complementary', { name: 'Busca de Grover' })
    const explicacao = within(painel)
    const resumo = explicacao.getByText('Como funciona o circuito')
    const passo = explicacao.getByText(/O oráculo inverte a fase/)
    const aplicacao = explicacao.getByText(/785 consultas quânticas/)
    expect(passo).toBeVisible()
    expect(aplicacao).not.toBeVisible()

    await usuario.click(resumo)
    expect(passo).not.toBeVisible()
    await usuario.click(explicacao.getByText('Aplicação'))
    expect(aplicacao).toBeVisible()
    expect(passo).not.toBeVisible()
    const referencias = within(explicacao.getByRole('list', { name: 'Referências da aplicação' }))
    expect(referencias.getByRole('link', { name: 'Artigo de Grover' })).toHaveAttribute('href', 'https://arxiv.org/abs/quant-ph/9605043')
    await usuario.click(simulador.getByRole('tab', { name: 'Probabilidades' }))
    expect(simulador.queryByRole('list', { name: 'Distribuição de probabilidades' })).not.toBeInTheDocument()
    await usuario.click(simulador.getByRole('button', { name: 'Executar circuito' }))
    const distribuicao = simulador.getByRole('list', { name: 'Distribuição de probabilidades' })
    expect(within(distribuicao).getByText('|111⟩').closest('li')).toHaveTextContent('94,53%')

    await usuario.click(resumo)
    expect(passo).toBeVisible()
    expect(aplicacao).toBeVisible()
    await usuario.click(explicacao.getByRole('button', { name: 'Fechar painel da demonstração' }))
    expect(painel).not.toBeInTheDocument()
    expect(secao).toHaveFocus()
    expect(distribuicao).toBeVisible()

    await usuario.click(carregar)
    expect(simulador.getByText(/O oráculo inverte a fase/)).toBeVisible()
    expect(simulador.getByText('Execute o circuito para ver o estado atualizado.')).toBeVisible()
    expect(distribuicao).not.toBeInTheDocument()
  })

  it('carrega a rodada do BB84 com a base de medição escolhida', async () => {
    const usuario = userEvent.setup()
    renderAt('/')
    const cartao = within(screen.getByRole('heading', { name: 'Distribuição de chaves BB84' }).closest('article')!)
    const carregar = cartao.getByRole('button', { name: 'Carregar circuito' })
    const simulador = within(screen.getByRole('region', { name: nomeSimulador }))
    const executar = simulador.getByRole('button', { name: 'Executar circuito' })

    await usuario.click(carregar)
    const rodada = simulador.getByRole('complementary', { name: 'Rodada do BB84' })
    expect(rodada).toHaveTextContent('o bit é mantido na chave bruta')
    expect(simulador.getAllByRole('button', { name: /Remover H/ })).toHaveLength(2)
    expect(simulador.queryByText('Medições desta execução', { selector: 'strong' })).not.toBeInTheDocument()
    await usuario.click(executar)
    expect(simulador.getByText('Passo 4 · q0 = 1')).toBeInTheDocument()

    await usuario.selectOptions(cartao.getByRole('combobox', { name: 'Base de Bob' }), 'Z')
    await usuario.click(carregar)
    expect(rodada).toHaveTextContent('Cada bit tem 50% de chance. A rodada é descartada')
    expect(simulador.queryByText('Medições desta execução', { selector: 'strong' })).not.toBeInTheDocument()
    const hadamard = simulador.getByRole('button', { name: /Remover H/ })
    await usuario.click(executar)
    expect(simulador.getByText(/Passo 3 · q0 = [01]/)).toBeInTheDocument()

    await usuario.click(hadamard)
    expect(rodada).not.toBeInTheDocument()
  })

  it('guarda o avanço das aulas e permite testar um circuito da lição', async () => {
    localStorage.removeItem('quantumlab-learn-progress')
    const usuario = userEvent.setup()
    renderAt('/')
    const aprendizado = within(screen.getByRole('region', { name: 'Recursos de aprendizagem' }))
    expect(aprendizado.getAllByRole('article')).toHaveLength(4)
    const fundamentos = aprendizado.getByRole('heading', { name: 'Fundamentos da computação quântica' }).closest('article')!
    await usuario.click(within(fundamentos).getByRole('button', { name: 'Iniciar minicurso' }))
    const modal = within(screen.getByRole('dialog', { name: 'Fundamentos da computação quântica' }))
    const indiceInicial = modal.getByRole('navigation', { name: 'Aulas e exercícios do minicurso' })
    const recolher = modal.getByRole('button', { name: 'Recolher índice', expanded: true })
    expect(recolher.closest('header')).toBeInTheDocument()
    expect(recolher).toHaveAttribute('aria-controls', indiceInicial.id)
    await usuario.click(recolher)
    expect(indiceInicial).toHaveAttribute('inert')
    expect(modal.getByRole('button', { name: 'Abrir índice', expanded: false })).toHaveFocus()
    await usuario.keyboard('{Enter}')
    expect(indiceInicial).not.toHaveAttribute('inert')
    expect(modal.getByRole('button', { name: 'Recolher índice', expanded: true })).toHaveFocus()
    await usuario.click(modal.getByRole('button', { name: 'Concluir e avançar' }))
    expect(modal.getByRole('heading', { name: 'Bits clássicos e qubits' })).toBeInTheDocument()
    await usuario.click(modal.getByRole('button', { name: 'Testar no simulador' }))
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    const secao = screen.getByRole('region', { name: nomeSimulador })
    const simulador = within(secao)
    const histograma = within(simulador.getByRole('region', { name: 'Histograma do vetor de estado' }))
    expect(histograma.getByRole('listitem', { name: '|1⟩, amplitude 1, probabilidade 100%' })).toHaveTextContent('100%')
    expect(within(fundamentos).getByRole('progressbar')).toHaveAttribute('value', '1')
    const painelRoteiro = simulador.getByRole('complementary', { name: 'Bits clássicos e qubits' })
    const roteiro = within(painelRoteiro)
    await usuario.click(roteiro.getByText('Passos da atividade'))
    expect(roteiro.getByText(/Preveja a saída com duas portas X/)).toBeVisible()
    await usuario.click(roteiro.getByRole('button', { name: 'Fechar roteiro da aula' }))
    expect(painelRoteiro).not.toBeInTheDocument()
    expect(secao).toHaveFocus()
    expect(histograma.getByRole('listitem', { name: '|1⟩, amplitude 1, probabilidade 100%' })).toBeVisible()
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument()

    await usuario.click(within(fundamentos).getByRole('button', { name: 'Continuar minicurso' }))
    await usuario.click(modal.getByRole('button', { name: 'Testar no simulador' }))
    await usuario.click(simulador.getByRole('button', { name: 'Voltar à aula' }))
    expect(modal.getByRole('heading', { name: 'Bits clássicos e qubits' })).toHaveFocus()
    await usuario.click(modal.getByRole('button', { name: 'Fechar minicurso' }))
    await usuario.click(within(fundamentos).getByRole('button', { name: 'Continuar minicurso' }))
    expect(modal.getByRole('heading', { name: 'Bits clássicos e qubits' })).toBeInTheDocument()
    await usuario.click(modal.getByRole('button', { name: 'Introdução ao emaranhamento' }))
    expect(modal.queryByRole('button', { name: 'Conferir respostas' })).not.toBeInTheDocument()

    const indice = within(modal.getByRole('navigation', { name: 'Aulas e exercícios do minicurso' }))
    const exercicios = indice.getByRole('button', { name: 'Exercícios' })
    const seletor = modal.getByRole('combobox', { name: 'Aulas e exercícios' })
    expect(indice.getAllByRole('button').at(-1)).toBe(exercicios)
    expect(within(seletor).getAllByRole('option').at(-1)).toHaveTextContent('Exercícios')
    expect(modal.queryByRole('tab')).not.toBeInTheDocument()
    await usuario.click(exercicios)
    expect(exercicios).toHaveAttribute('aria-current', 'step')
    expect(seletor).toHaveValue('exercicios')
    expect(modal.getByRole('heading', { name: 'Exercícios do minicurso' })).toHaveFocus()
    const painel = within(modal.getByRole('region', { name: 'Exercícios do minicurso' }))
    const questao = within(painel.getByRole('group', { name: /Qual é a probabilidade de medir 1 na base computacional/ }))
    await usuario.click(questao.getByRole('radio', { name: '50%' }))
    await usuario.click(painel.getByRole('button', { name: 'Conferir respostas' }))
    expect(painel.getByText('1 de 8 respostas corretas')).toBeInTheDocument()
    expect(painel.getByText('A amplitude de |1⟩ é 1/√2. Seu módulo ao quadrado vale 1/2, ou 50%.')).toBeInTheDocument()
    await usuario.click(indice.getByRole('button', { name: 'Introdução ao emaranhamento' }))
    expect(modal.getByRole('heading', { name: 'Introdução ao emaranhamento' })).toBeVisible()
    await usuario.selectOptions(seletor, 'exercicios')
    expect(modal.getByRole('heading', { name: 'Exercícios do minicurso' })).toHaveFocus()
    expect(questao.getByRole('radio', { name: /^50%/ })).toBeChecked()
  })

  it.each([
    { id: 'basics', titulo: 'Fundamentos da computação quântica', ultimaAula: 'Introdução ao emaranhamento', aulas: 8, questoes: 8 },
    { id: 'gates', titulo: 'Portas quânticas', ultimaAula: 'Conjuntos universais de portas', aulas: 12, questoes: 3 },
    { id: 'algorithms', titulo: 'Algoritmos quânticos', ultimaAula: 'Vantagem quântica e limites', aulas: 10, questoes: 3 },
    { id: 'entanglement', titulo: 'Emaranhamento quântico', ultimaAula: 'Aplicações do emaranhamento', aulas: 6, questoes: 3 },
  ])('mostra os exercícios no fim da lista de $titulo e abre ao concluir a última aula', async ({ id, titulo, ultimaAula, aulas, questoes }) => {
    const usuario = userEvent.setup()
    localStorage.setItem('quantumlab-learn-progress', JSON.stringify({
      [id]: { completed: Array.from({ length: aulas - 1 }, (_, i) => i), last: aulas - 1 },
    }))
    renderAt('/')
    const cartao = screen.getByRole('heading', { name: titulo }).closest('article')!
    await usuario.click(within(cartao).getByRole('button', { name: 'Continuar minicurso' }))
    const modal = within(screen.getByRole('dialog', { name: titulo }))
    const indice = within(modal.getByRole('navigation', { name: 'Aulas e exercícios do minicurso' }))
    const seletor = within(modal.getByRole('combobox', { name: 'Aulas e exercícios' }))
    const exercicios = indice.getByRole('button', { name: 'Exercícios' })
    expect(indice.getAllByRole('button').at(-1)).toBe(exercicios)
    expect(seletor.getAllByRole('option').at(-1)).toHaveTextContent('Exercícios')
    expect(modal.getByRole('heading', { name: ultimaAula })).toBeVisible()
    expect(modal.queryByRole('button', { name: 'Conferir respostas' })).not.toBeInTheDocument()
    await usuario.click(modal.getByRole('button', { name: 'Concluir aula' }))
    expect(modal.getByRole('heading', { name: 'Exercícios do minicurso' })).toHaveFocus()
    expect(exercicios).toHaveAttribute('aria-current', 'step')
    expect(within(modal.getByRole('region', { name: 'Exercícios do minicurso' })).getAllByRole('group')).toHaveLength(questoes)
    expect(modal.getByText(aulas + ' de ' + aulas + ' aulas concluídas')).toBeVisible()
  })

  it('coloca os vídeos acima das notícias e abre os players a partir das capas', async () => {
    const usuario = userEvent.setup()
    renderAt('/fundo')
    const secao = within(screen.getByRole('region', { name: 'Vídeos e notícias' }))
    const noticias = secao.getByRole('region', { name: 'Notícias' })
    const imprensa = within(within(noticias).getByRole('list', { name: 'Na imprensa' }))
    expect(imprensa.getAllByRole('listitem')).toHaveLength(2)
    const videos = secao.getByRole('region', { name: 'Vídeos' })
    expect(noticias.previousElementSibling).toBe(videos)
    const faixa = within(videos)
    expect(faixa.getByRole('list', { name: 'Vídeos' })).toBeInTheDocument()
    expect(faixa.getAllByRole('button')).toHaveLength(2)
    expect(screen.queryByTitle(/^Vídeo:/)).not.toBeInTheDocument()

    for (const [titulo, duracao, imagem, id, href] of [
      ['Cultura Quântica', '9 min', 'cultura-quantica.webp', '85yYdpg7Tec', 'https://www.youtube.com/watch?v=85yYdpg7Tec'],
      ['Conversas Quânticas na SNCT 2025', '36 min', 'conversas-quanticas.webp', 'tR9rvEtGMro', 'https://www.youtube.com/live/tR9rvEtGMro'],
    ]) {
      const botao = faixa.getByRole('button', { name: 'Assistir ' + titulo + ', ' + duracao })
      expect(botao.querySelector('img[src="/assets/videos/' + imagem + '"]')).toBeInTheDocument()

      await usuario.click(botao)
      const player = within(screen.getByRole('dialog', { name: titulo }))
      expect(player.getByTitle('Vídeo: ' + titulo)).toHaveAttribute(
        'src',
        'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&playsinline=1',
      )
      expect(player.getByRole('link', { name: 'Abrir no YouTube' })).toHaveAttribute('href', href)
      await usuario.click(player.getByRole('button', { name: 'Fechar vídeo' }))
      await waitFor(() => expect(screen.queryByTitle('Vídeo: ' + titulo)).not.toBeInTheDocument())
      expect(botao).toHaveFocus()
    }

    const chegada = imprensa.getByRole('link', {
      name: /Equipamentos de dois computadores quânticos chegam a João Pessoa/i,
    })
    expect(chegada).toHaveAttribute(
      'href',
      'https://paraiba.pb.gov.br/diretas/secretaria-da-ciencia-tecnologia-inovacao-e-ensino-superior/noticias/lucas-ribeiro-recebe-primeiros-computadores-quanticos-da-america-latina-na-paraiba',
    )
    expect(chegada.querySelector('img[src="/assets/computador-quantico-pb.jpg"]')).toBeInTheDocument()

    const ciquanta = imprensa.getByRole('link', {
      name: /Ciquanta detalha plano de acesso a computadores quânticos para empresas/i,
    })
    expect(ciquanta).toHaveAttribute(
      'href',
      'https://paraibabusiness.com.br/ciquanta-abrira-computadores-quanticos-para-empresas-da-paraiba-e-negocia-parcerias-com-bancos/',
    )
    expect(ciquanta.querySelector('img[src="/assets/ciquanta-empresas-pb.webp"]')).toBeInTheDocument()
  })

  it('mantém a abertura centrada no LATEQ', () => {
    renderAt('/')
    const abertura = document.getElementById('inicio')
    expect(abertura).not.toHaveTextContent(/encontro|palestrante|quasar/i)
    expect(abertura?.querySelector('img[src*="quasar"]')).not.toBeInTheDocument()
  })

  it('pausa as partículas fora da área visível ou com a aba oculta', () => {
    const observar = vi.fn()
    const desconectar = vi.fn()
    let notificar: ((entradas: { isIntersecting: boolean }[]) => void) | undefined
    vi.stubGlobal('IntersectionObserver', class {
      observe = observar
      disconnect = desconectar

      constructor(callback: typeof notificar) {
        notificar = callback
      }
    })
    const matchMediaOriginal = window.matchMedia
    const preferencia = vi.spyOn(window, 'matchMedia').mockImplementation((consulta) => ({
      ...matchMediaOriginal(consulta),
      matches: false,
    }))
    const abaOculta = vi.spyOn(document, 'hidden', 'get').mockReturnValue(false)
    const contexto = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({
      setTransform: vi.fn(),
      clearRect: vi.fn(),
    } as unknown as CanvasRenderingContext2D)
    const agendarQuadro = vi.spyOn(window, 'requestAnimationFrame').mockReturnValue(42)
    const cancelarQuadro = vi.spyOn(window, 'cancelAnimationFrame').mockImplementation(() => {})
    try {
      const fundo = render(<RamificacoesHero />)
      const tela = fundo.container.querySelector('canvas')

      expect(observar).toHaveBeenCalledWith(tela)
      expect(agendarQuadro).not.toHaveBeenCalled()
      notificar?.([{ isIntersecting: true }])
      expect(agendarQuadro).toHaveBeenCalledTimes(1)

      abaOculta.mockReturnValue(true)
      document.dispatchEvent(new Event('visibilitychange'))
      expect(cancelarQuadro).toHaveBeenCalledWith(42)

      abaOculta.mockReturnValue(false)
      document.dispatchEvent(new Event('visibilitychange'))
      expect(agendarQuadro).toHaveBeenCalledTimes(2)

      notificar?.([{ isIntersecting: false }])
      expect(cancelarQuadro).toHaveBeenCalledTimes(2)

      fundo.unmount()
      expect(desconectar).toHaveBeenCalled()
    } finally {
      cleanup()
      cancelarQuadro.mockRestore()
      agendarQuadro.mockRestore()
      contexto.mockRestore()
      abaOculta.mockRestore()
      preferencia.mockRestore()
      vi.unstubAllGlobals()
    }
  })

  it('mostra uma única foto do grupo na galeria de membros', () => {
    render(<GaleriaMembros />)
    const galeria = within(screen.getByRole('region', { name: 'Galeria de Membros' }))

    expect(galeria.getAllByRole('img', { hidden: true })).toHaveLength(1)
    expect(galeria.getByRole('img', { name: /centro de informática da ufpb/i }))
      .toHaveAttribute('src', '/assets/membros/grupo.jpg')
    expect(galeria.queryByRole('button')).not.toBeInTheDocument()
  })

  it.each([
    '/',
    '/fundo?fundo=introducao&logo=audex',
    '/qubit?fundo=antigo&logo=corpta',
  ])('fixa o Fundo 2 e a logo Adobe Express em %s', (rota) => {
    const { container } = renderAt(rota)
    const nome = 'LATEQ, Laboratório de Tecnologias Quânticas'
    const abertura = screen.getByRole('region', { name: nome })
    const marcas = screen.getAllByRole('img', { name: nome })

    expect(container.querySelector('.site')).toHaveAttribute('data-fundo', 'atual')
    expect(abertura).toHaveClass('sem-arte')
    expect(abertura.querySelector('canvas.hero-ramificacoes')).toBeInTheDocument()
    expect(abertura.querySelector('.qubit-art, .hero-bloch-palco')).not.toBeInTheDocument()
    expect(marcas).toHaveLength(3)
    marcas.forEach((marca) => {
      expect(marca).toHaveClass('lateq--adobe')
      expect(marca.querySelector('.lateq-marca')).toBeInTheDocument()
      expect(marca.querySelector('.lateq-sub')).toBeInTheDocument()
    })
    expect(container.querySelector('.dock')).not.toBeInTheDocument()
    expect(screen.getAllByRole('navigation')).toEqual([screen.getByRole('navigation', { name: 'Menu principal' })])
  })

  it('abre links externos com rel noopener e exibe logos e nomes completos nos parceiros', () => {
    renderAt('/')
    const externos = document.querySelectorAll('a[target="_blank"]')
    expect(externos.length).toBeGreaterThanOrEqual(3)
    externos.forEach((a) => expect(a.getAttribute('rel')).toContain('noopener'))

    const rodape = screen.getByRole('contentinfo')
    const parceiros = within(rodape).getByRole('list', { name: 'Parceiros' })
    const linkUfpb = within(parceiros).getByRole('link', { name: /Universidade Federal da Paraíba \(UFPB\)/i })
    expect(linkUfpb).toHaveTextContent('Universidade Federal da Paraíba (UFPB)')
    expect(linkUfpb).toHaveAttribute('href', 'https://www.ufpb.br/')
    expect(linkUfpb.querySelector('img[src="/assets/logo-ufpb.png"]')).toBeInTheDocument()

    const linkCi = within(parceiros).getByRole('link', { name: /Centro de Informática \(CI\)/i })
    expect(linkCi).toHaveTextContent('Centro de Informática (CI)')
    expect(linkCi).toHaveAttribute('href', 'https://www.ci.ufpb.br/')
    expect(linkCi.querySelector('img[src="/assets/logo-ci.png"]')).toBeInTheDocument()

    const linkLavid = within(parceiros).getByRole('link', { name: 'Núcleo LAVID' })
    expect(linkLavid).toHaveTextContent('Núcleo LAVID')
    expect(linkLavid).toHaveAttribute('href', 'https://www.ci.ufpb.br/lavid/')
    expect(linkLavid.querySelector('img[src="/assets/logo-lavid.png"]')).toBeInTheDocument()

    const linkQuasar = within(parceiros).getByRole('link', { name: 'Quasar' })
    expect(linkQuasar).toHaveAttribute('href', 'https://www.instagram.com/ufpbquantum')
    expect(linkQuasar).toHaveAttribute('target', '_blank')
    expect(linkQuasar.querySelector('img[src="/assets/logo-quasar-branco.png"]')).toBeInTheDocument()

    const linkLic = within(parceiros).getByRole('link', { name: /Laboratório de Imagem Científica \(LIC\)/i })
    expect(linkLic).toHaveAttribute('href', 'https://www.iar.unicamp.br/pesquisa/laboratorio-de-imagem-cientifica-lic/')
    expect(linkLic).toHaveAttribute('target', '_blank')
    expect(linkLic.querySelector('img[src="/assets/logo-lic-branco.png"]')).toBeInTheDocument()

    const linkUnicamp = within(parceiros).getByRole('link', { name: /Universidade Estadual de Campinas \(Unicamp\)/i })
    expect(linkUnicamp).toHaveAttribute('href', 'https://www.unicamp.br/')
    expect(linkUnicamp).toHaveAttribute('target', '_blank')
    expect(linkUnicamp.querySelector('img[src="/assets/logo-unicamp.png"]')).toBeInTheDocument()
  })

  it.each([
    ['Notícias', 'noticias'],
    ['Contato', 'contato'],
    ['Parceiros', 'parceiros'],
  ])('abre %s pelo menu e move o foco para o destino', async (rotulo, id) => {
    renderAt('/')
    const nav = screen.getByRole('navigation', { name: /menu principal/i })
    const link = within(nav).getByRole('link', { name: rotulo })
    await userEvent.click(link)
    expect(document.getElementById(id)).toHaveFocus()
    expect(link).toHaveAttribute('aria-current', 'true')
  })

  it('rotas desconhecidas voltam para a página única', () => {
    renderAt('/qualquer-coisa')
    expect(document.querySelector('.site')).toBeInTheDocument()
  })
})
