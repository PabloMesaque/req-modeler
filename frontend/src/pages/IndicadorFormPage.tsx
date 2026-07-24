import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";
import { useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import { z } from "zod";

import {
  atualizarIndicador,
  criarComentario,
  criarIndicador,
  deletarComentario,
  listarIndicadores,
  listarProjetos,
  listarTabelas,
  obterIndicador,
} from "@/api";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import {
  PRONTIDAO,
  STATUS_DESENVOLVIMENTO,
  STATUS_INDICADOR,
  TIPO_INDICADOR,
} from "@/types";

const schema = z.object({
  projeto_id: z.number().min(1, "Selecione o projeto"),
  nome: z.string().min(1, "Informe o nome do indicador"),
  descritivo: z.string(),
  memoria_calculo: z.string(),
  tipo: z.enum(TIPO_INDICADOR),
  status: z.enum(STATUS_INDICADOR),
  prontidao: z.enum(PRONTIDAO),
  status_desenvolvimento: z.enum(STATUS_DESENVOLVIMENTO),
  origem_ids: z.array(z.number()),
  dependencia_ids: z.array(z.number()),
});

type FormData = z.infer<typeof schema>;

function valoresPadrao(projetoIdInicial: number): FormData {
  return {
    projeto_id: projetoIdInicial,
    nome: "",
    descritivo: "",
    memoria_calculo: "",
    tipo: "Quantidade",
    status: "Rascunho",
    prontidao: "Pendente",
    status_desenvolvimento: "Backlog",
    origem_ids: [],
    dependencia_ids: [],
  };
}

export function IndicadorFormPage() {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const projetoIdParam = Number(searchParams.get("projeto_id") ?? 0);
  const indicadorId = id ? Number(id) : undefined;
  const navigate = useNavigate();
  const qc = useQueryClient();

  const { data: projetos = [] } = useQuery({ queryKey: ["projetos"], queryFn: listarProjetos });
  const { data: tabelas = [] } = useQuery({ queryKey: ["tabelas"], queryFn: () => listarTabelas() });
  const { data: indicadores = [] } = useQuery({
    queryKey: ["indicadores"],
    queryFn: () => listarIndicadores(),
  });
  const { data: atual } = useQuery({
    queryKey: ["indicador", indicadorId],
    queryFn: () => obterIndicador(indicadorId!),
    enabled: !!indicadorId,
  });

  const {
    register,
    control,
    handleSubmit,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(schema),
    defaultValues: valoresPadrao(projetoIdParam),
    values: atual
      ? {
          projeto_id: atual.projeto_id,
          nome: atual.nome,
          descritivo: atual.descritivo ?? "",
          memoria_calculo: atual.memoria_calculo ?? "",
          tipo: atual.tipo,
          status: atual.status,
          prontidao: atual.prontidao,
          status_desenvolvimento: atual.status_desenvolvimento,
          origem_ids: atual.origens.map((o) => o.id),
          dependencia_ids: atual.dependencias.map((d) => d.id),
        }
      : undefined,
  });

  const salvar = useMutation({
    mutationFn: (data: FormData) =>
      indicadorId ? atualizarIndicador(indicadorId, data) : criarIndicador(data),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["indicadores"] });
      navigate("/indicadores");
    },
  });

  const opcoesOrigem = tabelas.map((t) => ({
    value: t.id,
    label: t.nome,
    group: t.sistema?.nome ?? "Sistema",
  }));

  const opcoesDependencia = indicadores
    .filter((i) => i.id !== indicadorId)
    .map((i) => ({ value: i.id, label: i.nome }));

  return (
    <div className="mx-auto max-w-3xl">
      <h2 className="mb-4 text-xl font-semibold">
        {indicadorId ? "Editar indicador" : "Novo indicador"}
      </h2>
      <form onSubmit={handleSubmit((data) => salvar.mutate(data))}>
        <Card>
          <CardHeader>
            <h3 className="font-semibold">Dados do indicador</h3>
          </CardHeader>
          <CardBody className="flex flex-col gap-4">
            <div>
              <label className="mb-1 block text-sm font-medium">Projeto</label>
              <Select {...register("projeto_id", { valueAsNumber: true })}>
                <option value={0}>Selecione o projeto...</option>
                {projetos.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.nome}
                  </option>
                ))}
              </Select>
              {errors.projeto_id && (
                <p className="mt-1 text-xs text-red-600">{errors.projeto_id.message}</p>
              )}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Nome</label>
              <Input {...register("nome")} placeholder="Ex: Receita Realizada Mensal" />
              {errors.nome && <p className="mt-1 text-xs text-red-600">{errors.nome.message}</p>}
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Descritivo</label>
              <Textarea rows={3} {...register("descritivo")} placeholder="O que este indicador representa" />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">Memória de cálculo</label>
              <Textarea
                rows={4}
                {...register("memoria_calculo")}
                placeholder="Fórmula / regra de cálculo do indicador"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Tipo</label>
                <Select {...register("tipo")}>
                  {TIPO_INDICADOR.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Status</label>
                <Select {...register("status")}>
                  {STATUS_INDICADOR.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="mb-1 block text-sm font-medium">Prontidão</label>
                <Select {...register("prontidao")}>
                  {PRONTIDAO.map((p) => (
                    <option key={p} value={p}>
                      {p}
                    </option>
                  ))}
                </Select>
              </div>
              <div>
                <label className="mb-1 block text-sm font-medium">Status de desenvolvimento</label>
                <Select {...register("status_desenvolvimento")}>
                  {STATUS_DESENVOLVIMENTO.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </Select>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Origem (sistemas / tabelas de onde o indicador vem)
              </label>
              <Controller
                name="origem_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    options={opcoesOrigem}
                    selected={field.value}
                    onChange={field.onChange}
                    emptyLabel="Cadastre sistemas e tabelas antes de vincular a origem"
                  />
                )}
              />
            </div>

            <div>
              <label className="mb-1 block text-sm font-medium">
                Depende de outros indicadores
              </label>
              <Controller
                name="dependencia_ids"
                control={control}
                render={({ field }) => (
                  <MultiSelect
                    options={opcoesDependencia}
                    selected={field.value}
                    onChange={field.onChange}
                    emptyLabel="Nenhum outro indicador cadastrado ainda"
                  />
                )}
              />
            </div>
          </CardBody>
        </Card>

        <div className="mt-4 flex gap-2">
          <Button type="submit" disabled={salvar.isPending}>
            Salvar
          </Button>
          <Button type="button" variant="secondary" onClick={() => navigate("/indicadores")}>
            Cancelar
          </Button>
        </div>
      </form>

      {indicadorId && atual && <ComentariosPanel indicadorId={indicadorId} comentarios={atual.comentarios} />}
    </div>
  );
}

