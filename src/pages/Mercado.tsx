import { useState, useMemo, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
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
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Edit,
  Trash2,
  Plus,
  Search,
  Filter,
  DollarSign,
  TrendingUp,
  TrendingDown,
  Download,
} from "lucide-react";
import { NovoItemMercadoModal } from "@/components/NovoItemMercadoModal";
import { EditarItemMercadoModal } from "@/components/EditarItemMercadoModal";
import { NovaCategoriaModal } from "@/components/NovaCategoriaModal";
import { EditarCategoriaModal } from "@/components/EditarCategoriaModal";
import { EditarOrcamentoModal } from "@/components/EditarOrcamentoModal";
import { useToast } from "@/hooks/use-toast";
import { useCategorias } from "@/hooks/useCategorias";
import { useCategoriasMercado } from "@/hooks/useCategoriasMercado";
import { useItensMercado } from "@/hooks/useItensMercado";
import { useOrcamentosMercado } from "@/hooks/useOrcamentosMercado";
import { ScrollArea } from "@/components/ui/scroll-area";

// Interface para compatibilidade com componentes existentes
interface ItemMercadoForm {
  descricao: string;
  categoria_mercado_id?: string;
  unidade_medida: string;
  quantidade_atual: number;
  quantidade_ideal: number;
  preco_atual: number;
}

interface CategoriaMercadoForm {
  nome: string;
  descricao?: string;
  cor: string;
  ativa: boolean;
}

// Simulando dados de despesas de supermercado (normalmente viriam de um contexto/hook)
const despesasSupermercado = [
  {
    id: "1",
    descricao: "Compras do mês",
    valor: 850,
    categoria: "Alimentação",
    data: "2025-06-01",
  },
  {
    id: "2",
    descricao: "Feira",
    valor: 120,
    categoria: "Alimentação",
    data: "2025-06-08",
  },
  {
    id: "3",
    descricao: "Açougue",
    valor: 180,
    categoria: "Alimentação",
    data: "2025-06-12",
  },
];

