import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import {
  atualizarTabela,
  criarTabela,
  deletarTabela,
  listarProjetos,
  listarSistemas,
  listarTabelas,
} from "@/api";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { Select } from "@/components/ui/Select";
import { Textarea } from "@/components/ui/Textarea";
import type { TabelaOrigem } from "@/types";

const EMPTY = { sistema_id: 0, nome: "", descricao: "", projeto_ids: [] as number[] };

export function TabelasPage() {
  const qc = useQueryClient();
  const { data: sistemas = [] } = useQuery({ queryKey: ["sistemas"], queryFn: () => listarSistemas() });
  const { data: tabelas = [] } = useQuery({ queryKey: ["tabelas"], queryFn: () => listarTabelas() });
  const { data: projetos = [] } = useQuery({ queryKey: ["projetos"], queryFn: listarProjetos });
  const [editando, setEditando] = useState<TabelaOrigem | null>(null);
  const [form, setForm] = useState(EMPTY);

  const criar = useMutation({
    mutationFn: () => criarTabela(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tabelas"] });
      setForm(EMPTY);
    },
  });

  const atualizar = useMutation({
    mutationFn: () => atualizarTabela(editando!.id, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["tabelas"] });
      setEditando(null);
      setForm(EMPTY);
    },
  });

  const remover = useMutation({
    mutationFn: (id: number) => deletarTabela(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["tabelas"] }),
  });

  function iniciarEdicao(t: TabelaOrigem) {
    setEditando(t);
    setForm({
      sistema_id: t.sistema_id,
      nome: t.nome,
      descricao: t.descricao ?? "",
      projeto_ids: t.projetos.map((p) => p.id),
    });
  }

  function cancelarEdicao() {
    setEditando(null);
    setForm(EMPTY);
  }

  const podeSalvar = form.nome && form.sistema_id > 0;

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <h2 className="mb-4 text-xl font-semibold">Tabelas / Collections de origem</h2>
        <div className="flex flex-col gap-3">
          {tabelas.map((t) => (
            <Card key={t.id}>
              <CardBody>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{t.nome}</p>
                    <p className="text-xs uppercase tracking-wide text-slate-400">
                      {t.sistema?.nome ?? sistemas.find((s) => s.id === t.sistema_id)?.nome}
                    </p>
                    {t.descricao && <p className="text-sm text-slate-500">{t.descricao}</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => iniciarEdicao(t)}>
                      <Pencil size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        if (confirm(`Excluir a tabela "${t.nome}"?`)) remover.mutate(t.id);
                      }}
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </Button>
                  </div>
                </div>
                {t.projetos.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {t.projetos.map((p) => (
                      <span
                        key={p.id}
                        className="rounded-full bg-tabela/10 px-2 py-0.5 text-xs text-tabela"
                      >
                        {p.nome}
                      </span>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
          {tabelas.length === 0 && (
            <p className="text-sm text-slate-400">Nenhuma tabela cadastrada ainda.</p>
          )}
        </div>
      </div>

      <Card className="h-fit">
        <CardHeader>
          <h3 className="font-semibold">{editando ? "Editar tabela" : "Nova tabela"}</h3>
        </CardHeader>
        <CardBody className="flex flex-col gap-3">
          <Select
            value={form.sistema_id}
            onChange={(e) => setForm({ ...form, sistema_id: Number(e.target.value) })}
          >
            <option value={0}>Selecione o sistema...</option>
            {sistemas.map((s) => (
              <option key={s.id} value={s.id}>
                {s.nome}
              </option>
            ))}
          </Select>
          <Input
            placeholder="Nome da tabela/collection"
            value={form.nome}
            onChange={(e) => setForm({ ...form, nome: e.target.value })}
          />
          <Textarea
            placeholder="Descrição (opcional)"
            rows={3}
            value={form.descricao}
            onChange={(e) => setForm({ ...form, descricao: e.target.value })}
          />
          <div>
            <label className="mb-1 block text-sm font-medium">Projetos</label>
            <MultiSelect
              options={projetos.map((p) => ({ value: p.id, label: p.nome }))}
              selected={form.projeto_ids}
              onChange={(projeto_ids) => setForm({ ...form, projeto_ids })}
              emptyLabel="Cadastre um projeto antes de vincular"
            />
          </div>
          <div className="flex gap-2">
            <Button disabled={!podeSalvar} onClick={() => (editando ? atualizar.mutate() : criar.mutate())}>
              <Plus size={16} />
              {editando ? "Salvar" : "Adicionar"}
            </Button>
            {editando && (
              <Button variant="secondary" onClick={cancelarEdicao}>
                Cancelar
              </Button>
            )}
          </div>
        </CardBody>
      </Card>
    </div>
  );
}
