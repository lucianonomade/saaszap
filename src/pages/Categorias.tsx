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

// Constant for standardizing spacing and styles
const PAGE_PADDING = "p-4 md:p-8 space-y-8";

const Categorias = () => {
  const { toast } = useToast();
  const { categorias, createCategoria, deleteCategoria } = useCategorias();
  const [activeTab, setActiveTab] = useState("lista");

  const [filtro, setFiltro] = useState("");
  const [tipoFiltro, setTipoFiltro] = useState("");

  // Formulário para nova categoria
  const [novoNome, setNovoNome] = useState("");
  const [novoTipo, setNovoTipo] = useState<"receita" | "despesa">("receita");
  const [novaCor, setNovaCor] = useState("#FF8A48");
  const [novaDescricao, setNovaDescricao] = useState("");

  const categoriasFiltradas = categorias.filter((categoria) => {
    const matchNome = categoria.nome
      .toLowerCase()
      .includes(filtro.toLowerCase());
    const matchTipo = tipoFiltro === "" || categoria.tipo === tipoFiltro;
    return matchNome && matchTipo;
  });

  const categoriasReceita = categorias.filter((c) => c.tipo === "receita");
  const categoriasDespesa = categorias.filter((c) => c.tipo === "despesa");

  const limparFiltros = () => {
    setFiltro("");
    setTipoFiltro("");
  };

  const handleAdicionarCategoria = async () => {
    if (!novoNome.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, informe o nome da categoria.",
        variant: "destructive",
      });
      return;
    }

    await createCategoria({
      nome: novoNome,
      tipo: novoTipo,
      cor: novaCor,
      icone: novoTipo === "receita" ? "trending_up" : "trending_down",
    });

    // Limpar formulário
    setNovoNome("");
    setNovoTipo("receita");
    setNovaCor("#FF8A48");
    setNovaDescricao("");

    setActiveTab("lista");
  };

  const handleCancelar = () => {
    setNovoNome("");
    setNovoTipo("receita");
    setNovaCor("#FF8A48");
    setNovaDescricao("");
    setActiveTab("lista");
  };

  const handleExcluirCategoria = async (id: string) => {
    await deleteCategoria(id);
  };

  const handleImportarCategoriasPadrao = async () => {
    type CategoriaPadrao = {
      nome: string;
      tipo: "receita" | "despesa";
      cor: string;
      icone: string;
    };
    const categoriasPadrao: CategoriaPadrao[] = [
      // Receitas
      { nome: "Salário", tipo: "receita", cor: "#10B981", icone: "payments" },
      { nome: "Freelance", tipo: "receita", cor: "#3B82F6", icone: "work" },
      {
        nome: "Investimentos",
        tipo: "receita",
        cor: "#8B5CF6",
        icone: "trending_up",
      },
      { nome: "Vendas", tipo: "receita", cor: "#F59E0B", icone: "shopping_cart" },
      {
        nome: "Aluguel Recebido",
        tipo: "receita",
        cor: "#059669",
        icone: "home_work",
      },
      // Despesas
      { nome: "Alimentação", tipo: "despesa", cor: "#EF4444", icone: "restaurant" },
      { nome: "Transporte", tipo: "despesa", cor: "#F97316", icone: "directions_car" },
      { nome: "Moradia", tipo: "despesa", cor: "#6366F1", icone: "house" },
      { nome: "Saúde", tipo: "despesa", cor: "#EC4899", icone: "medical_services" },
      { nome: "Educação", tipo: "despesa", cor: "#14B8A6", icone: "school" },
      { nome: "Lazer", tipo: "despesa", cor: "#8B5CF6", icone: "sports_esports" },
      { nome: "Serviços", tipo: "despesa", cor: "#84CC16", icone: "settings" },
    ];

    try {
      for (const categoria of categoriasPadrao) {
        await createCategoria(categoria);
      }
      toast({
        title: "Sucesso!",
        description: "Categorias padrão importadas com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao importar categorias padrão:", error);
      toast({
        title: "Erro",
        description:
          "Não foi possível importar as categorias padrão. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const cores = [
    "#FF8A48", // Primary
    "#10B981", // Green
    "#3B82F6", // Blue
    "#8B5CF6", // Purple
    "#EF4444", // Red
    "#F59E0B", // Orange/Amber
    "#EC4899", // Pink
    "#14B8A6", // Teal
    "#0F172A", // Slate
    "#64748B", // Gray
  ];

  const stats = [
    {
      title: "Total de Categorias",
      value: categorias.length.toString(),
      icon: "category",
      color: "text-blue-600",
      bg: "bg-blue-500/10",
      trend: "Organização",
    },
    {
      title: "Receitas",
      value: categoriasReceita.length.toString(),
      icon: "trending_up",
      color: "text-green-600",
      bg: "bg-green-500/10",
      trend: "Fontes de Renda",
    },
    {
      title: "Despesas",
      value: categoriasDespesa.length.toString(),
      icon: "trending_down",
      color: "text-red-600",
      bg: "bg-red-500/10",
      trend: "Fluxo de Saída",
    },
  ];

  return (
    <DashboardLayout>
      <div className={PAGE_PADDING}>
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-3xl font-bold tracking-tight text-foreground">
              Categorias
            </h1>
            <p className="text-muted-foreground flex items-center">
              <span className="material-symbols-rounded text-sm mr-1.5 text-primary">
                tag
              </span>
              Gerencie suas classificações financeiras
            </p>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleImportarCategoriasPadrao}
              variant="outline"
              className="rounded-2xl border-dashed border-2 hover:bg-muted/50 transition-all font-semibold h-11"
            >
              <span className="material-symbols-rounded mr-2 text-[20px]">
                download
              </span>
              Importar Padrão
            </Button>
            <Button
              onClick={() => setActiveTab("adicionar")}
              className="bg-primary hover:bg-primary/90 text-white rounded-2xl shadow-lg shadow-primary/20 transition-all hover:scale-105 h-11 px-6 font-bold"
            >
              <span className="material-symbols-rounded mr-2">add</span>
              Nova Categoria
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {stats.map((stat, index) => (
            <Card
              key={index}
              className="p-6 border-none shadow-premium bg-card hover:shadow-premium-hover transition-all group"
            >
              <div className="flex flex-col space-y-4">
                <div className="flex items-center justify-between">
                  <div
                    className={`p-2.5 rounded-xl ${stat.bg} ${stat.color} transition-colors group-hover:scale-110 duration-200`}
                  >
                    <span className="material-symbols-rounded">{stat.icon}</span>
                  </div>
                  <span className="text-[10px] font-bold uppercase tracking-widest text-muted-foreground/50">
                    {stat.trend}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-medium text-muted-foreground">
                    {stat.title}
                  </h3>
                  <div className="flex items-baseline space-x-2">
                    <span className="text-2xl font-black text-foreground">
                      {stat.value}
                    </span>
                  </div>
                </div>
              </div>
            </Card>
          ))}
        </div>

        {/* Tabs and Content */}
        <Tabs
          value={activeTab}
          onValueChange={setActiveTab}
          className="space-y-6"
        >
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <TabsList className="bg-muted/30 p-1 rounded-2xl h-12 w-full md:w-auto">
              <TabsTrigger
                value="lista"
                className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-primary px-8 transition-all font-bold"
              >
                Lista
              </TabsTrigger>
              <TabsTrigger
                value="adicionar"
                className="rounded-xl data-[state=active]:bg-background data-[state=active]:shadow-sm data-[state=active]:text-primary px-8 transition-all font-bold"
              >
                Adicionar
              </TabsTrigger>
            </TabsList>

            {activeTab === "lista" && (
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <div className="relative group w-full md:w-72">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 material-symbols-rounded text-muted-foreground group-focus-within:text-primary transition-colors">
                    search
                  </span>
                  <Input
                    placeholder="Buscar categorias..."
                    value={filtro}
                    onChange={(e) => setFiltro(e.target.value)}
                    className="pl-10 h-11 bg-muted/30 border-none rounded-2xl focus-visible:ring-primary/20 transition-all"
                  />
                </div>
                <div className="flex gap-2">
                  <select
                    title="Filtrar por tipo"
                    value={tipoFiltro}
                    onChange={(e) => setTipoFiltro(e.target.value)}
                    className="h-11 px-4 bg-muted/30 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none text-sm font-medium min-w-[140px]"
                  >
                    <option value="">Tipos</option>
                    <option value="receita">Receitas</option>
                    <option value="despesa">Despesas</option>
                  </select>
                  {(filtro || tipoFiltro) && (
                    <Button
                      variant="ghost"
                      onClick={limparFiltros}
                      className="h-11 w-11 p-0 rounded-2xl text-muted-foreground hover:bg-muted/50 hover:text-primary transition-all"
                    >
                      <span className="material-symbols-rounded">
                        filter_alt_off
                      </span>
                    </Button>
                  )}
                </div>
              </div>
            )}
          </div>

          <TabsContent value="lista" className="m-0 space-y-6">
            {/* Desktop Table */}
            <div className="hidden md:block">
              <Card className="border-none shadow-premium rounded-3xl overflow-hidden bg-card">
                <Table>
                  <TableHeader className="bg-muted/30">
                    <TableRow className="hover:bg-transparent border-none">
                      <TableHead className="py-4 font-bold text-muted-foreground uppercase text-[11px] tracking-widest pl-8">
                        Categoria
                      </TableHead>
                      <TableHead className="py-4 font-bold text-muted-foreground uppercase text-[11px] tracking-widest">
                        Tipo
                      </TableHead>
                      <TableHead className="py-4 font-bold text-muted-foreground uppercase text-[11px] tracking-widest">
                        Descrição
                      </TableHead>
                      <TableHead className="py-4 font-bold text-muted-foreground uppercase text-[11px] tracking-widest">
                        Status
                      </TableHead>
                      <TableHead className="py-4 font-bold text-muted-foreground uppercase text-[11px] tracking-widest text-right pr-8">
                        Ações
                      </TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {categoriasFiltradas.length === 0 ? (
                      <TableRow>
                        <TableCell
                          colSpan={5}
                          className="h-32 text-center text-muted-foreground"
                        >
                          <div className="flex flex-col items-center justify-center space-y-2">
                            <span className="material-symbols-rounded text-4xl opacity-20">
                              search_off
                            </span>
                            <p>Nenhuma categoria encontrada</p>
                          </div>
                        </TableCell>
                      </TableRow>
                    ) : (
                      categoriasFiltradas.map((categoria) => (
                        <TableRow
                          key={categoria.id}
                          className="hover:bg-muted/20 transition-all border-b border-muted/30 last:border-none group"
                        >
                          <TableCell className="py-5 pl-8">
                            <div className="flex items-center space-x-4">
                              <div
                                className="w-10 h-10 rounded-2xl flex items-center justify-center shadow-lg transform transition-transform group-hover:scale-110"
                                style={{
                                  backgroundColor: `${categoria.cor}15`,
                                  color: categoria.cor,
                                }}
                              >
                                <span className="material-symbols-rounded text-[22px]">
                                  {categoria.tipo === "receita"
                                    ? "trending_up"
                                    : "trending_down"}
                                </span>
                              </div>
                              <span className="font-bold text-foreground">
                                {categoria.nome}
                              </span>
                            </div>
                          </TableCell>
                          <TableCell className="py-5">
                            <span
                              className={`inline-flex items-center px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider ${categoria.tipo === "receita"
                                  ? "bg-green-500/10 text-green-600"
                                  : "bg-red-500/10 text-red-600"
                                }`}
                            >
                              <span className="material-symbols-rounded text-[14px] mr-1">
                                {categoria.tipo === "receita"
                                  ? "arrow_upward"
                                  : "arrow_downward"}
                              </span>
                              {categoria.tipo === "receita"
                                ? "Receita"
                                : "Despesa"}
                            </span>
                          </TableCell>
                          <TableCell className="py-5 text-muted-foreground text-sm max-w-[200px] truncate">
                            {categoria.descricao || "Sem descrição"}
                          </TableCell>
                          <TableCell className="py-5">
                            <span className="inline-flex items-center px-3 py-1 rounded-full text-[11px] font-black uppercase tracking-wider bg-primary/10 text-primary">
                              <span className="material-symbols-rounded text-[14px] mr-1">
                                check
                              </span>
                              Ativa
                            </span>
                          </TableCell>
                          <TableCell className="py-5 text-right pr-8">
                            <div className="flex items-center justify-end space-x-2">
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="h-10 w-10 p-0 rounded-xl text-red-500 hover:text-red-600 hover:bg-red-50 transition-all"
                                  >
                                    <span className="material-symbols-rounded">
                                      delete
                                    </span>
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rounded-3xl border-none shadow-2xl">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="text-xl font-bold flex items-center">
                                      <span className="material-symbols-rounded mr-2 text-red-500">
                                        warning
                                      </span>
                                      Excluir Categoria
                                    </AlertDialogTitle>
                                    <AlertDialogDescription>
                                      Você tem certeza que deseja excluir a
                                      categoria "{categoria.nome}"? Esta ação
                                      não pode ser desfeita.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter className="gap-2">
                                    <AlertDialogCancel className="rounded-2xl border-none bg-muted hover:bg-muted/80 font-bold transition-all">
                                      Cancelar
                                    </AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() =>
                                        handleExcluirCategoria(categoria.id)
                                      }
                                      className="rounded-2xl bg-red-500 hover:bg-red-600 font-bold transition-all"
                                    >
                                      Excluir Definitivamente
                                    </AlertDialogAction>
                                  </AlertDialogFooter>
                                </AlertDialogContent>
                              </AlertDialog>
                            </div>
                          </TableCell>
                        </TableRow>
                      ))
                    )}
                  </TableBody>
                </Table>
              </Card>
            </div>

            {/* Mobile View */}
            <div className="md:hidden space-y-4">
              {categoriasFiltradas.length === 0 ? (
                <div className="text-center py-12 px-4 bg-muted/20 rounded-3xl border-2 border-dashed border-muted">
                  <span className="material-symbols-rounded text-5xl text-muted-foreground/30 mb-2">
                    search_off
                  </span>
                  <p className="text-muted-foreground font-medium">
                    Nenhuma categoria encontrada
                  </p>
                </div>
              ) : (
                categoriasFiltradas.map((categoria) => (
                  <Card
                    key={categoria.id}
                    className="p-5 border-none shadow-premium rounded-3xl bg-card group active:scale-98 transition-all"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center space-x-4">
                        <div
                          className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-lg"
                          style={{
                            backgroundColor: `${categoria.cor}15`,
                            color: categoria.cor,
                          }}
                        >
                          <span className="material-symbols-rounded text-[24px]">
                            {categoria.tipo === "receita"
                              ? "trending_up"
                              : "trending_down"}
                          </span>
                        </div>
                        <div>
                          <h3 className="font-bold text-foreground text-lg leading-tight">
                            {categoria.nome}
                          </h3>
                          <span
                            className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider mt-1 ${categoria.tipo === "receita"
                                ? "bg-green-500/10 text-green-600"
                                : "bg-red-500/10 text-red-600"
                              }`}
                          >
                            {categoria.tipo === "receita"
                              ? "Receita"
                              : "Despesa"}
                          </span>
                        </div>
                      </div>
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-10 w-10 p-0 rounded-2xl text-red-500 bg-red-500/5 hover:bg-red-50"
                          >
                            <span className="material-symbols-rounded">
                              delete
                            </span>
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent className="rounded-3xl mx-4">
                          <AlertDialogHeader>
                            <AlertDialogTitle className="font-bold">
                              Excluir Categoria?
                            </AlertDialogTitle>
                            <AlertDialogDescription>
                              Deseja realmente excluir a categoria "
                              {categoria.nome}"?
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter className="flex-col sm:flex-row gap-2">
                            <AlertDialogCancel className="rounded-2xl order-2 sm:order-1 font-bold">
                              Cancelar
                            </AlertDialogCancel>
                            <AlertDialogAction
                              onClick={() =>
                                handleExcluirCategoria(categoria.id)
                              }
                              className="rounded-2xl bg-red-500 hover:bg-red-600 order-1 sm:order-2 font-bold"
                            >
                              Excluir
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>
                    </div>
                    <div className="pt-4 border-t border-muted/30 flex items-center justify-between">
                      <p className="text-sm text-muted-foreground truncate max-w-[60%]">
                        {categoria.descricao || "Sem descrição"}
                      </p>
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-primary/10 text-primary">
                        Ativa
                      </span>
                    </div>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="adicionar" className="m-0 animate-in fade-in-50 duration-300">
            <Card className="border-none shadow-premium rounded-3xl bg-card overflow-hidden">
              <div className="p-8 bg-muted/30 border-b border-muted/50">
                <div className="flex items-center space-x-3 mb-2">
                  <div className="p-2 bg-primary/10 rounded-xl text-primary">
                    <span className="material-symbols-rounded">category</span>
                  </div>
                  <h2 className="text-2xl font-bold tracking-tight text-foreground">
                    Nova Categoria
                  </h2>
                </div>
                <p className="text-muted-foreground">
                  Crie uma nova classificação para organizar seus lançamentos.
                </p>
              </div>

              <div className="p-8 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
                  <div className="space-y-2">
                    <Label
                      htmlFor="nome"
                      className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1"
                    >
                      Nome da Categoria
                    </Label>
                    <Input
                      id="nome"
                      placeholder="Ex: Alimentação, Salário..."
                      value={novoNome}
                      onChange={(e) => setNovoNome(e.target.value)}
                      className="h-12 bg-muted/30 border-none rounded-2xl focus-visible:ring-primary/20 transition-all text-lg font-medium px-4"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="tipo"
                      className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1"
                    >
                      Tipo de Lançamento
                    </Label>
                    <div className="grid grid-cols-2 gap-3">
                      <button
                        type="button"
                        onClick={() => setNovoTipo("receita")}
                        className={`flex items-center justify-center space-x-2 h-12 rounded-2xl border-none transition-all font-bold ${novoTipo === "receita"
                            ? "bg-green-500 text-white shadow-lg shadow-green-500/20 scale-105"
                            : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                          }`}
                      >
                        <span className="material-symbols-rounded text-[20px]">
                          trending_up
                        </span>
                        <span>Receita</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setNovoTipo("despesa")}
                        className={`flex items-center justify-center space-x-2 h-12 rounded-2xl border-none transition-all font-bold ${novoTipo === "despesa"
                            ? "bg-red-500 text-white shadow-lg shadow-red-500/20 scale-105"
                            : "bg-muted/30 text-muted-foreground hover:bg-muted/50"
                          }`}
                      >
                        <span className="material-symbols-rounded text-[20px]">
                          trending_down
                        </span>
                        <span>Despesa</span>
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="cor"
                      className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1"
                    >
                      Cor de Identificação
                    </Label>
                    <div className="p-4 bg-muted/20 rounded-2xl border border-muted/50">
                      <div className="flex flex-wrap gap-3">
                        {cores.map((cor) => (
                          <button
                            key={cor}
                            type="button"
                            title={`Cor ${cor}`}
                            onClick={() => setNovaCor(cor)}
                            className={`w-10 h-10 rounded-xl transition-all hover:scale-110 shadow-sm ${novaCor === cor
                                ? "ring-4 ring-offset-2 ring-primary/20 scale-110"
                                : "opacity-70 hover:opacity-100"
                              }`}
                            style={{ backgroundColor: cor }}
                          />
                        ))}
                        <div className="relative w-10 h-10 rounded-xl overflow-hidden shadow-sm group">
                          <input
                            title="Escolher cor personalizada"
                            type="color"
                            value={novaCor}
                            onChange={(e) => setNovaCor(e.target.value)}
                            className="absolute inset-0 w-full h-full cursor-pointer opacity-0"
                          />
                          <div
                            className="w-full h-full flex items-center justify-center"
                            style={{ backgroundColor: novaCor }}
                          >
                            <span className="material-symbols-rounded text-white/50 text-sm">
                              colorize
                            </span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label
                      htmlFor="descricao"
                      className="text-xs font-bold uppercase tracking-widest text-muted-foreground ml-1"
                    >
                      Breve Descrição (Opcional)
                    </Label>
                    <Input
                      id="descricao"
                      placeholder="Para que serve esta categoria?"
                      value={novaDescricao}
                      onChange={(e) => setNovaDescricao(e.target.value)}
                      className="h-12 bg-muted/30 border-none rounded-2xl focus-visible:ring-primary/20 transition-all px-4"
                    />
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-4">
                  <Button
                    onClick={handleAdicionarCategoria}
                    className="h-14 px-12 bg-primary hover:bg-primary/90 text-white font-black text-lg rounded-2xl shadow-xl shadow-primary/30 transition-all hover:scale-105 active:scale-95 w-full sm:w-auto"
                  >
                    Adicionar Categoria
                  </Button>
                  <Button
                    variant="ghost"
                    onClick={handleCancelar}
                    className="h-14 px-8 rounded-2xl text-muted-foreground font-bold hover:bg-muted transition-all w-full sm:w-auto"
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
            className="fixed bottom-8 right-8 w-14 h-14 rounded-full bg-primary hover:bg-primary/90 text-white shadow-2xl shadow-primary/40 p-0 z-50 group transition-all hover:scale-110 active:scale-95"
            onClick={() => setActiveTab("adicionar")}
          >
            <span className="material-symbols-rounded text-3xl transition-transform group-hover:rotate-90">
              add
            </span>
          </Button>
        )}
      </div>
    </DashboardLayout>
  );
};

export default Categorias;
