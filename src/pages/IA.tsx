import { useState, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Loader2 } from "lucide-react";
import { EditarResultadoIAModal } from "@/components/EditarResultadoIAModal";
import { useToast } from "@/hooks/use-toast";
import { useIAConfiguracoes } from "@/hooks/useIAConfiguracoes";
import { useIAAnalysis, type AnalysisResult } from "@/hooks/useIAAnalysis";
import { useCategorias } from "@/hooks/useCategorias";
import { supabase } from "@/integrations/supabase/client";

interface UploadedFile {
  id: string;
  file: File;
  preview?: string;
  type: 'image' | 'pdf';
  size: string;
}


const IA = () => {
  const { toast } = useToast();
  const { configuracao, isLoading: configLoading, salvarConfiguracao, isConfigured } = useIAConfiguracoes();
  const { results: analysisResults, atualizarStatus, atualizarCategoria, editarResultado, excluirResultado, salvarResultado } = useIAAnalysis();
  const { categoriasDespesa, categoriasReceita } = useCategorias();
  const [apiKey, setApiKey] = useState('');
  const [selectedModel, setSelectedModel] = useState('gpt-4o');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [dragOver, setDragOver] = useState(false);

  // Atualizar campos quando configuração carrega
  useEffect(() => {
    if (configuracao) {
      setApiKey(configuracao.api_key);
      setSelectedModel(configuracao.modelo);
    }
  }, [configuracao]);

  const openaiModels = [
    { value: 'gpt-4o', label: 'GPT-4o (Recomendado para visão)' },
    { value: 'gpt-4o-mini', label: 'GPT-4o Mini (Mais rápido)' },
    { value: 'gpt-4-turbo', label: 'GPT-4 Turbo' },
    { value: 'gpt-4', label: 'GPT-4' }
  ];

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleSaveConfig = async () => {
    if (!apiKey.trim()) {
      toast({
        title: "Erro",
        description: "Por favor, insira uma chave API válida.",
        variant: "destructive",
      });
      return;
    }

    await salvarConfiguracao(apiKey, selectedModel);
  };

  const processFiles = (files: FileList) => {
    const maxSize = 10 * 1024 * 1024; // 10MB
    const allowedTypes = ['image/jpeg', 'image/png', 'image/gif', 'application/pdf'];

    Array.from(files).forEach(file => {
      if (file.size > maxSize) {
        toast({
          title: "Arquivo muito grande",
          description: `${file.name} excede o limite de 10MB.`,
          variant: "destructive",
        });
        return;
      }

      if (!allowedTypes.includes(file.type)) {
        toast({
          title: "Tipo de arquivo não suportado",
          description: `${file.name} não é um tipo de arquivo suportado.`,
          variant: "destructive",
        });
        return;
      }

      const fileId = Date.now().toString() + Math.random().toString(36).substr(2, 9);
      const fileType = file.type.startsWith('image/') ? 'image' : 'pdf';

      const uploadedFile: UploadedFile = {
        id: fileId,
        file,
        type: fileType,
        size: formatFileSize(file.size)
      };

      // Create preview for images
      if (fileType === 'image') {
        const reader = new FileReader();
        reader.onload = (e) => {
          setUploadedFiles(prev => prev.map(f =>
            f.id === fileId ? { ...f, preview: e.target?.result as string } : f
          ));
        };
        reader.readAsDataURL(file);
      }

      setUploadedFiles(prev => [...prev, uploadedFile]);
    });
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const files = event.target.files;
    if (!files || files.length === 0) return;

    processFiles(files);
    event.target.value = '';
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);

    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFiles(files);
    }
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const convertFileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => {
        const result = reader.result as string;
        // Remove data URL prefix to get just the base64 data
        const base64 = result.split(',')[1];
        resolve(base64);
      };
      reader.onerror = reject;
      reader.readAsDataURL(file);
    });
  };

  const analyzeWithOpenAI = async (file: File): Promise<void> => {
    try {
      const base64Image = await convertFileToBase64(file);

      const prompt = `Analise este comprovante financeiro e extraia as seguintes informações em formato JSON:

{
  "tipo": "receita" ou "despesa",
  "descricao": "descrição clara da transação",
  "valor": número (apenas o valor numérico, sem símbolos),
  "categoria": "categoria apropriada (ex: Alimentação, Transporte, Saúde, Salário, etc.)",
  "data": "data no formato YYYY-MM-DD",
  "confianca": número de 0 a 100 indicando a confiança na análise
}

Regras importantes:
- Se for uma nota fiscal de compra/pagamento = "despesa"
- Se for um comprovante de pagamento recebido/depósito = "receita"
- Para o valor, extraia apenas números (ex: se vê "R$ 150,50", retorne 150.5)
- Para categoria, use termos como: Alimentação, Transporte, Saúde, Educação, Lazer, Moradia, Salário, Freelance, Vendas
- Para data, tente extrair a data da transação, não a data de emissão
- Seja preciso na classificação entre receita e despesa

Responda APENAS com o JSON, sem explicações adicionais.`;

      const response = await fetch('https://api.openai.com/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${apiKey}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          model: selectedModel,
          messages: [
            {
              role: 'user',
              content: [
                {
                  type: 'text',
                  text: prompt
                },
                {
                  type: 'image_url',
                  image_url: {
                    url: `data:${file.type};base64,${base64Image}`,
                    detail: 'high'
                  }
                }
              ]
            }
          ],
          max_tokens: 500,
          temperature: 0.1
        }),
      });

      if (!response.ok) {
        throw new Error(`OpenAI API error: ${response.status}`);
      }

      const data = await response.json();
      const content = data.choices[0].message.content;

      // Remove markdown code blocks if present and parse JSON response
      const cleanContent = content.replace(/```json\s*|\s*```/g, '').trim();
      const analysisData = JSON.parse(cleanContent);

      const resultado: Omit<AnalysisResult, 'id'> = {
        file_name: file.name,
        tipo: analysisData.tipo,
        descricao: analysisData.descricao,
        valor: parseFloat(analysisData.valor),
        categoria: analysisData.categoria,
        data: analysisData.data,
        confianca: analysisData.confianca,
        status: 'pending'
      };

      await salvarResultado(resultado);
    } catch (error) {
      console.error('Erro na análise OpenAI:', error);
      throw error;
    }
  };

  const analyzeFiles = async () => {
    if (uploadedFiles.length === 0) {
      toast({
        title: "Nenhum arquivo",
        description: "Adicione arquivos antes de analisar.",
        variant: "destructive",
      });
      return;
    }

    if (!isConfigured) {
      toast({
        title: "Configuração necessária",
        description: "Configure sua chave API OpenAI primeiro.",
        variant: "destructive",
      });
      return;
    }

    setIsAnalyzing(true);

    try {
      const results = [];

      for (const uploadedFile of uploadedFiles) {
        if (uploadedFile.type === 'image') {
          try {
            await analyzeWithOpenAI(uploadedFile.file);
            results.push({} as any); // Placeholder para contagem
          } catch (error) {
            console.error('Erro na análise de arquivo:', error);
          }
        } else {
          // Para PDFs, mostrar mensagem que não é suportado ainda
          toast({
            title: "PDF não suportado",
            description: `${uploadedFile.file.name}: Análise de PDF será implementada em breve.`,
            variant: "destructive",
          });
        }
      }

      setUploadedFiles([]);

      toast({
        title: "Análise concluída",
        description: `${results.length} arquivo(s) analisado(s) com sucesso!`,
      });
    } catch (error) {
      console.error('Erro na análise:', error);
      toast({
        title: "Erro na análise",
        description: "Verifique sua chave API e tente novamente.",
        variant: "destructive",
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApproveResult = async (result: AnalysisResult) => {
    try {
      // Criar despesa ou receita baseado no tipo
      if (result.tipo === 'despesa') {
        const { error } = await supabase
          .from('despesas')
          .insert({
            descricao: result.descricao,
            valor: result.valor,
            data: result.data,
            categoria_id: result.categoria_id,
            user_id: (await supabase.auth.getUser()).data.user?.id
          });

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('receitas')
          .insert({
            descricao: result.descricao,
            valor: result.valor,
            data: result.data,
            categoria_id: result.categoria_id,
            user_id: (await supabase.auth.getUser()).data.user?.id
          });

        if (error) throw error;
      }

      // Atualizar status para aprovado
      await atualizarStatus(result.id, 'approved');

      toast({
        title: "Sucesso",
        description: `${result.tipo === 'despesa' ? 'Despesa' : 'Receita'} criada com sucesso!`,
      });
    } catch (error) {
      console.error('Erro ao criar transação:', error);
      toast({
        title: "Erro",
        description: "Erro ao criar transação. Verifique se uma categoria foi selecionada.",
        variant: "destructive",
      });
    }
  };

  const handleRejectResult = (id: string) => {
    atualizarStatus(id, 'rejected');
  };

  const handleCategoryChange = (resultId: string, categoryId: string) => {
    atualizarCategoria(resultId, categoryId);
  };

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 space-y-6">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/5">
              <span className="material-symbols-rounded text-[32px]">psychology</span>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                Inteligência Artificial
              </h2>
              <p className="text-sm md:text-base text-muted-foreground flex items-center gap-2">
                <span className="material-symbols-rounded text-sm text-primary/60">auto_awesome</span>
                Análise automática de comprovantes e cupons fiscais
              </p>
            </div>
          </div>
        </div>

        <Tabs defaultValue="upload" className="space-y-6">
          <TabsList className="bg-muted/30 p-1 rounded-[20px] h-auto flex flex-wrap gap-1 border border-border/10">
            <TabsTrigger
              value="upload"
              className="rounded-[16px] px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg transition-all font-bold gap-2"
            >
              <span className="material-symbols-rounded text-[20px]">upload_file</span>
              Upload & Análise
            </TabsTrigger>
            <TabsTrigger
              value="config"
              className="rounded-[16px] px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg transition-all font-bold gap-2"
            >
              <span className="material-symbols-rounded text-[20px]">settings_ai</span>
              Configurações
            </TabsTrigger>
            <TabsTrigger
              value="history"
              className="rounded-[16px] px-6 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-white data-[state=active]:shadow-lg transition-all font-bold gap-2"
            >
              <span className="material-symbols-rounded text-[20px]">history</span>
              Histórico
            </TabsTrigger>
          </TabsList>


          <TabsContent value="config" className="space-y-6">
            <Card className="rounded-[32px] border-none shadow-premium bg-card overflow-hidden">
              <CardHeader className="p-6 md:p-8 pb-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/5">
                    <span className="material-symbols-rounded text-[28px]">settings_b_roll</span>
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-foreground">
                      Configurações OpenAI
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">Configure sua chave de API e modelo preferido</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-6">
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="api-key" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 ml-1">
                      Chave API OpenAI
                    </Label>
                    <div className="relative group">
                      <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                        vpn_key
                      </span>
                      <Input
                        id="api-key"
                        type="password"
                        placeholder="sk-..."
                        value={apiKey}
                        onChange={(e) => setApiKey(e.target.value)}
                        className="h-12 pl-12 rounded-2xl bg-muted/20 border-border/5 focus:border-primary/30 focus:ring-primary/20 transition-all font-mono"
                        disabled={configLoading}
                      />
                    </div>
                    <p className="text-xs text-muted-foreground mt-1 ml-1 flex items-center gap-1">
                      <span className="material-symbols-rounded text-[14px]">info</span>
                      Sua chave API será armazenada com segurança no banco de dados
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="model-select" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 ml-1">
                      Modelo OpenAI
                    </Label>
                    <Select value={selectedModel} onValueChange={setSelectedModel}>
                      <SelectTrigger className="h-12 rounded-2xl bg-muted/20 border-border/5 focus:border-primary/30 focus:ring-primary/20 transition-all">
                        <SelectValue placeholder="Selecione um modelo" />
                      </SelectTrigger>
                      <SelectContent className="rounded-2xl border-border/10 bg-card shadow-premium">
                        {openaiModels.map((model) => (
                          <SelectItem key={model.value} value={model.value} className="rounded-xl focus:bg-primary/10 focus:text-primary transition-colors">
                            {model.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="pt-2">
                    <Button
                      onClick={handleSaveConfig}
                      className="w-full h-12 rounded-2xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all gap-2 font-bold"
                      disabled={configLoading}
                    >
                      <span className="material-symbols-rounded text-[20px]">
                        {configLoading ? "sync" : "save"}
                      </span>
                      {isConfigured ? 'Atualizar Configuração' : 'Salvar Configuração'}
                    </Button>
                  </div>

                  {isConfigured && (
                    <div className="flex items-center justify-center space-x-2 text-emerald-500 bg-emerald-500/10 p-4 rounded-2xl border border-emerald-500/20 shadow-inner">
                      <span className="material-symbols-rounded text-[20px]">check_circle</span>
                      <span className="text-sm font-bold uppercase tracking-wider">API configurada e pronta para uso</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>


          <TabsContent value="upload" className="space-y-6">
            <Card className="rounded-[32px] border-none shadow-premium bg-card overflow-hidden">
              <CardHeader className="p-6 md:p-8 pb-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/5">
                    <span className="material-symbols-rounded text-[28px]">cloud_upload</span>
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-foreground">
                      Upload de Comprovantes
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">Arraste seus arquivos para iniciar a análise inteligente</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 md:p-8 space-y-6">
                {!isConfigured && (
                  <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-2xl p-5 shadow-inner">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-yellow-500/20 rounded-xl flex items-center justify-center text-yellow-600">
                        <span className="material-symbols-rounded text-[24px]">warning</span>
                      </div>
                      <p className="text-sm font-bold text-yellow-700 uppercase tracking-wide">
                        Configure sua chave API OpenAI na aba Configurações antes de fazer upload.
                      </p>
                    </div>
                  </div>
                )}

                <div
                  className={`relative border-2 border-dashed rounded-[32px] p-12 text-center transition-all group ${dragOver
                    ? 'border-primary bg-primary/5 scale-[0.99] shadow-inner'
                    : 'border-border/10 hover:border-primary/40 hover:bg-muted/10'
                    }`}
                  onDragOver={handleDragOver}
                  onDragLeave={handleDragLeave}
                  onDrop={handleDrop}
                >
                  <input
                    type="file"
                    multiple
                    accept="image/*,.pdf"
                    onChange={handleFileUpload}
                    className="hidden"
                    id="file-upload"
                    disabled={isAnalyzing}
                  />
                  <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                    <div className="w-20 h-20 bg-muted/30 rounded-[28px] flex items-center justify-center mb-6 group-hover:scale-110 group-hover:bg-primary/10 transition-all shadow-lg border border-border/5">
                      <span className="material-symbols-rounded text-[40px] text-muted-foreground group-hover:text-primary transition-colors">
                        upload_file
                      </span>
                    </div>
                    <h3 className="text-xl font-bold text-foreground mb-2">
                      Clique ou arraste arquivos aqui
                    </h3>
                    <p className="text-sm text-muted-foreground max-w-[280px] leading-relaxed">
                      Aceita imagens <span className="text-primary/60 font-bold">(PNG, JPG, GIF)</span> e arquivos <span className="text-primary/60 font-bold">PDF</span> até 10MB
                    </p>
                  </label>
                </div>

                {uploadedFiles.length > 0 && (
                  <div className="mt-8 space-y-6 transition-all animate-in fade-in slide-in-from-bottom-4">
                    <div className="flex items-center justify-between px-2">
                      <h3 className="text-lg font-bold flex items-center gap-2">
                        <span className="material-symbols-rounded text-primary">inventory_2</span>
                        Arquivos Carregados ({uploadedFiles.length})
                      </h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                      {uploadedFiles.map((file) => (
                        <div key={file.id} className="group relative bg-muted/20 rounded-[24px] p-4 border border-border/5 hover:border-primary/20 hover:bg-muted/30 transition-all shadow-sm">
                          <button
                            onClick={() => removeFile(file.id)}
                            className="absolute -top-2 -right-2 w-8 h-8 rounded-full bg-red-500 text-white shadow-lg shadow-red-500/20 flex items-center justify-center hover:scale-110 transition-transform z-10"
                          >
                            <span className="material-symbols-rounded text-[18px]">close</span>
                          </button>

                          {file.type === 'image' && file.preview ? (
                            <div className="relative overflow-hidden rounded-[18px] mb-3 aspect-video shadow-inner bg-black/5">
                              <img
                                src={file.preview}
                                alt={file.file.name}
                                className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                              />
                            </div>
                          ) : (
                            <div className="w-full aspect-video bg-muted/40 rounded-[18px] mb-3 flex items-center justify-center shadow-inner border border-border/5">
                              <span className="material-symbols-rounded text-[48px] text-muted-foreground/30">draft</span>
                            </div>
                          )}

                          <div className="px-1">
                            <p className="text-sm font-bold truncate text-foreground mb-1" title={file.file.name}>
                              {file.file.name}
                            </p>
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                              {file.size}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>

                    <Button
                      onClick={analyzeFiles}
                      disabled={isAnalyzing || !isConfigured}
                      className="w-full h-14 rounded-2xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all gap-3 font-bold text-lg"
                    >
                      {isAnalyzing ? (
                        <>
                          <Loader2 className="w-6 h-6 animate-spin" />
                          <span>Analisando com OpenAI...</span>
                        </>
                      ) : (
                        <>
                          <span className="material-symbols-rounded text-[24px]">troubleshoot</span>
                          <span>Analisar {uploadedFiles.length} arquivo(s) com IA</span>
                        </>
                      )}
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>


            {analysisResults.length > 0 && (
              <div className="space-y-6 animate-in fade-in slide-in-from-bottom-6 duration-500">
                <div className="flex items-center justify-between px-2">
                  <h2 className="text-xl font-bold flex items-center gap-2">
                    <span className="material-symbols-rounded text-primary">analytics</span>
                    Resultados da Análise
                  </h2>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 pb-12">
                  {analysisResults.map((result) => (
                    <Card key={result.id} className="rounded-[32px] border-none shadow-premium bg-card overflow-hidden group hover:shadow-2xl transition-all duration-300">
                      <CardHeader className="p-6 md:p-8 pb-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                              <span className="material-symbols-rounded text-[24px]">description</span>
                            </div>
                            <div>
                              <CardTitle className="text-lg font-bold truncate max-w-[180px]" title={result.file_name}>
                                {result.file_name}
                              </CardTitle>
                              <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${result.tipo === 'receita' ? 'bg-emerald-500/10 text-emerald-500' : 'bg-red-500/10 text-red-500'
                                  }`}>
                                  {result.tipo}
                                </span>
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                                  {new Date(result.data).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex flex-col items-end gap-1">
                            {result.status === 'approved' ? (
                              <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 text-emerald-500 rounded-full border border-emerald-500/20">
                                <span className="material-symbols-rounded text-[16px]">check_circle</span>
                                <span className="text-[10px] font-black uppercase tracking-wider">Aprovado</span>
                              </div>
                            ) : result.status === 'rejected' ? (
                              <div className="flex items-center gap-1.5 px-3 py-1 bg-red-500/10 text-red-500 rounded-full border border-red-500/20">
                                <span className="material-symbols-rounded text-[16px]">cancel</span>
                                <span className="text-[10px] font-black uppercase tracking-wider">Rejeitado</span>
                              </div>
                            ) : (
                              <div className="flex items-center gap-1.5 px-3 py-1 bg-yellow-500/10 text-yellow-500 rounded-full border border-yellow-500/20">
                                <span className="material-symbols-rounded text-[16px]">pending</span>
                                <span className="text-[10px] font-black uppercase tracking-wider">Pendente</span>
                              </div>
                            )}
                            <span className="text-[10px] text-muted-foreground opacity-60 font-bold">
                              Confiança: {result.confianca}%
                            </span>
                          </div>
                        </div>
                      </CardHeader>

                      <CardContent className="p-6 md:p-8 pt-0 space-y-6">
                        <div className="grid grid-cols-2 gap-6">
                          <div className="space-y-1">
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Descrição</span>
                            <p className="font-bold text-foreground truncate">{result.descricao || 'Não identificado'}</p>
                          </div>
                          <div className="space-y-1 text-right">
                            <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Valor Total</span>
                            <p className="font-bold text-2xl text-primary">
                              {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(result.valor || 0)}
                            </p>
                          </div>
                        </div>

                        <div className="space-y-2">
                          <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 ml-1">Categoria</span>
                          {result.status === 'pending' ? (
                            <Select
                              value={result.categoria_id || ''}
                              onValueChange={(value) => handleCategoryChange(result.id, value)}
                            >
                              <SelectTrigger className="h-11 rounded-2xl bg-muted/30 border-border/5 focus:border-primary/30 focus:ring-primary/20 transition-all">
                                <SelectValue placeholder="Selecione uma categoria" />
                              </SelectTrigger>
                              <SelectContent className="rounded-2xl border-border/10">
                                {(result.tipo === 'despesa' ? categoriasDespesa : categoriasReceita).map((categoria) => (
                                  <SelectItem key={categoria.id} value={categoria.id} className="rounded-xl">
                                    {categoria.nome}
                                  </SelectItem>
                                ))}
                              </SelectContent>
                            </Select>
                          ) : (
                            <div className="flex items-center gap-2 px-4 py-2 bg-muted/30 rounded-2xl border border-border/5 w-fit">
                              <span className="material-symbols-rounded text-[18px] text-primary/60">category</span>
                              <span className="text-xs font-bold uppercase tracking-wider">{result.categoria || 'Geral'}</span>
                            </div>
                          )}
                        </div>

                        <div className="flex items-center gap-2 pt-4 border-t border-border/5">
                          {result.status === 'pending' && (
                            <div className="flex gap-2 w-full">
                              <Button
                                size="sm"
                                onClick={() => handleApproveResult(result)}
                                className="flex-1 h-11 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 transition-all font-bold gap-2"
                              >
                                <span className="material-symbols-rounded text-[18px]">check</span>
                                Aprovar
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleRejectResult(result.id)}
                                className="flex-1 h-11 rounded-2xl border-red-500/20 text-red-500 hover:bg-red-500/10 font-bold gap-2"
                              >
                                <span className="material-symbols-rounded text-[18px]">close</span>
                                Rejeitar
                              </Button>
                            </div>
                          )}

                          <div className="flex gap-2 ml-auto">
                            <EditarResultadoIAModal
                              resultado={result}
                              onSave={editarResultado}
                            />
                            <AlertDialog>
                              <AlertDialogTrigger asChild>
                                <Button size="icon" variant="outline" className="w-11 h-11 rounded-2xl border-red-500/10 text-red-500 hover:bg-red-500/10">
                                  <span className="material-symbols-rounded text-[20px]">delete</span>
                                </Button>
                              </AlertDialogTrigger>
                              <AlertDialogContent className="rounded-[32px] border-none shadow-premium bg-card">
                                <AlertDialogHeader>
                                  <AlertDialogTitle className="text-xl font-bold">Excluir resultado?</AlertDialogTitle>
                                  <AlertDialogDescription>
                                    Esta ação não pode ser desfeita. O resultado da análise será excluído permanentemente.
                                  </AlertDialogDescription>
                                </AlertDialogHeader>
                                <AlertDialogFooter className="gap-2">
                                  <AlertDialogCancel className="rounded-2xl font-bold">Cancelar</AlertDialogCancel>
                                  <AlertDialogAction
                                    onClick={() => excluirResultado(result.id)}
                                    className="rounded-2xl bg-red-500 hover:bg-red-600 font-bold"
                                  >
                                    Excluir
                                  </AlertDialogAction>
                                </AlertDialogFooter>
                              </AlertDialogContent>
                            </AlertDialog>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card className="rounded-[32px] border-none shadow-premium bg-card overflow-hidden">
              <CardHeader className="p-6 md:p-8 pb-0">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/5">
                    <span className="material-symbols-rounded text-[28px]">history</span>
                  </div>
                  <div>
                    <CardTitle className="text-xl font-bold text-foreground">
                      Histórico de Análises
                    </CardTitle>
                    <p className="text-sm text-muted-foreground">Visualize suas análises anteriores</p>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-6 md:p-8 pt-6">
                <div className="space-y-4">
                  {analysisResults.length === 0 ? (
                    <div className="text-center py-20 px-6">
                      <div className="w-20 h-20 bg-muted/30 rounded-[28px] flex items-center justify-center mx-auto mb-6 border border-border/5">
                        <span className="material-symbols-rounded text-[40px] text-muted-foreground/40">
                          folder_off
                        </span>
                      </div>
                      <h3 className="text-xl font-bold text-foreground mb-2">Nenhum registro encontrado</h3>
                      <p className="text-muted-foreground max-w-[300px] mx-auto leading-relaxed">
                        Faça upload de arquivos na aba <span className="text-primary/60 font-bold">Upload & Análise</span> para começar o seu histórico.
                      </p>
                    </div>
                  ) : (
                    <div className="grid gap-4">
                      {analysisResults.map((result) => (
                        <div
                          key={result.id}
                          className="group flex flex-col md:flex-row md:items-center justify-between p-6 bg-muted/20 hover:bg-muted/30 rounded-[24px] border border-border/5 transition-all gap-4"
                        >
                          <div className="flex items-center gap-4">
                            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shrink-0 transition-transform group-hover:scale-105">
                              <span className="material-symbols-rounded text-[28px]">receipt_long</span>
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-foreground truncate max-w-[200px] md:max-w-md">
                                {result.file_name}
                              </p>
                              <div className="flex items-center gap-2 mt-1">
                                <span className={`px-2 py-0.5 rounded-full text-[9px] font-black uppercase tracking-wider ${result.status === 'approved' ? 'bg-emerald-500/10 text-emerald-500' :
                                    result.status === 'rejected' ? 'bg-red-500/10 text-red-500' :
                                      'bg-yellow-500/10 text-yellow-500'
                                  }`}>
                                  {result.status === 'approved' ? 'Aprovado' : result.status === 'rejected' ? 'Rejeitado' : 'Pendente'}
                                </span>
                                <span className="w-1 h-1 rounded-full bg-border" />
                                <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">
                                  {new Date(result.data).toLocaleDateString()}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="flex items-center justify-between md:justify-end gap-6 pl-16 md:pl-0">
                            <div className="text-right">
                              <p className="text-lg font-bold text-foreground">
                                {new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(result.valor || 0)}
                              </p>
                            </div>

                            <div className="flex items-center gap-2">
                              <EditarResultadoIAModal
                                resultado={result}
                                onSave={editarResultado}
                              />
                              <Button
                                variant="outline"
                                size="icon"
                                onClick={() => excluirResultado(result.id)}
                                className="w-11 h-11 rounded-2xl border-red-500/10 text-red-500 hover:bg-red-500/10 transition-all shadow-sm"
                              >
                                <span className="material-symbols-rounded text-[20px]">delete</span>
                              </Button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

        </Tabs>
      </div>
    </DashboardLayout>
  );
};

export default IA;
