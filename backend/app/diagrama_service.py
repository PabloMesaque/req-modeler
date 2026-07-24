from sqlalchemy.orm import Session

from app import models, schemas


def _node_sistema(s: models.Sistema) -> schemas.DiagramaNode:
    return schemas.DiagramaNode(id=f"sistema-{s.id}", tipo="sistema", label=s.nome)


def _node_tabela(t: models.TabelaOrigem) -> schemas.DiagramaNode:
    return schemas.DiagramaNode(id=f"tabela-{t.id}", tipo="tabela", label=t.nome)


def _node_indicador(i: models.Indicador) -> schemas.DiagramaNode:
    return schemas.DiagramaNode(
        id=f"indicador-{i.id}",
        tipo="indicador",
        label=i.nome,
        status=i.status.value,
        prontidao=i.prontidao.value,
        status_desenvolvimento=i.status_desenvolvimento.value,
    )


def montar_diagrama(
    db: Session,
    projeto_id: int | None = None,
    sistema_id: int | None = None,
    tabela_id: int | None = None,
    indicador_id: int | None = None,
) -> schemas.DiagramaData:
    nodes: dict[str, schemas.DiagramaNode] = {}
    edges: dict[str, schemas.DiagramaEdge] = {}

    def add_node(node: schemas.DiagramaNode):
        nodes[node.id] = node

    def add_edge(edge: schemas.DiagramaEdge):
        edges[edge.id] = edge

    def add_tabela_com_sistema(tabela: models.TabelaOrigem):
        add_node(_node_sistema(tabela.sistema))
        add_node(_node_tabela(tabela))
        add_edge(schemas.DiagramaEdge(
            id=f"contem-{tabela.sistema.id}-{tabela.id}",
            source=f"sistema-{tabela.sistema.id}",
            target=f"tabela-{tabela.id}",
            tipo="contem",
        ))

    def add_indicador_completo(indicador: models.Indicador):
        add_node(_node_indicador(indicador))
        for tabela in indicador.origens:
            add_tabela_com_sistema(tabela)
            add_edge(schemas.DiagramaEdge(
                id=f"origem-{tabela.id}-{indicador.id}",
                source=f"tabela-{tabela.id}",
                target=f"indicador-{indicador.id}",
                tipo="origem",
            ))
        for dep in indicador.dependencias:
            add_node(_node_indicador(dep))
            add_edge(schemas.DiagramaEdge(
                id=f"dependencia-{indicador.id}-{dep.id}",
                source=f"indicador-{indicador.id}",
                target=f"indicador-{dep.id}",
                tipo="dependencia",
            ))
        for dep in indicador.dependentes:
            add_node(_node_indicador(dep))
            add_edge(schemas.DiagramaEdge(
                id=f"dependencia-{dep.id}-{indicador.id}",
                source=f"indicador-{dep.id}",
                target=f"indicador-{indicador.id}",
                tipo="dependencia",
            ))

    if indicador_id is not None:
        indicador = db.get(models.Indicador, indicador_id)
        if indicador:
            add_indicador_completo(indicador)

    elif tabela_id is not None:
        tabela = db.get(models.TabelaOrigem, tabela_id)
        if tabela:
            add_tabela_com_sistema(tabela)
            for indicador in tabela.indicadores:
                if projeto_id is not None and indicador.projeto_id != projeto_id:
                    continue
                add_node(_node_indicador(indicador))
                add_edge(schemas.DiagramaEdge(
                    id=f"origem-{tabela.id}-{indicador.id}",
                    source=f"tabela-{tabela.id}",
                    target=f"indicador-{indicador.id}",
                    tipo="origem",
                ))

    elif sistema_id is not None:
        sistema = db.get(models.Sistema, sistema_id)
        if sistema:
            add_node(_node_sistema(sistema))
            for tabela in sistema.tabelas:
                add_node(_node_tabela(tabela))
                add_edge(schemas.DiagramaEdge(
                    id=f"contem-{sistema.id}-{tabela.id}",
                    source=f"sistema-{sistema.id}",
                    target=f"tabela-{tabela.id}",
                    tipo="contem",
                ))
                for indicador in tabela.indicadores:
                    if projeto_id is not None and indicador.projeto_id != projeto_id:
                        continue
                    add_node(_node_indicador(indicador))
                    add_edge(schemas.DiagramaEdge(
                        id=f"origem-{tabela.id}-{indicador.id}",
                        source=f"tabela-{tabela.id}",
                        target=f"indicador-{indicador.id}",
                        tipo="origem",
                    ))

    else:
        indicadores_query = db.query(models.Indicador)
        if projeto_id is not None:
            indicadores_query = indicadores_query.filter(models.Indicador.projeto_id == projeto_id)
        indicadores = indicadores_query.all()

        if projeto_id is not None:
            sistemas = (
                db.query(models.Sistema)
                .filter(models.Sistema.projetos.any(models.Projeto.id == projeto_id))
                .all()
            )
            tabelas = (
                db.query(models.TabelaOrigem)
                .filter(models.TabelaOrigem.projetos.any(models.Projeto.id == projeto_id))
                .all()
            )
        else:
            sistemas = db.query(models.Sistema).all()
            tabelas = db.query(models.TabelaOrigem).all()

        for sistema in sistemas:
            add_node(_node_sistema(sistema))
        for tabela in tabelas:
            add_tabela_com_sistema(tabela)
        for indicador in indicadores:
            add_node(_node_indicador(indicador))
            for tabela in indicador.origens:
                add_tabela_com_sistema(tabela)
                add_edge(schemas.DiagramaEdge(
                    id=f"origem-{tabela.id}-{indicador.id}",
                    source=f"tabela-{tabela.id}",
                    target=f"indicador-{indicador.id}",
                    tipo="origem",
                ))
            for dep in indicador.dependencias:
                if projeto_id is not None and dep.projeto_id != projeto_id:
                    continue
                add_node(_node_indicador(dep))
                add_edge(schemas.DiagramaEdge(
                    id=f"dependencia-{indicador.id}-{dep.id}",
                    source=f"indicador-{indicador.id}",
                    target=f"indicador-{dep.id}",
                    tipo="dependencia",
                ))

    return schemas.DiagramaData(nodes=list(nodes.values()), edges=list(edges.values()))
