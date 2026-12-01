import type { Curso } from './cursos-quanticos'
import { exemploShor } from './exemplos-quanticos'

const pi = Math.PI
const { base, modulo, periodo, fatores: [fatorMenor, fatorMaior] } = exemploShor
const potenciaShor = base ** (periodo / 2)

export const algoritmosQuanticos: Curso = {
  id: 'algorithms',
  titulo: 'Algoritmos quânticos',
  descricao: 'Entenda como circuitos quânticos revelam padrões, favorecem respostas e ajudam a encontrar períodos.',
  aulas: [
    {
      titulo: 'O que faz um algoritmo ser quântico?',
      texto: [
        'Um algoritmo é uma sequência de passos para resolver um problema. Em um algoritmo quântico, parte desses passos usa um circuito de qubits. O circuito prepara um estado, aplica portas que o transformam e pode terminar com uma medição que fornece um resultado clássico. Em vários dos exemplos deste minicurso, é a combinação das amplitudes que torna a resposta legível.',
        { subtitulo: 'Da preparação à leitura' },
        'Uma superposição atribui amplitudes a várias sequências possíveis de bits. O módulo ao quadrado de cada amplitude dá a probabilidade daquela sequência na medição. Durante o circuito, uma porta pode mudar a fase de uma amplitude. Quando outra porta combina as contribuições, elas podem se reforçar ou se cancelar. Esse processo é chamado de interferência.',
        'Em um único qubit, H prepara uma superposição de |0⟩ e |1⟩ a partir de |0⟩. Z muda o sinal da amplitude de |1⟩. Uma H final combina as contribuições de modo que |1⟩ seja a saída certa. Ao retirar Z, as duas H devolvem |0⟩. Esse circuito pequeno mostra como uma mudança de fase pode alterar a resposta.',
        { subtitulo: 'O que o oráculo fornece' },
        'Em alguns problemas, o circuito consulta uma operação chamada oráculo. Ela usa uma regra do problema, como indicar se uma entrada é o item procurado. O mesmo oráculo pode conter várias portas. Quando comparamos algoritmos pelo número de consultas, cada chamada ao oráculo conta uma vez.',
      ],
      resumo: 'Ao ler um algoritmo, localize a preparação, a etapa que registra informação nas amplitudes e a operação que torna essa informação observável.',
      pratica: { qubits: 1, portas: [['H', 0], ['Z', 0], ['H', 0]] },
      passosPratica: [
        'Abra “Probabilidades” e observe a saída de H, Z, H.',
        'Remova Z, execute o circuito de duas H e compare a saída com a anterior.',
      ],
    },
    {
      titulo: 'Algoritmo de Deutsch–Jozsa',
      texto: [
        'Imagine uma função f que recebe uma sequência x de n bits e devolve o bit f(x). Ela é constante se responde com o mesmo valor para todas as entradas. É balanceada se responde 0 para metade delas e 1 para a outra metade. O problema vem com a promessa de que vale uma dessas duas condições. A tarefa é descobrir qual delas descreve a função.',
        { subtitulo: 'A consulta grava sinais' },
        'As portas H preparam os qubits de entrada em uma superposição uniforme. Há também um qubit auxiliar, preparado em |−⟩ = (|0⟩ − |1⟩)/√2. Para cada entrada x, o oráculo aplica X ao auxiliar quando a resposta da função vale 1. Como X|−⟩ = −|−⟩, a amplitude da entrada x ganha um sinal negativo. Quando a resposta vale 0, o sinal é preservado.',
        { subtitulo: 'As H finais revelam o padrão' },
        'A amplitude do resultado com todos os bits de entrada em 0 é a média dos sinais que o oráculo gravou. Em uma função constante, todos os sinais coincidem e a leitura da entrada dá apenas zeros. Em uma função balanceada, os sinais positivos e negativos se cancelam nessa saída. A leitura, então, sempre contém pelo menos um 1 nos qubits de entrada.',
        'O algoritmo obtém essa resposta com uma consulta quântica. Um método clássico determinístico pode precisar de 2^(n−1) + 1 consultas no pior caso para ter certeza. Um método clássico que admite uma chance de erro pode decidir com menos consultas, usando uma amostra de entradas.',
      ],
      resumo: 'Sob a promessa de função constante ou balanceada, o registro de entrada termina todo em 0 no primeiro caso e contém pelo menos um 1 no segundo.',
      pratica: { qubits: 2, portas: [['X', 1], ['H', 0], ['H', 1], ['CNOT', 1, 0], ['H', 0]] },
      passosPratica: [
        'No circuito com f(0) = 0 e f(1) = 1, observe apenas q0, o dígito da direita, em “Probabilidades”. q1 é o auxiliar.',
        'Remova a CNOT para testar a função constante f(x) = 0. Execute e compare o dígito de q0.',
      ],
    },
    {
      titulo: 'Algoritmo de Bernstein–Vazirani',
      texto: [
        'A consulta por fase da aula anterior também pode revelar uma sequência inteira. Imagine uma sequência secreta s com n bits. Você escolhe uma sequência de teste x. A função multiplica os bits de x e s posição por posição, soma esses produtos e devolve a paridade da soma. O retorno é 0 para uma soma par e 1 para uma soma ímpar.',
        { subtitulo: 'Como cada posição aparece na resposta' },
        'Para s = 11, a consulta x = 01 testa o bit da direita e dá 1. A consulta x = 10 testa o bit da esquerda e também dá 1. Já x = 11 dá 0, pois os dois produtos valem 1 e a soma é par. Consultar uma posição de cada vez recupera o segredo em n chamadas clássicas. Para determinar qualquer sequência com certeza, n bits de resposta são necessários.',
        { subtitulo: 'Uma chamada quântica recupera a sequência' },
        'As H iniciais preparam as entradas, e o auxiliar começa em |−⟩. No exemplo, cada posição em que s vale 1 controla uma CNOT sobre esse auxiliar. As CNOTs juntas implementam uma chamada ao oráculo. Cada combinação x recebe o sinal associado à sua paridade. As H finais fazem esse padrão de sinais interferir de modo que a sequência s apareça no registro de entrada.',
        'No simulador, o resultado inclui o qubit auxiliar q2 à esquerda. Para ler o segredo, use os dois dígitos restantes, na ordem q1 q0.',
      ],
      resumo: 'As CNOTs do oráculo codificam s nos sinais. As H finais convertem esse padrão nos bits do segredo.',
      pratica: { qubits: 3, portas: [['X', 2], ['H', 0], ['H', 1], ['H', 2], ['CNOT', 2, 0], ['CNOT', 2, 1], ['H', 0], ['H', 1]] },
      passosPratica: [
        'Compare |011⟩ e |111⟩ em “Probabilidades”. Leia o segredo nos dois bits da direita.',
        'Remova a CNOT cujo controle é q1 e execute. Compare o segredo recuperado com o do circuito original.',
      ],
    },
    {
      titulo: 'Busca de Grover e amplificação de amplitude',
      texto: [
        'A busca de Grover procura um item marcado entre N possibilidades. O oráculo responde se uma entrada é a procurada. No início, os qubits de busca estão em uma superposição uniforme. Cada item tem a mesma amplitude e, nesse ponto, a mesma chance de ser medido.',
        { subtitulo: 'Marcar pela fase' },
        'O oráculo troca o sinal da amplitude do item marcado. Com quatro possibilidades, por exemplo, as amplitudes começam em +1/2. O oráculo que marca |11⟩ deixa a amplitude desse ket em −1/2. Como o módulo continua igual, as quatro probabilidades ainda são de 25%. A marca fica registrada no sinal.',
        { subtitulo: 'Amplificar pela reflexão' },
        'O difusor reflete cada amplitude em torno da média m das amplitudes. Uma amplitude a vira 2m − a. No exemplo, a média após a marcação é 1/4. A amplitude negativa é refletida para 1, e as outras três passam a zero. Assim, nesse caso de quatro possibilidades e um item marcado, uma rodada ideal concentra toda a probabilidade no item procurado.',
        { formula: 'a → 2m − a' },
        'Uma rodada reúne uma chamada ao oráculo e uma aplicação do difusor. Com um item marcado, Grover alcança alta probabilidade de acerto com um número de consultas da ordem de √N. Uma busca clássica sem estrutura precisa da ordem de N para uma chance comparável. Continuar além do ponto de maior probabilidade pode reduzir a chance de acerto.',
      ],
      resumo: 'O oráculo grava a marca no sinal. O difusor usa essa diferença para aumentar o peso do item procurado.',
      pratica: { qubits: 2, portas: [['H', 0], ['H', 1], ['CZ', 1, 0]] },
      passosPratica: [
        'Em “Vetor de estado”, encontre o sinal negativo da amplitude de |11⟩.',
        'Abra “Probabilidades” e compare as chances dos quatro resultados na etapa de marcação.',
      ],
    },
    {
      titulo: 'Busca de Grover no circuito',
      texto: [
        'Na demonstração de busca, três qubits representam oito códigos, de 000 a 111. A porta H no início de cada fio prepara os oito códigos com a mesma amplitude. Por isso, antes da busca, cada código aparece com probabilidade de 12,5%. O item marcado neste circuito é |111⟩.',
        { subtitulo: 'Identifique o oráculo e o difusor' },
        'O oráculo usa H, Toffoli e H em q2, com q0 e q1 como controles da Toffoli. Se os dois controles valem 1, q2 passa por H, X e H, cuja ação equivale à de Z. Z troca o sinal quando q2 também vale 1. Dessa forma, o sinal muda apenas na amplitude de |111⟩.',
        'As portas seguintes realizam o difusor. O circuito usa H e X nos três fios ao redor de outra operação de fase. Esse bloco implementa a reflexão em torno da média até um sinal comum a todas as amplitudes. Esse sinal é uma fase global e preserva as probabilidades.',
        { subtitulo: 'Leia o ganho em cada rodada' },
        'A demonstração repete o par oráculo e difusor duas vezes. A tabela acompanha a probabilidade do código marcado desde a preparação. Ao final, |111⟩ é o resultado mais provável, e os outros códigos ainda podem aparecer se houver uma medição.',
        { visual: {
          tipo: 'tabela',
          legenda: 'Probabilidade do código marcado |111⟩',
          colunas: ['Etapa', 'Probabilidade'],
          linhas: [['Preparação inicial', '12,5%'], ['Após uma rodada', '78,125%'], ['Após duas rodadas', '94,53% aproximadamente']],
        } },
      ],
      resumo: 'Em Grover, conte as rodadas completas de oráculo e difusor e acompanhe a probabilidade do item marcado.',
      pratica: 'grover',
      passosPratica: [
        'Localize a primeira Toffoli e as H em q2 que formam o oráculo de fase.',
        'Em “Probabilidades”, compare a chance final de |111⟩ com os 12,5% da preparação inicial.',
      ],
    },
    {
      titulo: 'Transformada quântica de Fourier',
      texto: [
        'A transformada quântica de Fourier, abreviada como QFT, reorganiza as amplitudes de um estado. Vamos começar com uma entrada que tem só um ket da base computacional. Depois da transformação, todos os kets aparecem com o mesmo módulo de amplitude. O que distingue essa saída é a sequência de fases.',
        { subtitulo: 'Leia a expressão de saída' },
        'Chame de x o número representado pelo ket de entrada, de k o número do ket de saída e de N o total de estados da base. Com n qubits, N vale 2ⁿ. Na soma abaixo, k percorre os inteiros de 0 a N − 1. O fator exp(iθ) tem módulo 1 e indica um giro de fase de θ radianos. A QFT dá a cada k um giro proporcional ao produto xk.',
        { formula: '|x⟩ → (1/√N) ∑ₖ exp(2πixk/N)|k⟩' },
        { subtitulo: 'Um ciclo de fases em quatro qubits' },
        'O exemplo começa em |0001⟩, ou x = 1. Com N = 16, a amplitude de |0000⟩ vale 0,25. Em |0100⟩, k vale 4 e a fase avança um quarto de volta, de modo que a amplitude é 0,25i. Os dois módulos são iguais, e cada saída tem 6,25% de probabilidade. Um gráfico de probabilidades mostra essa igualdade. A aba “Vetor de estado” mostra a diferença de fase.',
        'O circuito usa H, fases controladas e trocas de posição dos qubits. Na próxima aula, a QFT inversa vai converter um padrão de fases em um índice legível.',
      ],
      resumo: 'Para a entrada de base deste exemplo, a distribuição é uniforme e as fases variam com o índice de saída.',
      pratica: 'qft',
      passosPratica: [
        'Em “Vetor de estado”, deslize o gráfico até encontrar |0100⟩. Compare sua amplitude com a de |0000⟩.',
        'Abra “Probabilidades” e confira que esses dois kets têm a mesma chance de aparecer em uma medição.',
      ],
    },
    {
      titulo: 'Estimação de fase quântica',
      texto: [
        'Uma operação unitária U pode agir sobre um estado |u⟩ multiplicando o vetor por um único fator de fase. Nesse caso, |u⟩ é um autoestado de U. A estimação de fase busca o número φ que descreve esse fator, em voltas. Por exemplo, um quarto de volta corresponde a φ = 1/4.',
        { formula: 'U|u⟩ = exp(2πiφ)|u⟩' },
        { subtitulo: 'Como tornar a fase legível' },
        'Use um registro de leitura separado do qubit que contém |u⟩. As H colocam os qubits de leitura em superposição. Em seguida, cada um controla uma potência diferente de U. Quando um controle vale 1 em um termo da superposição, a potência de U acrescenta uma fase à amplitude desse termo. Assim, a fase aparece como uma diferença entre amplitudes do registro de leitura.',
        { subtitulo: 'Do quarto de volta ao binário' },
        'No exemplo, q2 contém |1⟩ e U é a porta S, que multiplica esse autoestado por i. O qubit q0 controla S e q1 controla S², que equivale a Z. O registro de leitura adquire o padrão de fases da QFT de |01⟩. Aplicar a QFT inversa aos dois qubits concentra a saída em 01.',
        'Com t qubits de leitura, o inteiro k obtido representa a fração k/2ᵗ. Aqui 01 é k = 1, e os dois qubits representam 1/4 de volta. Quando a fase tem uma representação exata com t bits, a leitura ideal acerta esse valor. Para outras fases, obtém-se uma distribuição de aproximações.',
      ],
      resumo: 'As potências controladas registram a fase. A QFT inversa transforma o padrão em bits de leitura.',
      pratica: {
        qubits: 3,
        portas: [
          ['X', 2], ['H', 0], ['H', 1],
          ['CP', 2, 0, null, pi / 2], ['CZ', 2, 1],
          ['SWAP', 0, 1], ['H', 0], ['CP', 1, 0, null, -pi / 2], ['H', 1],
        ],
      },
      passosPratica: [
        'Em “Probabilidades”, encontre |101⟩. Leia 01 nos bits q1 e q0. O 1 da esquerda pertence ao autoestado em q2.',
        'Remova as duas portas controladas que têm q2 como alvo, CP e CZ. Execute e compare os dois bits de leitura.',
      ],
    },
    {
      titulo: 'Algoritmo de Shor',
      texto: [
        'Para fatorar um inteiro composto e ímpar N, o algoritmo de Shor começa com uma pergunta sobre repetição. Escolha uma base a entre 2 e N − 1 que tenha máximo divisor comum 1 com N. Observe os restos de a elevado a potências sucessivas na divisão por N. O período r é o menor expoente positivo que devolve resto 1.',
        { subtitulo: 'Como o período produz fatores' },
        'Quando r é par, defina t = a^(r/2). Como t² deixa resto 1, o produto (t − 1)(t + 1) é divisível por N. Se o resto de t for diferente de 1 e de N − 1, cada um dos cálculos de máximo divisor comum, abreviado como mdc, fornece um fator próprio de N.',
        { formula: 'mdc(t − 1, N) e mdc(t + 1, N)' },
        `No exemplo, a = ${base} e N = ${modulo}. A primeira potência deixa resto ${base}. Com expoente ${periodo}, a potência vale ${base ** periodo} e deixa resto 1. O período é r = ${periodo}, de modo que t = ${potenciaShor}. Os dois máximos divisores comuns recuperam os fatores.`,
        { formula: `mdc(${potenciaShor - 1}, ${modulo}) = ${fatorMaior} e mdc(${potenciaShor + 1}, ${modulo}) = ${fatorMenor}` },
        { subtitulo: 'O que o circuito do site demonstra' },
        'O algoritmo completo usa estimação de fase sobre a operação de multiplicar por a e tomar o resto da divisão por N. A demonstração do site começa com um registro de índices pares já preparado para isolar a leitura do período. A QFT inversa converte esse padrão de dois em dois em dois picos de probabilidade.',
        'Com quatro qubits, os índices 0 e 8 correspondem às frações 0 e 8/16 = 1/2. O segundo pico revela o período 2. A leitura 0 corresponde à fração 0/1 e pede outra amostra para recuperar o período.',
      ],
      resumo: 'A parte quântica fornece informação sobre o período. Com um período adequado, a aritmética clássica recupera os fatores.',
      pratica: 'shor',
      passosPratica: [
        'Em “Probabilidades”, localize os dois picos em |0000⟩ e |1000⟩.',
        'Relacione |1000⟩ à fração 1/2 e ao período 2 do exemplo.',
      ],
    },
    {
      titulo: 'Algoritmos variacionais VQE e QAOA',
      texto: [
        'Um algoritmo variacional começa com um circuito que tem parâmetros ajustáveis, como ângulos de rotação. Um conjunto de ângulos produz um estado e um resultado que pode ser avaliado. Um programa clássico usa a avaliação para sugerir os próximos ângulos. O ciclo de preparar, avaliar e ajustar busca melhorar o resultado ao longo das tentativas.',
        { subtitulo: 'VQE busca uma energia baixa' },
        'No VQE, o circuito que prepara o estado de teste se chama ansatz. Seus parâmetros definem quais estados podem ser preparados. Uma série de medições estima a energia média para um estado. O programa clássico ajusta os ângulos para buscar a menor energia dentro dessa família de estados. Na demonstração, as rotações Ry e Rz e as CNOTs mostram a etapa de preparação.',
        { subtitulo: 'QAOA favorece boas soluções de otimização' },
        'No QAOA, uma camada de custo registra nas fases a qualidade das respostas. Outra camada, chamada de mistura, combina as amplitudes. Os ângulos dessas camadas influenciam a distribuição de resultados. No problema Max-Cut, cada bit indica a qual de dois grupos pertence um vértice. A pontuação conta as arestas que ligam vértices em grupos diferentes.',
        'Na cadeia de quatro vértices da demonstração, há três arestas. As sequências 0101 e 1010 alternam os grupos ao longo da cadeia e separam os três pares vizinhos. Com os ângulos escolhidos no exemplo, essas são as duas saídas mais prováveis.',
      ],
      resumo: 'Os exemplos mostram circuitos com ângulos fixos. Nos algoritmos variacionais, a avaliação da energia ou do custo orienta a escolha dos próximos ângulos.',
      pratica: 'vqe',
      passosPratica: [
        'No circuito do VQE, identifique as rotações Ry e Rz e as CNOTs que ligam os fios.',
        'No menu “Algoritmos”, encontre “Circuito do QAOA” e clique em “Carregar circuito”. Em “Probabilidades”, observe as duas divisões mais prováveis.',
      ],
    },
    {
      titulo: 'Vantagem quântica e limites',
      texto: [
        'Uma afirmação de vantagem quântica precisa dizer qual problema foi resolvido, qual recurso foi contado e qual método clássico serviu de comparação. Consultas ao oráculo, portas do circuito e tempo total são medidas diferentes. O resultado de uma comparação depende também do tamanho da entrada e da probabilidade de acerto exigida.',
        { subtitulo: 'O que a comparação conta' },
        'Para busca sem estrutura com um item marcado, Grover precisa da ordem de √N consultas para ter alta chance de acerto, e a busca clássica precisa da ordem de N sob as mesmas condições. Para comparar o tempo total, inclua o custo de preparar o registro, implementar cada consulta e fazer as leituras. Em Shor, o custo teórico em um computador quântico ideal cresce como um polinômio no número de bits do inteiro a fatorar.',
        { subtitulo: 'Do circuito ideal à execução física' },
        'O simulador calcula as amplitudes de um circuito com portas ideais. A aba de probabilidades é uma previsão para a medição. Uma leitura efetiva produz uma amostra, como uma sequência de bits em Grover. Num dispositivo físico, erros nas operações e nas medições também podem afetar as amostras.',
        'A correção de erros quânticos protege a informação ao distribuí-la entre qubits físicos que representam um qubit lógico. Essa proteção acrescenta qubits e operações ao custo de uma execução. Para avaliar um ganho na prática, leve em conta esses recursos e a quantidade de amostras necessária.',
      ],
      resumo: 'Uma comparação responsável especifica a tarefa, a medida de custo, a chance de acerto e o método clássico usado como referência.',
      pratica: 'grover',
      passosPratica: [
        'Em “Probabilidades”, localize o resultado mais provável do circuito de Grover.',
        'Use o ícone de medidor para acrescentar uma medição ao final de cada fio e execute. Em “Medições desta execução”, compare a sequência registrada com a distribuição anterior.',
      ],
    },
  ],
  exercicios: [
    {
      enunciado: 'Sob a promessa de uma função constante ou balanceada, quantas vezes Deutsch–Jozsa consulta o oráculo?',
      opcoes: ['1', 'n', '√N', '2^(n−1) + 1'],
      correta: 0,
      explicacao: 'Uma consulta grava o padrão de sinais. As H finais combinam esses sinais, e a leitura do registro de entrada distingue as duas classes com certeza.',
    },
    {
      enunciado: 'Na busca sem estrutura com um item marcado, que tipo de ganho Grover oferece no número de consultas?',
      opcoes: ['Nenhum', 'Quadrático', 'Exponencial', 'Logarítmico'],
      correta: 1,
      explicacao: 'Para uma chance alta de acerto, Grover usa da ordem de √N consultas, e a busca clássica usa da ordem de N. Esse é o ganho quadrático no número de consultas.',
    },
    {
      enunciado: 'Qual etapa dá a Shor a informação usada para obter os fatores de N?',
      opcoes: ['Ordenar as entradas', 'Colorir um grafo', 'Encontrar o período das potências módulo N', 'Buscar um item sem estrutura'],
      correta: 2,
      explicacao: 'A parte quântica ajuda a recuperar o período dos restos. Com um período adequado, os cálculos de máximo divisor comum dão os fatores.',
    },
  ],
}
