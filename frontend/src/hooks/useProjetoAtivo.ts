import { useState } from "react";

const KEY = "req-modeler:projeto-ativo";

export function useProjetoAtivo(): [number | null, (id: number | null) => void] {
  const [projetoId, setProjetoIdState] = useState<number | null>(() => {
    const stored = localStorage.getItem(KEY);
    return stored ? Number(stored) : null;
  });

  function setProjetoId(id: number | null) {
    setProjetoIdState(id);
    if (id === null) {
      localStorage.removeItem(KEY);
    } else {
      localStorage.setItem(KEY, String(id));
    }
  }

  return [projetoId, setProjetoId];
}
