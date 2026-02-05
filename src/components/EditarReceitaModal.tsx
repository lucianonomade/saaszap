
import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useCategorias } from "@/hooks/useCategorias";

interface Receita {
  id: string;
  descricao: string;
  valor: number;
  categoria: string;
  data: string;
  tipo: 'fixa' | 'variavel';
}

interface EditarReceitaModalProps {
  receita: Receita | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (receita: Receita) => void;
}

export const EditarReceitaModal = ({ receita, isOpen, onClose, onSave }: EditarReceitaModalProps) => {
  const { toast } = useToast();
  const { categoriasReceita } = useCategorias();

  const [formData, setFormData] = useState({
    descricao: '',
    valor: '',
    categoria: '',
    data: '',
    tipo: 'variavel' as 'fixa' | 'variavel'
  });

  useEffect(() => {
    if (receita) {
      setFormData({
        descricao: receita.descricao,
        valor: receita.valor.toString(),
        categoria: receita.categoria,
        data: receita.data,
        tipo: receita.tipo
      });
    }
  }, [receita]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.descricao || !formData.valor || !formData.categoria || !formData.data) {
      toast({
        title: "Erro",
        description: "Preencha todos os campos obrigatórios",
        variant: "destructive"
      });
      return;
    }

    if (!receita) return;

    const receitaAtualizada: Receita = {
      ...receita,
      descricao: formData.descricao,
      valor: parseFloat(formData.valor),
      categoria: formData.categoria,
      data: formData.data,
      tipo: formData.tipo
    };

    onSave(receitaAtualizada);
    onClose();

    toast({
      title: "Sucesso!",
      description: "Receita atualizada com sucesso",
    });
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="sm:max-w-[550px] rounded-[40px] border-none shadow-2xl p-0 overflow-hidden bg-white dark:bg-slate-900">
        <DialogHeader className="p-10 pb-6 bg-slate-50 dark:bg-white/5 relative">
          <div className="absolute top-0 left-0 w-2 h-full bg-primary" />
          <DialogTitle className="text-3xl font-black tracking-tight text-slate-900 dark:text-white flex items-center">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mr-4 shadow-sm">
              <span className="material-symbols-rounded text-[32px]">edit_note</span>
            </div>
            Editar Receita
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSave} className="p-10 pt-6 space-y-8">
          <div className="grid grid-cols-1 gap-6">
            <div className="space-y-3">
              <Label htmlFor="edit-descricao" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">description</span>
                Descrição
              </Label>
              <Input
                id="edit-descricao"
                value={formData.descricao}
                onChange={(e) => setFormData({ ...formData, descricao: e.target.value })}
                placeholder="Ex: Salário, Freelance, Aluguel..."
                className="h-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-medium placeholder:text-muted-foreground/30 shadow-inner"
              />
            </div>

            <div className="grid grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="edit-valor" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                  <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">payments</span>
                  Valor
                </Label>
                <div className="relative group">
                  <span className="absolute left-5 top-1/2 -translate-y-1/2 font-black text-primary/50 text-lg group-focus-within:text-primary transition-colors">R$</span>
                  <Input
                    id="edit-valor"
                    type="number"
                    step="0.01"
                    value={formData.valor}
                    onChange={(e) => setFormData({ ...formData, valor: e.target.value })}
                    placeholder="0,00"
                    className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 font-black text-xl shadow-inner"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <Label htmlFor="edit-data" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                  <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">calendar_today</span>
                  Data
                </Label>
                <div className="relative">
                  <span className="material-symbols-rounded absolute left-5 top-1/2 -translate-y-1/2 text-muted-foreground/40 text-2xl z-10">event</span>
                  <Input
                    id="edit-data"
                    type="date"
                    value={formData.data}
                    onChange={(e) => setFormData({ ...formData, data: e.target.value })}
                    className="h-14 pl-14 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus-visible:ring-primary/20 text-base font-bold shadow-inner"
                  />
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <Label htmlFor="edit-categoria" className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">label</span>
                Categoria
              </Label>
              <div className="relative">
                <select
                  id="edit-categoria"
                  title="Selecionar categoria"
                  value={formData.categoria}
                  onChange={(e) => setFormData({ ...formData, categoria: e.target.value })}
                  className="w-full h-14 px-5 bg-slate-50 dark:bg-slate-800/50 border-none rounded-2xl focus:ring-2 focus:ring-primary/20 outline-none font-bold text-sm shadow-inner appearance-none"
                >
                  <option value="">Selecione...</option>
                  {categoriasReceita.map(categoria => (
                    <option key={categoria.id} value={categoria.nome}>
                      {categoria.nome}
                    </option>
                  ))}
                </select>
                <span className="material-symbols-rounded absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground/40 pointer-events-none">expand_more</span>
              </div>
            </div>

            <div className="space-y-4">
              <Label className="text-[11px] font-black uppercase tracking-[0.2em] text-muted-foreground ml-1 flex items-center">
                <span className="material-symbols-rounded text-sm mr-2 text-primary font-variation-fill">history</span>
                Frequência
              </Label>
              <div className="grid grid-cols-2 gap-4">
                <label
                  className={`flex items-center justify-between p-4 rounded-[20px] border-2 transition-all cursor-pointer group ${formData.tipo === 'fixa' ? 'border-primary bg-primary/5' : 'border-transparent bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${formData.tipo === 'fixa' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white dark:bg-slate-800 text-muted-foreground group-hover:scale-110'}`}>
                      <span className="material-symbols-rounded text-xl">repeat</span>
                    </div>
                    <span className="font-black text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">Fixa</span>
                  </div>
                  <input
                    type="radio"
                    name="edit-tipo"
                    value="fixa"
                    checked={formData.tipo === 'fixa'}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value as 'fixa' | 'variavel' })}
                    className="hidden"
                  />
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${formData.tipo === 'fixa' ? 'border-primary bg-primary' : 'border-slate-300 dark:border-slate-600'}`}>
                    {formData.tipo === 'fixa' && <span className="material-symbols-rounded text-white text-[10px] font-black">check</span>}
                  </div>
                </label>

                <label
                  className={`flex items-center justify-between p-4 rounded-[20px] border-2 transition-all cursor-pointer group ${formData.tipo === 'variavel' ? 'border-primary bg-primary/5' : 'border-transparent bg-slate-50 dark:bg-white/5 hover:bg-slate-100 dark:hover:bg-white/10'
                    }`}
                >
                  <div className="flex items-center space-x-3">
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all ${formData.tipo === 'variavel' ? 'bg-primary text-white shadow-lg shadow-primary/30' : 'bg-white dark:bg-slate-800 text-muted-foreground group-hover:scale-110'}`}>
                      <span className="material-symbols-rounded text-xl">receipt</span>
                    </div>
                    <span className="font-black text-xs uppercase tracking-wider text-slate-800 dark:text-slate-200">Variável</span>
                  </div>
                  <input
                    type="radio"
                    name="edit-tipo"
                    value="variavel"
                    checked={formData.tipo === 'variavel'}
                    onChange={(e) => setFormData({ ...formData, tipo: e.target.value as 'fixa' | 'variavel' })}
                    className="hidden"
                  />
                  <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all ${formData.tipo === 'variavel' ? 'border-primary bg-primary' : 'border-slate-300 dark:border-slate-600'}`}>
                    {formData.tipo === 'variavel' && <span className="material-symbols-rounded text-white text-[10px] font-black">check</span>}
                  </div>
                </label>
              </div>
            </div>
          </div>

          <div className="flex gap-4 pt-4">
            <Button
              type="button"
              variant="ghost"
              onClick={onClose}
              className="flex-1 h-14 rounded-2xl font-black text-muted-foreground hover:bg-slate-100 dark:hover:bg-slate-800 text-xs uppercase tracking-widest transition-all"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              className="flex-1 h-14 bg-primary hover:bg-primary/90 text-white font-black rounded-2xl shadow-xl shadow-primary/30 transition-all hover:scale-[1.02] active:scale-95 text-xs uppercase tracking-widest"
            >
              Salvar Alterações
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
};

