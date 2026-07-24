from app.database import SessionLocal
from app.models import (
    Indicador,
    MembroProjeto,
    Projeto,
    Prontidao,
    Sistema,
    StatusDesenvolvimento,
    StatusIndicador,
    TabelaOrigem,
    TipoIndicador,
)


def run():
    db = SessionLocal()
    try:
        if db.query(Sistema).count() > 0:
            print("Já existem dados. Seed abortado.")
            return

        projeto = Projeto(nome="Projeto Exemplo", descricao="Levantamento de exemplo para o seed")
        projeto.membros = [
            MembroProjeto(nome="Pablo Mesaque", funcao="Product Owner"),
            MembroProjeto(nome="Equipe de BI", funcao="Desenvolvimento"),
        ]
        db.add(projeto)
        db.flush()

        erp = Sistema(nome="ERP Financeiro", descricao="Sistema de contas a pagar/receber")
        crm = Sistema(nome="CRM", descricao="Sistema de vendas e clientes")
        erp.projetos = [projeto]
        crm.projetos = [projeto]
        db.add_all([erp, crm])
        db.flush()

        tbl_contas = TabelaOrigem(sistema_id=erp.id, nome="contas_a_receber", descricao="Lançamentos a receber")
        tbl_pagas = TabelaOrigem(sistema_id=erp.id, nome="contas_pagas", descricao="Lançamentos pagos")
        tbl_clientes = TabelaOrigem(sistema_id=crm.id, nome="clientes", descricao="Cadastro de clientes")
        tbl_contas.projetos = [projeto]
        tbl_pagas.projetos = [projeto]
        tbl_clientes.projetos = [projeto]
        db.add_all([tbl_contas, tbl_pagas, tbl_clientes])
        db.flush()

        ind_receita = Indicador(
            projeto_id=projeto.id,
            nome="Receita Realizada Mensal",
            descritivo="Total de valores efetivamente recebidos no mês",
            memoria_calculo="SUM(valor) WHERE status = 'pago' AND mes_referencia = mes_atual",
            tipo=TipoIndicador.MOEDA,
            status=StatusIndicador.VALIDADO,
            prontidao=Prontidao.APTO,
            status_desenvolvimento=StatusDesenvolvimento.EM_DESENVOLVIMENTO,
        )
        ind_receita.origens = [tbl_contas, tbl_pagas]
        db.add(ind_receita)
        db.flush()

        ind_ticket = Indicador(
            projeto_id=projeto.id,
            nome="Ticket Médio por Cliente",
            descritivo="Receita realizada dividida pelo número de clientes ativos",
            memoria_calculo="Receita Realizada Mensal / COUNT(clientes ativos)",
            tipo=TipoIndicador.MOEDA,
            status=StatusIndicador.EM_ANALISE,
            prontidao=Prontidao.PENDENTE,
            status_desenvolvimento=StatusDesenvolvimento.BACKLOG,
        )
        ind_ticket.origens = [tbl_clientes]
        ind_ticket.dependencias = [ind_receita]
        db.add(ind_ticket)

        db.commit()
        print("Seed concluído.")
    finally:
        db.close()


if __name__ == "__main__":
    run()
