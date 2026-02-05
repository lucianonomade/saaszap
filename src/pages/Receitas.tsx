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
import { useReceitas } from "@/hooks/useReceitas";
import { EditarReceitaModal } from "@/components/EditarReceitaModal";

// Constant for standardizing spacing and styles
const PAGE_PADDING = "p-4 md:p-8 space-y-8";

interface Receita {
  id: string;
  descricao: string;
  valor: number;
  categoria: string;
  data: string;
  tipo: "fixa" | "variavel";
}

const Receitas = () => {
  const { toast } = useToast();
  const { categoriasReceita } = useCategorias();
  const { receitas, createReceita, updateReceita, deleteReceita } =
    useReceitas();
  const [activeTab, setActiveTab] = useState("lista");

  const [novaReceita, setNovaReceita] = useState({
    descricao: "",
    valor: "",
    categoria: "",
    data: "",
    tipo: "variavel" as "fixa" | "variavel",
  });

  const [filtro, setFiltro] = useState("");
  const [categoriaFiltro, setCategoriaFiltro] = useState("");

  // Estados para o modal de edição
  const [receitaEditando, setReceitaEditando] = useState<Receita | null>(null);
  const [modalEditarAberto, setModalEditarAberto] = useState(false);

  const adicionarReceita = async (e: React.FormEvent) => {
    e.preventDefault();

    if (
      !novaReceita.descricao ||
      !novaReceita.valor ||
      !novaReceita.categoria ||
      !novaReceita.data
    ) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive",
      });
      return;
    }

    const categoria = categoriasReceita.find(
      (c) => c.nome === novaReceita.categoria
    );

    await createReceita({
      descricao: novaReceita.descricao,
      valor: parseFloat(novaReceita.valor),
      categoria_id: categoria?.id,
      data: novaReceita.data,
    });

    setNovaReceita({
      descricao: "",
      valor: "",
      categoria: "",
      data: "",
      tipo: "variavel",
    });

    setActiveTab("lista");
  };

  const handleEditarReceita = (receita: any) => {
    const receitaFormatada = {
      id: receita.id,
      descricao: receita.descricao,
      valor: receita.valor,
      categoria: receita.categorias?.nome || "",
      data: receita.data,
      tipo: "variavel" as "fixa" | "variavel",
    };
    setReceitaEditando(receitaFormatada);
    setModalEditarAberto(true);
  };

  const handleSalvarEdicao = async (receitaAtualizada: Receita) => {
    const categoria = categoriasReceita.find(
      (c) => c.nome === receitaAtualizada.categoria
    );

    await updateReceita(receitaAtualizada.id, {
      descricao: receitaAtualizada.descricao,
      valor: receitaAtualizada.valor,
      categoria_id: categoria?.id,
      data: receitaAtualizada.data,
    });
  };

  const handleExcluirReceita = async (id: string) => {
    await deleteReceita(id);
  };

  const receitasFiltradas = receitas
    .filter((receita) => {
      const matchDescricao = receita.descricao
        .toLowerCase()
        .includes(filtro.toLowerCase());
      const matchCategoria =
        categoriaFiltro === "" || receita.categorias?.nome === categoriaFiltro;
      return matchDescricao && matchCategoria;
    })
    .sort((a, b) => new Date(b.data).getTime() - new Date(a.data).getTime());

  const totalReceitas = receitas.reduce(
    (total, receita) => total + receita.valor,
    0
  );

  const stats = [
    {
      title: "Total de Receitas",
      value: `R$ ${totalReceitas.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}`,
      icon: "payments",
      color: "text-green-600",
      bg: "bg-green-500/10",
      trend: "Acumulado"
    },
    {
      title: "Quantidade",
      value: receitas.length.toString(),
      icon: "format_list_bulleted",
      color: "text-blue-600",
      bg: "bg-blue-500/10",
      trend: "Lançamentos"
    },
    {
      title: "Categorias",
      value: categoriasReceita.length.toString(),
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
              Receitas
            </h1>
            <p className="text-muted-foreground flex items-center font-medium">
              <span className="material-symbols-rounded text-[20px] mr-2 text-primary font-variation-fill">trending_up</span>
              Gerencie suas fontes de renda e ganhos
            </p>
          </div>
          <Button
            onClick={() => setActiveTab("adicionar")}
            className="bg-primary hover:bg-primary/90 text-white font-black rounded-2xl h-14 px-8 shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 space-x-3 text-sm uppercase tracking-widest"
          >
            <span className="material-symbols-rounded text-[22px]">add</span>
            <span>Nova Receita</span>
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
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
            <TabsList className="bg-slate-100 dark:bg-slate-800/50 p-1.5 rounded-[24px] h-16 w-full max-w-md border border-border/50 shadow-inner">
              <TabsTrigger
                value="lista"
                className="rounded-[18px] flex-1 h-full font-black text-xs uppercase tracking-widest transition-all data-[state=active]:bg-white dark:data-[state=active]:bg-slate-700 data-[state=active]:text-primary data-[state=active]:shadow-premium"
              >
                <span className="material-symbols-rounded mr-2 text-[20px]">list_alt</span>
                Lista de Receitas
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
              <div className="flex flex-col md:flex-row gap-8 items-end">
                <div className="flex-1 space-y-3 w-full">
                  <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                    <span className="material-symbols-rounded text-sm mr-2 text-primary">search</span>
                    Buscar Receita
                  </Label>
                  <div className="relative group">
                    <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground/50 text-2xl transition-colors group-focus-within:text-primary">manage_search</span>
                    <Input
                      placeholder="Ex: Salário, Projeto Freelance..."
                      value={filtro}
                      onChange={(e) => setFiltro(e.target.value)}
                      className="pl-14 h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-medium placeholder:text-muted-foreground/30 shadow-inner"
                    />
                  </div>
                </div>

                <div className="space-y-3 w-full md:w-72">
                  <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                    <span className="material-symbols-rounded text-sm mr-2 text-primary">category</span>
                    Categoria
                  </Label>
                  <div className="relative">
                    <select
                      title="Filtrar por categoria"
                      value={categoriaFiltro}
                      onChange={(e) => setCategoriaFiltro(e.target.value)}
                      className="w-full h-14 px-4 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-bold shadow-inner appearance-none"
                    >
                      <option value="">Todas as categorias</option>
                      {categoriasReceita.map((categoria) => (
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
              <Card className="border-none shadow-premium bg-white dark:bg-white/5 rounded-[32px] overflow-hidden">
                <Table>
                  <TableHeader className="bg-slate-50 dark:bg-white/5">
                    <TableRow className="hover:bg-transparent border-border/50">
                      <TableHead className="font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground px-8 py-6">Descrição</TableHead>
                      <TableHead className="font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground">Categoria</TableHead>
                      <TableHead className="font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground text-center">Data</TableHead>
                      <TableHead className="font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground text-right">Valor</TableHead>
                      <TableHead className="font-black text-[11px] uppercase tracking-[0.2em] text-muted-foreground text-center px-8">Ações</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {receitasFiltradas.length > 0 ? (
                      receitasFiltradas.map((receita) => (
                        <TableRow key={receita.id} className="group hover:bg-slate-50 dark:hover:bg-white/5 border-border/40 transition-colors">
                          <TableCell className="font-bold text-slate-700 dark:text-slate-200 px-8 py-6">
                            {receita.descricao}
                          </TableCell>
                          <TableCell>
                            <span className="bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest px-3 py-1.5 rounded-lg">
                              {receita.categorias?.nome || "Sem categoria"}
                            </span>
                          </TableCell>
                          <TableCell className="text-center">
                            <span className="text-sm font-bold text-muted-foreground flex items-center justify-center">
                              <span className="material-symbols-rounded text-sm mr-2 text-primary/40 font-variation-fill">event</span>
                              {new Date(receita.data + "T00:00:00").toLocaleDateString("pt-BR")}
                            </span>
                          </TableCell>
                          <TableCell className="text-right">
                            <span className="font-black text-green-600 text-lg tracking-tight">
                              <span className="text-xs mr-1 opacity-50">R$</span>
                              {receita.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                            </span>
                          </TableCell>
                          <TableCell className="text-center px-8">
                            <div className="flex items-center justify-center space-x-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditarReceita(receita)}
                                className="h-10 w-10 text-primary hover:text-primary hover:bg-primary/10 rounded-xl transition-all"
                              >
                                <span className="material-symbols-rounded text-[22px]">edit_note</span>
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-10 w-10 text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-500/10 rounded-xl transition-all"
                                  >
                                    <span className="material-symbols-rounded text-[22px]">delete</span>
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rounded-[32px] border-none shadow-2xl p-8 bg-white dark:bg-slate-900">
                                  <AlertDialogHeader className="space-y-4">
                                    <div className="w-16 h-16 bg-red-100 dark:bg-red-500/10 rounded-2xl flex items-center justify-center text-red-600 mx-auto mb-2">
                                      <span className="material-symbols-rounded text-4xl">delete_forever</span>
                                    </div>
                                    <AlertDialogTitle className="text-2xl font-black text-center tracking-tight">Confirmar exclusão</AlertDialogTitle>
                                    <AlertDialogDescription className="text-center text-base font-medium">
                                      Tem certeza que deseja excluir a receita <span className="text-foreground font-bold">{receita.descricao}</span>? Esta ação não pode ser desfeita.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter className="flex-col sm:flex-row gap-3 mt-8">
                                    <AlertDialogCancel className="flex-1 h-14 rounded-2xl border-none bg-slate-100 dark:bg-slate-800 font-black text-xs uppercase tracking-widest hover:bg-slate-200 dark:hover:bg-slate-700">Cancelar</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => handleExcluirReceita(receita.id)}
                                      className="flex-1 h-14 rounded-2xl bg-red-600 hover:bg-red-700 text-white font-black text-xs uppercase tracking-widest shadow-lg shadow-red-600/20"
                                    >
                                      Excluir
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
                          <div className="flex flex-col items-center justify-center opacity-20">
                            <span className="material-symbols-rounded text-7xl mb-4">receipt_long</span>
                            <p className="text-xl font-black uppercase tracking-widest">Nenhuma receita encontrada</p>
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
              {receitasFiltradas.length === 0 ? (
                <div className="text-center py-20 opacity-20">
                  <span className="material-symbols-rounded text-7xl mb-4">history</span>
                  <p className="text-lg font-black uppercase tracking-widest">Vazio por aqui</p>
                </div>
              ) : (
                receitasFiltradas.map((receita) => (
                  <Card key={receita.id} className="p-8 border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] relative overflow-hidden group">
                    <div className="absolute top-0 left-0 w-2 h-full bg-green-500/20 group-hover:bg-green-500 transition-colors" />
                    <div className="flex justify-between items-start mb-6">
                      <div className="space-y-3">
                        <div className="flex items-center space-x-2">
                          <span className="bg-primary/10 text-primary px-3 py-1.5 rounded-lg text-[10px] font-black uppercase tracking-widest">
                            {receita.categorias?.nome || "Sem categoria"}
                          </span>
                        </div>
                        <h3 className="font-black text-xl text-slate-900 dark:text-white leading-tight">{receita.descricao}</h3>
                        <p className="text-sm text-muted-foreground font-bold flex items-center">
                          <span className="material-symbols-rounded text-sm mr-2 text-primary/40 font-variation-fill">event</span>
                          {new Date(receita.data + "T00:00:00").toLocaleDateString("pt-BR")}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-2xl font-black text-green-600 tracking-tight">
                          <span className="text-xs mr-1 opacity-50">R$</span>
                          {receita.valor.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-end space-x-3 pt-6 border-t border-border/30">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditarReceita(receita)}
                        className="h-12 px-6 text-primary hover:bg-primary/5 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                      >
                        <span className="material-symbols-rounded mr-2 text-lg">edit_note</span>
                        Editar
                      </Button>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-12 px-6 text-red-500 hover:bg-red-50 rounded-2xl font-black text-xs uppercase tracking-widest transition-all"
                          >
                            <span className="material-symbols-rounded mr-2 text-lg">delete</span>
                            Excluir
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="w-[90vw] max-w-[400px] rounded-[32px] border-none p-8 bg-white dark:bg-slate-900">
                          {/* Alert headers and footers are same as desktop for consistency */}
                          <AlertDialogHeader className="space-y-4">
                            <div className="w-16 h-16 bg-red-100 dark:bg-red-500/10 rounded-2xl flex items-center justify-center text-red-600 mx-auto mb-2">
                              <span className="material-symbols-rounded text-4xl">delete_forever</span>
                            </div>
                            <AlertDialogTitle className="text-xl font-black text-center tracking-tight">Excluir receita?</AlertDialogTitle>
                            <AlertDialogDescription className="text-center font-medium">
                              Esta ação removerá permanentemente o lançamento da sua conta.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-col gap-3 mt-8">
                            <AlertDialogAction
                              onClick={() => handleExcluirReceita(receita.id)}
                              className="w-full h-14 rounded-2xl bg-red-600 text-white font-black text-xs uppercase tracking-widest"
                            >
                              Sim, excluir
                            </AlertDialogAction>
                            <AlertDialogCancel className="w-full h-14 rounded-2xl border-none bg-slate-100 dark:bg-slate-800 font-black text-xs uppercase tracking-widest">Não, cancelar</AlertDialogCancel>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="adicionar" className="mt-0 outline-none">
            <Card className="p-10 border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[40px] overflow-hidden relative">
              <div className="absolute top-0 left-0 w-2.5 h-full bg-primary" />
              <form onSubmit={adicionarReceita} className="space-y-10">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <h3 className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center">
                      <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mr-4 shadow-sm group-hover:scale-110 transition-transform">
                        <span className="material-symbols-rounded text-[32px]">add_card</span>
                      </div>
                      Nova Receita
                    </h3>
                    <p className="text-muted-foreground font-medium ml-16">Cadastre uma nova fonte de renda ou ganho</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-10 gap-y-8">
                  <div className="space-y-3">
                    <Label htmlFor="descricao" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">description</span>
                      Descrição da Receita
                    </Label>
                    <Input
                      id="descricao"
                      placeholder="Ex: Salário mensal, Projeto Freelance..."
                      value={novaReceita.descricao}
                      onChange={(e) => setNovaReceita({ ...novaReceita, descricao: e.target.value })}
                      className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-medium placeholder:text-muted-foreground/30 shadow-inner"
                    />
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="valor" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">payments</span>
                      Valor do Recebimento
                    </Label>
                    <div className="relative group">
                      <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-primary/50 text-lg group-focus-within:text-primary transition-colors">R$</span>
                      <Input
                        id="valor"
                        type="number"
                        step="0.01"
                        placeholder="0,00"
                        value={novaReceita.valor}
                        onChange={(e) => setNovaReceita({ ...novaReceita, valor: e.target.value })}
                        className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 font-black text-xl shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-3">
                    <Label htmlFor="categoria" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">label</span>
                      Categoria de Receita
                    </Label>
                    <div className="relative">
                      <select
                        id="categoria"
                        title="Selecionar categoria"
                        value={novaReceita.categoria}
                        onChange={(e) => setNovaReceita({ ...novaReceita, categoria: e.target.value })}
                        className="w-full h-14 px-5 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-bold text-sm shadow-inner appearance-none"
                      >
                        <option value="">Selecione uma categoria...</option>
                        {categoriasReceita.map((categoria) => (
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
                      Data do Recebimento
                    </Label>
                    <div className="relative">
                      <span className="material-symbols-rounded absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/40 text-2xl z-10">event</span>
                      <Input
                        id="data"
                        type="date"
                        value={novaReceita.data}
                        onChange={(e) => setNovaReceita({ ...novaReceita, data: e.target.value })}
                        className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-bold shadow-inner"
                      />
                    </div>
                  </div>

                  <div className="space-y-6 md:col-span-2">
                    <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                      <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">history</span>
                      Frequência do Recebimento
                    </Label>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                      <label
                        className={`flex items-center justify-between p-6 rounded-[24px] border-2 transition-all cursor-pointer group ${novaReceita.tipo === 'fixa' ? 'border-primary bg-primary/5' : 'border-transparent bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                          }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${novaReceita.tipo === 'fixa' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white dark:bg-slate-800 text-muted-foreground group-hover:scale-110'}`}>
                            <span className="material-symbols-rounded text-2xl">repeat</span>
                          </div>
                          <div>
                            <p className="font-black text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200">Receita Fixa</p>
                            <p className="text-xs text-muted-foreground font-medium">Repete todos os meses</p>
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="tipo"
                          value="fixa"
                          checked={novaReceita.tipo === "fixa"}
                          onChange={(e) => setNovaReceita({ ...novaReceita, tipo: e.target.value as "fixa" | "variavel" })}
                          className="hidden"
                        />
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${novaReceita.tipo === 'fixa' ? 'border-primary bg-primary' : 'border-slate-300 dark:border-slate-600'}`}>
                          {novaReceita.tipo === 'fixa' && <span className="material-symbols-rounded text-white text-xs font-black">check</span>}
                        </div>
                      </label>

                      <label
                        className={`flex items-center justify-between p-6 rounded-[24px] border-2 transition-all cursor-pointer group ${novaReceita.tipo === 'variavel' ? 'border-primary bg-primary/5' : 'border-transparent bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                          }`}
                      >
                        <div className="flex items-center space-x-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center transition-all ${novaReceita.tipo === 'variavel' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white dark:bg-slate-800 text-muted-foreground group-hover:scale-110'}`}>
                            <span className="material-symbols-rounded text-2xl">receipt</span>
                          </div>
                          <div>
                            <p className="font-black text-sm uppercase tracking-wider text-slate-800 dark:text-slate-200">Receita Variável</p>
                            <p className="text-xs text-muted-foreground font-medium">Acontece ocasionalmente</p>
                          </div>
                        </div>
                        <input
                          type="radio"
                          name="tipo"
                          value="variavel"
                          checked={novaReceita.tipo === "variavel"}
                          onChange={(e) => setNovaReceita({ ...novaReceita, tipo: e.target.value as "fixa" | "variavel" })}
                          className="hidden"
                        />
                        <div className={`w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${novaReceita.tipo === 'variavel' ? 'border-primary bg-primary' : 'border-slate-300 dark:border-slate-600'}`}>
                          {novaReceita.tipo === 'variavel' && <span className="material-symbols-rounded text-white text-xs font-black">check</span>}
                        </div>
                      </label>
                    </div>
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-6 pt-6">
                  <Button
                    type="submit"
                    className="flex-1 h-16 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 text-lg uppercase tracking-widest"
                  >
                    Confirmar Lançamento
                  </Button>
                  <Button
                    type="button"
                    variant="ghost"
                    onClick={() => setActiveTab("lista")}
                    className="flex-1 h-16 rounded-2xl font-black text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 text-lg uppercase tracking-widest transition-all"
                  >
                    Cancelar
                  </Button>
                </div>
              </form>
            </Card>
          </TabsContent>
        </Tabs>

        {/* FAB for quick action */}
        {activeTab === 'lista' && (
          <Button
            className="fixed bottom-8 right-8 w-16 h-16 rounded-full bg-primary hover:bg-primary/90 text-white shadow-[0_8px_30px_rgb(249,115,22,0.4)] p-0 z-50 group transition-all hover:scale-110 active:scale-95 glow-on-hover"
            onClick={() => setActiveTab("adicionar")}
          >
            <span className="material-symbols-rounded text-4xl transition-transform group-hover:rotate-90">add</span>
          </Button>
        )}

        {/* Modal de Edição */}
        <EditarReceitaModal
          receita={receitaEditando}
          isOpen={modalEditarAberto}
          onClose={() => {
            setModalEditarAberto(false);
            setReceitaEditando(null);
          }}
          onSave={handleSalvarEdicao}
        />
      </div>
    </DashboardLayout>
  );
};

export default Receitas;

