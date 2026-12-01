import type { Circuito, Operacao } from '../../lib/circuito-quantico'

const pi = Math.PI
const exemploBell: Circuito = { qubits: 3, portas: [['H', 0], ['CNOT', 1, 0]] }
export { exemploBell }
export const exemploShor = { base: 34, modulo: 77, periodo: 2, fatores: [7, 11] } as const

function fourier(qubits: number): Operacao[] {
  const portas: Operacao[] = []
  for (let alvo = qubits - 1; alvo >= 0; alvo--) {
    portas.push(['H', alvo])
    for (let controle = alvo - 1; controle >= 0; controle--) {
      portas.push(['CP', alvo, controle, null, pi / 2 ** (alvo - controle)])
    }
  }
  for (let i = 0; i < Math.floor(qubits / 2); i++) portas.push(['SWAP', i, qubits - 1 - i])
  return portas
}

function grover(): Circuito {
  // Oráculo em |111⟩, seguido pelo difusor, em duas iterações.
  const h: Operacao[] = [['H', 0], ['H', 1], ['H', 2]]
  const x: Operacao[] = [['X', 0], ['X', 1], ['X', 2]]
  const fase: Operacao[] = [['H', 2], ['Toffoli', 2, 0, 1], ['H', 2]]
  const iteracao = [...fase, ...h, ...x, ...fase, ...x, ...h]
  return { qubits: 3, portas: [...h, ...iteracao, ...iteracao] }
}

function periodoDeShor(): Circuito {
  const qubits = 4
  const inversa = fourier(qubits).reverse().map(([porta, alvo, controle, segundo, angulo]): Operacao =>
    [porta, alvo, controle, segundo, angulo === undefined ? undefined : -angulo])
  // As três portas H preparam os índices pares, um registro de período 2.
  return { qubits, portas: [['H', 1], ['H', 2], ['H', 3], ...inversa] }
}

function vqe(): Circuito {
  const portas: Operacao[] = []
  for (let camada = 0; camada < 2; camada++) {
    for (let i = 0; i < 4; i++) {
      portas.push(['Ry', i, null, null, pi * (i + 1) / (6 + camada)])
      portas.push(['Rz', i, null, null, pi * (camada + 1) / (i + 3)])
    }
    for (let i = 0; i < 3; i++) portas.push(['CNOT', i + 1, i])
  }
  return { qubits: 4, portas }
}

function qaoa(): Circuito {
  const gamma = 1
  const beta = 0.5
  const portas: Operacao[] = [['H', 0], ['H', 1], ['H', 2], ['H', 3]]
  for (let i = 0; i < 3; i++) {
    // No Max-Cut, o termo de cada aresta é (I − ZᵢZⱼ)/2.
    portas.push(['CNOT', i + 1, i], ['Rz', i + 1, null, null, -gamma], ['CNOT', i + 1, i])
  }
  for (let i = 0; i < 4; i++) portas.push(['Rx', i, null, null, 2 * beta])
  return { qubits: 4, portas }
}

export type BaseBB84 = 'X' | 'Z'
export type ExplicacaoDemonstracao = {
  passos: string[]
  observar: string
  aplicacao: {
    paragrafos: string[]
    referencias: { titulo: string; href: string }[]
  }
}

function bb84(baseDeBob: BaseBB84 = 'X'): Circuito {
  // Alice usa X e H para preparar o bit 1 na base X.
  const portas: Operacao[] = [['X', 0], ['H', 0]]
  if (baseDeBob === 'X') portas.push(['H', 0])
  portas.push(['M', 0])
  return { qubits: 1, portas }
}

