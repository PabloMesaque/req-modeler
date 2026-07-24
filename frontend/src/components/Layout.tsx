import { FolderKanban, GitBranch, LayoutGrid, ListTree, Server } from "lucide-react";
import type { ReactNode } from "react";
import { NavLink } from "react-router-dom";

import { cn } from "@/lib/cn";

const NAV_ITEMS = [
  { to: "/projetos", label: "Projetos", icon: FolderKanban },
  { to: "/indicadores", label: "Indicadores", icon: ListTree },
  { to: "/sistemas", label: "Sistemas", icon: Server },
  { to: "/tabelas", label: "Tabelas", icon: LayoutGrid },
  { to: "/diagrama", label: "Diagrama", icon: GitBranch },
];

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="flex h-screen">
      <aside className="w-56 shrink-0 border-r border-slate-200 bg-white p-4">
        <h1 className="mb-6 text-lg font-bold text-slate-900">Req Modeler</h1>
        <nav className="flex flex-col gap-1">
          {NAV_ITEMS.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              className={({ isActive }) =>
                cn(
                  "flex items-center gap-2 rounded-md px-3 py-2 text-sm font-medium",
                  isActive ? "bg-slate-900 text-white" : "text-slate-600 hover:bg-slate-100",
                )
              }
            >
              <Icon size={16} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="flex-1 overflow-auto p-6">{children}</main>
    </div>
  );
}
