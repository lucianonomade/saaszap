import { useState, useMemo } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
} from "recharts";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  FileText,
  Download,
  Calendar,
  PieChart as PieChartIcon,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useTransacoes } from "@/hooks/useTransacoes";
import { useCategorias } from "@/hooks/useCategorias";

interface ChartData {
  periodo: string;
  receitas: number;
  despesas: number;
  saldo: number;
}

interface CategoryData {
  categoria: string;
  valor: number;
  cor: string;
}

interface FilteredTransaction {
  id: string;
  data: string;
  descricao: string;
  categoria: string;
  valor: number;
  tipo: "receita" | "despesa";
}

interface ChartTooltipProps {
  active?: boolean;
  payload?: Array<{
    value: number;
    dataKey: string;
    color: string;
  }>;
  label?: string;
}

// Função para formatar a data para exibição (DD/MM/YYYY)
const formatarData = (dataString: string) => {
  if (!dataString) return "";
  const [ano, mes, dia] = dataString.split("T")[0].split("-");
  return `${dia}/${mes}/${ano}`;
};

// Função para obter a data atual no formato do banco (YYYY-MM-DD)
const getDataAtual = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(
    2,
    "0"
  )}-${String(now.getDate()).padStart(2, "0")}`;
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

// Função para obter o primeiro dia do trimestre no formato do banco (YYYY-MM-DD)
const getPrimeiroDiaTrimestre = () => {
  const now = new Date();
  const mes = Math.floor(now.getMonth() / 3) * 3 + 1;
  return `${now.getFullYear()}-${String(mes).padStart(2, "0")}-01`;
};

// Função para obter o primeiro dia do ano no formato do banco (YYYY-MM-DD)
const getPrimeiroDiaAno = () => {
  const now = new Date();
  return `${now.getFullYear()}-01-01`;
};

const Relatorios = () => {
  const [selectedPeriod, setSelectedPeriod] = useState("mes");
  const [selectedCategory, setSelectedCategory] = useState("todas");
  const { toast } = useToast();
  const { transacoes, loading: loadingTransacoes } = useTransacoes();
  const { categorias, loading: loadingCategorias } = useCategorias();

  const processedData = useMemo(() => {
    if (loadingTransacoes || !transacoes.length) {
      return {
        chartData: [] as ChartData[],
        categoryData: [] as CategoryData[],
        filteredTransactions: [] as FilteredTransaction[],
      };
    }

    const hoje = getDataAtual();

    // Filtrar transações baseado no período
    const filteredByPeriod = transacoes.filter((transacao) => {
      const dataTransacao = transacao.data.split("T")[0];

      switch (selectedPeriod) {
        case "semana":
          return dataTransacao >= getPrimeiroDiaSemana();
        case "mes":
          return dataTransacao >= getPrimeiroDiaMes();
        case "trimestre":
          return dataTransacao >= getPrimeiroDiaTrimestre();
        case "ano":
          return dataTransacao >= getPrimeiroDiaAno();
        default:
          return true;
      }
    });

    // Calcular dados do gráfico baseado no período
    let chartData: ChartData[] = [];

    if (selectedPeriod === "semana") {
      // Agrupar por dia da semana
      const days = ["Dom", "Seg", "Ter", "Qua", "Qui", "Sex", "Sab"];
      chartData = days.map((day) => {
        const dayIndex = days.indexOf(day);
        const dayTransactions = filteredByPeriod.filter((t) => {
          const [ano, mes, dia] = t.data.split("T")[0].split("-");
          const data = new Date(Number(ano), Number(mes) - 1, Number(dia));
          return data.getDay() === dayIndex;
        });

        const receitas = dayTransactions
          .filter((t) => t.tipo === "receita")
          .reduce((sum, t) => sum + Number(t.valor), 0);
        const despesas = dayTransactions
          .filter((t) => t.tipo === "despesa")
          .reduce((sum, t) => sum + Number(t.valor), 0);

        return {
          periodo: day,
          receitas,
          despesas,
          saldo: receitas - despesas,
        };
      });
    } else if (selectedPeriod === "mes") {
      // Agrupar por dia do mês
      const now = new Date();
      const primeiroDiaMes = getPrimeiroDiaMes();
      const diasNoMes = new Date(
        now.getFullYear(),
        now.getMonth() + 1,
        0
      ).getDate();

      chartData = Array.from({ length: diasNoMes }, (_, i) => {
        const dia = String(i + 1).padStart(2, "0");
        const dataDia = `${now.getFullYear()}-${String(
          now.getMonth() + 1
        ).padStart(2, "0")}-${dia}`;

        const transacoesDia = filteredByPeriod.filter(
          (t) => t.data.split("T")[0] === dataDia
        );

        const receitas = transacoesDia
          .filter((t) => t.tipo === "receita")
          .reduce((sum, t) => sum + Number(t.valor), 0);
        const despesas = transacoesDia
          .filter((t) => t.tipo === "despesa")
          .reduce((sum, t) => sum + Number(t.valor), 0);

        return {
          periodo: dia,
          receitas,
          despesas,
          saldo: receitas - despesas,
        };
      });
    } else if (selectedPeriod === "trimestre") {
      // Agrupar por trimestre dos últimos 4 trimestres
      for (let i = 3; i >= 0; i--) {
        const quarterYear = new Date().getFullYear() - Math.floor(i / 4);
        const quarterIndex = (new Date().getMonth() / 3 - i + 4) % 4;
        const quarterStart = quarterIndex * 3;

        const quarterTransactions = filteredByPeriod.filter((t) => {
          const [ano, mes, dia] = t.data.split("T")[0].split("-");
          const transactionDate = new Date(
            Number(ano),
            Number(mes) - 1,
            Number(dia)
          );
          return (
            transactionDate.getFullYear() === quarterYear &&
            transactionDate.getMonth() >= quarterStart &&
            transactionDate.getMonth() < quarterStart + 3
          );
        });

        const receitas = quarterTransactions
          .filter((t) => t.tipo === "receita")
          .reduce((sum, t) => sum + Number(t.valor), 0);
        const despesas = quarterTransactions
          .filter((t) => t.tipo === "despesa")
          .reduce((sum, t) => sum + Number(t.valor), 0);

        chartData.push({
          periodo: `Q${quarterIndex + 1} ${quarterYear}`,
          receitas,
          despesas,
          saldo: receitas - despesas,
        });
      }
    } else if (selectedPeriod === "ano") {
      // Agrupar por ano dos últimos 5 anos
      for (let i = 4; i >= 0; i--) {
        const targetYear = new Date().getFullYear() - i;
        const yearTransactions = filteredByPeriod.filter((t) => {
          const [ano, mes, dia] = t.data.split("T")[0].split("-");
          const transactionDate = new Date(
            Number(ano),
            Number(mes) - 1,
            Number(dia)
          );
          return transactionDate.getFullYear() === targetYear;
        });

        const receitas = yearTransactions
          .filter((t) => t.tipo === "receita")
          .reduce((sum, t) => sum + Number(t.valor), 0);
        const despesas = yearTransactions
          .filter((t) => t.tipo === "despesa")
          .reduce((sum, t) => sum + Number(t.valor), 0);

        chartData.push({
          periodo: targetYear.toString(),
          receitas,
          despesas,
          saldo: receitas - despesas,
        });
      }
    }

    // Calcular dados por categoria
    const categoryMap = new Map<string, CategoryData>();

    filteredByPeriod
      .filter((t) => t.tipo === "despesa")
      .forEach((transaction) => {
        const categoryName = transaction.categorias?.nome || "Sem categoria";
        const categoryColor = transaction.categorias?.cor || "#6B7280";

        if (categoryMap.has(categoryName)) {
          const existingCategory = categoryMap.get(categoryName)!;
          categoryMap.set(categoryName, {
            ...existingCategory,
            valor: existingCategory.valor + Number(transaction.valor),
          });
        } else {
          categoryMap.set(categoryName, {
            categoria: categoryName,
            valor: Number(transaction.valor),
            cor: categoryColor,
          });
        }
      });

    const categoryData = Array.from(categoryMap.values());

    // Filtrar transações para a tabela
    const filteredTransactions = filteredByPeriod
      .filter((transaction) => {
        if (selectedCategory === "todas") return true;
        if (selectedCategory === "receita")
          return transaction.tipo === "receita";
        if (selectedCategory === "despesa")
          return transaction.tipo === "despesa";
        return true;
      })
      .map((transaction) => ({
        id: transaction.id,
        data: transaction.data,
        descricao: transaction.descricao,
        categoria: transaction.categorias?.nome || "Sem categoria",
        valor: Number(transaction.valor),
        tipo: transaction.tipo,
      }))
      .sort((a, b) => b.data.localeCompare(a.data))
      .slice(0, 50);

    return {
      chartData,
      categoryData,
      filteredTransactions,
    };
  }, [transacoes, selectedPeriod, selectedCategory, loadingTransacoes]);

  const { chartData, categoryData, filteredTransactions } = processedData;

  const chartConfig = {
    receitas: {
      label: "Receitas",
      color: "#22c55e",
    },
    despesas: {
      label: "Despesas",
      color: "#ef4444",
    },
    saldo: {
      label: "Saldo",
      color: "#3b82f6",
    },
  };

  const handleExportReport = () => {
    try {
      // Preparar dados para exportação
      const reportData = {
        periodo: selectedPeriod,
        dataGeracao: new Date().toLocaleDateString("pt-BR"),
        resumo: {
          totalReceitas: totalReceitas,
          totalDespesas: totalDespesas,
          saldoTotal: saldoTotal,
        },
        dadosMensais: chartData,
        categorias: categoryData,
        transacoes: filteredTransactions,
      };

      // Criar CSV das transações
      const csvHeader = "Data,Descrição,Categoria,Valor,Tipo\n";
      const csvData = filteredTransactions
        .map(
          (transaction) =>
            `${transaction.data},"${transaction.descricao}","${transaction.categoria}",${transaction.valor},${transaction.tipo}`
        )
        .join("\n");

      const csvContent = csvHeader + csvData;

      // Criar e baixar arquivo
      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
      const link = document.createElement("a");
      const url = URL.createObjectURL(blob);
      link.setAttribute("href", url);
      link.setAttribute(
        "download",
        `relatorio-financeiro-${selectedPeriod}-${new Date().toISOString().split("T")[0]
        }.csv`
      );
      link.style.visibility = "hidden";
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);

      toast({
        title: "Relatório exportado com sucesso!",
        description: "O arquivo CSV foi baixado para seu computador.",
      });
    } catch (error) {
      console.error("Erro ao exportar relatório:", error);
      toast({
        title: "Erro ao exportar relatório",
        description:
          "Ocorreu um erro ao tentar exportar o relatório. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  // Calcular totais baseado nos dados do período atual
  const totalReceitas = chartData.reduce(
    (acc: number, item: ChartData) => acc + (item.receitas || 0),
    0
  );
  const totalDespesas = chartData.reduce(
    (acc: number, item: ChartData) => acc + (item.despesas || 0),
    0
  );
  const saldoTotal = totalReceitas - totalDespesas;

  // Obter chave correta para o eixo X baseado no período
  const getXAxisKey = () => {
    if (selectedPeriod === "mes") return "periodo";
    return "periodo";
  };

  return (
    <DashboardLayout>
      <div className="flex-1 space-y-8 p-4 md:p-8 pt-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/5">
              <span className="material-symbols-rounded text-[32px]">analytics</span>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                Relatórios
              </h2>
              <p className="text-sm md:text-base text-muted-foreground flex items-center gap-2">
                <span className="material-symbols-rounded text-sm">history</span>
                Análise detalhada do seu desempenho - {selectedPeriod}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Select value={selectedPeriod} onValueChange={setSelectedPeriod}>
              <SelectTrigger className="w-full sm:w-40 rounded-2xl bg-muted/30 border-none h-11 focus:ring-primary/20 hover:bg-muted/50 transition-all">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-rounded text-[20px] text-muted-foreground">calendar_today</span>
                  <SelectValue placeholder="Período" />
                </div>
              </SelectTrigger>
              <SelectContent className="rounded-2xl border-none shadow-premium">
                <SelectItem value="semana">Semana</SelectItem>
                <SelectItem value="mes">Mês</SelectItem>
                <SelectItem value="trimestre">Trimestre</SelectItem>
                <SelectItem value="ano">Ano</SelectItem>
              </SelectContent>
            </Select>
            <Button
              onClick={handleExportReport}
              variant="outline"
              className="h-11 rounded-2xl border-none bg-muted/30 hover:bg-primary hover:text-white transition-all gap-2 px-5 font-semibold"
            >
              <span className="material-symbols-rounded text-[20px]">download</span>
              <span className="hidden sm:inline">Exportar</span>
            </Button>
          </div>
        </div>

        {/* Cards de resumo */}
        <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 md:grid-cols-3">
          <Card className="rounded-[28px] border-none bg-card shadow-premium overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">
                Total Receitas
              </CardTitle>
              <div className="w-10 h-10 bg-green-500/10 rounded-xl flex items-center justify-center text-green-500 group-hover:scale-110 transition-transform">
                <span className="material-symbols-rounded">trending_up</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-600 mb-1">
                R$ {totalReceitas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground font-medium opacity-70 italic">
                {selectedPeriod === 'mes' ? 'Este mês' : `No período: ${selectedPeriod}`}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-[28px] border-none bg-card shadow-premium overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-muted-foreground">
                Total Despesas
              </CardTitle>
              <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                <span className="material-symbols-rounded">trending_down</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-600 mb-1">
                R$ {totalDespesas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-muted-foreground font-medium opacity-70 italic">
                {selectedPeriod === 'mes' ? 'Este mês' : `No período: ${selectedPeriod}`}
              </p>
            </CardContent>
          </Card>

          <Card className="rounded-[28px] border-none bg-primary shadow-premium shadow-primary/20 overflow-hidden group hover:scale-[1.02] transition-all duration-300 sm:col-span-2 md:col-span-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-semibold text-white/80">Saldo Total</CardTitle>
              <div className="w-10 h-10 bg-white/20 rounded-xl flex items-center justify-center text-white group-hover:scale-110 transition-transform">
                <span className="material-symbols-rounded text-[22px]">payments</span>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-white mb-1">
                R$ {saldoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
              </div>
              <p className="text-xs text-white/70 font-medium italic">
                {saldoTotal >= 0 ? "Resultado positivo 🎉" : "Resultado negativo ⚠️"}
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Tabs para diferentes tipos de relatórios */}
        <Tabs defaultValue="overview" className="space-y-6">
          <div className="flex justify-center sm:justify-start">
            <TabsList className="bg-muted/30 p-1.5 rounded-2xl h-14 w-full sm:w-auto grid grid-cols-3 sm:flex border border-border/50">
              <TabsTrigger
                value="overview"
                className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-lg transition-all gap-2 px-6 h-full font-bold"
              >
                <span className="material-symbols-rounded text-[20px]">monitoring</span>
                <span className="hidden sm:inline">Visão Geral</span>
              </TabsTrigger>
              <TabsTrigger
                value="categories"
                className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-lg transition-all gap-2 px-6 h-full font-bold"
              >
                <span className="material-symbols-rounded text-[20px]">category</span>
                <span className="hidden sm:inline">Categorias</span>
              </TabsTrigger>
              <TabsTrigger
                value="transactions"
                className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-lg transition-all gap-2 px-6 h-full font-bold"
              >
                <span className="material-symbols-rounded text-[20px]">list_alt</span>
                <span className="hidden sm:inline">Transações</span>
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
              {/* Gráfico de barras - Receitas vs Despesas */}
              <Card className="rounded-[32px] border-none bg-card shadow-premium overflow-hidden">
                <CardHeader className="border-b border-border/50 bg-muted/5">
                  <CardTitle className="flex items-center text-lg font-bold gap-3 text-foreground">
                    <div className="w-8 h-8 bg-green-500/10 rounded-lg flex items-center justify-center text-green-500">
                      <span className="material-symbols-rounded text-[20px]">bar_chart</span>
                    </div>
                    Receitas vs Despesas
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 px-2 sm:px-6">
                  <ChartContainer config={chartConfig} className="h-[350px] w-full">
                    <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" opacity={0.1} />
                      <XAxis
                        dataKey={getXAxisKey()}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.5, fontWeight: 500 }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.5, fontWeight: 500 }}
                        width={80}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Bar
                        dataKey="receitas"
                        fill="var(--color-receitas)"
                        radius={[6, 6, 0, 0]}
                        barSize={20}
                      />
                      <Bar
                        dataKey="despesas"
                        fill="var(--color-despesas)"
                        radius={[6, 6, 0, 0]}
                        barSize={20}
                      />
                    </BarChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              {/* Gráfico de linha - Evolução do saldo */}
              <Card className="rounded-[32px] border-none bg-card shadow-premium overflow-hidden">
                <CardHeader className="border-b border-border/50 bg-muted/5">
                  <CardTitle className="flex items-center text-lg font-bold gap-3 text-foreground">
                    <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500">
                      <span className="material-symbols-rounded text-[20px]">show_chart</span>
                    </div>
                    Evolução do Saldo
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6 px-2 sm:px-6">
                  <ChartContainer config={chartConfig} className="h-[350px] w-full">
                    <LineChart data={chartData} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="currentColor" opacity={0.1} />
                      <XAxis
                        dataKey={getXAxisKey()}
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.5, fontWeight: 500 }}
                        dy={10}
                      />
                      <YAxis
                        axisLine={false}
                        tickLine={false}
                        tick={{ fontSize: 12, fill: 'currentColor', opacity: 0.5, fontWeight: 500 }}
                        width={80}
                      />
                      <ChartTooltip content={<ChartTooltipContent />} />
                      <Line
                        type="monotone"
                        dataKey="saldo"
                        stroke="var(--color-saldo)"
                        strokeWidth={4}
                        dot={{ r: 4, fill: 'var(--color-saldo)', strokeWidth: 2, stroke: '#fff' }}
                        activeDot={{ r: 6, strokeWidth: 0 }}
                      />
                    </LineChart>
                  </ChartContainer>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="categories" className="space-y-6">
            <div className="grid gap-6 grid-cols-1 lg:grid-cols-2">
              {/* Gráfico de pizza - Despesas por categoria */}
              <Card className="rounded-[32px] border-none bg-card shadow-premium overflow-hidden">
                <CardHeader className="border-b border-border/50 bg-muted/5">
                  <CardTitle className="flex items-center text-lg font-bold gap-3 text-foreground">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                      <span className="material-symbols-rounded text-[20px]">pie_chart</span>
                    </div>
                    Distribuição de Despesas
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <ChartContainer config={chartConfig} className="h-[350px] w-full">
                    <PieChart>
                      <Pie
                        data={categoryData}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={110}
                        paddingAngle={5}
                        dataKey="valor"
                      >
                        {categoryData.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={entry.cor} />
                        ))}
                      </Pie>
                      <ChartTooltip content={<ChartTooltipContent hideLabel />} />
                    </PieChart>
                  </ChartContainer>
                </CardContent>
              </Card>

              {/* Tabela de categorias */}
              <Card className="rounded-[32px] border-none bg-card shadow-premium overflow-hidden">
                <CardHeader className="border-b border-border/50 bg-muted/5">
                  <CardTitle className="flex items-center text-lg font-bold gap-3 text-foreground">
                    <div className="w-8 h-8 bg-primary/10 rounded-lg flex items-center justify-center text-primary">
                      <span className="material-symbols-rounded text-[20px]">fact_check</span>
                    </div>
                    Detalhamento por Categoria
                  </CardTitle>
                </CardHeader>
                <CardContent className="pt-6">
                  <div className="space-y-3 max-h-[350px] overflow-y-auto pr-2 custom-scrollbar">
                    {categoryData.map((item, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-4 rounded-[20px] bg-muted/20 border border-transparent hover:border-border transition-all shadow-sm group"
                      >
                        <div className="flex items-center space-x-3">
                          <div
                            className="w-3 h-3 rounded-full shadow-sm"
                            style={{ backgroundColor: item.cor }}
                          />
                          <span className="font-bold text-foreground">
                            {item.categoria}
                          </span>
                        </div>
                        <div className="flex flex-col items-end">
                          <span className="font-black text-foreground">
                            R$ {item.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                          </span>
                          <span className="text-[10px] text-muted-foreground uppercase font-black tracking-widest opacity-60">
                            {((item.valor / totalDespesas) * 100).toFixed(1)}% das despesas
                          </span>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="transactions" className="space-y-6">
            <Card className="rounded-[32px] border-none bg-card shadow-premium overflow-hidden">
              <CardHeader className="border-b border-border/50 bg-muted/5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
                <CardTitle className="flex items-center text-lg font-bold gap-3 text-foreground">
                  <div className="w-8 h-8 bg-blue-500/10 rounded-lg flex items-center justify-center text-blue-500">
                    <span className="material-symbols-rounded text-[20px]">view_list</span>
                  </div>
                  Histórico de Transações
                </CardTitle>
                <div className="flex items-center gap-2 w-full sm:w-auto">
                  <Select
                    value={selectedCategory}
                    onValueChange={setSelectedCategory}
                  >
                    <SelectTrigger className="w-full sm:w-44 rounded-xl bg-muted/30 border-none h-10 focus:ring-primary/20 hover:bg-muted/50 transition-all">
                      <div className="flex items-center gap-2">
                        <span className="material-symbols-rounded text-[18px] text-muted-foreground">filter_list</span>
                        <SelectValue placeholder="Filtrar por tipo" />
                      </div>
                    </SelectTrigger>
                    <SelectContent className="rounded-xl border-none shadow-premium">
                      <SelectItem value="todas">Todos os lançamentos</SelectItem>
                      <SelectItem value="receita">Apenas Receitas</SelectItem>
                      <SelectItem value="despesa">Apenas Despesas</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {/* Desktop View Table */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader>
                      <TableRow className="border-none hover:bg-transparent">
                        <TableHead className="py-4 px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70">Data</TableHead>
                        <TableHead className="py-4 px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70">Descrição</TableHead>
                        <TableHead className="py-4 px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70">Categoria</TableHead>
                        <TableHead className="py-4 px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70 text-right">Valor</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredTransactions.map((transaction) => (
                        <TableRow key={transaction.id} className="border-b border-border/30 hover:bg-muted/30 transition-all group">
                          <TableCell className="py-4 px-6 font-semibold text-muted-foreground">
                            {formatarData(transaction.data)}
                          </TableCell>
                          <TableCell className="py-4 px-6 font-bold text-foreground">
                            {transaction.descricao}
                          </TableCell>
                          <TableCell className="py-4 px-6">
                            <span className="px-3 py-1 rounded-full bg-muted/50 text-[11px] font-black uppercase tracking-wider text-muted-foreground border border-border/30">
                              {transaction.categoria}
                            </span>
                          </TableCell>
                          <TableCell
                            className={`py-4 px-6 text-right font-black text-base ${transaction.tipo === "receita"
                              ? "text-green-600"
                              : "text-red-600"
                              }`}
                          >
                            <span className="flex items-center justify-end gap-1">
                              <span className="material-symbols-rounded text-[18px]">
                                {transaction.tipo === "receita" ? "add" : "remove"}
                              </span>
                              R$ {Math.abs(transaction.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                            </span>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>

                {/* Mobile View Cards */}
                <div className="md:hidden divide-y divide-border/30">
                  {filteredTransactions.map((transaction) => (
                    <div key={transaction.id} className="p-5 bg-card flex flex-col gap-4 hover:bg-muted/10 transition-colors">
                      <div className="flex items-center justify-between">
                        <span className="text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                          {formatarData(transaction.data)}
                        </span>
                        <div
                          className={`flex items-center gap-0.5 font-black text-base ${transaction.tipo === "receita"
                            ? "text-green-600"
                            : "text-red-600"
                            }`}
                        >
                          <span className="material-symbols-rounded text-[16px]">
                            {transaction.tipo === "receita" ? "add" : "remove"}
                          </span>
                          R$ {Math.abs(transaction.valor).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </div>
                      </div>
                      <div className="flex flex-col gap-2">
                        <span className="font-bold text-foreground leading-tight text-lg">
                          {transaction.descricao}
                        </span>
                        <div className="flex items-center gap-2">
                          <div className="px-2.5 py-1 rounded-lg bg-muted text-[10px] font-black text-muted-foreground uppercase tracking-widest border border-border/50">
                            {transaction.categoria}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {filteredTransactions.length === 0 && (
                  <div className="p-12 flex flex-col items-center justify-center text-center gap-3">
                    <div className="w-16 h-16 bg-muted/50 rounded-full flex items-center justify-center text-muted-foreground/50">
                      <span className="material-symbols-rounded text-[40px]">search_off</span>
                    </div>
                    <p className="text-muted-foreground font-medium">
                      Nenhuma transação encontrada para o período selecionado.
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default Relatorios;
