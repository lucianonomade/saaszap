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
import { useDespesas } from "@/hooks/useDespesas";
import { EditarDespesaModal } from "@/components/EditarDespesaModal";

// Constant for standardizing spacing and styles
const PAGE_PADDING = "p-4 md:p-8 space-y-8";

interface Despesa {
  id: string;
  descricao: string;
  valor: number;
  categoria: string;
  data: string;
  tipo: "fixa" | "variavel";
}

const Despesas = () => {
  const { toast } = useToast();
  const { categoriasDespesa } = useCategorias();
  const { despesas, createDespesa, updateDespesa, deleteDespesa } =
    useDespesas();
  const [activeTab, setActiveTab] = useState("lista");

  const [novaDespesa, setNovaDespesa] = useState({
    descricao: "",
    valor: "",
    categoria: "",
    data: "",
    tipo: "variavel" as "fixa" | "variavel",
  });

  const [filtro, setFiltro] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");

  // Estados para o modal de edição
  const [despesaEditando, setDespesaEditando] = useState<Despesa | null>(null);
  const [modalEditarAberto, setModalEditarAberto] = useState(false);

  const adicionarDespesa = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !novaDespesa.descricao ||
      !novaDespesa.valor ||
      !novaDespesa.categoria ||
      !novaDespesa.data
    ) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }

    const categoria = categoriasDespesa.find(
      (c) => c.nome === novaDespesa.categoria
    );

    await createDespesa({
      descricao: novaDespesa.descricao,
      valor: parseFloat(novaDespesa.valor),
      categoria_id: categoria?.id,
      data: novaDespesa.data,
    });

    setNovaDespesa({
      descricao: "",
      valor: "",
      categoria: "",
      data: "",
      tipo: "variavel",
    });

    setActiveTab("lista");
  };

  const handleEditarDespesa = (despesa: any) => {
    const despesaFormatada = {
      id: despesa.id,
      descricao: despesa.descricao,
      valor: despesa.valor,
      categoria: despesa.categorias?.nome || "",
      data: despesa.data,
      tipo: "variavel" as "fixa" | "variavel",
    };
    setDespesaEditando(despesaFormatada);
    setModalEditarAberto(true);
  };

  const handleSalvarEdicao = async (despesaAtualizada: Despesa) => {
    const categoria = categoriasDespesa.find(
      (c) => c.nome === despesaAtualizada.categoria
    );

    await updateDespesa(despesaAtualizada.id, {
      descricao: despesaAtualizada.descricao,
      valor: despesaAtualizada.valor,
      categoria_id: categoria?.id,
      data: despesaAtualizada.data,
    });
  };

  const handleExcluirDespesa = async (id: string) => {
    await deleteDespesa(id);
  };

  const despesasFiltradas = despesas
    .filter((despesa) => {
      const matchDescricao = despesa.descricao
        .toLowerCase()
        .includes(filtro.toLowerCase());
      const matchCategoria =
        categoriaFiltro === "" || despesa.categorias?.nome === categoriaFiltro;
      return matchDescricao && matchCategoria;
    })
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

  const totalDespesas = despesas.reduce(
    (total, despesa) => total + despesa.valor,
    0
  );

  const stats = [
    {
      title: "Total de Despesas",
      value: `R$ ${totalDespesas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      icon: "payments",
      color: "text-red-600",
      bg: "bg-red-500/10",
      trend: "Acumulado"
    },
    {
      title: "Quantidade",
      value: despesas.length.toString(),
      icon: "format_list_bulleted",
      color: "text-blue-600",
      bg: "bg-blue-500/10",
      trend: "Lançamentos"
    },
    {
      title: "Categorias",
      value: categoriasDespesa.length.toString(),
      icon: "category",
      color: "text-primary",
      bg: "bg-primary/10",
      trend: "Ativas"
    },
  ];

  return (
    <DashboardLayout>
      <div className="p-6 md:p-10 space-y-10">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="space-y-2">
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
              Despesas
            </h1>
            <p className="text-muted-foreground flex items-center font-medium">
              <span className="material-symbols-rounded text-[20px] mr-2 text-red-500 font-variation-fill">trending_down</span>
              Gerencie seus gastos e despesas
            </p>
          </div>
          <Button
            onClick={() => setActiveTab("adicionar")}
            className="bg-primary hover:bg-primary/90 text-white font-black rounded-2xl h-14 px-8 shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 space-x-3 text-sm uppercase tracking-widest"
          >
            <span className="material-symbols-rounded text-[22px]">add</span>
            <span>Nova Despesa</span>
          </Button>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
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
          <TabsList className="bg-slate-100 dark:bg-white/5 p-1.5 rounded-[24px] w-fit mb-4">
            <TabsTrigger
              value="lista"
              className="rounded-[20px] px-8 py-3 text-xs font-black uppercase tracking-widest data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:text-primary data-[state=active]:shadow-lg transition-all"
            >
              Lista de Despesas
            </TabsTrigger>
            <TabsTrigger
              value="adicionar"
              className="rounded-[20px] px-8 py-3 text-xs font-black uppercase tracking-widest data-[state=active]:bg-white dark:data-[state=active]:bg-slate-800 data-[state=active]:text-primary data-[state=active]:shadow-lg transition-all"
            >
              Adicionar Despesa
            </TabsTrigger>
          </TabsList>

          <TabsContent value="lista" className="space-y-8 animate-in fade-in-50 duration-500 outline-none">
            {/* Filtros */}
            <Card className="p-8 border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px]">
              <div className="flex flex-col md:flex-row gap-6 items-end">
                <div className="flex-1 space-y-3 w-full">
                  <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                    <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">search</span>
                    Buscar por descrição
                  </Label>
                  <div className="relative group">
                    <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/40 group-focus-within:text-primary transition-colors">search</span>
                    <Input
                      placeholder="Ex: Aluguel, Supermercado, Conta de Luz..."
                      value={filtro}
                      onChange={(e) => setFiltro(e.target.value)}
                      className="pl-12 h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-medium placeholder:text-muted-foreground/30 shadow-inner"
                    />
                  </div>
                </div>

                <div className="space-y-3 w-full md:w-72">
                  <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                    <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">category</span>
                    Categoria
                  </Label>
                  <div className="relative">
                    <select
                      title="Filtrar por categoria"
                      value={categoriaFiltro}
                      onChange={(e) => setCategoriaFiltro(e.target.value)}
                      className="w-full h-14 px-5 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-bold text-sm shadow-inner appearance-none"
                    >
                      <option value="">Todas as categorias</option>
                      {categoriasDespesa.map((categoria) => (
                        <option key={categoria.id} value={categoria.nome}>
                          {categoria.nome}
                        </option>
                      ))}
                    </select>
                    <span className="material-symbols-rounded absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/40 pointer-events-none">expand_more</span>
                  </div>
                </div>

                <Button
                  variant="ghost"
                  onClick={() => { setFiltro(""); setCategoriaFiltro(""); }}
                  className="h-14 px-8 text-muted-foreground hover:text-primary hover:bg-primary/5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                >
                  <span className="material-symbols-rounded mr-2">filter_alt_off</span>
                  Limpar
                </Button>
              </div>
            </Card>

            {/* Desktop Table */}
            <div className="hidden md:block">
              <Card className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-50/50 dark:bg-white/5">
                    <TableRow className="hover:bg-transparent border-slate-100 dark:border-white/5">
                      <TableHead className="font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground px-8 py-6">Descrição</TableHead>
                      <TableHead className="font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Categoria</TableHead>
                      <TableHead className="font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground text-center">Data</TableHead>
                      <TableHead className="font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground text-right">Valor</TableHead>
                      <TableHead className="font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground text-center px-8">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {despesasFiltradas.length > 0 ? (
                      despesasFiltradas.map((despesa) => (
                        <TableRow key={despesa.id} className="group hover:bg-slate-50/50 dark:hover:bg-white/5 border-slate-100 dark:border-white/5 transition-colors">
                          <TableCell className="font-bold text-slate-700 dark:text-slate-200 px-8 py-5">
                            {despesa.descricao}
                          </TableCell>
                          <TableCell>
                            <span className="bg-slate-100 dark:bg-white/10 text-slate-600 dark:text-slate-400 text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-xl">
                              {despesa.categorias?.nome || "Sem categoria"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <div className="flex flex-col items-center">
                              <span className="text-sm font-bold text-slate-600 dark:text-slate-400">
                                {new Date(despesa.data + "T00:00:00").toLocaleDateString("pt-BR")}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-black text-lg text-red-500 tracking-tight">
                              R$ {despesa.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                            </span>
                          </TableCell>
                          <TableCell className="text-center px-8">
                            <div className="flex items-center justify-center space-x-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditarDespesa(despesa)}
                                className="h-10 w-10 text-slate-400 hover:text-primary hover:bg-primary/10 rounded-xl transition-all"
                                title="Editar despesa"
                              >
                                <span className="material-symbols-rounded text-[22px]">edit_note</span>
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-10 w-10 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-xl transition-all"
                                    title="Excluir despesa"
                                  >
                                    <span className="material-symbols-rounded text-[22px]">delete</span>
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rounded-[32px] border-none p-8 bg-white dark:bg-slate-900 shadow-2xl">
                                  <AlertDialogHeader>
                                    <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 mb-4">
                                      <span className="material-symbols-rounded text-3xl">delete_forever</span>
                                    </div>
                                    <AlertDialogTitle className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                                      Confirmar exclusão
                                    </AlertDialogTitle>
                                    <AlertDialogDescription className="text-slate-500 dark:text-slate-400 text-base">
                                      Tem certeza que deseja excluir a despesa <strong className="text-slate-900 dark:text-white font-black">"{despesa.descricao}"</strong>? Esta ação não pode ser desfeita e os dados serão perdidos permanentemente.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter className="mt-8 gap-3">
                                    <AlertDialogCancel className="h-14 rounded-2xl font-black text-xs uppercase tracking-widest border-none bg-slate-100 dark:bg-white/5 hover:bg-slate-200 dark:hover:bg-white/10 transition-all flex-1">
                                      Cancelar
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleExcluirDespesa(despesa.id)}
                                      className="h-14 rounded-2xl font-black text-xs uppercase tracking-widest bg-red-500 hover:bg-red-600 text-white transition-all flex-1 shadow-lg shadow-red-500/20"
                                    >
                                      Excluir Permanentemente
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    ) : (
                      <TableRow>
                        <TableCell colSpan={5} className="h-64 text-center">
                          <div className="flex flex-col items-center justify-center space-y-4 opacity-20">
                            <div className="w-20 h-20 bg-slate-200 dark:bg-white/5 rounded-full flex items-center justify-center">
                              <span className="material-symbols-rounded text-5xl">inventory_2</span>
                            </div>
                            <p className="font-black text-sm uppercase tracking-[0.2em]">Nenhuma despesa encontrada</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    )}
                  </TableBody>
                </Table>
              </Card>
            </div>

            {/* Mobile Cards */}
            <div className="md:hidden space-y-4 pb-20">
              {despesasFiltradas.length === 0 ? (
                <div className="text-center py-20 opacity-20">
                  <span className="material-symbols-rounded text-6xl mb-4">inventory_2</span>
                  <p className="font-black text-sm uppercase tracking-widest">Vazio por aqui</p>
                </div>
              ) : (
                despesasFiltradas.map((despesa) => (
                  <Card key={despesa.id} className="p-6 border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden relative">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-red-500/5 rounded-full -mr-4 -mt-4" />
                    <div className="flex justify-between items-start relative z-10 mb-4">
                      <div className="space-y-2">
                        <h3 className="font-black text-slate-900 dark:text-white leading-tight">{despesa.descricao}</h3>
                        <div className="flex items-center flex-wrap gap-2">
                          <span className="bg-slate-100 dark:bg-white/5 px-2 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 border border-slate-200/50 dark:border-white/5">
                            {despesa.categorias?.nome || "Sem categoria"}
                          </span>
                          <span className="text-[10px] text-muted-foreground/30 font-black tracking-widest uppercase">
                            {new Date(despesa.data + "T00:00:00").toLocaleDateString("pt-BR")}
                          </span>
                        </div>
                      </div>
                      <p className="font-black text-xl text-red-500 tracking-tighter">
                        R$ {despesa.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                      </p>
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-4 border-t border-slate-100 dark:border-white/5 relative z-10">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditarDespesa(despesa)}
                        className="h-10 text-primary hover:bg-primary/5 rounded-xl px-4 font-black text-[10px] uppercase tracking-widest transition-all"
                      >
                        <span className="material-symbols-rounded mr-2 text-lg">edit_note</span>
                        Editar
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-10 text-red-500 hover:bg-red-500/5 rounded-xl px-4 font-black text-[10px] uppercase tracking-widest transition-all"
                          >
                            <span className="material-symbols-rounded mr-2 text-lg">delete</span>
                            Excluir
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="w-[90vw] rounded-[32px] border-none p-8 bg-white dark:bg-slate-900 shadow-2xl">
                          <AlertDialogHeader>
                            <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center text-red-500 mb-4">
                              <span className="material-symbols-rounded text-3xl">delete_forever</span>
                            </div>
                            <AlertDialogTitle className="text-xl font-black tracking-tight text-slate-900 dark:text-white">
                              Confirmar exclusão
                            </AlertDialogTitle>
                            <AlertDialogDescription className="text-slate-500 dark:text-slate-400">
                              Tem certeza que deseja remover esta despesa?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="mt-8 gap-3 flex-row">
                            <AlertDialogCancel className="flex-1 h-12 rounded-xl border-none bg-slate-100 dark:bg-white/5 text-xs font-black uppercase tracking-widest m-0">
                              Não
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() => handleExcluirDespesa(despesa.id)}
                              className="flex-1 h-12 rounded-xl bg-red-500 text-white text-xs font-black uppercase tracking-widest m-0 shadow-lg shadow-red-500/20"
                            >
                              Sim
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="adicionar" className="animate-in slide-in-from-right-4 duration-500 outline-none">
            <Card className="p-10 border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[40px] relative overflow-hidden">
              <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
              <form onSubmit={adicionarDespesa} className="space-y-10">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  <div className="space-y-3">
                    <Label htmlFor="descricao" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">description</span>
                      Descrição
                    </Label>
                    <Input
                      id="descricao"
                      placeholder="Ex: Aluguel, Supermercado, Conta de Luz..."
                      value={novaDespesa.descricao}
                      onChange={(e) => setNovaDespesa({ ...novaDespesa, descricao: e.target.value })}
                      className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-medium placeholder:text-muted-foreground/30 shadow-inner"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="valor" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">payments</span>
                      Valor
                    </Label>
                    <div className="relative group">
                      <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-primary/50 text-lg group-focus-within:text-primary transition-colors">R$</span>
                      <Input
                        id="valor"
                        type="number"
                        step="0.01"
                        placeholder="0,00"
                        value={novaDespesa.valor}
                        onChange={(e) => setNovaDespesa({ ...novaDespesa, valor: e.target.value })}
                        className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 font-black text-xl shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="categoria" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">category</span>
                      Categoria
                    </Label>
                    <div className="relative">
                      <select
                        id="categoria"
                        title="Selecionar categoria"
                        value={novaDespesa.categoria}
                        onChange={(e) => setNovaDespesa({ ...novaDespesa, categoria: e.target.value })}
                        className="w-full h-14 px-5 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-bold text-sm shadow-inner appearance-none"
                      >
                        <option value="">Selecione a categoria...</option>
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
                    <Label htmlFor="data" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">calendar_today</span>
                      Data do Gasto
                    </Label>
                    <div className="relative">
                      <span className="material-symbols-rounded absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/40 text-2xl z-10 font-variation-fill">event</span>
                      <Input
                        id="data"
                        type="date"
                        value={novaDespesa.data}
                        onChange={(e) => setNovaDespesa({ ...novaDespesa, data: e.target.value })}
                        className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-bold shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-4 md:col-span-2">
                    <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">history</span>
                      Frequência da Despesa
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <label
                        className={`flex items-center justify-between p-6 rounded-[24px] border-2 transition-all cursor-pointer group ${novaDespesa.tipo === 'fixa' ? 'border-primary bg-primary/5 shadow-lg shadow-primary/5' : 'border-transparent bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                          }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${novaDespesa.tipo === 'fixa' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white dark:bg-slate-800 text-muted-foreground group-hover:scale-110'}`}>
                            <span className="material-symbols-rounded text-2xl">repeat</span>
                          </div>
                          <div>
                            <p className="font-black text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">Despesa Fixa</p>
                            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-[0.1em] mt-0.5">Mensal recorrente</p>
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="tipo"
                          value="fixa"
                          checked={novaDespesa.tipo === "fixa"}
                          onChange={(e) => setNovaDespesa({ ...novaDespesa, tipo: e.target.value as "fixa" | "variavel" })}
                          className="hidden"
                        />
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${novaDespesa.tipo === 'fixa' ? 'border-primary bg-primary' : 'border-slate-300 dark:border-slate-600'}`}>
                          {novaDespesa.tipo === 'fixa' && <span className="material-symbols-rounded text-white text-xs font-black">check</span>}
                        </div>
                      </label>

                      <label
                        className={`flex items-center justify-between p-6 rounded-[24px] border-2 transition-all cursor-pointer group ${novaDespesa.tipo === 'variavel' ? 'border-primary bg-primary/5 shadow-lg shadow-primary/5' : 'border-transparent bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                          }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${novaDespesa.tipo === 'variavel' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white dark:bg-slate-800 text-muted-foreground group-hover:scale-110'}`}>
                            <span className="material-symbols-rounded text-2xl">receipt</span>
                          </div>
                          <div>
                            <p className="font-black text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">Despesa Variável</p>
                            <p className="text-[10px] text-muted-foreground font-medium uppercase tracking-[0.1em] mt-0.5">Gasto ocasional</p>
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="tipo"
                          value="variavel"
                          checked={novaDespesa.tipo === "variavel"}
                          onChange={(e) => setNovaDespesa({ ...novaDespesa, tipo: e.target.value as "fixa" | "variavel" })}
                          className="hidden"
                        />
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${novaDespesa.tipo === 'variavel' ? 'border-primary bg-primary' : 'border-slate-300 dark:border-slate-600'}`}>
                          {novaDespesa.tipo === 'variavel' && <span className="material-symbols-rounded text-white text-xs font-black">check</span>}
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row justify-end gap-4 pt-6">
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setActiveTab("lista")}
                    className="h-14 px-10 rounded-2xl font-black text-muted-foreground hover:bg-slate-50 dark:hover:bg-white/5 text-xs uppercase tracking-widest transition-all"
                  >
                    Cancelar
                  </Button>
                  <Button
                    type="submit"
                    className="h-14 px-12 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 text-xs uppercase tracking-widest"
                  >
                    Confirmar Lançamento
                  </Button>
                </div>
              </form>
            </Card>
          </TabsContent>
        </Tabs>

        {/* FAB for quick action */}
        {activeTab === 'lista' && (
          <Button
            className="fixed bottom-10 right-10 w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-white shadow-2xl shadow-primary/40 p-0 z-50 group transition-all hover:scale-110 active:scale-95 flex items-center justify-center overflow-hidden"
            onClick={() => setActiveTab("adicionar")}
          >
            <div className="absolute inset-0 bg-white/20 translate-y-full group-hover:translate-y-0 transition-transform duration-300" />
            <span className="material-symbols-rounded text-[32px] transition-transform group-hover:rotate-90 relative z-10">add</span>
          </Button>
        )}

        {/* Modal de Edição */}
        <EditarDespesaModal
          despesa={despesaEditando}
          isOpen={modalEditarAberto}
          onClose={() => {
            setModalEditarAberto(false);
            setDespesaEditando(null);
          }}
          onSave={handleSalvarEdicao}
        />
      </div>
    </DashboardLayout>
  );
};

export default Despesas;

