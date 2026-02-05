import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useNavigate } from "react-router-dom";
import { useTransacoes } from "@/hooks/useTransacoes";
import { useItensMercado } from "@/hooks/useItensMercado";
import { useDividas } from "@/hooks/useDividas";
import { useVeiculos } from "@/hooks/useVeiculos";
import { useProfile } from "@/hooks/useProfile";

// Constant for standardizing spacing and styles
const PAGE_PADDING = "p-4 md:p-8 space-y-8";

// Função para formatar a data corretamente
const formatarData = (dataString: string) => {
  if (!dataString) return "";
  const [ano, mes, dia] = dataString.split("T")[0].split("-");
  return `${dia}/${mes}/${ano}`;
};

// Função para obter a data atual no formato do banco (YYYY-MM-DD)
const getDataAtual = () => {
  const now = new Date();
  const ano = now.getFullYear();
  const mes = String(now.getMonth() + 1).padStart(2, "0");
  const dia = String(now.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
};

// Função para obter o primeiro dia da semana no formato do banco (YYYY-MM-DD)
const getPrimeiroDiaSemana = () => {
  const now = new Date();
  const primeiroDiaSemana = new Date(now);
  primeiroDiaSemana.setDate(now.getDate() - now.getDay());
  return `${primeiroDiaSemana.getFullYear()}-${String(
    primeiroDiaSemana.getMonth() + 1
  ).padStart(2, "0")}-${String(primeiroDiaSemana.getDate()).padStart(2, "0")}`;
};

// Função para obter o primeiro dia do mês no formato do banco (YYYY-MM-DD)
const getPrimeiroDiaMes = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-01`;
};

// Função para obter o primeiro dia do ano no formato do banco (YYYY-MM-DD)
const getPrimeiroDiaAno = () => {
  const now = new Date();
  return `${now.getFullYear()}-01-01`;
};

// Função para formatar o nome do mês
const formatarMes = (data: Date) => {
  const meses = [
    "Janeiro",
    "Fevereiro",
    "Março",
    "Abril",
    "Maio",
    "Junho",
    "Julho",
    "Agosto",
    "Setembro",
    "Outubro",
    "Novembro",
    "Dezembro",
  ];
  return `${meses[data.getMonth()]} de ${data.getFullYear()}`;
};

const Dashboard = () => {
  const navigate = useNavigate();
  const [selectedPeriod, setSelectedPeriod] = useState("mes");

  // Usar dados reais dos hooks
  const { transacoes, loading: loadingTransacoes } = useTransacoes();
  const { itensMercado } = useItensMercado();
  const { dividas } = useDividas();
  const { veiculos, loading: loadingVeiculos } = useVeiculos();
  const { profile } = useProfile();

  // Processar dados com useMemo para performance
  const processedData = useMemo(() => {
    if (loadingTransacoes || !transacoes.length) {
      return {
        transacoesFiltradas: [],
        totalReceitas: 0,
        totalDespesas: 0,
        saldoPeriodo: 0,
        percentualDespesas: 0,
      };
    }

    const hoje = getDataAtual();

    const transacoesFiltradas = transacoes.filter((transacao) => {
      const dataTransacao = transacao.data.split("T")[0];

      switch (selectedPeriod) {
        case "dia":
          return dataTransacao === hoje;
        case "semana":
          return dataTransacao >= getPrimeiroDiaSemana();
        case "mes":
          return dataTransacao >= getPrimeiroDiaMes();
        case "ano":
          return dataTransacao >= getPrimeiroDiaAno();
        default:
          return true;
      }
    });

    const totalReceitas = transacoesFiltradas
      .filter((t) => t.tipo === "receita")
      .reduce((total, transacao) => total + Number(transacao.valor), 0);

    const totalDespesas = transacoesFiltradas
      .filter((t) => t.tipo === "despesa")
      .reduce((total, transacao) => total + Number(transacao.valor), 0);

    const saldoPeriodo = totalReceitas - totalDespesas;
    const percentualDespesas =
      totalReceitas > 0 ? (totalDespesas / totalReceitas) * 100 : 0;

    return {
      transacoesFiltradas: transacoesFiltradas.sort((a, b) =>
        b.data.localeCompare(a.data)
      ),
      totalReceitas,
      totalDespesas,
      saldoPeriodo,
      percentualDespesas,
    };
  }, [transacoes, selectedPeriod, loadingTransacoes]);

  const {
    transacoesFiltradas,
    totalReceitas,
    totalDespesas,
    saldoPeriodo,
    percentualDespesas,
  } = processedData;

  // Função para obter ícone da categoria
  const obterIconeCategoria = (
    categoria: string,
    tipo: "receita" | "despesa"
  ) => {
    const icones: { [key: string]: string } = {
      Salário: "payments",
      Freelances: "work",
      Investimentos: "trending_up",
      Moradia: "home",
      Alimentação: "restaurant",
      Transporte: "directions_car",
      default: tipo === "receita" ? "add_circle" : "remove_circle",
    };
    return icones[categoria] || icones.default;
  };

  // Itens com estoque baixo
  const itensEstoqueBaixo = itensMercado.filter(
    (item) => item.status === "estoque_baixo" || item.status === "sem_estoque"
  );

  // Dívidas vencidas
  const dividasVencidas = dividas.filter(
    (divida) => divida.status === "vencida"
  );
  const totalDividasVencidas = dividasVencidas.reduce(
    (total, divida) => total + Number(divida.valor_restante),
    0
  );

  // Preparar transações para exibição (últimas 5)
  const transacoesParaExibicao = transacoesFiltradas
    .slice(0, 5)
    .map((transacao) => ({
      id: transacao.id,
      description: transacao.descricao,
      date: formatarData(transacao.data),
      category: transacao.categorias?.nome || "Sem categoria",
      amount: `${transacao.tipo === "receita" ? "+" : "-"}R$ ${Number(
        transacao.valor
      ).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      type: transacao.tipo === "receita" ? "income" : "expense",
      icon: obterIconeCategoria(
        transacao.categorias?.nome || "default",
        transacao.tipo
      ),
    }));

  const user = {
    name: profile?.name || "Usuário",
    getCurrentPeriod: () => {
      const now = new Date();
      const offset = -3;
      const today = new Date(now.getTime() + offset * 60 * 60 * 1000);

      switch (selectedPeriod) {
        case "dia":
          return formatarData(today.toISOString());
        case "semana": {
          const startOfWeek = new Date(today);
          startOfWeek.setDate(today.getDate() - today.getDay());
          return `Semana de ${formatarData(startOfWeek.toISOString())}`;
        }
        case "mes":
          return formatarMes(today);
        case "ano":
          return today.getFullYear().toString();
        default:
          return "Período atual";
      }
    },
  };

  const stats = [
    {
      title: "Receitas do período",
      value: `R$ ${totalReceitas.toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
      })}`,
      icon: "trending_up",
      color: "text-green-600",
      bg: "bg-green-500/10",
      trend: "+12.4%"
    },
    {
      title: "Despesas do período",
      value: `R$ ${totalDespesas.toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
      })}`,
      icon: "trending_down",
      color: "text-red-600",
      bg: "bg-red-500/10",
      trend: totalDespesas > 0 ? "Em aberto" : "Calculado"
    },
    {
      title: "Saldo do período",
      value: `R$ ${saldoPeriodo.toLocaleString("pt-BR", {
        minimumFractionDigits: 2,
      })}`,
      icon: "account_balance_wallet",
      color: "text-primary",
      bg: "bg-primary/10",
      trend: "+29.7%"
    },
    {
      title: "Eficiência",
      value: `${percentualDespesas.toFixed(1)}%`,
      icon: "insights",
      color: percentualDespesas < 80 ? "text-green-600" : "text-amber-600",
      bg: percentualDespesas < 80 ? "bg-green-500/10" : "bg-amber-500/10",
      trend: "Saúde Financeira"
    },
  ];

  return (
    <DashboardLayout>
      <div className={PAGE_PADDING}>
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Olá, {user.name} 👋
            </h1>
            <p className="text-muted-foreground flex items-center">
              <span className="material-symbols-rounded text-sm mr-1.5">calendar_today</span>
              {user.getCurrentPeriod()}
            </p>
          </div>

          <Tabs
            value={selectedPeriod}
            onValueChange={setSelectedPeriod}
            className="w-full md:w-auto"
          >
            <TabsList className="grid grid-cols-4 md:flex bg-muted/50 p-1 rounded-xl">
              <TabsTrigger value="dia" className="rounded-lg text-xs md:text-sm">Dia</TabsTrigger>
              <TabsTrigger value="semana" className="rounded-lg text-xs md:text-sm">Semana</TabsTrigger>
              <TabsTrigger value="mes" className="rounded-lg text-xs md:text-sm">Mês</TabsTrigger>
              <TabsTrigger value="ano" className="rounded-lg text-xs md:text-sm">Ano</TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {/* Financial Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="p-6 border-none shadow-premium bg-card hover:shadow-premium-hover transition-all group">
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                  <div className={`p-2.5 rounded-xl ${stat.bg} ${stat.color} transition-colors group-hover:scale-110 duration-200`}>
                    <span className="material-symbols-rounded">{stat.icon}</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                    {stat.trend}
                  </span>
                </div>
                <div>
                  <p className="text-xs font-medium text-muted-foreground mb-1 uppercase tracking-wider">{stat.title}</p>
                  <p className="text-2xl font-bold tracking-tight text-foreground">{stat.value}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Recent Transactions */}
          <div className="lg:col-span-2 space-y-6">
            <Card className="p-6 border-none shadow-premium bg-card overflow-hidden">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2">
                  <span className="material-symbols-rounded text-primary">receipt_long</span>
                  <h2 className="text-xl font-bold">Últimas Transações</h2>
                </div>
                <Button
                  variant="ghost"
                  className="text-primary hover:text-primary hover:bg-primary/5 text-sm font-semibold rounded-xl"
                  onClick={() => navigate("/transacoes")}
                >
                  Ver todas
                </Button>
              </div>

              <div className="space-y-2">
                {transacoesParaExibicao.length > 0 ? (
                  transacoesParaExibicao.map((transaction) => (
                    <div
                      key={transaction.id}
                      className="flex items-center justify-between p-4 rounded-xl hover:bg-muted/30 transition-all border border-transparent hover:border-border group"
                    >
                      <div className="flex items-center space-x-4">
                        <div className={`p-2.5 rounded-xl ${transaction.type === 'income' ? 'bg-green-500/10 text-green-600' : 'bg-red-500/10 text-red-600'} transition-transform group-hover:scale-105`}>
                          <span className="material-symbols-rounded text-[20px]">{transaction.icon}</span>
                        </div>
                        <div>
                          <p className="font-semibold text-foreground leading-tight">
                            {transaction.description}
                          </p>
                          <div className="flex items-center space-x-2 mt-0.5">
                            <span className="text-[11px] font-medium text-muted-foreground/70 uppercase tracking-wide bg-muted/50 px-1.5 py-0.5 rounded">
                              {transaction.category}
                            </span>
                            <span className="text-[11px] text-muted-foreground/50">•</span>
                            <span className="text-[11px] text-muted-foreground/70">
                              {transaction.date}
                            </span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className={`font-bold tracking-tight ${transaction.type === "income" ? "text-green-600" : "text-red-600"
                          }`}>
                          {transaction.amount}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-12 flex flex-col items-center">
                    <span className="material-symbols-rounded text-muted-foreground/20 text-5xl mb-3">history</span>
                    <p className="text-muted-foreground font-medium">Nenhuma transação registrada.</p>
                  </div>
                )}
              </div>
            </Card>

            {/* Alert Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Estoque Baixo Card */}
              <Card className="p-6 border-none shadow-premium bg-card">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-2">
                    <span className="material-symbols-rounded text-amber-500">inventory_2</span>
                    <h3 className="font-bold">Estoque Baixo</h3>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:bg-primary/5 rounded-lg text-xs"
                    onClick={() => navigate("/mercado")}
                  >
                    Gerenciar
                  </Button>
                </div>
                <div className="space-y-3">
                  {itensEstoqueBaixo.length > 0 ? itensEstoqueBaixo.slice(0, 3).map((item) => (
                    <div key={item.id} className="flex items-center justify-between p-3 rounded-xl bg-muted/20">
                      <div className="flex items-center space-x-3">
                        <div className={`w-2 h-2 rounded-full ${item.status === 'sem_estoque' ? 'bg-red-500' : 'bg-amber-500'}`} />
                        <p className="text-xs font-semibold text-foreground">{item.descricao}</p>
                      </div>
                      <span className="text-[10px] font-bold text-muted-foreground">{item.quantidade_atual} un</span>
                    </div>
                  )) : (
                    <p className="text-xs text-muted-foreground text-center py-4 italic">Tudo em dia!</p>
                  )}
                </div>
              </Card>

              {/* Dívidas Vencidas Card */}
              <Card className="p-6 border-none shadow-premium bg-card">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center space-x-2">
                    <span className="material-symbols-rounded text-red-500">warning</span>
                    <h3 className="font-bold">Dívidas Vencidas</h3>
                  </div>
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-primary hover:bg-primary/5 rounded-lg text-xs"
                    onClick={() => navigate("/dividas")}
                  >
                    Pagar
                  </Button>
                </div>
                <div className="space-y-3">
                  {dividasVencidas.length > 0 ? dividasVencidas.slice(0, 3).map((divida) => (
                    <div key={divida.id} className="flex items-center justify-between p-3 rounded-xl bg-red-500/5">
                      <div className="flex items-center space-x-3">
                        <div className="w-2 h-2 rounded-full bg-red-600" />
                        <p className="text-xs font-semibold text-foreground truncate max-w-[120px]">{divida.descricao}</p>
                      </div>
                      <span className="text-xs font-bold text-red-600">R$ {Number(divida.valor_restante).toFixed(2)}</span>
                    </div>
                  )) : (
                    <p className="text-xs text-muted-foreground text-center py-4 italic">Sem dívidas pendentes.</p>
                  )}
                </div>
              </Card>
            </div>
          </div>

          {/* Sidebar Area of Dashboard */}
          <div className="space-y-6">
            <Card className="p-6 border-none shadow-premium bg-card">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center space-x-2">
                  <span className="material-symbols-rounded text-primary">directions_car</span>
                  <h2 className="text-xl font-bold">Meus Veículos</h2>
                </div>
                <Button variant="ghost" size="icon" className="rounded-xl hover:bg-primary/5 text-primary" onClick={() => navigate("/veiculos")}>
                  <span className="material-symbols-rounded">arrow_forward</span>
                </Button>
              </div>
              <div className="space-y-4">
                {loadingVeiculos ? (
                  <div className="text-center py-8">Carregando...</div>
                ) : veiculos.length > 0 ? (
                  veiculos.map((veiculo) => (
                    <div key={veiculo.id} className="p-4 rounded-2xl bg-muted/20 border border-transparent hover:border-primary/20 transition-all cursor-pointer group" onClick={() => navigate("/veiculos")}>
                      <div className="flex items-center space-x-4">
                        <div className="p-3 bg-white dark:bg-[#1E1E1E] rounded-xl shadow-sm text-primary group-hover:bg-primary group-hover:text-white transition-all">
                          <span className="material-symbols-rounded">directions_car</span>
                        </div>
                        <div>
                          <p className="font-bold text-foreground truncate">{veiculo.marca} {veiculo.modelo}</p>
                          <p className="text-xs text-muted-foreground">{veiculo.ano} • {veiculo.placa}</p>
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">Nenhum veículo cadastrado.</div>
                )}
              </div>
            </Card>

            <Card className="p-6 border-none shadow-premium bg-primary text-white overflow-hidden relative group">
              <div className="relative z-10 space-y-4">
                <span className="material-symbols-rounded text-3xl opacity-80">psychology</span>
                <h3 className="text-xl font-bold leading-tight">Sugestão da IA</h3>
                <p className="text-white/80 text-sm font-medium">
                  "Você economizou 15% mais este mês em comparação ao anterior. Continue assim!"
                </p>
                <Button className="w-full bg-white text-primary hover:bg-white/90 rounded-xl py-6 font-bold shadow-lg shadow-black/10" onClick={() => navigate("/ia")}>
                  Falar com ContaAI IA
                </Button>
              </div>
              <div className="absolute -right-4 -bottom-4 rotate-12 opacity-10 group-hover:scale-125 transition-transform duration-500">
                <span className="material-symbols-rounded text-[140px]">smart_toy</span>
              </div>
            </Card>
          </div>
        </div>
      </div>

      {/* Floating Action Button */}
      <Button
        className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-primary hover:bg-primary/90 text-white shadow-2xl shadow-primary/40 p-0 z-50 group transition-all hover:scale-110 active:scale-95"
        onClick={() => navigate("/transacoes")}
      >
        <span className="material-symbols-rounded text-3xl transition-transform group-hover:rotate-90">add</span>
      </Button>
    </DashboardLayout>
  );
};

export default Dashboard;

