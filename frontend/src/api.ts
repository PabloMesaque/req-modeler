import axios from "axios";

import type {
  Comentario,
  DiagramaData,
  IndicadorFormValues,
  IndicadorListItem,
  IndicadorRead,
  Projeto,
  ProjetoFormValues,
  Sistema,
  TabelaOrigem,
} from "./types";

const API_URL = import.meta.env.VITE_API_URL ?? "http://localhost:8020";

export const api = axios.create({ baseURL: API_URL });

// Projetos
export const listarProjetos = () => api.get<Projeto[]>("/projetos").then((r) => r.data);
export const criarProjeto = (data: ProjetoFormValues) =>
  api.post<Projeto>("/projetos", data).then((r) => r.data);
export const atualizarProjeto = (id: number, data: ProjetoFormValues) =>
  api.put<Projeto>(`/projetos/${id}`, data).then((r) => r.data);
export const deletarProjeto = (id: number) => api.delete(`/projetos/${id}`);
export const exportarProjeto = (id: number) =>
  api.get(`/projetos/${id}/export`, { responseType: "blob" }).then((r) => r.data as Blob);

// Sistemas
export const listarSistemas = (projetoId?: number) =>
  api
    .get<Sistema[]>("/sistemas", { params: projetoId ? { projeto_id: projetoId } : {} })
    .then((r) => r.data);
export const criarSistema = (data: { nome: string; descricao: string; projeto_ids: number[] }) =>
  api.post<Sistema>("/sistemas", data).then((r) => r.data);
export const atualizarSistema = (
  id: number,
  data: { nome: string; descricao: string; projeto_ids: number[] },
) => api.put<Sistema>(`/sistemas/${id}`, data).then((r) => r.data);
export const deletarSistema = (id: number) => api.delete(`/sistemas/${id}`);

// Tabelas
export const listarTabelas = (sistemaId?: number, projetoId?: number) =>
  api
    .get<TabelaOrigem[]>("/tabelas", {
      params: { sistema_id: sistemaId, projeto_id: projetoId },
    })
    .then((r) => r.data);
export const criarTabela = (data: {
  sistema_id: number;
  nome: string;
  descricao: string;
  projeto_ids: number[];
}) => api.post<TabelaOrigem>("/tabelas", data).then((r) => r.data);
export const atualizarTabela = (
  id: number,
  data: { sistema_id: number; nome: string; descricao: string; projeto_ids: number[] },
) => api.put<TabelaOrigem>(`/tabelas/${id}`, data).then((r) => r.data);
export const deletarTabela = (id: number) => api.delete(`/tabelas/${id}`);

// Indicadores
export const listarIndicadores = (projetoId?: number) =>
  api
    .get<IndicadorListItem[]>("/indicadores", { params: projetoId ? { projeto_id: projetoId } : {} })
    .then((r) => r.data);
export const obterIndicador = (id: number) =>
  api.get<IndicadorRead>(`/indicadores/${id}`).then((r) => r.data);
export const criarIndicador = (data: IndicadorFormValues) =>
  api.post<IndicadorRead>("/indicadores", data).then((r) => r.data);
export const atualizarIndicador = (id: number, data: IndicadorFormValues) =>
  api.put<IndicadorRead>(`/indicadores/${id}`, data).then((r) => r.data);
export const deletarIndicador = (id: number) => api.delete(`/indicadores/${id}`);

// Comentários
export const listarComentarios = (indicadorId: number) =>
  api.get<Comentario[]>(`/indicadores/${indicadorId}/comentarios`).then((r) => r.data);
export const criarComentario = (indicadorId: number, texto: string) =>
  api.post<Comentario>(`/indicadores/${indicadorId}/comentarios`, { texto }).then((r) => r.data);
export const deletarComentario = (indicadorId: number, comentarioId: number) =>
  api.delete(`/indicadores/${indicadorId}/comentarios/${comentarioId}`);

// Diagrama
export const obterDiagrama = (filtro: {
  projetoId: number;
  sistemaId?: number;
  tabelaId?: number;
  indicadorId?: number;
}) =>
  api
    .get<DiagramaData>("/diagrama", {
      params: {
        projeto_id: filtro.projetoId,
        sistema_id: filtro.sistemaId,
        tabela_id: filtro.tabelaId,
        indicador_id: filtro.indicadorId,
      },
    })
    .then((r) => r.data);
