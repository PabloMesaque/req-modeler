import { Navigate, Route, Routes } from "react-router-dom";

import { Layout } from "@/components/Layout";
import { DiagramaPage } from "@/pages/DiagramaPage";
import { IndicadorFormPage } from "@/pages/IndicadorFormPage";
import { IndicadoresPage } from "@/pages/IndicadoresPage";
import { ProjetosPage } from "@/pages/ProjetosPage";
import { SistemasPage } from "@/pages/SistemasPage";
import { TabelasPage } from "@/pages/TabelasPage";

export default function App() {
  return (
    <Layout>
      <Routes>
        <Route path="/" element={<Navigate to="/projetos" replace />} />
        <Route path="/projetos" element={<ProjetosPage />} />
        <Route path="/indicadores" element={<IndicadoresPage />} />
        <Route path="/indicadores/novo" element={<IndicadorFormPage />} />
        <Route path="/indicadores/:id" element={<IndicadorFormPage />} />
        <Route path="/sistemas" element={<SistemasPage />} />
        <Route path="/tabelas" element={<TabelasPage />} />
        <Route path="/diagrama" element={<DiagramaPage />} />
      </Routes>
    </Layout>
  );
}
