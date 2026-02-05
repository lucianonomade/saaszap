import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { useCategorias } from "@/hooks/useCategorias";
import { useTransacoes } from "@/hooks/useTransacoes";

// Constant for standardizing spacing and styles
const PAGE_PADDING = "p-4 md:p-8 space-y-8";

interface Transacao {
  id: string;
  descricao: string;
  valor: number;
  categoria: string;
  data: string;
  tipo: "receita" | "despesa";
}

const Transacoes = () => {
  const { transacoes } = useTransacoes();

  const [filtro, setFiltro] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");

  const transacoesFiltradas = transacoes
    .filter((transacao) => {
      const matchDescricao = transacao.descricao
        .toLowerCase()
        .includes(filtro.toLowerCase());
      const matchTipo = tipoFiltro === "" || transacao.tipo === tipoFiltro;
      const matchCategoria =
        categoriaFiltro === "" ||
        transacao.categorias?.nome === categoriaFiltro;
      return matchDescricao && matchTipo && matchCategoria;
    })
    .sort(
      (a, b) =>
        new Date(b.data + "T00:00:00").getTime() -
        new Date(a.data + "T00:00:00").getTime()
    );

  const totalReceitas = transacoes
    .filter((t) => t.tipo === "receita")
    .reduce((total, transacao) => total + transacao.valor, 0);
  const totalDespesas = transacoes
    .filter((t) => t.tipo === "despesa")
    .reduce((total, transacao) => total + transacao.valor, 0);
  const saldoTotal = totalReceitas - totalDespesas;

  const categorias = [
    ...new Set(transacoes.map((t) => t.categorias?.nome).filter(Boolean)),
  ];

  const limparFiltros = () => {
    setFiltro("");
    setTipoFiltro("");
    setCategoriaFiltro("");
  };

  const stats = [
    {
      title: "Total Receitas",
      value: `R$ ${totalReceitas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      icon: "trending_up",
      color: "text-green-600",
      bg: "bg-green-500/10",
      trend: "Entradas"
    },
    {
      title: "Total Despesas",
      value: `R$ ${totalDespesas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      icon: "trending_down",
      color: "text-red-600",
      bg: "bg-red-500/10",
      trend: "Saídas"
    },
    {
      title: "Saldo Total",
      value: `R$ ${saldoTotal.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      icon: "account_balance_wallet",
      color: saldoTotal >= 0 ? "text-blue-600" : "text-orange-600",
      bg: saldoTotal >= 0 ? "bg-blue-500/10" : "bg-orange-500/10",
      trend: "Disponível"
    },
    {
      title: "Transações",
      value: transacoes.length.toString(),
      icon: "history",
      color: "text-purple-600",
      bg: "bg-purple-500/10",
      trend: "Total"
    },
  ];

  return (
    <DashboardLayout>
      <div className={PAGE_PADDING}>
        {/* Header */}
        <div className="space-y-1">
          <h1 className="text-3xl font-bold tracking-tight text-foreground">
            Transações
          </h1>
          <p className="text-muted-foreground flex items-center">
            <span className="material-symbols-rounded text-sm mr-1.5 text-primary">analytics</span>
            Visualização completa de receitas e despesas
          </p>
        </div>

        {/* Stats Cards */}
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
                  <p className={`text-xl font-bold tracking-tight ${stat.color === 'text-foreground' ? 'text-foreground' : stat.color}`}>{stat.value}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Filtros */}
        <Card className="p-6 border-none shadow-premium bg-card">
          <div className="flex flex-col gap-6">
            <div className="flex-1 space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Buscar Transação</Label>
              <div className="relative">
                <span className="material-symbols-rounded absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-xl">search</span>
                <Input
                  placeholder="Ex: Salário, Aluguel, Supermercado..."
                  value={filtro}
                  onChange={(e) => setFiltro(e.target.value)}
                  className="pl-11 h-11 bg-muted/30 border-none rounded-xl focus-visible:ring-primary/20"
                />
              </div>
            </div>

            <div className="flex flex-col md:flex-row gap-4">
              <div className="flex-1 space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Tipo</Label>
                <select
                  title="Filtrar por tipo"
                  value={tipoFiltro}
                  onChange={(e) => setTipoFiltro(e.target.value)}
                  className="w-full h-11 px-3 bg-muted/30 border-none rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium"
                >
                  <option value="">Todos os tipos</option>
                  <option value="receita">Receitas</option>
                  <option value="despesa">Despesas</option>
                </select>
              </div>

              <div className="flex-1 space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider text-muted-foreground ml-1">Categoria</Label>
                <select
                  title="Filtrar por categoria"
                  value={categoriaFiltro}
                  onChange={(e) => setCategoriaFiltro(e.target.value)}
                  className="w-full h-11 px-3 bg-muted/30 border-none rounded-xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium"
                >
                  <option value="">Todas as categorias</option>
                  {categorias.map((categoria) => (
                    <option key={categoria} value={categoria}>
                      {categoria}
                    </option>
                  ))}
                </select>
              </div>

              <Button
                variant="ghost"
                onClick={limparFiltros}
                className="self-end h-11 px-6 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-xl font-semibold transition-colors"
              >
                <span className="material-symbols-rounded mr-2">filter_alt_off</span>
                Limpar Filtros
              </Button>
            </div>
          </div>
        </Card>

        {/* Desktop Table */}
        <div className="hidden md:block">
          <Card className="border-none shadow-premium bg-card overflow-hidden">
            <Table>
              <TableHeader className="bg-muted/30">
                <TableRow className="hover:bg-transparent border-border/50">
                  <TableHead className="font-bold text-muted-foreground px-6 py-4">Descrição</TableHead>
                  <TableHead className="font-bold text-muted-foreground">Categoria</TableHead>
                  <TableHead className="font-bold text-muted-foreground text-center">Tipo</TableHead>
                  <TableHead className="font-bold text-muted-foreground text-center">Data</TableHead>
                  <TableHead className="font-bold text-muted-foreground text-right px-6">Valor</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transacoesFiltradas.length > 0 ? (
                  transacoesFiltradas.map((transacao) => (
                    <TableRow key={transacao.id} className="group hover:bg-muted/20 border-border/40 transition-colors">
                      <TableCell className="font-semibold text-foreground px-6 py-4">
                        {transacao.descricao}
                      </TableCell>
                      <TableCell>
                        <span className="bg-muted/50 text-muted-foreground text-[10px] font-bold uppercase tracking-wide px-2 py-1 rounded">
                          {transacao.categorias?.nome || "Sem categoria"}
                        </span>
                      </TableCell>
                      <TableCell className="text-center">
                        <div className="flex items-center justify-center">
                          <span
                            className={`flex items-center space-x-1.5 px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider ${transacao.tipo === "receita"
                                ? "bg-green-500/10 text-green-600"
                                : "bg-red-500/10 text-red-600"
                              }`}
                          >
                            <span className="material-symbols-rounded text-sm">
                              {transacao.tipo === "receita" ? "add_circle" : "do_not_disturb_on"}
                            </span>
                            <span>{transacao.tipo === "receita" ? "Receita" : "Despesa"}</span>
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center text-sm font-medium text-muted-foreground">
                        {new Date(transacao.data + "T00:00:00").toLocaleDateString("pt-BR")}
                      </TableCell>
                      <TableCell
                        className={`text-right font-bold px-6 ${transacao.tipo === "receita" ? "text-green-600" : "text-red-600"
                          }`}
                      >
                        {transacao.tipo === "receita" ? "+" : "-"} R${" "}
                        {transacao.valor.toLocaleString("pt-BR", {
                          minimumFractionDigits: 2,
                        })}
                      </TableCell>
                    </TableRow>
                  ))
                ) : (
                  <TableRow>
                    <TableCell colSpan={5} className="h-48 text-center text-muted-foreground">
                      <div className="flex flex-col items-center justify-center opacity-20">
                        <span className="material-symbols-rounded text-6xl mb-2">history</span>
                        <p className="font-semibold tracking-tight">Nenhuma transação encontrada</p>
                      </div>
                    </TableCell>
                  </TableRow>
                )}
              </TableBody>
            </Table>
          </Card>
        </div>

        {/* Mobile Cards */}
        <div className="md:hidden space-y-4">
          {transacoesFiltradas.length === 0 ? (
            <div className="text-center py-12 opacity-20">
              <span className="material-symbols-rounded text-5xl mb-2">history</span>
              <p className="font-medium">Nenhuma transação.</p>
            </div>
          ) : (
            transacoesFiltradas.map((transacao) => (
              <Card key={transacao.id} className="p-5 border-none shadow-premium bg-card">
                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1">
                    <h3 className="font-bold text-foreground lead-tight">{transacao.descricao}</h3>
                    <div className="flex items-center space-x-2">
                      <span className="bg-muted px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider text-muted-foreground">
                        {transacao.categorias?.nome || "Sem categoria"}
                      </span>
                      <span className="text-[10px] text-muted-foreground/30 font-bold">•</span>
                      <span className="text-xs text-muted-foreground/80 font-medium">
                        {new Date(transacao.data + "T00:00:00").toLocaleDateString("pt-BR")}
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className={`font-black tracking-tight ${transacao.tipo === "receita" ? "text-green-600" : "text-red-600"
                      }`}>
                      {transacao.tipo === "receita" ? "+" : "-"} R$ {transacao.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                    </p>
                    <span className={`text-[9px] font-black uppercase tracking-widest ${transacao.tipo === "receita" ? "text-green-500/50" : "text-red-500/50"
                      }`}>
                      {transacao.tipo}
                    </span>
                  </div>
                </div>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Transacoes;

