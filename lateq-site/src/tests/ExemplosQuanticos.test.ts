import { cursos } from '../components/recursos/cursos-quanticos'
import { demonstracoes } from '../components/recursos/exemplos-quanticos'
import { executarCircuito, exportarQiskit } from '../lib/circuito-quantico'

describe('atividade de estimação de fase', () => {
  it('lê um quarto de volta como 01 nos dois qubits de leitura', () => {
    const algoritmos = cursos.find(({ id }) => id === 'algorithms')
    const pratica = algoritmos?.aulas.find(({ titulo }) => titulo === 'Estimação de fase quântica')?.pratica
    if (!pratica || typeof pratica === 'string') throw new Error('Circuito da aula indisponível')

    const { vetor } = executarCircuito(pratica)
    const picos = vetor.filter(({ probabilidade }) => probabilidade > 1e-10)

    expect(picos.map(({ ket }) => ket)).toEqual(['|101⟩'])
    expect(picos[0].probabilidade).toBeCloseTo(1, 10)
  })
})

describe('demonstração de Shor', () => {
  it('produz as fases 0 e 1/2 do registro de período dois', () => {
    const { vetor } = executarCircuito(demonstracoes.shor.circuito())
    const picos = vetor.filter(({ probabilidade }) => probabilidade > 1e-10)

    expect(picos.map(({ ket }) => ket)).toEqual(['|0000⟩', '|1000⟩'])
    for (const { probabilidade } of picos) expect(probabilidade).toBeCloseTo(0.5, 10)
  })
})

describe('demonstração do QAOA', () => {
  it('faz dos dois cortes máximos da cadeia os resultados mais prováveis', () => {
    const { vetor } = executarCircuito(demonstracoes.qaoa.circuito())
    const resultados = vetor.toSorted((a, b) => b.probabilidade - a.probabilidade)

    expect(resultados.slice(0, 2).map(({ ket }) => ket).sort()).toEqual(['|0101⟩', '|1010⟩'])
  })
})

describe('demonstração do BB84', () => {
  it('recupera o bit 1 quando Bob usa a mesma base de Alice', () => {
    const { medicoes } = executarCircuito(demonstracoes.bb84.circuito())

    expect(medicoes).toEqual([{ passo: 4, alvo: 0, resultado: 1 }])
  })

  it('mede 0 ou 1 com probabilidades iguais quando Bob usa a base Z', () => {
    const circuito = demonstracoes.bb84.circuito('Z')
    const { vetor } = executarCircuito({ ...circuito, portas: circuito.portas.slice(0, -1) })

    expect(vetor.map(({ ket }) => ket)).toEqual(['|0⟩', '|1⟩'])
    for (const { probabilidade } of vetor) expect(probabilidade).toBeCloseTo(0.5, 10)

    const sorteio = vi.spyOn(Math, 'random')
    try {
      sorteio.mockReturnValue(0.25)
      expect(executarCircuito(circuito).medicoes).toEqual([{ passo: 3, alvo: 0, resultado: 0 }])
      sorteio.mockReturnValue(0.75)
      expect(executarCircuito(circuito).medicoes).toEqual([{ passo: 3, alvo: 0, resultado: 1 }])
    } finally {
      sorteio.mockRestore()
    }
  })
})

describe('exportação em Qiskit', () => {
  it('preserva a ordem das portas, os controles, os ângulos e cada medição', () => {
    const codigo = exportarQiskit({
      qubits: 4,
      portas: [
        ['H', 0], ['X', 1], ['Y', 0], ['Z', 3], ['S', 3], ['T', 0], ['SX', 2],
        ['Rx', 1, null, null, -0.7], ['Ry', 0], ['Rz', 2, null, null, 0],
        ['CNOT', 2, 1], ['M', 2], ['CZ', 3, 0], ['CP', 1, 3, null, -Math.PI / 8],
        ['SWAP', 2, 0], ['Toffoli', 3, 2, 0], ['M', 2], ['M', 0],
      ],
    })

    expect(codigo.split('# MONTAR O CIRCUITO\n')[1].split('# VISUALIZAR O CIRCUITO')[0]).toBe([
      'qc = QuantumCircuit(4, 3)',
      'qc.h(0)',
      'qc.x(1)',
      'qc.y(0)',
      'qc.z(3)',
      'qc.s(3)',
      'qc.t(0)',
      'qc.sx(2)',
      'qc.rx(-0.7, 1)',
      'qc.ry(0.7853981633974483, 0)',
      'qc.rz(0, 2)',
      'qc.cx(1, 2)',
      'qc.measure(2, 0)',
      'qc.cz(0, 3)',
      'qc.cp(-0.39269908169872414, 3, 1)',
      'qc.swap(2, 0)',
      'qc.ccx(2, 0, 3)',
      'qc.measure(2, 1)',
      'qc.measure(0, 2)',
      '',
      '',
    ].join('\n'))
    expect(codigo).toContain('simulador.run(qc_compilado, shots=1000)')
    expect(codigo).toContain('plot_histogram(contagens, ax=eixo)')
  })

  it('exporta um circuito vazio com a quantidade de qubits selecionada', () => {
    const codigo = exportarQiskit({ qubits: 5, portas: [] })
    expect(codigo).toContain('qc = QuantumCircuit(5)\n\n# VISUALIZAR O CIRCUITO')
    expect(codigo).toContain('Statevector.from_instruction(qc)')
    expect(codigo).toContain('plot_distribution(estado.probabilities_dict(), ax=eixo)')
    expect(codigo).not.toMatch(/AerSimulator|\.measure|\.get_counts/)
  })
})
