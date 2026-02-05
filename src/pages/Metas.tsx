import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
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
import { NovaMetaModal } from "@/components/NovaMetaModal";
import { EditarMetaModal } from "@/components/EditarMetaModal";
import {
  Plus,
  Target,
  TrendingUp,
  Calendar,
  DollarSign,
  Search,
  Filter,
  Edit,
  Trash2,
  CheckCircle,
  Clock,
  AlertCircle,
  Tag,
  Download,
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMetas } from "@/hooks/useMetas";
import { useCategoriasMetas } from "@/hooks/useCategoriasMetas";

// Interface para compatibilidade com componentes existentes
interface MetaForm {
  titulo: string;
  tipo: "economia" | "receita" | "despesa" | "investimento";
  valor_alvo: number;
  valor_atual: number;
  data_inicio: string;
  data_limite: string;
  status: "ativa" | "concluida" | "pausada" | "vencida";
  categoria_meta_id?: string;
  descricao?: string;
}

// Função para formatar a data para exibição (DD/MM/YYYY)
const formatDateForDisplay = (dateString: string) => {
  if (!dateString) return "";
  const date = new Date(dateString + "T12:00:00");
  const day = String(date.getDate()).padStart(2, "0");
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
};

const Metas = () => {
  const { toast } = useToast();
  const { metas, createMeta, updateMeta, deleteMeta } = useMetas();
  const {
    categoriasMetas,
    createCategoriaMeta,
    updateCategoriaMeta,
    deleteCategoriaMeta,
  } = useCategoriasMetas();

  const [filtroStatus, setFiltroStatus] = useState("todas");
  const [filtroTipo, setFiltroTipo] = useState("todos");
  const [busca, setBusca] = useState("");
  const [metaParaEditar, setMetaParaEditar] = useState<any>(null);
  const [modalEditarAberto, setModalEditarAberto] = useState(false);
  const [abaAtiva, setAbaAtiva] = useState("lista");

  // Estados para categorias
  const [novaCategoriaNome, setNovaCategoriaNome] = useState("");
  const [novaCategoriaCor, setNovaCategoriaCor] = useState("#10B981");
  const [novaCategoriaDescricao, setNovaCategoriaDescricao] = useState("");

  const adicionarMeta = async (novaMeta: any) => {
    await createMeta(novaMeta);
  };

  const editarMeta = async (metaEditada: any) => {
    await updateMeta(metaEditada.id, metaEditada);
  };

  const excluirMeta = async (id: string) => {
    await deleteMeta(id);
  };

  const abrirModalEdicao = (meta: any) => {
    setMetaParaEditar(meta);
    setModalEditarAberto(true);
  };

  const limparFiltros = () => {
    setFiltroStatus("todas");
    setFiltroTipo("todos");
    setBusca("");
  };

  // Funções para categorias
  const adicionarCategoriaMeta = async () => {
    if (!novaCategoriaNome.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, informe o nome da categoria.",
        variant: "destructive",
      });
      return;
    }

    await createCategoriaMeta({
      nome: novaCategoriaNome,
      cor: novaCategoriaCor,
      descricao: novaCategoriaDescricao,
      ativa: true,
    });

    setNovaCategoriaNome("");
    setNovaCategoriaCor("#10B981");
    setNovaCategoriaDescricao("");
  };

  const cancelarAdicionarCategoria = () => {
    setNovaCategoriaNome("");
    setNovaCategoriaCor("#10B981");
    setNovaCategoriaDescricao("");
    setAbaAtiva("lista"); // Switch back to lista tab
  };

  const toggleCategoriaMeta = async (id: string) => {
    const categoria = categoriasMetas.find((c) => c.id === id);
    if (categoria) {
      await updateCategoriaMeta(id, { ativa: !categoria.ativa });
    }
  };

  const excluirCategoriaMeta = async (id: string) => {
    await deleteCategoriaMeta(id);
  };

  const handleImportarCategoriasPadrao = async () => {
    type CategoriaMetaPadrao = { nome: string; cor: string; descricao: string };
    const categoriasPadrao: CategoriaMetaPadrao[] = [
      { nome: 'Emergência', cor: '#EF4444', descricao: 'Reserva para emergências e imprevistos' },
      { nome: 'Viagem', cor: '#3B82F6', descricao: 'Economias para viagens e férias' },
      { nome: 'Investimentos', cor: '#10B981', descricao: 'Aportes em investimentos' },
      { nome: 'Casa Própria', cor: '#F59E0B', descricao: 'Economia para compra da casa própria' },
      { nome: 'Educação', cor: '#8B5CF6', descricao: 'Investimento em cursos e formação' },
    ];

    try {
      for (const categoria of categoriasPadrao) {
        await createCategoriaMeta({ ...categoria, ativa: true });
      }
      toast({
        title: "Sucesso!",
        description: "Categorias de metas padrão importadas com sucesso.",
      });
    } catch (error) {
      console.error("Erro ao importar categorias de metas padrão:", error);
      toast({
        title: "Erro",
        description: "Não foi possível importar as categorias de metas padrão. Tente novamente.",
        variant: "destructive",
      });
    }
  };

  const metasFiltradas = metas.filter((meta) => {
    const matchStatus =
      filtroStatus === "todas" || meta.status === filtroStatus;
    const matchTipo = filtroTipo === "todos" || meta.tipo === filtroTipo;
    const matchBusca =
      meta.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      (meta.categorias_metas?.nome || "")
        .toLowerCase()
        .includes(busca.toLowerCase());

    return matchStatus && matchTipo && matchBusca;
  });

  const calcularProgresso = (valorAtual: number, valorAlvo: number) => {
    return Math.min((valorAtual / valorAlvo) * 100, 100);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "ativa":
        return "bg-blue-500";
      case "concluida":
        return "bg-green-500";
      case "pausada":
        return "bg-yellow-500";
      case "vencida":
        return "bg-red-500";
      default:
        return "bg-gray-500";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "ativa":
        return <Clock className="w-4 h-4" />;
      case "concluida":
        return <CheckCircle className="w-4 h-4" />;
      case "pausada":
        return <AlertCircle className="w-4 h-4" />;
      case "vencida":
        return <AlertCircle className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getTipoColor = (tipo: string) => {
    switch (tipo) {
      case "economia":
        return "bg-green-100 text-green-800";
      case "receita":
        return "bg-blue-100 text-blue-800";
      case "despesa":
        return "bg-red-100 text-red-800";
      case "investimento":
        return "bg-purple-100 text-purple-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  // Estatísticas
  const totalMetas = metas.length;
  const metasAtivas = metas.filter((m) => m.status === "ativa").length;
  const metasConcluidas = metas.filter((m) => m.status === "concluida").length;
  const progressoMedio =
    totalMetas > 0
      ? metas.reduce(
        (acc, meta) =>
          acc + calcularProgresso(meta.valor_atual, meta.valor_alvo),
        0
      ) / totalMetas
      : 0;

  // Cores da paleta específica
  const cores = [
    "#10B981", // verde
    "#3B82F6", // azul
    "#8B5CF6", // roxo
    "#EF4444", // vermelho
    "#F59E0B", // laranja
    "#6B7280", // cinza
    "#EC4899", // rosa
    "#14B8A6", // teal
    "#F97316", // laranja escuro
    "#84CC16", // verde lima
  ];

  return (
    <DashboardLayout>
      <div className="p-4 md:p-8 space-y-8 max-w-7xl mx-auto pb-24">
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6 mb-8">
          <div className="space-y-1">
            <h1 className="text-4xl font-black tracking-tight text-slate-900 dark:text-white">
              Metas <span className="text-primary italic">Financeiras</span>
            </h1>
            <p className="text-slate-500 dark:text-slate-400 font-medium text-lg">
              Defina e acompanhe seus objetivos financeiros de curto, médio e longo prazo.
            </p>
          </div>
          <NovaMetaModal
            onAdicionarMeta={adicionarMeta}
            categoriasMetas={categoriasMetas.filter((c) => c.ativa) as any}
          />
        </div>

        {/* Estatísticas */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
              <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                Total de Metas
              </CardTitle>
              <div className="w-10 h-10 rounded-2xl bg-slate-100 dark:bg-white/5 flex items-center justify-center text-slate-500 group-hover:bg-primary group-hover:text-white transition-all duration-300">
                <span className="material-symbols-rounded text-[22px]">target</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <div className="text-3xl font-black text-slate-900 dark:text-white tracking-tighter">{totalMetas}</div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">Objetivos cadastrados</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
              <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                Metas Ativas
              </CardTitle>
              <div className="w-10 h-10 rounded-2xl bg-blue-500/10 flex items-center justify-center text-blue-500 group-hover:bg-blue-500 group-hover:text-white transition-all duration-300 shadow-lg shadow-blue-500/10">
                <span className="material-symbols-rounded text-[22px]">pending_actions</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <div className="text-3xl font-black text-blue-500 tracking-tighter">
                {metasAtivas}
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">Em andamento</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
              <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">Concluídas</CardTitle>
              <div className="w-10 h-10 rounded-2xl bg-emerald-500/10 flex items-center justify-center text-emerald-500 group-hover:bg-emerald-500 group-hover:text-white transition-all duration-300 shadow-lg shadow-emerald-500/10">
                <span className="material-symbols-rounded text-[22px]">task_alt</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <div className="text-3xl font-black text-emerald-500 tracking-tighter">
                {metasConcluidas}
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">Objetivos atingidos</p>
            </CardContent>
          </Card>

          <Card className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden group hover:scale-[1.02] transition-all duration-300">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-6">
              <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground">
                Progresso Médio
              </CardTitle>
              <div className="w-10 h-10 rounded-2xl bg-orange-500/10 flex items-center justify-center text-orange-500 group-hover:bg-orange-500 group-hover:text-white transition-all duration-300 shadow-lg shadow-orange-500/10">
                <span className="material-symbols-rounded text-[22px]">trending_up</span>
              </div>
            </CardHeader>
            <CardContent className="p-6 pt-0">
              <div className="text-3xl font-black text-orange-500 tracking-tighter">
                {progressoMedio.toFixed(1)}%
              </div>
              <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-2">Média global</p>
            </CardContent>
          </Card>
        </div>

        {/* Filtros */}
        <Card className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden mb-8">
          <CardHeader className="border-b border-slate-100 dark:border-white/5 p-6 bg-slate-50/50 dark:bg-white/5">
            <div className="flex items-center space-x-2">
              <span className="material-symbols-rounded text-primary font-variation-fill">tune</span>
              <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-800 dark:text-slate-200">Refinar Busca</CardTitle>
            </div>
          </CardHeader>
          <CardContent className="p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end">
              <div className="lg:col-span-12 space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Palavra-chave</Label>
                <div className="relative group">
                  <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-primary transition-colors">search</span>
                  <Input
                    placeholder="Filtrar por nome do objetivo ou categoria..."
                    value={busca}
                    onChange={(e) => setBusca(e.target.value)}
                    className="h-12 pl-12 bg-slate-50 dark:bg-white/5 border-none rounded-2xl focus-visible:ring-primary/20 text-sm font-bold shadow-inner"
                  />
                </div>
              </div>

              <div className="lg:col-span-4 space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Status da Meta</Label>
                <div className="relative">
                  <select
                    title="Filtrar por status"
                    value={filtroStatus}
                    onChange={(e) => setFiltroStatus(e.target.value)}
                    className="w-full h-12 pl-4 pr-10 bg-slate-50 dark:bg-white/5 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none text-xs font-black uppercase tracking-widest shadow-inner appearance-none"
                  >
                    <option value="todas">Todos os Status</option>
                    <option value="ativa">Ativas</option>
                    <option value="concluida">Concluídas</option>
                    <option value="pausada">Pausadas</option>
                    <option value="vencida">Vencidas</option>
                  </select>
                  <span className="material-symbols-rounded absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</span>
                </div>
              </div>

              <div className="lg:col-span-4 space-y-2">
                <Label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Tipo de Meta</Label>
                <div className="relative">
                  <select
                    title="Filtrar por tipo"
                    value={filtroTipo}
                    onChange={(e) => setFiltroTipo(e.target.value)}
                    className="w-full h-12 pl-4 pr-10 bg-slate-50 dark:bg-white/5 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none text-xs font-black uppercase tracking-widest shadow-inner appearance-none"
                  >
                    <option value="todos">Todos os Tipos</option>
                    <option value="economia">Economia</option>
                    <option value="receita">Receita</option>
                    <option value="despesa">Despesa</option>
                    <option value="investimento">Investimento</option>
                  </select>
                  <span className="material-symbols-rounded absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none">expand_more</span>
                </div>
              </div>

              <div className="lg:col-span-4">
                <Button
                  variant="ghost"
                  onClick={limparFiltros}
                  className="w-full h-12 rounded-2xl font-black text-[10px] uppercase tracking-widest text-slate-500 hover:bg-slate-100 dark:hover:bg-white/5 transition-all"
                >
                  <span className="material-symbols-rounded mr-2 text-lg">filter_list_off</span>
                  Limpar Todos
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Tabs */}
        <Tabs
          value={abaAtiva}
          onValueChange={setAbaAtiva}
          className="space-y-8"
        >
          <div className="flex justify-center md:justify-start">
            <TabsList className="bg-slate-100 dark:bg-white/5 p-1 rounded-[24px] inline-flex">
              <TabsTrigger
                value="lista"
                className="rounded-[20px] px-8 py-3 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-primary data-[state=active]:shadow-lg font-black text-[11px] uppercase tracking-widest transition-all duration-300"
              >
                <span className="material-symbols-rounded mr-2 text-lg">list_alt</span>
                Lista Completa
              </TabsTrigger>
              <TabsTrigger
                value="progresso"
                className="rounded-[20px] px-8 py-3 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-primary data-[state=active]:shadow-lg font-black text-[11px] uppercase tracking-widest transition-all duration-300"
              >
                <span className="material-symbols-rounded mr-2 text-lg">donut_large</span>
                Visão de Progresso
              </TabsTrigger>
              <TabsTrigger
                value="categorias"
                className="rounded-[20px] px-8 py-3 data-[state=active]:bg-white dark:data-[state=active]:bg-slate-900 data-[state=active]:text-primary data-[state=active]:shadow-lg font-black text-[11px] uppercase tracking-widest transition-all duration-300"
              >
                <span className="material-symbols-rounded mr-2 text-lg">category</span>
                Gerenciar Categorias
              </TabsTrigger>
            </TabsList>
          </div>

          <TabsContent value="lista" className="animate-in fade-in-50 duration-500 outline-none">
            <Card className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden">
              <CardHeader className="border-b border-slate-100 dark:border-white/5 p-8 bg-slate-50/50 dark:bg-white/5">
                <div className="flex items-center justify-between">
                  <div className="space-y-1">
                    <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-800 dark:text-slate-200">Objetivos Financeiros</CardTitle>
                    <CardDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total de {metasFiltradas.length} metas encontradas</CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {/* Versão Desktop da Tabela */}
                <div className="hidden md:block">
                  <Table>
                    <TableHeader className="bg-slate-50/50 dark:bg-white/5">
                      <TableRow className="hover:bg-transparent border-slate-100 dark:border-white/5">
                        <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500 px-8 py-5">Meta</TableHead>
                        <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">Tipo</TableHead>
                        <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500 w-[300px]">Progresso</TableHead>
                        <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">Status</TableHead>
                        <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500">Prazo</TableHead>
                        <TableHead className="font-black text-[10px] uppercase tracking-widest text-slate-500 text-right px-8">Ações</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {metasFiltradas.map((meta) => (
                        <TableRow key={meta.id} className="hover:bg-slate-50/50 dark:hover:bg-white/5 transition-colors border-slate-100 dark:border-white/5 group">
                          <TableCell className="px-8 py-5">
                            <div>
                              <div className="text-sm font-black text-slate-900 dark:text-white group-hover:text-primary transition-colors">{meta.titulo}</div>
                              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">
                                {meta.categorias_metas?.nome || "Sem categoria"}
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge className={`${getTipoColor(meta.tipo)} border-none rounded-lg px-2 py-1 text-[9px] font-black uppercase tracking-widest shadow-sm`}>
                              {meta.tipo}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-3">
                              <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                                <span className="text-emerald-500">R$ {meta.valor_atual.toLocaleString()}</span>
                                <span className="text-slate-400">R$ {meta.valor_alvo.toLocaleString()}</span>
                              </div>
                              <div className="relative h-2 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden">
                                <Progress
                                  className="h-full bg-primary transition-all duration-500"
                                  value={calcularProgresso(
                                    meta.valor_atual,
                                    meta.valor_alvo
                                  )}
                                />
                              </div>
                              <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-right">
                                {calcularProgresso(
                                  meta.valor_atual,
                                  meta.valor_alvo
                                ).toFixed(1)}
                                % CONCLUÍDO
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl ${getStatusColor(meta.status)} bg-opacity-10 shadow-sm`}>
                              <span className={`material-symbols-rounded text-lg ${getStatusColor(meta.status).replace('bg-', 'text-')}`}>
                                {meta.status === 'concluida' ? 'check_circle' : meta.status === 'ativa' ? 'trending_up' : meta.status === 'pausada' ? 'pause_circle' : 'error'}
                              </span>
                              <span className={`text-[10px] font-black uppercase tracking-widest ${getStatusColor(meta.status).replace('bg-', 'text-')}`}>{meta.status}</span>
                            </div>
                          </TableCell>
                          <TableCell className="text-sm font-bold text-slate-600 dark:text-slate-400">
                            {formatDateForDisplay(meta.data_limite)}
                          </TableCell>
                          <TableCell className="px-8 text-right">
                            <div className="flex justify-end space-x-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => abrirModalEdicao(meta)}
                                className="h-9 w-9 rounded-xl text-blue-500 hover:text-white hover:bg-blue-500 transition-all duration-300"
                              >
                                <span className="material-symbols-rounded text-[20px]">edit_square</span>
                              </Button>
                              <AlertDialog>
                                <AlertDialogTrigger asChild>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="h-9 w-9 rounded-xl text-rose-500 hover:text-white hover:bg-rose-500 transition-all duration-300"
                                  >
                                    <span className="material-symbols-rounded text-[20px]">delete</span>
                                  </Button>
                                </AlertDialogTrigger>
                                <AlertDialogContent className="rounded-[32px] border-none shadow-2xl bg-white dark:bg-slate-900">
                                  <AlertDialogHeader>
                                    <AlertDialogTitle className="text-2xl font-black tracking-tight">Excluir Meta</AlertDialogTitle>
                                    <AlertDialogDescription className="text-slate-500 dark:text-slate-400 font-medium italic text-lg">
                                      Tem certeza que deseja remover o objetivo <span className="text-rose-500 font-bold">"{meta.titulo}"</span>? Esta operação não poderá ser revertida.
                                    </AlertDialogDescription>
                                  </AlertDialogHeader>
                                  <AlertDialogFooter className="mt-8 gap-3">
                                    <AlertDialogCancel className="h-12 rounded-2xl font-black text-[11px] uppercase tracking-widest border-slate-200">Manter Meta</AlertDialogCancel>
                                    <AlertDialogAction
                                      onClick={() => excluirMeta(meta.id)}
                                      className="h-12 rounded-2xl font-black text-[11px] uppercase tracking-widest bg-rose-500 hover:bg-rose-600 shadow-lg shadow-rose-500/20"
                                    >
                                      Sim, Excluir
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
                </div>

                {/* Versão Mobile - Cards */}
                <div className="md:hidden p-4 space-y-4">
                  {metasFiltradas.map((meta) => (
                    <Card key={meta.id} className="border-none shadow-premium bg-slate-50/50 dark:bg-white/5 rounded-[32px] overflow-hidden p-6 group">
                      <div className="space-y-5">
                        <div className="flex items-center justify-between">
                          <div>
                            <h3 className="text-sm font-black text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                              {meta.titulo}
                            </h3>
                            <p className="text-[10px] font-black uppercase tracking-widest text-slate-400 mt-1">
                              {meta.categorias_metas?.nome || "Sem categoria"}
                            </p>
                          </div>
                          <Badge className={`${getTipoColor(meta.tipo)} border-none rounded-lg px-2 py-1 text-[9px] font-black uppercase tracking-widest`}>
                            {meta.tipo}
                          </Badge>
                        </div>

                        <div className="space-y-3">
                          <div className="flex justify-between text-[10px] font-black uppercase tracking-widest">
                            <span className="text-emerald-500">R$ {meta.valor_atual.toLocaleString()}</span>
                            <span className="text-slate-400">R$ {meta.valor_alvo.toLocaleString()}</span>
                          </div>
                          <Progress
                            className="h-2 bg-slate-200 dark:bg-slate-700"
                            value={calcularProgresso(
                              meta.valor_atual,
                              meta.valor_alvo
                            )}
                          />
                          <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 text-center">
                            {calcularProgresso(
                              meta.valor_atual,
                              meta.valor_alvo
                            ).toFixed(1)}
                            % CONCLUÍDO
                          </div>
                        </div>

                        <div className="flex items-center justify-between pt-5 border-t border-slate-100 dark:border-white/5">
                          <div className="space-y-2">
                            <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl ${getStatusColor(meta.status)} bg-opacity-10 shadow-sm`}>
                              <span className={`material-symbols-rounded text-lg ${getStatusColor(meta.status).replace('bg-', 'text-')}`}>
                                {meta.status === 'concluida' ? 'check_circle' : meta.status === 'ativa' ? 'trending_up' : meta.status === 'pausada' ? 'pause_circle' : 'error'}
                              </span>
                              <span className={`text-[10px] font-black uppercase tracking-widest ${getStatusColor(meta.status).replace('bg-', 'text-')}`}>{meta.status}</span>
                            </div>
                            <div className="text-[10px] font-black uppercase tracking-widest text-slate-400 flex items-center">
                              <span className="material-symbols-rounded text-sm mr-1">calendar_today</span>
                              Prazo: {formatDateForDisplay(meta.data_limite)}
                            </div>
                          </div>
                          <div className="flex space-x-2">
                            <Button
                              variant="ghost"
                              size="icon"
                              onClick={() => abrirModalEdicao(meta)}
                              className="h-10 w-10 rounded-2xl text-blue-500 bg-white dark:bg-slate-900 shadow-sm"
                            >
                              <span className="material-symbols-rounded text-[20px]">edit_square</span>
                            </Button>
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-10 w-10 rounded-2xl text-rose-500 bg-white dark:bg-slate-900 shadow-sm"
                                >
                                  <span className="material-symbols-rounded text-[20px]">delete</span>
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="rounded-[32px] border-none shadow-2xl bg-white dark:bg-slate-900 mx-4">
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="text-xl font-black">Excluir Meta</AlertDialogTitle>
                                  <AlertDialogDescription className="text-slate-500 font-medium italic">
                                    Remover <span className="text-rose-500 font-bold">{meta.titulo}</span>?
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter className="mt-6 gap-2">
                                  <AlertDialogCancel className="rounded-2xl font-black text-[10px] uppercase tracking-widest">Não</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => excluirMeta(meta.id)}
                                    className="rounded-2xl font-black text-[10px] uppercase tracking-widest bg-rose-500 shadow-lg shadow-rose-500/20"
                                  >
                                    Sim
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="progresso" className="animate-in slide-in-from-bottom-4 duration-500 outline-none">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {metasFiltradas.map((meta) => (
                <Card key={meta.id} className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden group hover:scale-[1.01] transition-all duration-300">
                  <div className="absolute top-0 left-0 w-1.5 h-full bg-primary" />
                  <CardHeader className="p-8 pb-4">
                    <div className="flex justify-between items-start">
                      <div className="space-y-1">
                        <CardTitle className="text-xl font-black text-slate-900 dark:text-white tracking-tight group-hover:text-primary transition-colors">
                          {meta.titulo}
                        </CardTitle>
                        <CardDescription className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                          <span className="material-symbols-rounded text-sm align-middle mr-1">folder_open</span>
                          {meta.categorias_metas?.nome || "Sem categoria"}
                        </CardDescription>
                      </div>
                      <Badge className={`${getTipoColor(meta.tipo)} border-none rounded-lg px-2 py-1 text-[9px] font-black uppercase tracking-widest shadow-sm`}>
                        {meta.tipo}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="p-8 pt-0">
                    <div className="space-y-6">
                      <div className="flex justify-between items-end">
                        <div className="space-y-1">
                          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Status Atual</p>
                          <div className={`inline-flex items-center space-x-2 px-3 py-1.5 rounded-xl ${getStatusColor(meta.status)} bg-opacity-10`}>
                            <span className={`material-symbols-rounded text-lg ${getStatusColor(meta.status).replace('bg-', 'text-')}`}>
                              {meta.status === 'concluida' ? 'check_circle' : meta.status === 'ativa' ? 'trending_up' : meta.status === 'pausada' ? 'pause_circle' : 'error'}
                            </span>
                            <span className={`text-[10px] font-black uppercase tracking-widest ${getStatusColor(meta.status).replace('bg-', 'text-')}`}>{meta.status}</span>
                          </div>
                        </div>
                        <div className="text-right">
                          <span className="text-3xl font-black text-primary tracking-tighter">
                            {calcularProgresso(
                              meta.valor_atual,
                              meta.valor_alvo
                            ).toFixed(1)}
                            %
                          </span>
                        </div>
                      </div>

                      <div className="space-y-3">
                        <div className="relative h-3 w-full bg-slate-100 dark:bg-white/5 rounded-full overflow-hidden shadow-inner">
                          <Progress
                            className="h-full bg-primary transition-all duration-700"
                            value={calcularProgresso(
                              meta.valor_atual,
                              meta.valor_alvo
                            )}
                          />
                        </div>
                        <div className="flex justify-between text-[11px] font-black uppercase tracking-widest">
                          <div className="flex flex-col">
                            <span className="text-slate-400 mb-0.5">Acumulado</span>
                            <span className="text-emerald-500 text-sm">R$ {meta.valor_atual.toLocaleString()}</span>
                          </div>
                          <div className="flex flex-col text-right">
                            <span className="text-slate-400 mb-0.5">Objetivo</span>
                            <span className="text-slate-700 dark:text-slate-200 text-sm">R$ {meta.valor_alvo.toLocaleString()}</span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between p-4 bg-slate-50 dark:bg-white/5 rounded-2xl border border-slate-100 dark:border-white/5 shadow-inner">
                        <div className="flex items-center">
                          <span className="material-symbols-rounded text-slate-400 mr-2 text-[20px]">calendar_today</span>
                          <span className="text-[10px] font-black uppercase tracking-widest text-slate-500">Prazo Estimado</span>
                        </div>
                        <span className="text-xs font-black text-slate-700 dark:text-slate-200 uppercase tracking-wider">{formatDateForDisplay(meta.data_limite)}</span>
                      </div>

                      {meta.descricao && (
                        <div className="relative p-6 mt-4">
                          <span className="material-symbols-rounded absolute top-0 left-0 text-primary/10 text-4xl -translate-x-2 -translate-y-2 select-none">format_quote</span>
                          <p className="text-sm text-slate-500 dark:text-slate-400 font-medium italic leading-relaxed relative z-10">
                            {meta.descricao}
                          </p>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="categorias" className="animate-in slide-in-from-right-4 duration-500 outline-none">
            <div className="space-y-8">
              {/* Estatatísticas de Categorias */}
              <div className="flex flex-col md:flex-row justify-between items-center gap-6">
                <div className="bg-slate-50 dark:bg-white/5 p-6 rounded-[32px] border border-slate-100 dark:border-white/5 flex items-center space-x-6 w-full md:w-auto shadow-inner">
                  <div className="w-12 h-12 rounded-2xl bg-primary/10 flex items-center justify-center text-primary shadow-lg shadow-primary/10">
                    <span className="material-symbols-rounded text-[28px]">box_edit</span>
                  </div>
                  <div>
                    <h3 className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-500">Categorias de Metas</h3>
                    <p className="text-2xl font-black text-slate-900 dark:text-white tracking-tighter">{categoriasMetas.length} <span className="text-sm font-medium text-slate-400 ml-1 italic tracking-widest uppercase">Cadastradas</span></p>
                  </div>
                </div>

                <Button
                  variant="outline"
                  onClick={handleImportarCategoriasPadrao}
                  className="h-14 px-8 rounded-2xl border-2 border-slate-100 hover:border-primary hover:bg-primary/5 hover:text-primary font-black text-[11px] uppercase tracking-[0.2em] transition-all duration-300 w-full md:w-auto group"
                >
                  <span className="material-symbols-rounded mr-2 group-hover:rotate-180 transition-transform duration-500">auto_fix</span>
                  Importar Padrões
                </Button>
              </div>

              {/* Formulário para nova categoria */}
              <Card className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden">
                <CardHeader className="border-b border-slate-100 dark:border-white/5 p-8 bg-slate-50/5 dark:bg-white/5">
                  <div className="flex items-center space-x-2">
                    <span className="material-symbols-rounded text-primary font-variation-fill">add_circle</span>
                    <CardTitle className="text-[11px] font-black uppercase tracking-[0.2em] text-slate-800 dark:text-slate-200">Adicionar Nova Categoria</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-end">
                    <div className="lg:col-span-4 space-y-2">
                      <Label htmlFor="categoriaNome" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Nome da Categoria *</Label>
                      <div className="relative">
                        <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">label</span>
                        <Input
                          id="categoriaNome"
                          placeholder="Ex: Reserva, Viagem..."
                          value={novaCategoriaNome}
                          onChange={(e) => setNovaCategoriaNome(e.target.value)}
                          className="h-12 pl-12 bg-slate-50 dark:bg-white/5 border-none rounded-2xl focus-visible:ring-primary/20 text-sm font-bold shadow-inner"
                        />
                      </div>
                    </div>

                    <div className="lg:col-span-4 space-y-2">
                      <Label htmlFor="categoriaCor" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Identificação Visual (Cor)</Label>
                      <div className="flex items-center space-x-3 bg-slate-50 dark:bg-white/5 p-2 rounded-2xl border border-slate-100 dark:border-white/5 shadow-inner">
                        <div className="relative">
                          <input
                            id="categoriaCor"
                            type="color"
                            title="Selecionar cor personalizada"
                            value={novaCategoriaCor}
                            onChange={(e) => setNovaCategoriaCor(e.target.value)}
                            className="w-10 h-10 border-none rounded-xl cursor-pointer bg-transparent"
                          />
                          <div
                            className="absolute inset-0 pointer-events-none rounded-xl border-2 border-white dark:border-slate-800 shadow-sm"
                            style={{ backgroundColor: novaCategoriaCor }}
                          />
                        </div>
                        <div className="flex flex-wrap gap-1.5 flex-1 p-1">
                          {cores.slice(0, 10).map((cor) => (
                            <button
                              key={cor}
                              type="button"
                              title={`Selecionar cor ${cor}`}
                              onClick={() => setNovaCategoriaCor(cor)}
                              className="w-5 h-5 rounded-lg border border-white dark:border-slate-800 hover:scale-125 transition-transform shadow-sm"
                              style={{ backgroundColor: cor }}
                            />
                          ))}
                        </div>
                      </div>
                    </div>

                    <div className="lg:col-span-4 space-y-2">
                      <Label htmlFor="categoriaDescricao" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground ml-1">Descrição Breve</Label>
                      <div className="relative">
                        <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-slate-400">notes</span>
                        <Input
                          id="categoriaDescricao"
                          placeholder="Para o que é esta meta?"
                          value={novaCategoriaDescricao}
                          onChange={(e) =>
                            setNovaCategoriaDescricao(e.target.value)
                          }
                          className="h-12 pl-12 bg-slate-50 dark:bg-white/5 border-none rounded-2xl focus-visible:ring-primary/20 text-sm font-bold shadow-inner"
                        />
                      </div>
                    </div>

                    <div className="lg:col-span-12 flex flex-col sm:flex-row gap-4 mt-4">
                      <Button
                        onClick={adicionarCategoriaMeta}
                        className="h-14 px-10 rounded-2xl bg-primary hover:bg-primary/90 text-white font-black text-[11px] uppercase tracking-[0.2em] shadow-lg shadow-primary/20 flex-1 transition-all duration-300"
                      >
                        <span className="material-symbols-rounded mr-2">save</span>
                        Confirmar Nova Categoria
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={cancelarAdicionarCategoria}
                        className="h-14 px-10 rounded-2xl font-black text-[11px] uppercase tracking-[0.2em] text-slate-500 hover:bg-slate-100 transition-all duration-300"
                      >
                        Descartar
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Lista de categorias */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                {categoriasMetas.map((categoria) => (
                  <Card key={categoria.id} className="border-none shadow-premium bg-white dark:bg-slate-900/50 rounded-[32px] overflow-hidden group">
                    <div className="h-2 w-full" style={{ backgroundColor: categoria.cor }} />
                    <CardHeader className="p-6">
                      <div className="flex justify-between items-start">
                        <CardTitle className="text-base font-black text-slate-900 dark:text-white group-hover:text-primary transition-colors">
                          {categoria.nome}
                        </CardTitle>
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center text-white shadow-lg"
                          style={{ backgroundColor: categoria.cor }}
                        >
                          <span className="material-symbols-rounded">category</span>
                        </div>
                      </div>
                      {categoria.descricao && (
                        <CardDescription className="text-xs font-medium text-slate-500 mt-2 line-clamp-2 italic">
                          "{categoria.descricao}"
                        </CardDescription>
                      )}
                    </CardHeader>
                    <CardContent className="p-6 pt-0 flex justify-between items-center border-t border-slate-50 dark:border-white/5 pt-4">
                      <div className="flex items-center">
                        <div className={`w-2 h-2 rounded-full mr-2 ${categoria.ativa ? 'bg-emerald-500 animate-pulse' : 'bg-slate-300'}`} />
                        <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">{categoria.ativa ? 'Ativa' : 'Inativa'}</span>
                      </div>
                      <div className="flex space-x-1">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => toggleCategoriaMeta(categoria.id)}
                          className={`h-9 w-9 rounded-xl ${categoria.ativa ? 'text-amber-500 hover:bg-amber-50' : 'text-emerald-500 hover:bg-emerald-50'}`}
                        >
                          <span className="material-symbols-rounded text-[20px]">{categoria.ativa ? 'pause' : 'play_arrow'}</span>
                        </Button>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button
                              variant="ghost"
                              size="icon"
                              className="h-9 w-9 rounded-xl text-rose-500 hover:bg-rose-50"
                            >
                              <span className="material-symbols-rounded text-[20px]">delete</span>
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent className="rounded-[32px] border-none shadow-2xl bg-white dark:bg-slate-900 mx-4">
                            <AlertDialogHeader>
                              <AlertDialogTitle className="text-xl font-black">Remover Categoria</AlertDialogTitle>
                              <AlertDialogDescription className="text-slate-500 font-medium italic">
                                Excluir <span className="text-rose-500 font-bold">{categoria.nome}</span>? Metas usando esta categoria não serão excluídas, mas ficarão sem categoria.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter className="mt-6 gap-2">
                              <AlertDialogCancel className="rounded-2xl font-black text-[10px] uppercase tracking-widest border-slate-200">Não</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => excluirCategoriaMeta(categoria.id)}
                                className="rounded-2xl font-black text-[10px] uppercase tracking-widest bg-rose-500 shadow-lg shadow-rose-500/20 hover:bg-rose-600"
                              >
                                Sim, Excluir
                              </AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>

        <EditarMetaModal
          meta={metaParaEditar}
          open={modalEditarAberto}
          onOpenChange={setModalEditarAberto}
          onEditarMeta={editarMeta}
        />
      </div>
    </DashboardLayout>
  );
};

export default Metas;
