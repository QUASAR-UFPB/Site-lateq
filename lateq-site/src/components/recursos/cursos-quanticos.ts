// Aulas adaptadas do QuantumLab (licença MIT em public/assets/quantumlab-LICENSE.txt).
import type { Circuito } from '../../lib/circuito-quantico'
import type { Exemplo } from './exemplos-quanticos'
import { algoritmosQuanticos } from './algoritmos-quanticos'
import { emaranhamentoQuantico } from './emaranhamento-quantico'
import { fundamentos } from './fundamentos-quanticos'
import { portasQuanticas } from './portas-quanticas'

export type VisualAula =
  | { tipo: 'etapas'; legenda: string; etapas: { simbolo: string | { icone: 'medicao' }; titulo: string; descricao: string }[] }
  | { tipo: 'tabela'; legenda: string; colunas: string[]; linhas: string[][] }
  | { tipo: 'probabilidades'; legenda: string; valores: { estado: string; amplitude: string; percentual: number }[] }
  | { tipo: 'bloch'; legenda: string }

export type Trecho = string | { formula: string } | { lista: string[] } | { subtitulo: string } | { visual: VisualAula }
export type Pergunta = { enunciado: string; opcoes: string[]; correta: number; explicacao: string }
export type Aula = {
  titulo: string
  texto: Trecho[]
  resumo: string
  pratica?: Circuito | Exemplo
  passosPratica?: string[]
  dica?: string
}
export type Curso = {
  id: string
  titulo: string
  descricao: string
  aulas: Aula[]
  exercicios?: Pergunta[]
}

export const cursos: Curso[] = [
  fundamentos,
  portasQuanticas,
  algoritmosQuanticos,
  emaranhamentoQuantico,
]
