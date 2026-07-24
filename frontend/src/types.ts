export const STATUS_INDICADOR = ["Rascunho", "Em Análise", "Validado", "Rejeitado"] as const;
export type StatusIndicador = (typeof STATUS_INDICADOR)[number];

export const PRONTIDAO = ["Pendente", "Apto para Desenvolvimento"] as const;
export type Prontidao = (typeof PRONTIDAO)[number];

export const STATUS_DESENVOLVIMENTO = [
  "Backlog",
  "Em Desenvolvimento",
  "Em Teste",
  "Concluído",
  "Bloqueado",
] as const;
export type StatusDesenvolvimento = (typeof STATUS_DESENVOLVIMENTO)[number];

export const TIPO_INDICADOR = ["Quantidade", "Percentual", "Moeda", "Texto", "Sim/Não", "Data"] as const;
export type TipoIndicador = (typeof TIPO_INDICADOR)[number];

export interface MembroProjeto {
  id: number;
  nome: string;
  funcao: string;
}

export interface Projeto {
  id: number;
  nome: string;
  descricao: string | null;
  created_at: string;
  membros: MembroProjeto[];
}

export interface ProjetoFormValues {
  nome: string;
  descricao: string;
  membros: { nome: string; funcao: string }[];
}

export interface Sistema {
  id: number;
  nome: string;
  descricao: string | null;
  created_at: string;
  projetos: Projeto[];
}

export interface TabelaOrigem {
  id: number;
  sistema_id: number;
  nome: string;
  descricao: string | null;
  created_at: string;
  sistema?: Sistema;
  projetos: Projeto[];
}

export interface Comentario {
  id: number;
  texto: string;
  created_at: string;
}

export interface IndicadorListItem {
  id: number;
  projeto_id: number;
  nome: string;
  descritivo: string | null;
  memoria_calculo: string | null;
  tipo: TipoIndicador;
  status: StatusIndicador;
  prontidao: Prontidao;
  status_desenvolvimento: StatusDesenvolvimento;
  created_at: string;
  updated_at: string;
}

export interface IndicadorRead extends IndicadorListItem {
  projeto: Projeto;
  origens: TabelaOrigem[];
  dependencias: IndicadorListItem[];
  dependentes: IndicadorListItem[];
  comentarios: Comentario[];
}

export interface IndicadorFormValues {
  projeto_id: number;
  nome: string;
  descritivo: string;
  memoria_calculo: string;
  tipo: TipoIndicador;
  status: StatusIndicador;
  prontidao: Prontidao;
  status_desenvolvimento: StatusDesenvolvimento;
  origem_ids: number[];
  dependencia_ids: number[];
}

export interface DiagramaNode {
  id: string;
  tipo: "sistema" | "tabela" | "indicador";
  label: string;
  status?: string | null;
  prontidao?: string | null;
  status_desenvolvimento?: string | null;
}

export interface DiagramaEdge {
  id: string;
  source: string;
  target: string;
  tipo: "contem" | "origem" | "dependencia";
}

export interface DiagramaData {
  nodes: DiagramaNode[];
  edges: DiagramaEdge[];
}
