import type { Circuito } from '../../lib/circuito-quantico'
import type { Curso } from './cursos-quanticos'

const pi = Math.PI
const bell: Circuito = { qubits: 2, portas: [['H', 0], ['CNOT', 1, 0]] }

export const emaranhamentoQuantico: Curso = {
  id: 'entanglement',
  titulo: 'Emaranhamento quântico',
  descricao: 'Aprenda a interpretar estados de vários qubits e acompanhe o uso do emaranhamento em protocolos de comunicação.',
  aulas: [
    {
      titulo: 'O que é emaranhamento?',
      texto: [
        'Ao descrever dois qubits, usamos kets como |00⟩ e |01⟩ para indicar uma sequência de dois bits. No simulador, a ordem é q1 q0, com q0 à direita. O módulo ao quadrado de cada amplitude dá a chance de observar aquela sequência. Para entender o emaranhamento, vamos comparar duas preparações do mesmo par de qubits.',
        { subtitulo: 'Quando cada qubit tem seu próprio estado' },
        'O simulador começa em |00⟩. Uma H em q0 prepara |+⟩ = (|0⟩ + |1⟩)/√2, enquanto q1 permanece em |0⟩. O produto tensorial, indicado por ⊗, combina esses dois estados. Como q1 vale 0 nos dois termos, o estado conjunto contém |00⟩ e |01⟩. Um estado puro, descrito por um vetor de amplitudes, é separável quando pode ser escrito como um produto assim.',
        { formula: '|0⟩ ⊗ |+⟩ = (|00⟩ + |01⟩)/√2' },
        { subtitulo: 'Quando precisamos descrever o par junto' },
        'Aplique CNOT com q0 como controle e q1 como alvo. Essa porta inverte o alvo nos termos em que o controle vale 1. O termo |00⟩ permanece e |01⟩ vira |11⟩. Para um produto ter amplitudes em |00⟩ e |11⟩, os dois qubits teriam de contribuir com 0 e 1. O produto também geraria |01⟩ e |10⟩, em conflito com as amplitudes de saída. O par de Bell resultante está emaranhado.',
        { formula: '|Φ⁺⟩ = (|00⟩ + |11⟩)/√2' },
        'Na base computacional, as duas leituras sempre coincidem. Cada qubit sozinho dá 0 ou 1 com 50% de chance. A esfera de Bloch mostra esse estado individual no centro, que representa um estado misto com resultados equiprováveis em qualquer base.',
      ],
      resumo: 'O par de Bell tem um estado puro conjunto. Cada qubit, observado sozinho, é descrito por um estado misto.',
      pratica: bell,
      passosPratica: [
        'Em “Probabilidades”, observe os dois resultados possíveis do par. Na “Esfera de Bloch”, veja onde fica o ponto de q0 e o de q1.',
        'Remova a CNOT e execute. Compare a distribuição e a posição dos dois pontos no circuito que prepara q1 em |0⟩ e q0 em |+⟩.',
      ],
    },
    {
      titulo: 'Os quatro estados de Bell',
      texto: [
        'O estado |Φ⁺⟩ é um dos quatro estados que formam a base de Bell. Essa base fornece quatro estados de referência para descrever um par de qubits. Para reconhecer cada um, observe os dois kets que aparecem na superposição e a relação de fase entre suas amplitudes.',
        { formula: '|Φ±⟩ = (|00⟩ ± |11⟩)/√2' },
        { formula: '|Ψ±⟩ = (|01⟩ ± |10⟩)/√2' },
        { subtitulo: 'O que dizem a letra e o sinal' },
        'Na família Φ, os bits coincidem em cada resultado possível. Na família Ψ, os bits são opostos. O sinal + ou − indica a fase relativa. Dois estados da mesma família dão a mesma distribuição na base computacional, pois trocar um sinal preserva o módulo das amplitudes.',
        { subtitulo: 'Preparar e reconhecer cada estado' },
        'Aplique H em q0 e depois CNOT com q0 no controle e q1 no alvo. Cada entrada da base computacional produz um dos estados de Bell. A tabela indica o resultado até uma fase global, um fator comum às amplitudes que preserva as probabilidades.',
        { visual: {
          tipo: 'tabela',
          legenda: 'Estado preparado por H em q0 seguida de CNOT',
          colunas: ['Entrada (q1 q0)', 'Estado de Bell'],
          linhas: [['|00⟩', '|Φ⁺⟩'], ['|01⟩', '|Φ⁻⟩'], ['|10⟩', '|Ψ⁺⟩'], ['|11⟩', '|Ψ⁻⟩']],
        } },
        'Para ler na base de Bell, aplique as portas em ordem inversa. Faça a mesma CNOT e então H em q0. Assim, o estado de Bell volta a um único ket da base computacional. Os dois bits que você mede identificam tanto a família quanto o sinal.',
      ],
      resumo: 'A família indica a relação entre os bits. A leitura na base de Bell também recupera o sinal ao inverter a preparação.',
      pratica: { qubits: 2, portas: [['X', 1], ['H', 0], ['CNOT', 1, 0]] },
      passosPratica: [
        'Use a tabela para identificar o estado preparado a partir de |10⟩. Em “Probabilidades”, observe os dois resultados da família Ψ.',
        'Acrescente CNOT com controle q0 e alvo q1 e depois H em q0. Execute e confira o ket recuperado.',
      ],
    },
    {
      titulo: 'Paradoxo EPR e teorema de Bell',
      texto: [
        'Em 1935, Einstein, Podolsky e Rosen perguntaram se a mecânica quântica descrevia toda a realidade. Em 1964, Bell mostrou como colocar uma explicação local à prova. Nesse tipo de modelo, cada lado recebe instruções para responder às suas próprias medições, e as escolhas de medição são independentes da preparação.',
        { subtitulo: 'Como medir as correlações' },
        'No teste CHSH, Alice e Bob escolhem cada um entre duas medições. Convertem o bit 0 em +1 e o bit 1 em −1. O produto vale +1 quando os bits são iguais e −1 quando são diferentes. Para cada combinação de escolhas x e y, a correlação Eₓᵧ é a média desse produto.',
        { formula: 'Eₓᵧ = P(bits iguais) − P(bits diferentes)' },
        'O número S soma três correlações e subtrai a quarta. Para modelos de variáveis ocultas locais sob as hipóteses do teste, |S| é no máximo 2. O máximo permitido pela teoria quântica é 2√2. O estado |Φ⁺⟩ atinge esse valor com as escolhas adequadas.',
        { formula: 'S = E₀₀ + E₀₁ + E₁₀ − E₁₁' },
        { subtitulo: 'As escolhas no circuito' },
        'Alice lê q0 na base computacional para a escolha 0 e na base X para a escolha 1, com H antes da leitura. Bob lê q1 depois de Ry(−45°) para a escolha 0 ou de Ry(45°) para a escolha 1. No circuito ideal, as correlações E₀₀, E₀₁ e E₁₀ valem 1/√2, e E₁₁ vale −1/√2. Juntas elas dão S = 2√2.',
        'Em 2015, Hensen e colaboradores observaram uma violação tratando no mesmo teste as brechas de localidade e de detecção. Para estimar as correlações, Alice e Bob reúnem seus registros por um canal clássico.',
      ],
      resumo: 'CHSH combina quatro correlações. Um |S| acima de 2 é incompatível com o modelo local sob as hipóteses do teste.',
      pratica: { qubits: 2, portas: [...bell.portas, ['H', 0], ['Ry', 1, null, null, -pi / 4]] },
      passosPratica: [
        'Em “Probabilidades”, compare os pares de bits iguais (00 e 11) com os pares diferentes (01 e 10).',
        'Mantenha H em q0. Remova Ry(−45°), adicione Ry com 45° em q1 e execute. Compare quais pares ficam mais prováveis.',
      ],
    },
    {
      titulo: 'Estados GHZ',
      texto: [
        'Os estados de Greenberger, Horne e Zeilinger, abreviados como GHZ, estendem a preparação de Bell a três ou mais qubits. Vamos acompanhar o caso de três fios. O simulador mostra os dígitos na ordem q2 q1 q0, então mudar q0 altera o dígito mais à direita.',
        { subtitulo: 'Como a superposição chega aos três fios' },
        'Parta de |000⟩. A porta H em q0 prepara uma superposição de |000⟩ e |001⟩. A primeira CNOT tem controle q0 e alvo q1, levando |001⟩ a |011⟩. A segunda CNOT usa q1 como controle e q2 como alvo, levando |011⟩ a |111⟩. As duas CNOTs preservam o termo |000⟩.',
        { formula: '|GHZ⟩ = (|000⟩ + |111⟩)/√2' },
        'A medição dos três qubits na base computacional registra 000 ou 111 com 50% de chance cada. Se tentássemos escrever q2 separado do par q1 q0, um produto com os termos |000⟩ e |111⟩ também geraria |011⟩ e |100⟩. O mesmo raciocínio vale para qualquer um dos três qubits. A superposição é um estado emaranhado dos três.',
        { subtitulo: 'O que resta quando olhamos apenas o par' },
        'Se desconsiderarmos q2 depois de preparar GHZ, os dois termos ficam associados a estados diferentes do qubit que ficou de fora. O par q1 q0 é descrito por uma mistura de |00⟩ e |11⟩ com pesos iguais. Essa mistura é separável porque pode ser produzida sorteando qual dos dois estados produto preparar.',
        'Ao retirar a última CNOT do circuito, você muda a preparação e deixa q2 em |0⟩. Nesse circuito, q1 e q0 ainda formam um par de Bell.',
      ],
      resumo: 'O estado GHZ é emaranhado em conjunto. Ao desconsiderar um dos qubits, o par restante conserva correlações como uma mistura separável.',
      pratica: { qubits: 3, portas: [['H', 0], ['CNOT', 1, 0], ['CNOT', 2, 1]] },
      passosPratica: [
        'Em “Probabilidades”, observe as duas sequências do GHZ e confira a relação entre seus três bits.',
        'Remova a última CNOT, que tem q2 como alvo, e execute. Observe o que acontece com o dígito de q2 e com os bits de q1 e q0.',
      ],
    },
    {
      titulo: 'Teletransporte quântico',
      texto: [
        'Alice tem um qubit q0 em um estado que deseja transferir para Bob. Ela também tem q1, que forma um par de Bell com q2, o qubit de Bob. Esse par compartilhado é o recurso inicial. O protocolo recupera em q2 o estado que estava em q0, mesmo quando Alice desconhece suas amplitudes.',
        { subtitulo: 'A leitura de Alice e as correções de Bob' },
        'Alice aplica CNOT com controle q0 e alvo q1, depois H em q0. Essa é a sequência que você usou para ler na base de Bell. Alice mede os dois fios na base computacional e envia o par de bits a Bob por um canal clássico. O bit de q1 determina se Bob aplica X em q2. O de q0 determina se ele aplica Z.',
        { visual: {
          tipo: 'tabela',
          legenda: 'Correções em q2 a partir dos bits de Alice',
          colunas: ['Bits recebidos (q1 q0)', 'Operação de Bob'],
          linhas: [['00', 'Preserva o estado'], ['01', 'Z'], ['10', 'X'], ['11', 'X seguida de Z']],
        } },
        'Os bits informam qual correção fazer. Com essas correções e o par compartilhado, Bob recupera em q2 as amplitudes do estado de entrada. As medidas de Alice encerram o uso de q0 como portador daquela preparação.',
        { subtitulo: 'O circuito com medições adiadas' },
        'O exemplo adia as medições de q0 e q1. Em seu lugar, as portas controladas usam esses qubits para aplicar as correções em q2. A entrada é preparada com Ry(60°) em q0. Após as correções, q2 apresenta a mesma inclinação do vetor preparado pela rotação inicial.',
      ],
      resumo: 'O teletransporte usa um par de Bell compartilhado e dois bits clássicos para recuperar o estado original em outro qubit.',
      pratica: {
        qubits: 3,
        portas: [['Ry', 0, null, null, pi / 3], ['H', 1], ['CNOT', 2, 1], ['CNOT', 1, 0], ['H', 0], ['CNOT', 2, 1], ['CZ', 2, 0]],
      },
      passosPratica: [
        'Em “Esfera de Bloch”, selecione q2 e observe a direção do vetor recuperado.',
        'Para comparar com a entrada, use “Limpar” e prepare q0 com Ry(60°). Execute e veja o vetor de q0 na esfera.',
      ],
    },
    {
      titulo: 'Aplicações do emaranhamento',
      texto: [
        'O teletransporte usou um par emaranhado para transferir um estado quântico. Na codificação superdensa, a tarefa é comunicar dois bits clássicos. Alice e Bob começam com um par |Φ⁺⟩ já compartilhado. Alice pode transformar seu qubit q0 de acordo com a mensagem e depois enviá-lo a Bob.',
        { subtitulo: 'Uma mensagem para cada estado de Bell' },
        'A operação em q0 escolhe um dos quatro estados de Bell. Ao receber esse qubit, Bob tem o par completo. Ele aplica CNOT com q0 no controle e depois H em q0, como na leitura da base de Bell. O resultado na base computacional, lido na ordem q1 q0, recupera os dois bits escolhidos por Alice.',
        { visual: {
          tipo: 'tabela',
          legenda: 'Codificação da mensagem no qubit de Alice',
          colunas: ['Mensagem', 'Operação em q0', 'Estado do par'],
          linhas: [['00', 'Preserva o estado', '|Φ⁺⟩'], ['01', 'Z', '|Φ⁻⟩'], ['10', 'X', '|Ψ⁺⟩'], ['11', 'Z seguida de X', '|Ψ⁻⟩']],
        } },
        'O protocolo usa dois recursos. O par de Bell precisa estar compartilhado desde o início, e Alice precisa enviar seu qubit para que Bob possa ler os dois juntos.',
        { subtitulo: 'Chaves, redes e correção de erros' },
        'No protocolo E91, os participantes medem pares emaranhados em bases diferentes. Parte dos resultados serve para testar as correlações. As leituras nas bases escolhidas para gerar a chave fornecem os bits que serão processados. Em redes quânticas, pares compartilhados podem permitir teletransporte entre nós. Em códigos de correção de erros, as correlações entre qubits físicos ajudam a proteger a informação de um qubit lógico.',
      ],
      resumo: 'A codificação superdensa combina um par previamente compartilhado com o envio de um qubit para comunicar dois bits clássicos.',
      pratica: { qubits: 2, portas: [['H', 0], ['CNOT', 1, 0], ['Z', 0], ['X', 0], ['CNOT', 1, 0], ['H', 0]] },
      passosPratica: [
        'Localize Z e X na etapa em que Alice codifica a mensagem. Confira em “Probabilidades” os dois bits recuperados por Bob.',
        'Remova apenas a porta X da etapa de Alice e execute. Use a tabela para interpretar a nova mensagem.',
      ],
    },
  ],
  exercicios: [
    {
      enunciado: 'Qual dos estados abaixo é um estado emaranhado de dois qubits?',
      opcoes: ['|00⟩', '(|00⟩ + |01⟩)/√2', '(|01⟩ + |10⟩)/√2', '|+⟩ ⊗ |+⟩'],
      correta: 2,
      explicacao: 'O estado (|01⟩ + |10⟩)/√2 é o par de Bell |Ψ⁺⟩. Um produto com amplitudes para 01 e 10 também teria amplitudes para 00 e 11.',
    },
    {
      enunciado: 'Qual é o maior valor de |S| que a teoria quântica permite no teste CHSH?',
      opcoes: ['1', '2', '2√2', '4'],
      correta: 2,
      explicacao: 'As quatro correlações ideais de um par de Bell com escolhas adequadas dão 2√2. O limite de um modelo de variáveis ocultas locais, sob as hipóteses do teste, é 2.',
    },
    {
      enunciado: 'No teletransporte de um qubit, quantos bits clássicos Alice envia para que Bob escolha as correções?',
      opcoes: ['0', '1', '2', '4'],
      correta: 2,
      explicacao: 'O bit medido em q1 determina a correção X e o bit medido em q0 determina a correção Z. Juntos, eles identificam a operação que recupera o estado.',
    },
  ],
}
