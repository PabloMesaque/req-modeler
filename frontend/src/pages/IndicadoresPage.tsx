import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { GitBranch, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { deletarIndicador, listarIndicadores, listarProjetos } from "@/api";
import { StatusBadge } from "@/components/StatusBadge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody } from "@/components/ui/Card";
import { Input } from "@/components/ui/Input";
import { Select } from "@/components/ui/Select";
import { useProjetoAtivo } from "@/hooks/useProjetoAtivo";
import { STATUS_INDICADOR } from "@/types";

export function IndicadoresPage() {
  const qc = useQueryClient();
  const [projetoId, setProjetoId] = useProjetoAtivo();
  const { data: projetos = [] } = useQuery({ queryKey: ["projetos"], queryFn: listarProjetos });
  const { data: indicadores = [] } = useQuery({
    queryKey: ["indicadores", projetoId],
    queryFn: () => listarIndicadores(projetoId ?? undefined),
  });
  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] = useState("");

  const remover = useMutation({
    mutationFn: (id: number) => deletarIndicador(id),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["indicadores"] }),
  });

  const filtrados = useMemo(
    () =>
      indicadores.filter(
        (i) =>
          i.nome.toLowerCase().includes(busca.toLowerCase()) &&
          (!statusFiltro || i.status === statusFiltro),
      ),
    [indicadores, busca, statusFiltro],
  );

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-xl font-semibold">Indicadores</h2>
        <Link to={projetoId ? `/indicadores/novo?projeto_id=${projetoId}` : "/indicadores/novo"}>
          <Button>
            <Plus size={16} />
            Novo indicador
          </Button>
        </Link>
      </div>

      <div className="mb-4 flex gap-3">
        <Select
          className="w-56"
          value={projetoId ?? ""}
          onChange={(e) => setProjetoId(e.target.value ? Number(e.target.value) : null)}
        >
          <option value="">Todos os projetos</option>
          {projetos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </Select>
        <div className="relative flex-1">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <Input
            className="pl-9"
            placeholder="Buscar por nome..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
          />
        </div>
        <Select
          className="w-56"
          value={statusFiltro}
          onChange={(e) => setStatusFiltro(e.target.value)}
        >
          <option value="">Todos os status</option>
          {STATUS_INDICADOR.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </Select>
      </div>

      <div className="flex flex-col gap-3">
        {filtrados.map((i) => (
          <Card key={i.id}>
            <CardBody className="flex items-start justify-between gap-4">
              <div>
                <p className="font-medium">{i.nome}</p>
                {i.descritivo && (
                  <p className="mt-1 text-sm text-slate-500 line-clamp-2">{i.descritivo}</p>
                )}
                <div className="mt-2 flex flex-wrap gap-1.5">
                  <StatusBadge value={i.tipo} />
                  <StatusBadge value={i.status} />
                  <StatusBadge value={i.prontidao} />
                  <StatusBadge value={i.status_desenvolvimento} />
                </div>
              </div>
              <div className="flex shrink-0 gap-2">
                <Link to={`/diagrama?indicador_id=${i.id}&projeto_id=${i.projeto_id}`} title="Ver no diagrama">
                  <Button variant="ghost">
                    <GitBranch size={16} />
                  </Button>
                </Link>
                <Link to={`/indicadores/${i.id}`}>
                  <Button variant="ghost">
                    <Pencil size={16} />
                  </Button>
                </Link>
                <Button
                  variant="ghost"
                  onClick={() => {
                    if (confirm(`Excluir o indicador "${i.nome}"?`)) remover.mutate(i.id);
                  }}
                >
                  <Trash2 size={16} className="text-red-600" />
                </Button>
              </div>
            </CardBody>
          </Card>
        ))}
        {filtrados.length === 0 && (
          <p className="text-sm text-slate-400">Nenhum indicador encontrado.</p>
        )}
      </div>
    </div>
  );
}
