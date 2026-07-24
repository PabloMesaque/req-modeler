import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Download, Pencil, Plus, Trash2, X } from "lucide-react";
import { useState } from "react";

import {
  atualizarProjeto,
  criarProjeto,
  deletarProjeto,
  exportarProjeto,
  listarProjetos,
} from "@/api";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import type { Projeto, ProjetoFormValues } from "@/types";

const EMPTY: ProjetoFormValues = { nome: "", descricao: "", membros: [] };

export function ProjetosPage() {
  const qc = useQueryClient();
  const { data: projetos = [] } = useQuery({ queryKey: ["projetos"], queryFn: listarProjetos });
  const [editando, setEditando] = useState<Projeto | null>(null);
  const [form, setForm] = useState<ProjetoFormValues>(EMPTY);
  const [exportandoId, setExportandoId] = useState<number | null>(null);

  const criar = useMutation({
    mutationFn: () => criarProjeto(form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projetos"] });
      setForm(EMPTY);
    },
  });

  const atualizar = useMutation({
    mutationFn: () => atualizarProjeto(editando!.id, form),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["projetos"] });
      setEditando(null);
      setForm(EMPTY);
    },
  });

  const remover = useMutation({
    mutationFn: (id: number) => deletarProjeto(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["projetos"] }),
  });

  function iniciarEdicao(p: Projeto) {
    setEditando(p);
    setForm({
      nome: p.nome,
      descricao: p.descricao ?? "",
      membros: p.membros.map((m) => ({ nome: m.nome, funcao: m.funcao })),
    });
  }

  function cancelarEdicao() {
    setEditando(null);
    setForm(EMPTY);
  }

  function adicionarMembro() {
    setForm({ ...form, membros: [...form.membros, { nome: "", funcao: "" }] });
  }

  function atualizarMembro(index: number, campo: "nome" | "funcao", valor: string) {
    const membros = form.membros.map((m, i) => (i === index ? { ...m, [campo]: valor } : m));
    setForm({ ...form, membros });
  }

  function removerMembro(index: number) {
    setForm({ ...form, membros: form.membros.filter((_, i) => i !== index) });
  }

  async function exportar(p: Projeto) {
    setExportandoId(p.id);
    try {
      const blob = await exportarProjeto(p.id);
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${p.nome.replace(/[^\w\-]+/g, "_")}.html`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } finally {
      setExportandoId(null);
    }
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
      <div className="lg:col-span-2">
        <h2 className="mb-4 text-xl font-semibold">Projetos</h2>
        <div className="flex flex-col gap-3">
          {projetos.map((p) => (
            <Card key={p.id}>
              <CardBody>
                <div className="flex items-start justify-between gap-4">
                  <div>
                    <p className="font-medium">{p.nome}</p>
                    {p.descricao && <p className="text-sm text-slate-500">{p.descricao}</p>}
                  </div>
                  <div className="flex shrink-0 gap-2">
                    <Button
                      variant="ghost"
                      disabled={exportandoId === p.id}
                      onClick={() => exportar(p)}
                      title="Exportar HTML"
                    >
                      <Download size={16} />
                    </Button>
                    <Button variant="ghost" onClick={() => iniciarEdicao(p)}>
                      <Pencil size={16} />
                    </Button>
                    <Button
                      variant="ghost"
                      onClick={() => {
                        if (confirm(`Excluir o projeto "${p.nome}"? Isso remove seus indicadores.`)) {
                          remover.mutate(p.id);
                        }
                      }}
                    >
                      <Trash2 size={16} className="text-red-600" />
                    </Button>
                  </div>
                </div>
                {p.membros.length > 0 && (
                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {p.membros.map((m) => (
                      <span
                        key={m.id}
                        className="rounded-full bg-slate-100 px-2 py-0.5 text-xs text-slate-600"
                      >
                        {m.nome} · {m.funcao}
                      </span>
                    ))}
                  </div>
                )}
              </CardBody>
            </Card>
          ))}
          {projetos.length === 0 && (
            <p className="text-sm text-slate-400">Nenhum projeto cadastrado ainda.</p>
          )}
        </div>
      </div>

      <Card className="h-fit">
        <CardHeader>
          <h3 className="font-semibold">{editando ? "Editar projeto" : "Novo projeto"}</h3>
        </CardHeader>
        <CardBody className="flex flex-col gap-3">
          <Input
            placeholder="Nome do projeto"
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
            <div className="mb-1 flex items-center justify-between">
              <label className="text-sm font-medium">Integrantes</label>
              <Button variant="ghost" onClick={adicionarMembro}>
                <Plus size={14} />
              </Button>
            </div>
            <div className="flex flex-col gap-2">
              {form.membros.map((m, i) => (
                <div key={i} className="flex gap-2">
                  <Input
                    placeholder="Nome"
                    value={m.nome}
                    onChange={(e) => atualizarMembro(i, "nome", e.target.value)}
                  />
                  <Input
                    placeholder="Função"
                    value={m.funcao}
                    onChange={(e) => atualizarMembro(i, "funcao", e.target.value)}
                  />
                  <Button variant="ghost" onClick={() => removerMembro(i)}>
                    <X size={14} />
                  </Button>
                </div>
              ))}
              {form.membros.length === 0 && (
                <p className="text-xs text-slate-400">Nenhum integrante adicionado.</p>
              )}
            </div>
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
