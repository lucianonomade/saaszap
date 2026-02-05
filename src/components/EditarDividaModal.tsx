import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useCategorias } from "@/hooks/useCategorias";
import { type Divida } from "@/hooks/useDividas";

interface EditarDividaModalProps {
  isOpen: boolean;
  onClose: () => void;
  divida: Divida | null;
  onSave: (dividaEditada: Divida) => void | Promise<void>;
}

export const EditarDividaModal = ({ isOpen, onClose, divida, onSave }: EditarDividaModalProps) => {
  const { toast } = useToast();
  const { categoriasDespesa } = useCategorias();

  const [descricao, setDescricao] = useState('');
  const [valorTotal, setValorTotal] = useState('');
  const [valorPago, setValorPago] = useState('');
  const [dataVencimento, setDataVencimento] = useState('');
  const [parcelas, setParcelas] = useState('');
  const [parcelasPagas, setParcelasPagas] = useState('');
  const [categoria, setCategoria] = useState('');
  const [credor, setCredor] = useState('');

  useEffect(() => {
    if (divida) {
      setDescricao(divida.descricao || '');
      setValorTotal(divida.valor_total?.toString() || '');
      setValorPago(divida.valor_pago?.toString() || '0');
      setDataVencimento(divida.data_vencimento || '');
      setParcelas(divida.parcelas?.toString() || '');
      setParcelasPagas(divida.parcelas_pagas?.toString() || '0');
      // Tentar pegar do relacionamento ou do campo (se existir no banco sem ser relacionamento)
      setCategoria(divida.categorias?.nome || (divida as any).categoria || '');
      setCredor(divida.credor || '');
    }
  }, [divida]);

  const handleSave = () => {
    if (!descricao || !valorTotal || !dataVencimento || !parcelas || !categoria || !credor) {
      toast({
        title: "Erro",
        description: "Por favor, preencha todos os campos obrigatórios.",
        variant: "destructive",
      });
      return;
    }

    const valorTotalNum = parseFloat(valorTotal);
    const valorPagoNum = parseFloat(valorPago) || 0;
    const parcelasNum = parseInt(parcelas);
    const parcelasPagasNum = parseInt(parcelasPagas) || 0;

    if (!divida) return;

    const dividaEditada: Divida = {
      ...divida,
      descricao,
      valor_total: valorTotalNum,
      valor_pago: valorPagoNum,
      valor_restante: valorTotalNum - valorPagoNum,
      data_vencimento: dataVencimento,
      parcelas: parcelasNum,
      parcelas_pagas: parcelasPagasNum,
      categoria_id: categoriasDespesa.find(c => c.nome === categoria)?.id || divida.categoria_id,
      credor,
      status: parcelasPagasNum >= parcelasNum ? 'quitada' :
        new Date(dataVencimento) < new Date() ? 'vencida' : 'pendente'
    };

    onSave(dividaEditada);
    onClose();

    toast({
      title: "Sucesso",
      description: "Dívida editada com sucesso!",
    });
  };

  const handleCancel = () => {
    onClose();
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[600px] rounded-[40px] border-none shadow-2xl p-0 overflow-hidden bg-white dark:bg-slate-900">
        <DialogHeader className="p-10 pb-6 bg-slate-50 dark:bg-white/5 relative">
          <div className="absolute top-0 left-0 w-2.5 h-full bg-primary" />
          <DialogTitle className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mr-4 shadow-sm">
              <span className="material-symbols-rounded text-[32px]">edit_note</span>
            </div>
            Editar Dívida
          </DialogTitle>
          <DialogDescription className="text-muted-foreground font-medium ml-16">
            Atualize as informações do seu compromisso financeiro.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={(e) => { e.preventDefault(); handleSave(); }} className="p-10 pt-6 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
            <div className="space-y-3">
              <Label htmlFor="descricao" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary">description</span>
                Descrição
              </Label>
              <Input
                id="descricao"
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Ex: Cartão de Crédito"
                className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-medium shadow-inner"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="credor" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary">account_balance</span>
                Credor
              </Label>
              <Input
                id="credor"
                value={credor}
                onChange={(e) => setCredor(e.target.value)}
                placeholder="Ex: Banco Itaú"
                className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-medium shadow-inner"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="valorTotal" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary">payments</span>
                Valor Total
              </Label>
              <div className="relative group">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-primary/50 text-lg group-focus-within:text-primary transition-colors">R$</span>
                <Input
                  id="valorTotal"
                  type="number"
                  value={valorTotal}
                  onChange={(e) => setValorTotal(e.target.value)}
                  placeholder="0,00"
                  className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 font-black text-xl shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="valorPago" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary">check_circle</span>
                Valor Pago
              </Label>
              <div className="relative group">
                <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-green-600/50 text-lg group-focus-within:text-green-600 transition-colors">R$</span>
                <Input
                  id="valorPago"
                  type="number"
                  value={valorPago}
                  onChange={(e) => setValorPago(e.target.value)}
                  placeholder="0,00"
                  className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 font-black text-xl text-green-600 shadow-inner"
                />
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="parcelas" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary">layers</span>
                Total Parcelas
              </Label>
              <Input
                id="parcelas"
                type="number"
                value={parcelas}
                onChange={(e) => setParcelas(e.target.value)}
                placeholder="12"
                className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-bold shadow-inner"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="parcelasPagas" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary">done_all</span>
                Pagas
              </Label>
              <Input
                id="parcelasPagas"
                type="number"
                value={parcelasPagas}
                onChange={(e) => setParcelasPagas(e.target.value)}
                placeholder="0"
                className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-bold shadow-inner"
              />
            </div>

            <div className="space-y-3">
              <Label htmlFor="categoria" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary">label</span>
                Categoria
              </Label>
              <div className="relative">
                <select
                  id="categoria"
                  title="Selecionar categoria"
                  value={categoria}
                  onChange={(e) => setCategoria(e.target.value)}
                  className="w-full h-14 px-5 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-bold text-sm shadow-inner appearance-none"
                >
                  <option value="">Selecione...</option>
                  {categoriasDespesa.map(cat => (
                    <option key={cat.id} value={cat.nome}>
                      {cat.nome}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-rounded absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/40 pointer-events-none">expand_more</span>
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="dataVencimento" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary">calendar_today</span>
                Vencimento
              </Label>
              <Input
                id="dataVencimento"
                type="date"
                value={dataVencimento}
                onChange={(e) => setDataVencimento(e.target.value)}
                className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-bold shadow-inner px-5"
              />
            </div>
          </div>

          <div className="flex flex-col sm:flex-row justify-end gap-4 pt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={handleCancel}
              className="h-16 px-10 rounded-2xl font-black uppercase tracking-widest text-xs text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 order-2 sm:order-1 transition-all"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="h-16 px-12 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 text-xs uppercase tracking-widest order-1 sm:order-2"
            >
              Salvar Alterações
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};