function ComentariosPanel({
  indicadorId,
  comentarios,
}: {
  indicadorId: number;
  comentarios: { id: number; texto: string; created_at: string }[];
}) {
  const qc = useQueryClient();
  const [texto, setTexto] = useState("");

  const adicionar = useMutation({
    mutationFn: () => criarComentario(indicadorId, texto),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["indicador", indicadorId] });
      setTexto("");
    },
  });

  const remover = useMutation({
    mutationFn: (comentarioId: number) => deletarComentario(indicadorId, comentarioId),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["indicador", indicadorId] }),
  });

  return (
    <Card className="mt-6">
      <CardHeader>
        <h3 className="font-semibold">Comentários</h3>
      </CardHeader>
      <CardBody className="flex flex-col gap-3">
        <div className="flex gap-2">
          <Textarea
            rows={2}
            placeholder="Adicionar um comentário..."
            value={texto}
            onChange={(e) => setTexto(e.target.value)}
          />
          <Button
            disabled={!texto.trim() || adicionar.isPending}
            onClick={() => adicionar.mutate()}
          >
            Adicionar
          </Button>
        </div>

        <div className="flex flex-col gap-3">
          {comentarios.map((c) => (
            <div key={c.id} className="border-l-2 border-slate-200 pl-3">
              <div className="flex items-start justify-between gap-2">
                <p className="text-xs text-slate-400">
                  {new Date(c.created_at).toLocaleString("pt-BR")}
                </p>
                <button
                  onClick={() => remover.mutate(c.id)}
                  className="text-slate-300 hover:text-red-600"
                  title="Excluir comentário"
                >
                  <Trash2 size={14} />
                </button>
              </div>
              <p className="whitespace-pre-wrap text-sm">{c.texto}</p>
            </div>
          ))}
          {comentarios.length === 0 && (
            <p className="text-sm text-slate-400">Nenhum comentário registrado ainda.</p>
          )}
        </div>
      </CardBody>
    </Card>
  );
}
