import { cn } from "@/lib/cn";

const COLORS: Record<string, string> = {
  // status
  "Rascunho": "bg-slate-100 text-slate-600",
  "Em Análise": "bg-amber-100 text-amber-700",
  "Validado": "bg-emerald-100 text-emerald-700",
  "Rejeitado": "bg-red-100 text-red-700",
  // prontidão
  "Pendente": "bg-amber-100 text-amber-700",
  "Apto para Desenvolvimento": "bg-emerald-100 text-emerald-700",
  // status_desenvolvimento
  "Backlog": "bg-slate-100 text-slate-600",
  "Em Desenvolvimento": "bg-blue-100 text-blue-700",
  "Em Teste": "bg-purple-100 text-purple-700",
  "Concluído": "bg-emerald-100 text-emerald-700",
  "Bloqueado": "bg-red-100 text-red-700",
  // tipo do indicador
  "Quantidade": "bg-indigo-100 text-indigo-700",
  "Percentual": "bg-cyan-100 text-cyan-700",
  "Moeda": "bg-teal-100 text-teal-700",
  "Texto": "bg-slate-100 text-slate-600",
  "Sim/Não": "bg-pink-100 text-pink-700",
  "Data": "bg-orange-100 text-orange-700",
};

export function StatusBadge({ value }: { value: string }) {
  return (
    <span
      className={cn(
        "inline-block rounded-full px-2 py-0.5 text-xs font-medium",
        COLORS[value] ?? "bg-slate-100 text-slate-600",
      )}
    >
      {value}
    </span>
  );
}