const Mercado = () => {
  const handleImportarCategoriasPadrao = async () => {
    type CategoriaMercadoPadrao = { nome: string; descricao: string; cor: string };
    const categoriasPadrao: CategoriaMercadoPadrao[] = [
      { nome: 'Alimentação Básica', descricao: 'Itens essenciais de alimentação', cor: '#10B981' },
      { nome: 'Limpeza', descricao: 'Produtos de limpeza e higiene', cor: '#3B82F6' },
      { nome: 'Higiene Pessoal', descricao: 'Produtos de cuidado pessoal', cor: '#8B5CF6' },
      { nome: 'Bebidas', descricao: 'Bebidas em geral', cor: '#F59E0B' },
      { nome: 'Carnes e Proteínas', descricao: 'Carnes, peixes e proteínas', cor: '#EF4444' },
      { nome: 'Laticínios', descricao: 'Leite, queijos e derivados', cor: '#06B6D4' },
      { nome: 'Frutas e Verduras', descricao: 'Hortifruti em geral', cor: '#84CC16' },
    ];

    try {
      for (const categoria of categoriasPadrao) {
        // A função createCategoriaMercado espera um objeto com mais campos,
        // então precisamos adicionar os que faltam com valores padrão.
        await createCategoriaMercado({ ...categoria, ativa: true });
      }
      toast({
        title: "Sucesso!",
        description: "Categorias de mercado padrão importadas com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao importar categorias de mercado padrão:", error);
      toast({
        title: "Erro",
        description: "Não foi possível importar as categorias de mercado padrão. Tente novamente.",
        variant: "destructive",
      });
    }
  };
  const { toast } = useToast();
  const { categoriasDespesa } = useCategorias();
  const {
    categoriasMercado,
    createCategoriaMercado,
    updateCategoriaMercado,
    deleteCategoriaMercado,
  } = useCategoriasMercado();
  const {
    itensMercado,
    createItemMercado,
    updateItemMercado,
    deleteItemMercado,
  } = useItensMercado();
  const {
    orcamentosMercado,
    createOrcamentoMercado,
    updateOrcamentoMercado,
    getOrcamentoAtivo,
  } = useOrcamentosMercado();

  const [selectedCategory, setSelectedCategory] = useState("all");
  const [filtroDescricao, setFiltroDescricao] = useState("");
  const [itemParaEditar, setItemParaEditar] = useState<any>(null);
  const [modalEditarAberto, setModalEditarAberto] = useState(false);
  const [categoriaParaEditar, setCategoriaParaEditar] = useState<any>(null);
  const [modalEditarCategoriaAberto, setModalEditarCategoriaAberto] =
    useState(false);
  const [orcamentoMensal, setOrcamentoMensal] = useState(0);
  const [estimativaGastos, setEstimativaGastos] = useState(0);
  const [categoriaOrcamento, setCategoriaOrcamento] = useState("");
  const [modalOrcamentoAberto, setModalOrcamentoAberto] = useState(false);

  // Carregar orçamento ativo e buscar nome da categoria
  useEffect(() => {
    if (orcamentosMercado.length > 0) {
      const orcamentoAtivo = orcamentosMercado[0]; // Pega o primeiro orçamento ativo
      if (orcamentoAtivo) {
        setOrcamentoMensal(orcamentoAtivo.valor_orcamento);
        setEstimativaGastos(orcamentoAtivo.estimativa_gastos);

        // Buscar o nome da categoria pelo ID
        const categoria = categoriasDespesa.find(
          (cat) => cat.id === orcamentoAtivo.categoria_despesa
        );
        setCategoriaOrcamento(
          categoria ? categoria.nome : orcamentoAtivo.categoria_despesa
        );
      }
    }
  }, [orcamentosMercado, categoriasDespesa]);

  // Cálculos do orçamento mensal baseados na categoria selecionada e na lista de mercado
  const dadosOrcamento = useMemo(() => {
    // Gastos reais calculados pelos itens da lista
    const gastosItensLista = itensMercado.reduce((total, item) => {
      return total + item.preco_atual * item.quantidade_atual;
    }, 0);

    // Saldo disponível = Orçamento - Gastos Reais (não a estimativa)
    const saldoDisponivel = orcamentoMensal - gastosItensLista;
    const percentualGasto =
      orcamentoMensal > 0 ? (gastosItensLista / orcamentoMensal) * 100 : 0;
    const orcamentoExcedido = gastosItensLista > orcamentoMensal;

    return {
      orcamento: orcamentoMensal,
      gastosItensLista,
      estimativaGastos: estimativaGastos,
      saldoDisponivel,
      percentualGasto,
      orcamentoExcedido,
    };
  }, [orcamentoMensal, estimativaGastos, itensMercado]);

  const stockLevels = [
    {
      color: "bg-green-500",
      label: "ESTOQUE ADEQUADO",
      description: "(Quantidade atual é ideal)",
    },
    {
      color: "bg-yellow-500",
      label: "ESTOQUE MÉDIO",
      description: "(Quantidade entre 30% e 99% do ideal)",
    },
    {
      color: "bg-red-500",
      label: "ESTOQUE BAIXO",
      description: "(Menos de 30% do ideal)",
    },
    {
      color: "bg-gray-500",
      label: "SEM ESTOQUE",
      description: "(Sem itens ou item não foi adicionado na lista de compras)",
    },
  ];

  const categoriasAtivas = categoriasMercado.filter((cat) => cat.ativa);
  const categoriasDisponiveis = [
    "all",
    ...categoriasAtivas.map((cat) => cat.nome),
  ];

  const itemsFiltrados = itensMercado.filter((item) => {
    const matchCategoria =
      selectedCategory === "all" ||
      item.categorias_mercado?.nome === selectedCategory;
    const matchDescricao = item.descricao
      .toLowerCase()
      .includes(filtroDescricao.toLowerCase());
    return matchCategoria && matchDescricao;
  });

  const limparFiltros = () => {
    setSelectedCategory("all");
    setFiltroDescricao("");
  };

  const handleAdicionarItem = async (novoItem: ItemMercadoForm) => {
    await createItemMercado(novoItem);
  };

  const handleEditarItem = async (itemEditado: any) => {
    console.log("Item recebido para editar:", itemEditado);
    await updateItemMercado(itemEditado.id, itemEditado);
  };

  const handleExcluirItem = async (id: string) => {
    await deleteItemMercado(id);
  };

  const handleAdicionarCategoria = async (
    novaCategoria: CategoriaMercadoForm
  ) => {
    await createCategoriaMercado(novaCategoria);
  };

  const handleEditarCategoria = async (categoriaEditada: any) => {
    await updateCategoriaMercado(categoriaEditada.id, categoriaEditada);
  };

  const handleExcluirCategoria = async (id: string) => {
    await deleteCategoriaMercado(id);
  };

  const abrirModalEdicao = (item: any) => {
    setItemParaEditar(item);
    setModalEditarAberto(true);
  };

  const abrirModalEdicaoCategoria = (categoria: any) => {
    setCategoriaParaEditar(categoria);
    setModalEditarCategoriaAberto(true);
  };

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "estoque_adequado":
        return "text-green-600";
      case "estoque_medio":
        return "text-yellow-600";
      case "estoque_baixo":
        return "text-red-600";
      case "sem_estoque":
        return "text-gray-600";
      default:
        return "text-gray-600";
    }
  };

  const handleSalvarOrcamento = async (
    novoOrcamento: number,
    novaEstimativa: number,
    categoriaSelecionada: string
  ) => {
    const mesAtual = new Date().toISOString().slice(0, 7) + "-01"; // YYYY-MM-01

    // Verificar se já existe um orçamento ativo para esta categoria no mês atual
    const orcamentoExistente = getOrcamentoAtivo(categoriaSelecionada);

    if (orcamentoExistente) {
      // Atualizar orçamento existente
      await updateOrcamentoMercado(orcamentoExistente.id, {
        valor_orcamento: novoOrcamento,
        estimativa_gastos: novaEstimativa,
        categoria_despesa: categoriaSelecionada,
      });
    } else {
      // Criar novo orçamento
      await createOrcamentoMercado({
        categoria_despesa: categoriaSelecionada,
        valor_orcamento: novoOrcamento,
        estimativa_gastos: novaEstimativa,
        mes_referencia: mesAtual,
        ativo: true,
      });
    }

    setOrcamentoMensal(novoOrcamento);
    setEstimativaGastos(novaEstimativa);
    setCategoriaOrcamento(categoriaSelecionada);
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-500 shadow-lg shadow-orange-500/5">
              <span className="material-symbols-rounded text-[32px]">shopping_cart</span>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                Mercado
              </h2>
              <p className="text-sm md:text-base text-muted-foreground flex items-center gap-2">
                <span className="material-symbols-rounded text-sm">inventory_2</span>
                Gerencie seu estoque e lista de compras
              </p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="sm"
              onClick={() => setModalOrcamentoAberto(true)}
              className="h-11 rounded-2xl border-none bg-muted/30 hover:bg-primary hover:text-white transition-all gap-2 px-5 font-semibold"
            >
              <span className="material-symbols-rounded text-[20px]">account_balance_wallet</span>
              Configurar Orçamento
            </Button>
          </div>
        </div>

        {/* Alerta de Orçamento Excedido */}
        {dadosOrcamento.orcamentoExcedido && (
          <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-[24px] backdrop-blur-sm shadow-lg shadow-red-500/5">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-red-500 rounded-full flex items-center justify-center text-white animate-pulse shadow-lg shadow-red-500/30">
                <span className="material-symbols-rounded text-[20px]">warning</span>
              </div>
              <div>
                <h3 className="text-sm md:text-base text-red-600 font-bold uppercase tracking-widest">
                  Orçamento Excedido!
                </h3>
                <p className="text-sm text-red-600/80 font-medium">
                  Você ultrapassou o orçamento mensal em R${" "}
                  {Math.abs(dadosOrcamento.saldoDisponivel).toLocaleString(
                    "pt-BR",
                    { minimumFractionDigits: 2 }
                  )}
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Orçamento Mensal Card */}
        <Card
          className={`relative overflow-hidden rounded-[32px] border-none shadow-premium transition-all duration-300 ${dadosOrcamento.orcamentoExcedido
            ? "bg-red-500/5 group"
            : "bg-card"
            }`}
        >
          {/* Decorative element */}
          <div className={`absolute top-0 left-0 w-2 h-full ${dadosOrcamento.orcamentoExcedido ? "bg-red-500" : "bg-primary"
            }`} />

          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
              <div className="flex items-center gap-4">
                <div className={`w-14 h-14 rounded-2xl flex items-center justify-center shadow-lg transition-transform group-hover:scale-110 ${dadosOrcamento.orcamentoExcedido ? "bg-red-500/20 text-red-500 shadow-red-500/10" : "bg-primary/20 text-primary shadow-primary/10"
                  }`}>
                  <span className="material-symbols-rounded text-[32px]">payments</span>
                </div>
                <div>
                  <h2 className="text-xl md:text-2xl font-bold text-foreground">
                    Orçamento Mensal
                  </h2>
                  <div className="flex items-center gap-2 px-2.5 py-1 bg-muted/50 rounded-lg w-fit mt-1">
                    <span className="material-symbols-rounded text-sm text-muted-foreground">category</span>
                    <span className="text-xs font-black uppercase tracking-widest text-muted-foreground">
                      {categoriaOrcamento || "Não definida"}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex flex-col items-end mr-4">
                  <span className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-60">Status</span>
                  <span className={`text-sm font-bold ${dadosOrcamento.orcamentoExcedido ? "text-red-500" : "text-green-500"}`}>
                    {dadosOrcamento.orcamentoExcedido ? "Excedido" : "Dentro do plano"}
                  </span>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-60">Budget Definido</span>
                <div className={`text-3xl font-black ${dadosOrcamento.orcamentoExcedido ? "text-red-600" : "text-foreground"}`}>
                  R$ {dadosOrcamento.orcamento.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-60">Gasto Atual (Lista)</span>
                <div className="text-3xl font-black text-primary">
                  R$ {dadosOrcamento.gastosItensLista.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                </div>
              </div>

              <div className="space-y-1">
                <span className="text-xs font-black uppercase tracking-widest text-muted-foreground opacity-60">Saldo Disponível</span>
                <div className={`text-3xl font-black flex items-center gap-2 ${dadosOrcamento.saldoDisponivel >= 0 ? "text-green-600" : "text-red-600"}`}>
                  R$ {Math.abs(dadosOrcamento.saldoDisponivel).toLocaleString("pt-BR", { minimumFractionDigits: 2 })}
                  <span className="material-symbols-rounded text-[24px]">
                    {dadosOrcamento.saldoDisponivel >= 0 ? "trending_up" : "trending_down"}
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-2">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-[11px] font-black uppercase tracking-widest text-muted-foreground">Progresso do Budget</span>
                  <span className={`text-[11px] font-black uppercase tracking-widest ${dadosOrcamento.percentualGasto > 90 ? "text-red-500" : "text-primary"}`}>
                    {dadosOrcamento.percentualGasto.toFixed(1)}% utilizado
                  </span>
                </div>
                <div className="h-4 bg-muted/50 rounded-full overflow-hidden p-1 border border-border/50">
                  <div
                    className={`h-full rounded-full transition-all duration-1000 ease-out shadow-sm ${dadosOrcamento.orcamentoExcedido
                      ? "bg-red-500 shadow-red-500/20"
                      : dadosOrcamento.percentualGasto > 80
                        ? "bg-yellow-500 shadow-yellow-500/20"
                        : "bg-primary shadow-primary/20"
                      }`}
                    style={{
                      width: `${Math.min(
                        dadosOrcamento.percentualGasto,
                        100
                      )}%`,
                    }}
                  ></div>
                </div>
              </div>

              <div className="p-4 bg-muted/20 rounded-[20px] flex items-center justify-between border border-border/10">
                <div className="flex items-center gap-3">
                  <span className="material-symbols-rounded text-muted-foreground">analytics</span>
                  <p className="text-sm font-medium text-muted-foreground">
                    Estimativa baseada nos itens cadastrados: <span className="text-foreground font-black">R$ {dadosOrcamento.estimativaGastos.toLocaleString("pt-BR", { minimumFractionDigits: 2 })}</span>
                  </p>
                </div>
                {dadosOrcamento.orcamentoExcedido && (
                  <span className="px-3 py-1 bg-red-500 text-[10px] font-black text-white rounded-full uppercase tracking-widest animate-pulse">Ação Necessária</span>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        <Tabs defaultValue="itens" className="w-full">
          <TabsList className="grid w-full grid-cols-2 p-1 bg-muted/30 rounded-[20px] h-14 mb-8">
            <TabsTrigger
              value="itens"
              className="rounded-[16px] data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg transition-all font-bold text-base h-full"
            >
              Lista de Itens
            </TabsTrigger>
            <TabsTrigger
              value="categorias"
              className="rounded-[16px] data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg transition-all font-bold text-base h-full"
            >
              Categorias
            </TabsTrigger>
          </TabsList>

          <TabsContent value="itens" className="space-y-8 outline-none">
            {/* Stock Level Legend */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              {stockLevels.map((level, index) => (
                <div key={index} className="flex items-center gap-3 p-4 bg-card rounded-[24px] border border-border/10 shadow-sm transition-all hover:shadow-md group">
                  <div className={`w-3 h-3 rounded-full shrink-0 animate-pulse ${level.color}`} />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                      {level.label}
                    </span>
                    <span className="text-[11px] font-bold text-foreground opacity-80 leading-tight">
                      {level.description.replace(/[()]/g, "")}
                    </span>
                  </div>
                </div>
              ))}
            </div>

            {/* Filtros */}
            <Card className="rounded-[32px] border-none shadow-premium bg-card overflow-hidden">
              <CardContent className="p-6">
                <div className="flex flex-col gap-6">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                      <span className="material-symbols-rounded text-[24px]">filter_list</span>
                    </div>
                    <div>
                      <h2 className="text-lg font-bold text-foreground">Filtros</h2>
                      <p className="text-xs text-muted-foreground">Refine sua busca por itens e categorias</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-end">
                    <div className="md:col-span-2 space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Pesquisar Item</label>
                      <div className="relative group">
                        <span className="absolute left-4 top-1/2 transform -translate-y-1/2 material-symbols-rounded text-muted-foreground transition-colors group-focus-within:text-primary">search</span>
                        <Input
                          placeholder="Digite o nome do item..."
                          value={filtroDescricao}
                          onChange={(e) => setFiltroDescricao(e.target.value)}
                          className="h-12 pl-12 rounded-[18px] border-border/50 bg-muted/20 focus:bg-background transition-all"
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="text-xs font-black uppercase tracking-widest text-muted-foreground ml-1">Categoria</label>
                      <Select
                        value={selectedCategory}
                        onValueChange={setSelectedCategory}
                      >
                        <SelectTrigger className="h-12 rounded-[18px] border-border/50 bg-muted/20 focus:bg-background transition-all">
                          <SelectValue placeholder="Todas as categorias" />
                        </SelectTrigger>
                        <SelectContent className="rounded-2xl border-border/50">
                          <SelectItem value="all">Todas as categorias</SelectItem>
                          {categoriasAtivas.map((categoria) => (
                            <SelectItem key={categoria.id} value={categoria.nome}>
                              {categoria.nome}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>

                    <Button
                      variant="outline"
                      onClick={limparFiltros}
                      className="h-12 rounded-[18px] border-border/50 hover:bg-muted/50 transition-all font-semibold"
                    >
                      <span className="material-symbols-rounded text-[20px] mr-2">filter_alt_off</span>
                      Limpar
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Items Table/Cards */}
            <Card className="rounded-[32px] border-none shadow-premium bg-card overflow-hidden">
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-500 shadow-lg shadow-orange-500/5">
                      <span className="material-symbols-rounded text-[28px]">list_alt</span>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">
                        Lista de Itens
                      </h2>
                      <p className="text-sm text-muted-foreground">Total de {itemsFiltrados.length} itens encontrados</p>
                    </div>
                  </div>
                  <NovoItemMercadoModal
                    trigger={
                      <Button className="h-12 rounded-[18px] bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all gap-2 px-6 font-bold">
                        <span className="material-symbols-rounded text-[20px]">add</span>
                        Adicionar Item
                      </Button>
                    }
                  />
                </div>

                {/* Desktop Table */}
                <div className="hidden md:block">
                  <ScrollArea className="rounded-[24px] border border-border/50 h-[600px] bg-muted/5">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-none hover:bg-transparent">
                          <TableHead className="w-12 px-6">
                            <Checkbox />
                          </TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70">Categoria</TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70">Descrição</TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70 text-center">Unid.</TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70 text-center">Estoque</TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70">Status</TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70 text-right">Preço Est.</TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70 text-center">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {itemsFiltrados.map((item) => (
                          <TableRow key={item.id} className="border-b border-border/30 hover:bg-muted/30 transition-all group">
                            <TableCell className="px-6">
                              <Checkbox />
                            </TableCell>
                            <TableCell className="px-6">
                              <span className="px-2.5 py-1 rounded-lg bg-muted text-[10px] font-black uppercase tracking-wider text-muted-foreground border border-border/30">
                                {item.categorias_mercado?.nome || "Geral"}
                              </span>
                            </TableCell>
                            <TableCell className="px-6">
                              <span className="font-bold text-foreground block">{item.descricao}</span>
                            </TableCell>
                            <TableCell className="px-6 text-center font-semibold text-muted-foreground">{item.unidade_medida}</TableCell>
                            <TableCell className="px-6">
                              <div className="flex flex-col items-center gap-1">
                                <span className="font-black text-foreground">{item.quantidade_atual} / {item.quantidade_ideal}</span>
                                <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden">
                                  <div
                                    className={`h-full rounded-full ${getStatusColor(item.status).replace('text-', 'bg-')}`}
                                    style={{ width: `${Math.min((item.quantidade_atual / item.quantidade_ideal) * 100, 100)}%` }}
                                  />
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="px-6">
                              <span className={`text-[11px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${getStatusColor(item.status)} bg-opacity-10 border border-current border-opacity-20`}>
                                {item.status.replace("_", " ")}
                              </span>
                            </TableCell>
                            <TableCell className="px-6 text-right">
                              <span className="font-black text-primary">R$ {item.preco_atual.toFixed(2)}</span>
                            </TableCell>
                            <TableCell className="px-6">
                              <div className="flex items-center justify-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => abrirModalEdicao(item)}
                                  className="w-8 h-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                >
                                  <span className="material-symbols-rounded text-[18px]">edit</span>
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="w-8 h-8 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors"
                                    >
                                      <span className="material-symbols-rounded text-[18px]">delete_outline</span>
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="rounded-[32px] border-none shadow-premium bg-background">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle className="text-xl font-bold">Excluir Item</AlertDialogTitle>
                                      <AlertDialogDescription className="text-muted-foreground">
                                        Tem certeza que deseja excluir <span className="text-foreground font-bold">"{item.descricao}"</span>? Esta ação não pode ser desfeita.
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter className="gap-2">
                                      <AlertDialogCancel className="rounded-xl border-none bg-muted/50 font-semibold">Cancelar</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleExcluirItem(item.id)}
                                        className="rounded-xl bg-red-500 hover:bg-red-600 font-bold"
                                      >
                                        Excluir
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>

                {/* Mobile Cards */}
                <div className="grid grid-cols-1 gap-4 md:hidden">
                  {itemsFiltrados.map((item) => (
                    <Card key={item.id} className="p-5 rounded-[24px] border-border/10 shadow-sm bg-muted/5 transition-all active:scale-[0.98]">
                      <div className="flex items-start justify-between">
                        <div className="flex flex-col gap-1">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                            {item.categorias_mercado?.nome || "Geral"}
                          </span>
                          <h3 className="font-bold text-foreground text-lg leading-tight">
                            {item.descricao}
                          </h3>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => abrirModalEdicao(item)}
                            className="w-9 h-9 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                          >
                            <span className="material-symbols-rounded text-[20px]">edit</span>
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-9 h-9 rounded-xl text-muted-foreground hover:bg-red-500/10 hover:text-red-500 transition-colors"
                              >
                                <span className="material-symbols-rounded text-[20px]">delete_outline</span>
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="rounded-[32px] border-none shadow-premium bg-background">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="font-bold">Excluir Item</AlertDialogTitle>
                                <AlertDialogDescription className="text-muted-foreground text-sm">
                                  Tem certeza que deseja excluir <span className="font-bold text-foreground">"{item.descricao}"</span>?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="mt-4 gap-2">
                                <AlertDialogCancel className="rounded-xl border-none bg-muted/50 font-semibold">Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleExcluirItem(item.id)}
                                  className="rounded-xl bg-red-500 hover:bg-red-600 font-bold"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>

                      <div className="mt-6 grid grid-cols-2 gap-4">
                        <div className="p-3 bg-muted/20 rounded-2xl flex flex-col gap-1 border border-border/5">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Status</span>
                          <span className={`text-[11px] font-black uppercase tracking-wider ${getStatusColor(item.status)}`}>
                            {item.status.replace("_", " ")}
                          </span>
                        </div>
                        <div className="p-3 bg-muted/20 rounded-2xl flex flex-col gap-1 border border-border/5">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Preço Est.</span>
                          <span className="text-base font-black text-primary">
                            R$ {item.preco_atual.toFixed(2)}
                          </span>
                        </div>
                        <div className="p-3 bg-muted/20 rounded-2xl flex flex-col gap-1 border border-border/5">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Unidade</span>
                          <span className="text-sm font-bold text-foreground">{item.unidade_medida}</span>
                        </div>
                        <div className="p-3 bg-muted/20 rounded-2xl flex flex-col gap-1 border border-border/5">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Estoque</span>
                          <span className="text-sm font-black text-foreground">{item.quantidade_atual} / {item.quantidade_ideal}</span>
                        </div>
                      </div>

                      <div className="mt-4 w-full h-1.5 bg-muted rounded-full overflow-hidden">
                        <div
                          className={`h-full rounded-full ${getStatusColor(item.status).replace('text-', 'bg-')}`}
                          style={{ width: `${Math.min((item.quantidade_atual / item.quantidade_ideal) * 100, 100)}%` }}
                        />
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="categorias" className="space-y-6">
            <Card className="rounded-[32px] border-none shadow-premium bg-card overflow-hidden">
              <CardContent className="p-6 md:p-8">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/5">
                      <span className="material-symbols-rounded text-[28px]">category</span>
                    </div>
                    <div>
                      <h2 className="text-xl font-bold text-foreground">Categorias</h2>
                      <p className="text-sm text-muted-foreground">Gerencie as categorias de itens do mercado</p>
                    </div>
                  </div>
                  <div className="flex flex-col sm:flex-row gap-2">
                    <Button
                      onClick={handleImportarCategoriasPadrao}
                      variant="outline"
                      className="h-12 rounded-[18px] border-border/50 hover:bg-muted/50 transition-all font-semibold gap-2"
                    >
                      <span className="material-symbols-rounded text-[20px]">download</span>
                      Importar Padrão
                    </Button>
                    <NovaCategoriaModal
                      trigger={
                        <Button className="h-12 rounded-[18px] bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all gap-2 px-6 font-bold">
                          <span className="material-symbols-rounded text-[20px]">add</span>
                          Nova Categoria
                        </Button>
                      }
                    />
                  </div>
                </div>

                {/* Desktop Table - Categorias */}
                <div className="hidden md:block">
                  <ScrollArea className="rounded-[24px] border border-border/50 bg-muted/5">
                    <Table>
                      <TableHeader>
                        <TableRow className="border-none hover:bg-transparent">
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70">Nome</TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70">Descrição</TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70">Cor</TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70">Status</TableHead>
                          <TableHead className="px-6 text-[11px] font-black uppercase tracking-widest text-muted-foreground opacity-70 text-center">Ações</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {categoriasMercado.map((categoria) => (
                          <TableRow key={categoria.id} className="border-b border-border/30 hover:bg-muted/30 transition-all group">
                            <TableCell className="px-6 font-bold text-foreground">
                              {categoria.nome}
                            </TableCell>
                            <TableCell className="px-6 text-muted-foreground">{categoria.descricao}</TableCell>
                            <TableCell className="px-6">
                              <div className="flex items-center gap-2">
                                <div
                                  className="w-4 h-4 rounded-full shadow-sm border border-white/20"
                                  style={{ backgroundColor: categoria.cor }}
                                />
                                <span className="text-xs font-mono text-muted-foreground">
                                  {categoria.cor}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell className="px-6">
                              <span
                                className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full ${categoria.ativa
                                  ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                                  : "bg-muted text-muted-foreground border border-border/30"
                                  }`}
                              >
                                {categoria.ativa ? "Ativa" : "Inativa"}
                              </span>
                            </TableCell>
                            <TableCell className="px-6">
                              <div className="flex items-center justify-center gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  onClick={() => abrirModalEdicaoCategoria(categoria)}
                                  className="w-8 h-8 rounded-lg text-muted-foreground hover:text-primary hover:bg-primary/10 transition-colors"
                                >
                                  <span className="material-symbols-rounded text-[18px]">edit</span>
                                </Button>
                                <AlertDialog>
                                  <AlertDialogTrigger asChild>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="w-8 h-8 rounded-lg text-muted-foreground hover:text-red-500 hover:bg-red-500/10 transition-colors"
                                    >
                                      <span className="material-symbols-rounded text-[18px]">delete_outline</span>
                                    </Button>
                                  </AlertDialogTrigger>
                                  <AlertDialogContent className="rounded-[32px] border-none shadow-premium bg-background">
                                    <AlertDialogHeader>
                                      <AlertDialogTitle className="text-xl font-bold">Excluir Categoria</AlertDialogTitle>
                                      <AlertDialogDescription className="text-muted-foreground">
                                        Tem certeza que deseja excluir a categoria <span className="text-foreground font-bold">"{categoria.nome}"</span>?
                                      </AlertDialogDescription>
                                    </AlertDialogHeader>
                                    <AlertDialogFooter className="gap-2">
                                      <AlertDialogCancel className="rounded-xl border-none bg-muted/50 font-semibold">Cancelar</AlertDialogCancel>
                                      <AlertDialogAction
                                        onClick={() => handleExcluirCategoria(categoria.id)}
                                        className="rounded-xl bg-red-500 hover:bg-red-600 font-bold"
                                      >
                                        Excluir
                                      </AlertDialogAction>
                                    </AlertDialogFooter>
                                  </AlertDialogContent>
                                </AlertDialog>
                              </div>
                            </TableCell>
                          </TableRow>
                        ))}
                      </TableBody>
                    </Table>
                  </ScrollArea>
                </div>

                {/* Mobile Cards - Categorias */}
                <div className="grid grid-cols-1 gap-4 md:hidden">
                  {categoriasMercado.map((categoria) => (
                    <Card key={categoria.id} className="p-5 rounded-[24px] border-border/10 shadow-sm bg-muted/5">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-bold text-foreground text-lg">
                            {categoria.nome}
                          </h3>
                          <p className="text-sm text-muted-foreground">
                            {categoria.descricao}
                          </p>
                        </div>
                        <div className="flex gap-1">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => abrirModalEdicaoCategoria(categoria)}
                            className="w-9 h-9 rounded-xl text-muted-foreground hover:bg-primary/10 hover:text-primary transition-colors"
                          >
                            <span className="material-symbols-rounded text-[20px]">edit</span>
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button
                                variant="ghost"
                                size="icon"
                                className="w-9 h-9 rounded-xl text-muted-foreground hover:bg-red-500/10 hover:text-red-500 transition-colors"
                              >
                                <span className="material-symbols-rounded text-[20px]">delete_outline</span>
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent className="rounded-[32px] border-none shadow-premium bg-background">
                              <AlertDialogHeader>
                                <AlertDialogTitle className="font-bold">Excluir Categoria</AlertDialogTitle>
                                <AlertDialogDescription className="text-muted-foreground text-sm">
                                  Tem certeza que deseja excluir a categoria <span className="font-bold text-foreground">"{categoria.nome}"</span>?
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter className="mt-4 gap-2">
                                <AlertDialogCancel className="rounded-xl border-none bg-muted/50 font-semibold">Cancelar</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => handleExcluirCategoria(categoria.id)}
                                  className="rounded-xl bg-red-500 hover:bg-red-600 font-bold"
                                >
                                  Excluir
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                      <div className="mt-6 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div
                            className="w-4 h-4 rounded-full shadow-sm border border-white/20"
                            style={{ backgroundColor: categoria.cor }}
                          />
                          <span className="text-xs font-mono text-muted-foreground">
                            {categoria.cor}
                          </span>
                        </div>
                        <span
                          className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full ${categoria.ativa
                            ? "bg-emerald-500/10 text-emerald-500 border border-emerald-500/20"
                            : "bg-muted text-muted-foreground border border-border/30"
                            }`}
                        >
                          {categoria.ativa ? "Ativa" : "Inativa"}
                        </span>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Modais */}
        <EditarItemMercadoModal
          item={itemParaEditar}
          open={modalEditarAberto}
          onOpenChange={setModalEditarAberto}
          onEditarItem={handleEditarItem}
        />

        <EditarCategoriaModal
          categoria={categoriaParaEditar}
          open={modalEditarCategoriaAberto}
          onOpenChange={setModalEditarCategoriaAberto}
        />

        <EditarOrcamentoModal
          open={modalOrcamentoAberto}
          onOpenChange={setModalOrcamentoAberto}
          orcamentoAtual={orcamentoMensal}
          estimativaAtual={
            estimativaGastos > 0
              ? estimativaGastos
              : dadosOrcamento.gastosItensLista
          }
          categoriaAtual={categoriaOrcamento}
          onSalvarOrcamento={handleSalvarOrcamento}
        />
      </div>
    </DashboardLayout >
  );
};

export default Mercado;