export const demonstracoes = {
  grover: {
    titulo: 'Busca de Grover',
    descricao: 'Amplifica a probabilidade do estado marcado |111⟩ em um espaço de busca de oito estados.',
    categoria: 'Busca',
    detalhe: 'O(√N) consultas',
    circuito: grover,
    explicacao: {
      passos: [
        'As três primeiras portas H preparam os oito estados com a mesma probabilidade.',
        'O oráculo inverte a fase de |111⟩. O difusor usa essa diferença de fase para aumentar a amplitude do estado marcado. O circuito repete esse par de operações duas vezes.',
      ],
      observar: 'Em “Probabilidades”, veja como |111⟩ se destaca entre os oito estados, com cerca de 94,53%.',
      aplicacao: {
        paragrafos: [
          'Imagine procurar a única opção que passa em um teste entre um milhão de candidatos. Numa busca sem ordem ou atalhos, o número de consultas clássicas cresce na proporção do número de candidatos. Com Grover, ele cresce na proporção da raiz quadrada. Nesse exemplo, cerca de 785 consultas quânticas ao teste bastam para encontrar a resposta com alta probabilidade.',
          'No simulador, o oráculo marca |111⟩ e a interferência aumenta a chance de obter esse estado. O oráculo é o circuito que reconhece um candidato correto. Em problemas maiores, o tempo total da busca também depende do custo de construir e executar essa verificação.',
          'A mesma técnica, chamada amplificação de amplitude, pode aumentar a probabilidade de sucesso de outros algoritmos quânticos. Isso vale quando é possível preparar os candidatos, reconhecer um bom resultado e desfazer a preparação.',
        ],
        referencias: [
          { titulo: 'Artigo de Grover', href: 'https://arxiv.org/abs/quant-ph/9605043' },
          { titulo: 'Número de consultas', href: 'https://arxiv.org/abs/quant-ph/9711070' },
          { titulo: 'Amplificação de amplitude', href: 'https://arxiv.org/abs/quant-ph/0005055' },
        ],
      },
    },
  },
  shor: {
    titulo: 'Algoritmo de Shor simplificado',
    descricao: `Aplica a transformada quântica de Fourier inversa a um registro periódico já preparado para ilustrar a fatoração de ${exemploShor.modulo} em ${exemploShor.fatores.join(' × ')}.`,
    categoria: 'Fatoração',
    detalhe: `Período de ${exemploShor.base}ˣ mod ${exemploShor.modulo}`,
    circuito: periodoDeShor,
    explicacao: {
      passos: [
        'As três primeiras portas H preparam os índices pares. Manter q0 em 0 faz com que o padrão do registro se repita de dois em dois.',
        'A transformada de Fourier inversa concentra a probabilidade em duas saídas. Essa leitura ilustra como o circuito revela o período usado na fatoração de 77.',
      ],
      observar: 'Em “Probabilidades”, procure |0000⟩ e |1000⟩, com 50% cada. O segundo pico está no índice 8 e representa a fase 8/16 = 1/2, que revela o período 2.',
      aplicacao: {
        paragrafos: [
          'A dificuldade de fatorar números grandes ajuda a proteger sistemas que usam RSA. Shor mostrou que, em um computador quântico, a quantidade de operações para fatorar um número cresce de forma polinomial com o número de bits da entrada. Esse crescimento é mais favorável que o dos melhores métodos clássicos gerais conhecidos.',
          'A ideia é procurar o intervalo com que os restos de potências se repetem. A parte quântica usa a estimação de fase para encontrar esse período. Depois, um cálculo clássico usa o período para extrair fatores quando a base escolhida é adequada.',
          'Aqui, o registro periódico já está preparado. O circuito ilustra a leitura do período 2, que no exemplo com base 34 leva aos fatores 7 e 11 de 77. Para fatorar os números usados em chaves RSA, seria preciso executar o algoritmo completo em um computador quântico de grande escala com correção de erros.',
        ],
        referencias: [
          { titulo: 'Artigo de Shor', href: 'https://arxiv.org/abs/quant-ph/9508027' },
          { titulo: 'Fatoração e RSA', href: 'https://quantum.cloud.ibm.com/docs/en/tutorials/shors-algorithm' },
        ],
      },
    },
  },
  qft: {
    titulo: 'Transformada quântica de Fourier',
    descricao: 'Aplica a QFT a |0001⟩. As amplitudes de saída têm o mesmo módulo e variam em fase.',
    categoria: 'Transformada',
    detalhe: 'O(n²) portas',
    circuito: (): Circuito => ({ qubits: 4, portas: [['X', 0], ...fourier(4)] }),
    explicacao: {
      passos: [
        'A porta X em q0 prepara a entrada |0001⟩. As portas H distribuem a amplitude pelas saídas, e as portas de fase controlada introduzem diferenças de fase.',
        'As portas SWAP no fim reorganizam a ordem dos qubits para apresentar a saída na ordem usual da transformada.',
      ],
      observar: 'Compare “Probabilidades”, onde todas as saídas têm 6,25%, com “Vetor de estado”, onde |0000⟩ tem amplitude 0,25 e |0100⟩ tem amplitude 0,25i.',
      aplicacao: {
        paragrafos: [
          'A transformada quântica de Fourier muda a forma como a informação está representada no estado quântico. Em um registro de n qubits, o circuito padrão transforma 2ⁿ amplitudes com um número de portas que cresce como n². O resultado fica codificado em um novo estado, que pode ser usado nas próximas etapas do algoritmo.',
          'Na estimação de fase, a QFT inversa faz as amplitudes interferirem para que a fase acumulada possa ser estimada a partir de um número binário medido. Isso permite ler períodos na fatoração de Shor e estimar energias em simulações de moléculas.',
          'No vetor de estado desta demonstração, veja o padrão de fases que a QFT produz a partir de |0001⟩. A operação inversa transforma esse padrão de volta no estado |0001⟩, que pode ser lido diretamente na base computacional.',
        ],
        referencias: [
          { titulo: 'QFT e estimação de fase', href: 'https://quantum.cloud.ibm.com/learning/en/modules/computer-science/qft' },
          { titulo: 'Experimento com hidrogênio', href: 'https://arxiv.org/abs/1512.06860' },
        ],
      },
    },
  },
  vqe: {
    titulo: 'Circuito variacional do VQE',
    descricao: 'Prepara um estado de teste com rotações e portas CNOT. A preparação do estado é uma etapa do VQE.',
    categoria: 'Variacional',
    detalhe: 'Circuito parametrizado',
    circuito: vqe,
    explicacao: {
      passos: [
        'Em cada uma das duas camadas, as rotações Ry e Rz ajustam as amplitudes e as fases. As CNOT ligam qubits vizinhos e podem gerar correlações entre eles.',
        'O circuito prepara um estado de teste com ângulos fixos. No VQE, estima-se a energia média do estado preparado para orientar o ajuste desses ângulos.',
      ],
      observar: 'Em “Probabilidades”, observe quais estados predominam com os ângulos escolhidos. Executar o circuito com as mesmas portas reproduz a distribuição.',
      aplicacao: {
        paragrafos: [
          'Como a energia da molécula de hidrogênio muda quando os dois átomos se afastam? Pesquisadores usaram o VQE para estimar essa relação, que ajuda a entender a ligação química.',
          'Para uma distância escolhida, o circuito prepara um estado de teste. Medições repetidas dão uma estimativa da sua energia média, e um programa clássico usa esse valor para ajustar os ângulos e propor outro estado. Pelo princípio variacional, a energia média de um estado de teste válido é maior ou igual à menor energia do modelo.',
          'O simulador mostra a etapa de preparação que se repete nessa busca. Ao alterar os ângulos, o mesmo circuito prepara outros estados. A qualidade da estimativa depende dos estados que o circuito consegue alcançar, da precisão das medições e da escolha dos ângulos.',
        ],
        referencias: [
          { titulo: 'Artigo original do VQE', href: 'https://arxiv.org/abs/1304.3061' },
          { titulo: 'Experimento com hidrogênio', href: 'https://arxiv.org/abs/1512.06860' },
        ],
      },
    },
  },
  qaoa: {
    titulo: 'Circuito do QAOA',
    descricao: 'Mostra uma camada de custo e uma de mistura com ângulos fixos para o problema Max-Cut em um grafo em cadeia.',
    categoria: 'Otimização',
    detalhe: 'Max-Cut',
    circuito: qaoa,
    explicacao: {
      passos: [
        'Cada bit indica de que lado do corte fica um vértice da cadeia. As primeiras portas H dão a mesma probabilidade a todas as divisões.',
        'A camada de custo altera as fases conforme o número de arestas cortadas. Em seguida, as rotações Rx misturam as amplitudes e mudam as probabilidades.',
      ],
      observar: 'Em “Probabilidades”, procure |0101⟩ e |1010⟩. Cada um tem cerca de 22,40% e coloca vizinhos em lados opostos, cortando as três arestas.',
      aplicacao: {
        paragrafos: [
          'Imagine distribuir tarefas em dois horários para separar o maior número possível de pares que disputam um equipamento. Cada tarefa vira um vértice e cada disputa, uma aresta. O problema Max-Cut consiste em dividir os vértices em dois grupos e maximizar o número de arestas entre eles.',
          'O QAOA transforma a qualidade de cada divisão em uma diferença de fase e usa a mistura para alterar as probabilidades. Na cadeia de quatro vértices do simulador, as duas sequências de bits que realizam o corte máximo somam cerca de 45% da probabilidade com uma camada. Numa escolha uniforme, elas somariam 12,5%.',
          'Ao aplicar o algoritmo a outros problemas de otimização, cada medição fornece um candidato que pode ser avaliado. A busca pelos ângulos tenta elevar a qualidade média dos candidatos. O desempenho depende do problema, dos ângulos e do número de camadas.',
        ],
        referencias: [
          { titulo: 'Artigo original do QAOA', href: 'https://arxiv.org/abs/1411.4028' },
          { titulo: 'Efeito do número de camadas', href: 'https://arxiv.org/abs/2004.09002' },
        ],
      },
    },
  },
  bb84: {
    titulo: 'Distribuição de chaves BB84',
    descricao: 'Alice envia o bit 1 preparado na base X. Escolha a base de medição de Bob para comparar as duas leituras.',
    categoria: 'Criptografia quântica',
    detalhe: 'Uma rodada',
    circuito: bb84,
    explicacao: (baseDeBob: BaseBB84): ExplicacaoDemonstracao => ({
      passos: [
        'Alice usa X e H para preparar |−⟩, o bit 1 na base X.',
        baseDeBob === 'X'
          ? 'Bob usa a segunda H para medir na base X e recupera o bit 1 com certeza. Como as bases coincidem, o bit é mantido na chave bruta.'
          : 'Bob mede diretamente na base Z. Cada bit tem 50% de chance. A rodada é descartada na comparação das bases.',
      ],
      observar: 'Veja o bit registrado em “Medições desta execução”.',
      aplicacao: {
        paragrafos: [
          'Para criptografar mensagens com uma chave simétrica, Alice e Bob precisam compartilhar a mesma chave secreta. O BB84 oferece uma forma de estabelecê-la usando qubits e um canal clássico autenticado, no qual ambos podem verificar a origem das mensagens públicas.',
          'Trocar a base de Bob no simulador mostra como a escolha da base muda o que ele aprende sobre o bit. No protocolo completo, Alice sorteia os bits e os dois sorteiam suas bases. Depois de anunciar as bases pelo canal clássico, conservam as rodadas em que elas coincidem e comparam uma amostra dos bits para estimar a taxa de erros. Uma tentativa de medir os qubits em trânsito pode aumentar essa taxa.',
          'Se a taxa estiver dentro do limite aceito, Alice e Bob corrigem as diferenças e condensam os bits restantes em uma chave menor. Sob as hipóteses da prova de segurança, esse processo limita a informação de um interceptador mesmo que ele tenha poder computacional ilimitado.',
        ],
        referencias: [
          { titulo: 'Artigo de Bennett e Brassard', href: 'https://arxiv.org/abs/2003.06557' },
          { titulo: 'Prova de segurança', href: 'https://arxiv.org/abs/quant-ph/0003004' },
        ],
      },
    }),
  },
}

export type Exemplo = keyof typeof demonstracoes
