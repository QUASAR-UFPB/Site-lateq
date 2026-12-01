// Motor de vetor de estado adaptado do QuantumLab (licença MIT em public/assets/quantumlab-LICENSE.txt).
export type Porta =
  | 'H' | 'X' | 'Y' | 'Z' | 'S' | 'T' | 'SX' | 'Rx' | 'Ry' | 'Rz'
  | 'CNOT' | 'CZ' | 'CP' | 'SWAP' | 'Toffoli' | 'M'

export type Operacao = readonly [
  porta: Porta, alvo: number, controle?: number | null, segundoControle?: number | null, angulo?: number,
]
export type Circuito = { qubits: number; portas: readonly Operacao[] }
type Complexo = readonly [real: number, imaginario: number]
type Par = readonly [Complexo, Complexo]
type Matriz = readonly [Par, Par]

const zero: Complexo = [0, 0]
const um: Complexo = [1, 0]
const meio: Complexo = [Math.SQRT1_2, 0]
const anguloPadrao = Math.PI / 4
const polar = (angulo: number): Complexo => [Math.cos(angulo), Math.sin(angulo)]
const moduloQuadrado = ([a, b]: Complexo) => a * a + b * b

const somar = ([a, b]: Complexo, [c, d]: Complexo): Complexo => [a + c, b + d]
const multiplicar = ([a, b]: Complexo, [c, d]: Complexo): Complexo => [a * c - b * d, a * d + b * c]

const matrizes = {
  H: [[meio, meio], [meio, [-Math.SQRT1_2, 0]]],
  X: [[zero, um], [um, zero]],
  Y: [[zero, [0, -1]], [[0, 1], zero]],
  Z: [[um, zero], [zero, [-1, 0]]],
  S: [[um, zero], [zero, [0, 1]]],
  T: [[um, zero], [zero, polar(Math.PI / 4)]],
  SX: [[[0.5, 0.5], [0.5, -0.5]], [[0.5, -0.5], [0.5, 0.5]]],
} satisfies Record<string, Matriz>

function matrizDaPorta(porta: Exclude<Porta, 'M' | 'SWAP'>, angulo = anguloPadrao): Matriz {
  const c = Math.cos(angulo / 2)
  const s = Math.sin(angulo / 2)
  switch (porta) {
    case 'Rx': return [[[c, 0], [0, -s]], [[0, -s], [c, 0]]]
    case 'Ry': return [[[c, 0], [-s, 0]], [[s, 0], [c, 0]]]
    case 'Rz': return [[polar(-angulo / 2), zero], [zero, polar(angulo / 2)]]
    case 'CP': return [[um, zero], [zero, polar(angulo)]]
    case 'CNOT':
    case 'Toffoli': return matrizes.X
    case 'CZ': return matrizes.Z
    default: return matrizes[porta]
  }
}

function medir(estado: Complexo[], bit: number): 0 | 1 {
  const chances = [0, 0]
  estado.forEach((amplitude, indice) => {
    chances[indice & bit ? 1 : 0] += moduloQuadrado(amplitude)
  })
  const resultado = Math.random() * (chances[0] + chances[1]) < chances[0] ? 0 : 1
  const norma = Math.sqrt(chances[resultado])
  estado.forEach(([a, b], indice) => {
    estado[indice] = Number(Boolean(indice & bit)) === resultado ? [a / norma, b / norma] : zero
  })
  return resultado
}

export function executarCircuito(circuito: Circuito) {
  const estado = Array<Complexo>(1 << circuito.qubits).fill(zero)
  estado[0] = um
  const medicoes: { passo: number; alvo: number; resultado: 0 | 1 }[] = []

  circuito.portas.forEach(([porta, alvo, controle, segundoControle, angulo], indice) => {
    const bit = 1 << alvo
    if (porta === 'M') {
      medicoes.push({ passo: indice + 1, alvo, resultado: medir(estado, bit) })
      return
    }

    const primeiroBit = controle == null ? 0 : 1 << controle
    if (porta === 'SWAP') {
      for (let i = 0; i < estado.length; i++) {
        if (!(i & bit) && (i & primeiroBit)) {
          const par = i ^ bit ^ primeiroBit
          const amplitude = estado[i]
          estado[i] = estado[par]
          estado[par] = amplitude
        }
      }
      return
    }

    const controles = primeiroBit | (segundoControle == null ? 0 : 1 << segundoControle)
    const [[m00, m01], [m10, m11]] = matrizDaPorta(porta, angulo)
    for (let i = 0; i < estado.length; i++) {
      if ((i & bit) || (i & controles) !== controles) continue
      const par = i | bit
      const a = estado[i]
      const b = estado[par]
      estado[i] = somar(multiplicar(m00, a), multiplicar(m01, b))
      estado[par] = somar(multiplicar(m10, a), multiplicar(m11, b))
    }
  })

  const vetor = estado.map((amplitude, i) => ({
    ket: '|' + i.toString(2).padStart(circuito.qubits, '0') + '⟩',
    amplitude,
    probabilidade: moduloQuadrado(amplitude),
  }))

  return { circuito, vetor, medicoes }
}

