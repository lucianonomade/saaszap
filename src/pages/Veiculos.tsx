import { useState } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2 } from "lucide-react";
import { NovoVeiculoModal } from "@/components/NovoVeiculoModal";
import { EditarVeiculoModal } from "@/components/EditarVeiculoModal";
import { DetalhesVeiculoModal } from "@/components/DetalhesVeiculoModal";
import { GerenciarTiposManutencaoModal } from "@/components/GerenciarTiposManutencaoModal";
import { useVeiculos, Veiculo } from "@/hooks/useVeiculos";
import { useTiposManutencao } from "@/hooks/useTiposManutencao";
import { useManutencoesPendentes } from "@/hooks/useManutencoesPendentes";
import { ScrollArea } from "@/components/ui/scroll-area";

export default function Veiculos() {
  const {
    veiculos,
    loading: loadingVeiculos,
    adicionarVeiculo,
    editarVeiculo,
    excluirVeiculo,
    atualizarQuilometragem,
    refetch: refetchVeiculos,
  } = useVeiculos();

  const {
    tiposManutencao,
    loading: loadingTipos,
    refetch: refetchTipos,
  } = useTiposManutencao();

  const {
    manutencoesPendentes,
    loading: loadingManutencoes,
    realizarManutencao,
    refetch: refetchManutencoes,
  } = useManutencoesPendentes(veiculos, tiposManutencao);

  const [novoVeiculoModalOpen, setNovoVeiculoModalOpen] = useState(false);
  const [editarVeiculoModalOpen, setEditarVeiculoModalOpen] = useState(false);
  const [detalhesVeiculoModalOpen, setDetalhesVeiculoModalOpen] =
    useState(false);
  const [veiculoSelecionado, setVeiculoSelecionado] = useState<Veiculo | null>(
    null
  );
  const [gerenciarTiposModalOpen, setGerenciarTiposModalOpen] = useState(false);

  const abrirDetalhes = (veiculo: Veiculo) => {
    setVeiculoSelecionado(veiculo);
    setDetalhesVeiculoModalOpen(true);
  };

  const abrirEdicao = (veiculo: Veiculo) => {
    setVeiculoSelecionado(veiculo);
    setEditarVeiculoModalOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Atrasada":
        return "bg-red-100 text-red-800 border-red-200";
      case "Em dia":
        return "bg-green-100 text-green-800 border-green-200";
      case "Pendente":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const loading = loadingVeiculos || loadingTipos || loadingManutencoes;

  const handleRefresh = () => {
    refetchVeiculos();
    refetchTipos();
    refetchManutencoes();
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/5">
              <span className="material-symbols-rounded text-[32px]">directions_car</span>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                Veículos
              </h2>
              <p className="text-sm md:text-base text-muted-foreground flex items-center gap-2">
                <span className="material-symbols-rounded text-sm text-primary/60">engineering</span>
                Gerencie seus veículos e manutenções
              </p>
            </div>
          </div>
          <div className="flex flex-col sm:flex-row gap-3">
            <Button
              onClick={handleRefresh}
              variant="outline"
              size="sm"
              disabled={loading}
              className="h-11 rounded-2xl border-none bg-muted/30 hover:bg-primary/10 text-foreground transition-all gap-2 px-5 font-semibold"
            >
              <span className={`material-symbols-rounded text-[20px] ${loading ? "animate-spin" : ""}`}>
                refresh
              </span>
              Atualizar
            </Button>
            <Button
              onClick={() => setGerenciarTiposModalOpen(true)}
              variant="outline"
              className="h-11 rounded-2xl border-none bg-muted/30 hover:bg-primary/10 text-foreground transition-all gap-2 px-5 font-semibold"
            >
              <span className="material-symbols-rounded text-[20px]">construction</span>
              Tipos de Manutenção
            </Button>
            <Button
              onClick={() => setNovoVeiculoModalOpen(true)}
              className="h-11 rounded-2xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all gap-2 px-5 font-bold"
            >
              <span className="material-symbols-rounded text-[20px]">add</span>
              Novo Veículo
            </Button>
          </div>
        </div>


        {/* Lista de Veículos */}
        {loadingVeiculos ? (
          <div className="flex justify-center items-center h-32">
            <Loader2 className="w-8 h-8 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {veiculos.map((veiculo) => (
              <Card
                key={veiculo.id}
                className="group relative overflow-hidden rounded-[32px] border-none shadow-premium bg-card transition-all hover:scale-[1.01]"
              >
                {/* Decorative element */}
                <div className="absolute top-0 left-0 w-1.5 h-full bg-primary/40 group-hover:bg-primary transition-colors" />

                <CardHeader className="flex flex-row items-center justify-between p-6 pb-2">
                  <div className="flex flex-col">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                      {veiculo.marca}
                    </span>
                    <CardTitle className="text-xl font-bold text-foreground">
                      {veiculo.modelo}
                    </CardTitle>
                  </div>
                  <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-inner">
                    <span className="material-symbols-rounded text-[28px]">directions_car</span>
                  </div>
                </CardHeader>

                <CardContent className="p-6 pt-2">
                  <div className="grid grid-cols-2 gap-4 mb-6">
                    <div className="p-3 bg-muted/20 rounded-2xl flex flex-col gap-1 border border-border/5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Ano</span>
                      <span className="text-sm font-bold text-foreground">{veiculo.ano}</span>
                    </div>
                    <div className="p-3 bg-muted/20 rounded-2xl flex flex-col gap-1 border border-border/5">
                      <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Combustível</span>
                      <span className="text-sm font-bold text-foreground">{veiculo.combustivel || "N/A"}</span>
                    </div>
                    <div className="col-span-2 p-3 bg-muted/20 rounded-2xl flex items-center justify-between border border-border/5">
                      <div className="flex flex-col gap-1">
                        <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Quilometragem</span>
                        <span className="text-lg font-black text-primary">
                          {veiculo.quilometragem.toLocaleString()} <small className="text-[10px] uppercase font-bold opacity-60">km</small>
                        </span>
                      </div>
                      <span className="material-symbols-rounded text-muted-foreground opacity-30">speed</span>
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => abrirDetalhes(veiculo)}
                      className="flex-1 h-11 rounded-18xl border-none bg-muted/30 hover:bg-primary hover:text-white transition-all gap-2 font-bold rounded-[18px]"
                    >
                      <span className="material-symbols-rounded text-[18px]">read_more</span>
                      Detalhes
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => abrirEdicao(veiculo)}
                      className="flex-1 h-11 rounded-18xl border-none bg-muted/30 hover:bg-primary/10 text-foreground transition-all gap-2 font-bold rounded-[18px]"
                    >
                      <span className="material-symbols-rounded text-[18px]">edit</span>
                      Editar
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}


        {/* Manutenções Pendentes */}
        <Card className="rounded-[32px] border-none shadow-premium bg-card overflow-hidden">
          <CardHeader className="p-6 md:p-8 pb-0">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/5">
                <span className="material-symbols-rounded text-[28px]">engineering</span>
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-foreground">
                  Manutenções Pendentes
                </CardTitle>
                <p className="text-sm text-muted-foreground">Acompanhe as revisões necessárias para seus veículos</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="p-6 md:p-8">
            {loadingManutencoes ? (
              <div className="flex justify-center items-center h-20">
                <Loader2 className="w-6 h-6 animate-spin text-primary" />
              </div>
            ) : (
              <ScrollArea className="h-[400px] md:h-[500px] pr-4">
                <div className="space-y-4">
                  {manutencoesPendentes.length > 0 ? (
                    manutencoesPendentes.map((manutencao) => (
                      <div
                        key={manutencao.id}
                        className="group flex flex-col sm:flex-row sm:items-center justify-between p-5 bg-muted/20 hover:bg-muted/40 transition-all rounded-[24px] border border-border/10 gap-4"
                      >
                        <div className="flex-1 flex gap-4">
                          <div className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 shadow-sm ${manutencao.status === 'Atrasada' ? 'bg-red-500/10 text-red-500' : 'bg-emerald-500/10 text-emerald-500'}`}>
                            <span className="material-symbols-rounded text-[24px]">
                              {manutencao.status === 'Atrasada' ? 'warning' : 'check_circle'}
                            </span>
                          </div>
                          <div className="flex flex-col gap-1">
                            <h4 className="font-bold text-base text-foreground leading-tight">
                              {manutencao.tipo}
                            </h4>
                            <p className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                              <span className="material-symbols-rounded text-sm">directions_car</span>
                              {manutencao.veiculo?.marca} {manutencao.veiculo?.modelo}
                              <span className="mx-1.5 opacity-30">•</span>
                              <span className="font-black uppercase tracking-widest text-[10px] opacity-70">Sistema: {manutencao.sistema}</span>
                            </p>
                          </div>
                        </div>
                        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                          <div className="flex flex-col items-end">
                            <span
                              className={`px-3 py-1 text-[10px] font-black uppercase tracking-widest rounded-full border ${manutencao.status === "Atrasada"
                                ? "bg-red-500/10 text-red-500 border-red-500/20"
                                : manutencao.status === "Em dia"
                                  ? "bg-emerald-500/10 text-emerald-500 border-emerald-500/20"
                                  : "bg-yellow-500/10 text-yellow-500 border-yellow-500/20"
                                }`}
                            >
                              {manutencao.status}
                            </span>
                            <span className="text-xs font-bold text-muted-foreground mt-1.5 flex items-center gap-1">
                              <span className="material-symbols-rounded text-sm">schedule</span>
                              {manutencao.proximaEm}
                            </span>
                          </div>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => realizarManutencao(manutencao)}
                            disabled={manutencao.realizada}
                            className={`min-w-[100px] h-10 rounded-xl font-bold transition-all ${manutencao.realizada
                              ? "bg-muted/50 text-muted-foreground border-none"
                              : "bg-emerald-500 hover:bg-emerald-600 text-white border-none shadow-lg shadow-emerald-500/20"
                              }`}
                          >
                            {manutencao.realizada ? "Realizada" : "Realizar"}
                          </Button>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="flex flex-col items-center justify-center py-12 text-center space-y-3 opacity-60">
                      <span className="material-symbols-rounded text-6xl text-muted-foreground">task_alt</span>
                      <p className="font-medium text-muted-foreground">
                        Nenhuma manutenção pendente encontrada.
                      </p>
                    </div>
                  )}
                </div>
              </ScrollArea>
            )}
          </CardContent>
        </Card>


        {/* Modais */}
        <NovoVeiculoModal
          open={novoVeiculoModalOpen}
          onOpenChange={setNovoVeiculoModalOpen}
          onAdicionarVeiculo={adicionarVeiculo}
        />

        <EditarVeiculoModal
          veiculo={veiculoSelecionado}
          open={editarVeiculoModalOpen}
          onOpenChange={setEditarVeiculoModalOpen}
          onEditarVeiculo={editarVeiculo}
        />

        <DetalhesVeiculoModal
          veiculo={veiculoSelecionado}
          open={detalhesVeiculoModalOpen}
          onOpenChange={setDetalhesVeiculoModalOpen}
          manutencoes={manutencoesPendentes.filter(
            (m) => m.veiculo_id === veiculoSelecionado?.id
          )}
          onExcluirVeiculo={(id) => excluirVeiculo(id)}
          onEditarVeiculo={() => {
            setDetalhesVeiculoModalOpen(false);
            setEditarVeiculoModalOpen(true);
          }}
          onAtualizarQuilometragem={(id, novaQuilometragem) =>
            atualizarQuilometragem(id, novaQuilometragem)
          }
        />

        <GerenciarTiposManutencaoModal
          open={gerenciarTiposModalOpen}
          onOpenChange={setGerenciarTiposModalOpen}
        />
      </div>
    </DashboardLayout>
  );
}
