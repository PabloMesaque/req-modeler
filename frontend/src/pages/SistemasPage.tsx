import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Pencil, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { atualizarSistema, criarSistema, deletarSistema, listarProjetos, listarSistemas } from "@/api";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { MultiSelect } from "@/components/ui/MultiSelect";
import { Textarea } from "@/components/ui/Textarea";
import type { Sistema } from "@/types";

const EMPTY = { nome: "", descricao: "", projeto_ids: [] as number[] };

export function SistemasPage() {
  const qc = useQueryClient();
  const { data: sistemas = [] } = useQuery({ queryKey: ["sistemas"], queryFn: () => listarSistemas() });
  const { data: projetos = [] } = useQuery({ queryKey: ["projetos"], queryFn: listarProjetos });
  const [editando, setEditando] = useState<Sistema | null>(null);
  const [form, setForm] = useState(EMPTY);

  const criar = useMutation({
    mutationFn: () => criarSistema(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sistemas"] });
      setForm(EMPTY);
    },
  });

  const atualizar = useMutation({
    mutationFn: () => atualizarSistema(editando!.id, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["sistemas"] });
      setEditando(null);
      setForm(EMPTY);
    },
  });

  const remover = useMutation({
    mutationFn: (id: number) => deletarSistema(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["sistemas"] }),
  });

  function iniciarEdicao(s: Sistema) {
    setEditando(s);
    setForm({
      nome: s.nome,
      descricao: s.descricao ?? "",
      projeto_ids: s.projetos.map((p) => p.id),
    });
  }

  function cancelarEdicao() {
    setEditando(null);
    setForm(EMPTY);
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <h2 className="mb-4 text-xl font-semibold">Sistemas de origem</h2>
        <div className="flex flex-col gap-3">
          {sistemas.map((s) => (
            <Card key={s.id}>
              <CardBody>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{s.nome}</p>
                    {s.descricao && <p className="text-sm text-slate-500">{s.descricao}</p>}
                  </div>
                  <div className="flex gap-2">
                    <Button variant="ghost" onClick={() => iniciarEdicao(s)}>
                      <Pencil size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        if (confirm(`Excluir o sistema "${s.nome}"? Isso remove também suas tabelas.`)) {
                          remover.mutate(s.id);
                        }
                      }}
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </Button>
                  </div>
                </div>
                {s.projetos.length > 0 && (
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {s.projetos.map((p) => (
                      <span
                        key={p.id}
                        className="rounded-full bg-sistema/10 px-2 py-0.5 text-xs text-sistema"
                      >
                        {p.nome}
                      </span>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
          {sistemas.length === 0 && (
            <p className="text-sm text-slate-400">Nenhum sistema cadastrado ainda.</p>
          )}
        </div>
      </div>

      <Card className="h-fit">
        <CardHeader>
          <h3 className="font-semibold">{editando ? "Editar sistema" : "Novo sistema"}</h3>
        </CardHeader>
        <CardBody className="flex flex-col gap-3">
          <Input
            placeholder="Nome do sistema"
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
            <Button
              disabled={!form.nome}
              onClick={() => (editando ? atualizar.mutate() : criar.mutate())}
            >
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
