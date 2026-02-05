import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import { useCategorias } from "@/hooks/useCategorias";
import { useDividas, type Divida } from "@/hooks/useDividas";
import { EditarDividaModal } from "@/components/EditarDividaModal";

// Constant for standardizing spacing and styles
const PAGE_PADDING = "p-4 md:p-8 space-y-8";

const Dividas = () => {
  const { toast } = useToast();
  const { categoriasDespesa } = useCategorias();
  const { dividas, createDivida, updateDivida, deleteDivida } = useDividas();
  const [activeTab, setActiveTab] = useState("lista");
  const [dividaEditando, setDividaEditando] = useState<Divida | null>(null);
  const [modalEditarAberto, setModalEditarAberto] = useState(false);

  const [filtro, setFiltro] = useState("");
  const [statusFiltro, setStatusFiltro] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");

  // Formulário para nova dívida
  const [formData, setFormData] = useState({
    descricao: "",
    valor_total: "",
    data_vencimento: "",
    parcelas: "",
    categoria: "",
    credor: ""
  });

  const dividasFiltradas = dividas
    .filter((divida) => {
      const matchDescricao = divida.descricao
        .toLowerCase()
        .includes(filtro.toLowerCase());
      const matchStatus = statusFiltro === "" || divida.status === statusFiltro;
      const matchCategoria =
        categoriaFiltro === "" || divida.categorias?.nome === categoriaFiltro;
      return matchDescricao && matchStatus && matchCategoria;
    })
    .sort(
      (a, b) =>
        new Date(b.data_vencimento + "T00:00:00").getTime() -
        new Date(a.data_vencimento + "T00:00:00").getTime()
    );

  const totalDividas = dividas.reduce(
    (total, divida) => total + divida.valor_restante,
    0
  );
  const dividasVencidas = dividas.filter((d) => d.status === "vencida").length;
  const dividasPendentes = dividas.filter(
    (d) => d.status === "pendente"
  ).length;
  const dividasQuitadas = dividas.filter((d) => d.status === "quitada").length;

  const categorias = [
    ...new Set(dividas.map((d) => d.categorias?.nome).filter(Boolean)),
  ];

  const limparFiltros = () => {
    setFiltro("");
    setStatusFiltro("");
    setCategoriaFiltro("");
  };

  const handleAdicionarDivida = async () => {
    if (
      !formData.descricao ||
      !formData.valor_total ||
      !formData.data_vencimento ||
      !formData.parcelas ||
      !formData.categoria ||
      !formData.credor
    ) {
      toast({
        title: "Erro",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    const categoria = categoriasDespesa.find((c) => c.nome === formData.categoria);

    await createDivida({
      descricao: formData.descricao,
      valor_total: parseFloat(formData.valor_total),
      valor_pago: 0,
      valor_restante: parseFloat(formData.valor_total),
      data_vencimento: formData.data_vencimento,
      parcelas: parseInt(formData.parcelas),
      parcelas_pagas: 0,
      status:
        new Date(formData.data_vencimento) < new Date() ? "vencida" : "pendente",
      categoria_id: categoria?.id,
      credor: formData.credor,
    });

    setFormData({
      descricao: "",
      valor_total: "",
      data_vencimento: "",
      parcelas: "",
      categoria: "",
      credor: ""
    });

    setActiveTab("lista");
    toast({
      title: "Sucesso!",
      description: "Dívida adicionada com sucesso.",
    });
  };

  const handleCancelar = () => {
    setFormData({
      descricao: "",
      valor_total: "",
      data_vencimento: "",
      parcelas: "",
      categoria: "",
      credor: ""
    });
    setActiveTab("lista");
  };

  const handleExcluirDivida = async (id: string) => {
    await deleteDivida(id);
    toast({
      title: "Sucesso!",
      description: "Dívida removida com sucesso.",
    });
  };

  const handleEditarDivida = (id: string) => {
    const divida = dividas.find((d) => d.id === id);
    if (divida) {
      setDividaEditando(divida);
      setModalEditarAberto(true);
    }
  };

  const handleSalvarEdicao = async (dividaEditada: Divida) => {
    const categoria = categoriasDespesa.find(
      (c) => c.nome === (dividaEditada as any).categoria
    );

    await updateDivida(dividaEditada.id, {
      descricao: dividaEditada.descricao,
      valor_total: dividaEditada.valor_total,
      valor_pago: dividaEditada.valor_pago,
      data_vencimento: dividaEditada.data_vencimento,
      parcelas: dividaEditada.parcelas,
      parcelas_pagas: dividaEditada.parcelas_pagas,
      status: dividaEditada.status,
      categoria_id: categoria?.id,
      credor: dividaEditada.credor,
    });

    setDividaEditando(null);
    setModalEditarAberto(false);
  };

  const getStatusConfig = (status: string) => {
    switch (status) {
      case "pendente":
        return { color: "bg-yellow-500/10 text-yellow-600", icon: "pending", label: "Pendente" };
      case "vencida":
        return { color: "bg-red-500/10 text-red-600", icon: "warning", label: "Vencida" };
      case "quitada":
        return { color: "bg-green-500/10 text-green-600", icon: "check_circle", label: "Quitada" };
      default:
        return { color: "bg-gray-500/10 text-gray-600", icon: "help", label: status };
    }
  };

  const stats = [
    {
      title: "Total a Pagar",
      value: `R$ ${totalDividas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      icon: "account_balance",
      color: "text-red-600",
      bg: "bg-red-500/10",
      trend: "Total Bruto"
    },
    {
      title: "Dívidas Vencidas",
      value: dividasVencidas.toString(),
      icon: "error",
      color: "text-red-600",
      bg: "bg-red-500/10",
      trend: "Ação Imediata"
    },
    {
      title: "Dívidas Pendentes",
      value: dividasPendentes.toString(),
      icon: "schedule",
      color: "text-yellow-600",
      bg: "bg-yellow-500/10",
      trend: "A vencer"
    },
    {
      title: "Quitadas",
      value: dividasQuitadas.toString(),
      icon: "task_alt",
      color: "text-green-600",
      bg: "bg-green-500/10",
      trend: "Concluído"
    },
  ];

  return (
    <DashboardLayout>
      <div className={PAGE_PADDING}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
              Dívidas
            </h1>
            <p className="text-muted-foreground flex items-center font-medium">
              <span className="material-symbols-rounded text-[20px] mr-2 text-primary font-variation-fill">credit_card</span>
              Controle e gerenciamento de compromissos
            </p>
          </div>
          <Button
            onClick={() => setActiveTab("adicionar")}
            className="bg-primary hover:bg-primary/90 text-white font-black rounded-2xl h-14 px-8 shadow-xl shadow-primary/20 transition-all hover:scale-[1.02] active:scale-95 text-base"
          >
            <span className="material-symbols-rounded mr-2">add</span>
            Nova Dívida
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {stats.map((stat, index) => (
            <Card key={index} className="p-6 border-none shadow-premium bg-white dark:bg-slate-900/50 hover:shadow-premium-hover transition-all group rounded-[32px] overflow-hidden relative">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full -mr-8 -mt-8 transition-transform group-hover:scale-150 duration-500" />
              <div className="flex flex-col space-y-4 relative z-10">
                <div className="flex items-center justify-between">
                  <div className={`w-12 h-12 rounded-2xl ${stat.bg} ${stat.color} flex items-center justify-center transition-transform group-hover:scale-110 duration-300 shadow-sm`}>
                    <span className="material-symbols-rounded text-[28px]">{stat.icon}</span>
                  </div>
                  <span className="text-[10px] font-black uppercase tracking-[0.2em] text-muted-foreground/40">
                    {stat.trend}
                  </span>
                </div>
                <div>
                  <p className="text-[11px] font-black text-muted-foreground mb-1 uppercase tracking-widest">{stat.title}</p>
                  <p className={`text-2xl font-black tracking-tight ${stat.color}`}>{stat.value}</p>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Tabs */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-8"
        >
          <div className="flex justify-center md:justify-start">
            <TabsList className="bg-slate-100 dark:bg-slate-800/50 p-1.5 rounded-[24px] h-16 w-full max-w-md border border-border/50 shadow-inner">
              <TabsTrigger
                value="lista"
                className="rounded-[18px] flex-1 h-full font-black text-xs uppercase tracking-widest transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-primary data-[state=active]:shadow-premium"
              >
                <span className="material-symbols-rounded mr-2 text-[20px]">list_alt</span>
                Lista de Dívidas
              </TabsTrigger>
              <TabsTrigger
                value="adicionar"
                className="rounded-[18px] flex-1 h-full font-black text-xs uppercase tracking-widest transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-primary data-[state=active]:shadow-premium"
              >
                <span className="material-symbols-rounded mr-2 text-[20px]">add_task</span>
                Adicionar
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="lista" className="space-y-8 outline-none mt-0">
            {/* Filtros */}
            <Card className="p-8 border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px]">
              <div className="flex flex-col gap-8">
                <div className="flex-1 space-y-3">
                  <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                    <span className="material-symbols-rounded text-sm mr-2 text-primary">search</span>
                    Buscar Dívida
                  </Label>
                  <div className="relative group">
                    <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 text-2xl transition-colors group-focus-within:text-primary">manage_search</span>
                    <Input
                      placeholder="Ex: Cartão de crédito, Financiamento..."
                      value={filtro}
                      onChange={(e) => setFiltro(e.target.value)}
                      className="pl-14 h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-medium placeholder:text-muted-foreground/30 shadow-inner"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-3">
                    <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary">category</span>
                      Status
                    </Label>
                    <select
                      title="Filtrar por status"
                      value={statusFiltro}
                      onChange={(e) => setStatusFiltro(e.target.value)}
                      className="w-full h-14 px-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-bold shadow-inner"
                    >
                      <option value="">Todos os status</option>
                      <option value="pendente">Pendentes</option>
                      <option value="vencida">Vencidas</option>
                      <option value="quitada">Quitadas</option>
                    </select>
                  </div>

                  <div className="space-y-3">
                    <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary">label</span>
                      Categoria
                    </Label>
                    <select
                      title="Filtrar por categoria"
                      value={categoriaFiltro}
                      onChange={(e) => setCategoriaFiltro(e.target.value)}
                      className="w-full h-14 px-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-bold shadow-inner"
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
                    className="self-end h-14 px-8 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                  >
                    <span className="material-symbols-rounded mr-2">filter_alt_off</span>
                    Limpar Filtros
                  </Button>
                </div>
              </div>
            </Card>

            {/* Desktop Table */}
            <div className="hidden md:block">
              <Card className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden">
                <Table>
                  <TableHeader>
                    <TableRow className="bg-slate-50 dark:bg-white/5 border-none hover:bg-transparent">
                      <TableHead className="text-[11px] font-black uppercase tracking-widest text-muted-foreground px-8 py-6">Descrição/Credor</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">Categoria</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest text-muted-foreground text-center">Progresso</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest text-muted-foreground text-center">Vencimento</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest text-muted-foreground text-center">Status</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest text-muted-foreground text-right">Saldo Devedor</TableHead>
                      <TableHead className="text-[11px] font-black uppercase tracking-widest text-muted-foreground text-center px-8">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {dividasFiltradas.length > 0 ? (
                      dividasFiltradas.map((divida) => {
                        const status = getStatusConfig(divida.status);
                        return (
                          <TableRow key={divida.id} className="group hover:bg-slate-50 dark:hover:bg-white/5 border-b border-border/30 transition-colors last:border-none">
                            <TableCell className="px-8 py-6">
                              <div className="flex flex-col gap-1">
                                <span className="font-black text-slate-900 dark:text-white group-hover:text-primary transition-colors">{divida.descricao}</span>
                                <div className="flex items-center text-[11px] font-bold text-muted-foreground">
                                  <span className="material-symbols-rounded text-xs mr-1 text-primary">account_balance</span>
                                  {divida.credor}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <span className="px-3 py-1 rounded-full bg-slate-100 dark:bg-slate-800 text-[10px] font-black uppercase tracking-widest text-slate-600 dark:text-slate-400">
                                {divida.categorias?.nome || "Geral"}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              <div className="inline-flex flex-col items-center gap-2">
                                <span className="text-[11px] font-black text-slate-900 dark:text-white">{divida.parcelas_pagas}/{divida.parcelas}</span>
                                <div className="w-16 h-1.5 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                                  <div
                                    className="h-full bg-primary"
                                    style={{ width: `${(divida.parcelas_pagas / divida.parcelas) * 100}%` }}
                                  />
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="text-center">
                              <span className="text-sm font-bold text-slate-600 dark:text-slate-400">
                                {new Date(divida.data_vencimento + "T00:00:00").toLocaleDateString("pt-BR")}
                              </span>
                            </TableCell>
                            <TableCell className="text-center">
                              <span className={`inline-flex items-center px-3 py-1.5 rounded-full text-[10px] font-black uppercase tracking-widest ${status.color} shadow-sm border border-black/5`}>
                                <span className="material-symbols-rounded text-sm mr-1.5 font-variation-fill">{status.icon}</span>
                                {status.label}
                              </span>
                            </TableCell>
                            <TableCell className="text-right font-black text-red-600 text-lg">
                              <span className="text-[10px] mr-1">R$</span>
                              {divida.valor_restante.toLocaleString("pt-BR", {
                                minimumFractionDigits: 2,
                              })}
                            </TableCell>
                            <TableCell className="text-center px-8">
                              <div className="flex items-center justify-center gap-2">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => handleEditarDivida(divida.id)}
                                  className="h-10 w-10 text-blue-600 hover:text-white hover:bg-blue-600 rounded-xl transition-all"
                                >
                                  <span className="material-symbols-rounded text-xl">edit</span>
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="h-10 w-10 text-red-600 hover:text-white hover:bg-red-600 rounded-xl transition-all"
                                    >
                                      <span className="material-symbols-rounded text-xl">delete</span>
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="rounded-[40px] border-none shadow-2xl p-8">
                                    <AlertDialogHeader className="space-y-4">
                                      <div className="w-16 h-16 bg-red-500/10 rounded-3xl flex items-center justify-center text-red-600 mx-auto">
                                        <span className="material-symbols-rounded text-4xl">delete_forever</span>
                                      </div>
                                      <AlertDialogTitle className="text-2xl font-black text-center">Excluir Dívida</AlertDialogTitle>
                                      <AlertDialogDescription className="text-center text-base">
                                        Tem certeza que deseja excluir "<span className="font-bold text-slate-900 dark:text-white">{divida.descricao}</span>"?
                                        Esta ação é permanente.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter className="flex-row gap-4 mt-8">
                                      <AlertDialogCancel className="flex-1 rounded-2xl h-14 font-black uppercase tracking-widest text-xs m-0 border-none bg-slate-100 hover:bg-slate-200 transition-colors">Cancelar</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleExcluirDivida(divida.id)}
                                        className="flex-1 bg-red-600 hover:bg-red-700 h-14 rounded-2xl font-black uppercase tracking-widest text-xs m-0 shadow-lg shadow-red-600/20"
                                      >
                                        Excluir Agora
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })
                    ) : (
                      <TableRow>
                        <TableCell colSpan={7} className="h-64 text-center p-0">
                          <div className="flex flex-col items-center justify-center gap-4 opacity-30 group">
                            <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform duration-500">
                              <span className="material-symbols-rounded text-5xl">payments</span>
                            </div>
                            <div className="space-y-1">
                              <p className="font-black uppercase tracking-widest text-sm">Lista Vazia</p>
                              <p className="text-xs font-bold text-muted-foreground">Nenhuma dívida encontrada no momento.</p>
                            </div>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </Card>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-6">
              {dividasFiltradas.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 opacity-30 text-center gap-4">
                  <div className="w-20 h-20 bg-slate-100 dark:bg-slate-800 rounded-full flex items-center justify-center">
                    <span className="material-symbols-rounded text-5xl">payments</span>
                  </div>
                  <div className="space-y-1">
                    <p className="font-black uppercase tracking-widest text-sm">Nada encontrado</p>
                    <p className="text-xs font-bold text-muted-foreground">Experimente mudar os filtros de busca.</p>
                  </div>
                </div>
              ) : (
                dividasFiltradas.map((divida) => {
                  const status = getStatusConfig(divida.status);
                  return (
                    <Card key={divida.id} className="p-6 border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden relative group">
                      <div className="flex justify-between items-start mb-6">
                        <div className="space-y-2">
                          <h3 className="font-black text-slate-900 dark:text-white leading-tight pr-4">{divida.descricao}</h3>
                          <div className="flex flex-wrap items-center gap-2">
                            <div className="flex items-center bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-lg">
                              <span className="material-symbols-rounded text-[14px] mr-1.5 text-primary">account_balance</span>
                              <span className="text-[10px] font-black uppercase tracking-wider text-slate-600 dark:text-slate-400">
                                {divida.credor}
                              </span>
                            </div>
                            <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider ${status.color} shadow-sm border border-black/5`}>
                              {status.label}
                            </span>
                          </div>
                        </div>
                        <div className="flex gap-1 shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleEditarDivida(divida.id)}
                            className="h-10 w-10 text-blue-600 rounded-xl bg-blue-50 dark:bg-blue-500/10"
                          >
                            <span className="material-symbols-rounded text-xl">edit</span>
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="h-10 w-10 text-red-600 rounded-xl bg-red-50 dark:bg-red-500/10"
                              >
                                <span className="material-symbols-rounded text-xl">delete</span>
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="rounded-[40px] w-[92%] left-1/2 -translate-x-1/2 border-none p-8">
                              <AlertDialogHeader className="space-y-4">
                                <div className="w-16 h-16 bg-red-500/10 rounded-3xl flex items-center justify-center text-red-600 mx-auto">
                                  <span className="material-symbols-rounded text-4xl">delete</span>
                                </div>
                                <AlertDialogTitle className="text-xl font-black text-center">Excluir Registro?</AlertDialogTitle>
                                <AlertDialogDescription className="text-center text-sm">
                                  Deseja realmente remover "<span className="font-bold text-slate-900 dark:text-white">{divida.descricao}</span>"?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="flex-row gap-3 mt-8">
                                <AlertDialogCancel className="flex-1 rounded-2xl h-12 font-black uppercase tracking-widest text-[10px] m-0 border-none bg-slate-100 dark:bg-slate-800">Não</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleExcluirDivida(divida.id)}
                                  className="flex-1 bg-red-600 rounded-2xl h-12 font-black uppercase tracking-widest text-[10px] m-0"
                                >
                                  Sim
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div className="space-y-1.5 p-3 rounded-2xl bg-slate-50 dark:bg-white/5">
                          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">Vencimento</p>
                          <p className="text-xs font-black flex items-center text-slate-700 dark:text-slate-300">
                            <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">event</span>
                            {new Date(divida.data_vencimento + "T00:00:00").toLocaleDateString("pt-BR")}
                          </p>
                        </div>
                        <div className="space-y-1.5 p-3 rounded-2xl bg-slate-50 dark:bg-white/5">
                          <p className="text-[9px] font-black uppercase tracking-[0.2em] text-muted-foreground">Parcelas</p>
                          <p className="text-xs font-black flex items-center text-slate-700 dark:text-slate-300">
                            <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">layers</span>
                            {divida.parcelas_pagas}/{divida.parcelas}
                          </p>
                        </div>
                      </div>

                      <div className="space-y-4 pt-6 border-t border-border/30">
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Saldo Restante</span>
                          <p className="text-2xl font-black text-red-600 tracking-tight">
                            <span className="text-xs mr-1">R$</span>
                            {divida.valor_restante.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                          </p>
                        </div>
                        <div className="w-full h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden shadow-inner">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${(divida.parcelas_pagas / divida.parcelas) * 100}%` }}
                          />
                        </div>
                      </div>
                    </Card>
                  );
                })
              )}
            </div>
          </TabsContent>

          <TabsContent value="adicionar" className="mt-0 outline-none">
            <Card className="p-10 border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[40px] overflow-hidden relative">
              <div className="absolute top-0 left-0 w-2.5 h-full bg-primary" />
              <div className="space-y-10">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <h3 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center">
                      <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mr-4 shadow-sm group-hover:scale-110 transition-transform">
                        <span className="material-symbols-rounded text-[32px]">add_card</span>
                      </div>
                      Nova Dívida
                    </h3>
                    <p className="text-muted-foreground font-medium ml-16">Cadastre um novo compromisso financeiro</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                  <div className="space-y-3">
                    <Label htmlFor="descricao" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">description</span>
                      Descrição do Compromisso
                    </Label>
                    <Input
                      id="descricao"
                      placeholder="Ex: Financiamento Imobiliário, Cartão Nubank..."
                      value={formData.descricao}
                      onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                      className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-medium placeholder:text-muted-foreground/30 shadow-inner"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="credor" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">account_balance</span>
                      Para quem (Credor)
                    </Label>
                    <Input
                      id="credor"
                      placeholder="Ex: Banco Itaú, Concessionária..."
                      value={formData.credor}
                      onChange={(e) => setFormData({ ...formData, credor: e.target.value })}
                      className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-medium placeholder:text-muted-foreground/30 shadow-inner"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="valor" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">payments</span>
                      Valor Total da Dívida
                    </Label>
                    <div className="relative group">
                      <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-primary/50 text-lg group-focus-within:text-primary transition-colors">R$</span>
                      <Input
                        id="valor"
                        type="number"
                        placeholder="0,00"
                        value={formData.valor_total}
                        onChange={(e) => setFormData({ ...formData, valor_total: e.target.value })}
                        className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 font-black text-xl shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="parcelas" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">layers</span>
                      Quantidade de Parcelas
                    </Label>
                    <div className="relative">
                      <span className="material-symbols-rounded absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/40 text-2xl">style</span>
                      <Input
                        id="parcelas"
                        type="number"
                        placeholder="Ex: 12"
                        value={formData.parcelas}
                        onChange={(e) => setFormData({ ...formData, parcelas: e.target.value })}
                        className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-bold shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="categoria" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">label</span>
                      Categoria
                    </Label>
                    <div className="relative">
                      <span className="material-symbols-rounded absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/40 text-2xl z-10">sell</span>
                      <select
                        id="categoria"
                        title="Selecionar categoria"
                        value={formData.categoria}
                        onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                        className="w-full h-14 pl-14 pr-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-bold text-sm shadow-inner appearance-none relative"
                      >
                        <option value="">Selecione...</option>
                        {categoriasDespesa.map((categoria) => (
                          <option key={categoria.id} value={categoria.nome}>
                            {categoria.nome}
                          </option>
                        ))}
                      </select>
                      <span className="material-symbols-rounded absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/40 pointer-events-none">expand_more</span>
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="vencimento" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">calendar_today</span>
                      Primeira Data de Vencimento
                    </Label>
                    <div className="relative">
                      <span className="material-symbols-rounded absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/40 text-2xl z-10">event</span>
                      <Input
                        id="vencimento"
                        type="date"
                        value={formData.data_vencimento}
                        onChange={(e) => setFormData({ ...formData, data_vencimento: e.target.value })}
                        className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-bold shadow-inner"
                      />
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-6 pt-6">
                  <Button
                    onClick={handleAdicionarDivida}
                    className="flex-1 h-16 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 text-lg uppercase tracking-widest"
                  >
                    Confirmar Cadastro
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={handleCancelar}
                    className="flex-1 h-16 rounded-2xl font-black text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 text-lg uppercase tracking-widest transition-all"
                  >
                    Cancelar
                  </Button>
                </div>
              </div>
            </Card>
          </TabsContent>
        </Tabs>

        {/* FAB for mobile/quick access */}
        {activeTab === "lista" && (
          <Button
            className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-white shadow-[0_8px_30px_rgb(249,115,22,0.4)] p-0 z-50 group transition-all hover:scale-110 active:scale-95 glow-on-hover"
            onClick={() => setActiveTab("adicionar")}
          >
            <span className="material-symbols-rounded text-4xl transition-transform group-hover:rotate-90">add</span>
          </Button>
        )}

        {/* Modal de Edição */}
        <EditarDividaModal
          isOpen={modalEditarAberto}
          onClose={() => {
            setModalEditarAberto(false);
            setDividaEditando(null);
          }}
          divida={dividaEditando}
          onSave={handleSalvarEdicao}
        />
      </div>
    </DashboardLayout>
  );
};

export default Dividas;

