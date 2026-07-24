import html
from collections import Counter
from datetime import datetime
from pathlib import Path

from jinja2 import Environment, FileSystemLoader, select_autoescape
from sqlalchemy.orm import Session

from app import models
from app.diagrama_service import montar_diagrama

TEMPLATES_DIR = Path(__file__).parent / "templates"

_env = Environment(
    loader=FileSystemLoader(str(TEMPLATES_DIR)),
    autoescape=select_autoescape(["html", "j2"]),
)

TIPO_COLOR = {"sistema": "#7c3aed", "tabela": "#2563eb", "indicador": "#059669"}
TIPO_BG = {"sistema": "#f5f3ff", "tabela": "#eff6ff", "indicador": "#ecfdf5"}
STATUS_BORDER = {
    "Rascunho": "#94a3b8",
    "Em Análise": "#d97706",
    "Validado": "#059669",
    "Rejeitado": "#dc2626",
}

BADGE_STYLE = {
    "Rascunho": "background:#f1f5f9;color:#475569",
    "Em Análise": "background:#fef3c7;color:#b45309",
    "Validado": "background:#d1fae5;color:#047857",
    "Rejeitado": "background:#fee2e2;color:#b91c1c",
    "Pendente": "background:#fef3c7;color:#b45309",
    "Apto para Desenvolvimento": "background:#d1fae5;color:#047857",
    "Backlog": "background:#f1f5f9;color:#475569",
    "Em Desenvolvimento": "background:#dbeafe;color:#1d4ed8",
    "Em Teste": "background:#f3e8ff;color:#7e22ce",
    "Concluído": "background:#d1fae5;color:#047857",
    "Bloqueado": "background:#fee2e2;color:#b91c1c",
    "Quantidade": "background:#e0e7ff;color:#4338ca",
    "Percentual": "background:#cffafe;color:#0e7490",
    "Moeda": "background:#ccfbf1;color:#0f766e",
    "Texto": "background:#f1f5f9;color:#475569",
    "Sim/Não": "background:#fce7f3;color:#be185d",
    "Data": "background:#ffedd5;color:#c2410c",
}

NODE_W = 220
NODE_H = 44
COL_GAP = 260
ROW_GAP = 64
MARGIN = 40
COLUNA_POR_TIPO = {"sistema": 0, "tabela": 1, "indicador": 2}


def _gerar_svg(diagrama) -> str:
    por_coluna: dict[int, list] = {0: [], 1: [], 2: []}
    for node in diagrama.nodes:
        por_coluna[COLUNA_POR_TIPO[node.tipo]].append(node)

    pos: dict[str, tuple[int, int]] = {}
    for col_idx, nodes in por_coluna.items():
        for row_idx, node in enumerate(nodes):
            pos[node.id] = (MARGIN + col_idx * COL_GAP, MARGIN + row_idx * ROW_GAP)

    altura_max = max((len(v) for v in por_coluna.values()), default=1)
    largura = MARGIN * 2 + 2 * COL_GAP + NODE_W
    altura = MARGIN * 2 + max(altura_max, 1) * ROW_GAP

    node_by_id = {n.id: n for n in diagrama.nodes}
    partes = [
        f'<svg viewBox="0 0 {largura} {altura}" xmlns="http://www.w3.org/2000/svg" '
        f'font-family="Segoe UI, Arial, sans-serif" font-size="12">'
    ]

    for edge in diagrama.edges:
        if edge.source not in pos or edge.target not in pos:
            continue
        sx, sy = pos[edge.source]
        tx, ty = pos[edge.target]
        scy, tcy = sy + NODE_H / 2, ty + NODE_H / 2
        stroke = "#dc2626" if edge.tipo == "dependencia" else "#94a3b8"
        dash = ' stroke-dasharray="5,4"' if edge.tipo == "dependencia" else ""

        if edge.tipo == "dependencia":
            ctrl_x = sx + NODE_W + 60
            path = f"M {sx + NODE_W} {scy} C {ctrl_x} {scy}, {ctrl_x} {tcy}, {tx + NODE_W} {tcy}"
        else:
            mid_x = (sx + NODE_W + tx) / 2
            path = f"M {sx + NODE_W} {scy} C {mid_x} {scy}, {mid_x} {tcy}, {tx} {tcy}"

        partes.append(f'<path d="{path}" fill="none" stroke="{stroke}"{dash} stroke-width="1.5" />')

    for node in diagrama.nodes:
        x, y = pos[node.id]
        border = TIPO_COLOR[node.tipo]
        if node.tipo == "indicador" and node.status:
            border = STATUS_BORDER.get(node.status, border)
        label = html.escape(node.label)
        partes.append(
            f'<rect x="{x}" y="{y}" width="{NODE_W}" height="{NODE_H}" rx="8" '
            f'fill="{TIPO_BG[node.tipo]}" stroke="{border}" stroke-width="2" />'
        )
        partes.append(
            f'<text x="{x + NODE_W / 2}" y="{y + NODE_H / 2 + 4}" text-anchor="middle" fill="#1e293b">'
            f"{label}</text>"
        )

    partes.append("</svg>")
    return "".join(partes)


def gerar_export_html(db: Session, projeto: models.Projeto) -> str:
    indicadores = sorted(projeto.indicadores, key=lambda i: i.nome)
    membros = sorted(projeto.membros, key=lambda m: m.nome)
    diagrama = montar_diagrama(db, projeto_id=projeto.id)
    svg = _gerar_svg(diagrama)

    contagem_status = Counter(i.status.value for i in indicadores)
    resumo = {"Total de indicadores": len(indicadores), **contagem_status}

    template = _env.get_template("export.html.j2")
    return template.render(
        projeto=projeto,
        membros=membros,
        indicadores=indicadores,
        svg=svg,
        resumo=resumo,
        badge_style=BADGE_STYLE,
        data_export=datetime.now().strftime("%d/%m/%Y %H:%M"),
    )
