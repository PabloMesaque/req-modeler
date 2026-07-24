import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";

import { listarIndicadores, listarProjetos, listarSistemas, listarTabelas, obterDiagrama } from "@/api";
import { DiagramCanvas } from "@/components/DiagramCanvas";
import { Select } from "@/components/ui/Select";
import { useProjetoAtivo } from "@/hooks/useProjetoAtivo";

type Modo = "tudo" | "indicador" | "tabela" | "sistema";

export function DiagramaPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const indicadorIdParam = searchParams.get("indicador_id");
  const projetoIdParam = searchParams.get("projeto_id");

  const [projetoId, setProjetoId] = useProjetoAtivo();
  const { data: projetos = [] } = useQuery({ queryKey: ["projetos"], queryFn: listarProjetos });

  const [modo, setModo] = useState<Modo>(indicadorIdParam ? "indicador" : "tudo");
  const [entidadeId, setEntidadeId] = useState<number | undefined>(
    indicadorIdParam ? Number(indicadorIdParam) : undefined,
  );

  useEffect(() => {
    if (projetoIdParam) setProjetoId(Number(projetoIdParam));
    if (indicadorIdParam) {
      setModo("indicador");
      setEntidadeId(Number(indicadorIdParam));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [indicadorIdParam, projetoIdParam]);

  const { data: sistemas = [] } = useQuery({
    queryKey: ["sistemas", projetoId],
    queryFn: () => listarSistemas(projetoId ?? undefined),
    enabled: !!projetoId,
  });
  const { data: tabelas = [] } = useQuery({
    queryKey: ["tabelas", undefined, projetoId],
    queryFn: () => listarTabelas(undefined, projetoId ?? undefined),
    enabled: !!projetoId,
  });
  const { data: indicadores = [] } = useQuery({
    queryKey: ["indicadores", projetoId],
    queryFn: () => listarIndicadores(projetoId ?? undefined),
    enabled: !!projetoId,
  });

  const { data: diagrama } = useQuery({
    queryKey: ["diagrama", projetoId, modo, entidadeId],
    queryFn: () =>
      obterDiagrama({
        projetoId: projetoId!,
        sistemaId: modo === "sistema" ? entidadeId : undefined,
        tabelaId: modo === "tabela" ? entidadeId : undefined,
        indicadorId: modo === "indicador" ? entidadeId : undefined,
      }),
    enabled: !!projetoId,
  });

  function opcoesPorModo() {
    if (modo === "sistema") return sistemas.map((s) => ({ id: s.id, label: s.nome }));
    if (modo === "tabela") return tabelas.map((t) => ({ id: t.id, label: t.nome }));
    if (modo === "indicador") return indicadores.map((i) => ({ id: i.id, label: i.nome }));
    return [];
  }

  return (
    <div className="flex h-full flex-col">
      <div className="mb-4 flex items-center gap-3">
        <h2 className="text-xl font-semibold">Diagrama</h2>
        <Select
          className="w-56"
          value={projetoId ?? ""}
          onChange={(e) => {
            setProjetoId(e.target.value ? Number(e.target.value) : null);
            setModo("tudo");
            setEntidadeId(undefined);
          }}
        >
          <option value="">Selecione o projeto...</option>
          {projetos.map((p) => (
            <option key={p.id} value={p.id}>
              {p.nome}
            </option>
          ))}
        </Select>
        {projetoId && (
          <>
            <Select
              className="w-56"
              value={modo}
              onChange={(e) => {
                const novoModo = e.target.value as Modo;
                setModo(novoModo);
                setEntidadeId(undefined);
              }}
            >
              <option value="tudo">Visão geral do projeto</option>
              <option value="indicador">Por indicador</option>
              <option value="tabela">Por tabela</option>
              <option value="sistema">Por sistema de origem</option>
            </Select>
            {modo !== "tudo" && (
              <Select
                className="w-64"
                value={entidadeId ?? ""}
                onChange={(e) => setEntidadeId(e.target.value ? Number(e.target.value) : undefined)}
              >
                <option value="">Selecione...</option>
                {opcoesPorModo().map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.label}
                  </option>
                ))}
              </Select>
            )}
          </>
        )}
        <div className="ml-auto flex items-center gap-4 text-xs text-slate-500">
          <span className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-sm border-2 border-sistema" /> Sistema
          </span>
          <span className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-sm border-2 border-tabela" /> Tabela
          </span>
          <span className="flex items-center gap-1">
            <span className="h-3 w-3 rounded-sm border-2 border-indicador" /> Indicador
          </span>
          <span className="flex items-center gap-1">
            <span className="h-0.5 w-4 border-t-2 border-dashed border-red-500" /> Dependência
          </span>
        </div>
      </div>

      <div className="flex-1 rounded-lg border border-slate-200 bg-white">
        {!projetoId ? (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            Selecione um projeto para ver o diagrama.
          </div>
        ) : diagrama && diagrama.nodes.length > 0 ? (
          <DiagramCanvas
            data={diagrama}
            onNodeClick={(nodeId) => {
              if (nodeId.startsWith("indicador-")) {
                navigate(`/indicadores/${nodeId.replace("indicador-", "")}`);
              }
            }}
          />
        ) : (
          <div className="flex h-full items-center justify-center text-sm text-slate-400">
            {modo === "tudo"
              ? "Nenhum dado cadastrado ainda neste projeto."
              : "Selecione um item acima para ver o diagrama."}
          </div>
        )}
      </div>
    </div>
  );
}