export type Resultado = ReturnType<typeof executarCircuito>

export function exportarQiskit({ qubits, portas }: Circuito): string {
  const totalMedicoes = portas.filter(([porta]) => porta === 'M').length
  let bitClassico = 0
  const comandos = portas.map(([porta, alvo, controle, segundoControle, angulo = anguloPadrao]) => {
    switch (porta) {
      case 'M': return `qc.measure(${alvo}, ${bitClassico++})`
      case 'CNOT': return `qc.cx(${controle}, ${alvo})`
      case 'CZ': return `qc.cz(${controle}, ${alvo})`
      case 'CP': return `qc.cp(${angulo}, ${controle}, ${alvo})`
      case 'SWAP': return `qc.swap(${alvo}, ${controle})`
      case 'Toffoli': return `qc.ccx(${controle}, ${segundoControle}, ${alvo})`
      case 'Rx':
      case 'Ry':
      case 'Rz': return `qc.${porta.toLowerCase()}(${angulo}, ${alvo})`
      default: return `qc.${porta.toLowerCase()}(${alvo})`
    }
  })
  const registradores = totalMedicoes ? `${qubits}, ${totalMedicoes}` : String(qubits)
  const dependencias = totalMedicoes ? 'qiskit qiskit-aer matplotlib pylatexenc' : 'qiskit matplotlib pylatexenc'
  const importacoes = totalMedicoes ? [
    'from qiskit import QuantumCircuit, transpile',
    'from qiskit_aer import AerSimulator',
    'from qiskit.visualization import plot_histogram',
  ] : [
    'from qiskit import QuantumCircuit',
    'from qiskit.quantum_info import Statevector',
    'from qiskit.visualization import plot_distribution',
  ]
  const resultados = totalMedicoes ? [
    '# EXECUTAR',
    'simulador = AerSimulator()',
    'qc_compilado = transpile(qc, simulador, optimization_level=0)',
    'resultado = simulador.run(qc_compilado, shots=1000).result()',
    'contagens = resultado.get_counts()',
    '',
    '# HISTOGRAMA',
    '_, eixo = plt.subplots()',
    'plot_histogram(contagens, ax=eixo)',
  ] : [
    '# CALCULAR AS PROBABILIDADES',
    'estado = Statevector.from_instruction(qc)',
    '',
    '# DISTRIBUIÇÃO DE PROBABILIDADES',
    '_, eixo = plt.subplots()',
    'plot_distribution(estado.probabilities_dict(), ax=eixo)',
  ]

  return [
    'import matplotlib.pyplot as plt',
    ...importacoes,
    `# Dependências: pip install ${dependencias}`,
    '',
    '# MONTAR O CIRCUITO',
    `qc = QuantumCircuit(${registradores})`,
    ...comandos,
    '',
    '# VISUALIZAR O CIRCUITO',
    '_, eixo_circuito = plt.subplots()',
    'qc.draw(output="mpl", ax=eixo_circuito)',
    '',
    ...resultados,
    '',
    'plt.show()',
    '',
  ].join('\n')
}

/** Coordenadas da matriz de densidade reduzida no qubit indicado. */
export function vetorDeBloch(vetor: Resultado['vetor'], qubit: number): readonly [number, number, number] {
  const bit = 1 << qubit
  let x = 0
  let y = 0
  let z = 0
  vetor.forEach((linha, indice) => {
    if (indice & bit) return
    const outraLinha = vetor[indice | bit]
    const [a, b] = linha.amplitude
    const [c, d] = outraLinha.amplitude
    x += 2 * (a * c + b * d)
    y += 2 * (a * d - b * c)
    z += linha.probabilidade - outraLinha.probabilidade
  })
  return [x, y, z]
}
