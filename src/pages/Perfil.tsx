

import { useState, useRef, useEffect } from "react";
import { DashboardLayout } from "@/components/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useProfile } from "@/hooks/useProfile";
import { ChangePasswordModal } from "@/components/auth/ChangePasswordModal";
import { DeleteAccountModal } from "@/components/auth/DeleteAccountModal";

const Perfil = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const { profile, loading, updateProfile, uploadAvatar } = useProfile();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [showChangePasswordModal, setShowChangePasswordModal] = useState(false);
  const [showDeleteAccountModal, setShowDeleteAccountModal] = useState(false);
  const [formData, setFormData] = useState({
    nome: "",
    email: "",
    telefone: "",
    endereco: "",
    avatar: ""
  });

  // Carregar dados do perfil quando disponível
  useEffect(() => {
    if (profile && user) {
      setFormData({
        nome: profile.name || "",
        email: user.email || "",
        telefone: profile.telefone || "",
        endereco: profile.endereco || "",
        avatar: profile.avatar_url || ""
      });
    }
  }, [profile, user]);

  const handleInputChange = (field: string, value: string) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleAvatarClick = () => {
    fileInputRef.current?.click();
  };

  const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (!file.type.startsWith('image/')) {
        toast({
          title: "Erro",
          description: "Por favor, selecione apenas arquivos de imagem.",
          variant: "destructive",
        });
        return;
      }

      if (file.size > 5 * 1024 * 1024) {
        toast({
          title: "Erro",
          description: "A imagem deve ter no máximo 5MB.",
          variant: "destructive",
        });
        return;
      }

      const avatarUrl = await uploadAvatar(file);

      if (avatarUrl) {
        setFormData(prev => ({
          ...prev,
          avatar: avatarUrl
        }));
      }
    }
  };

  const handleSave = async () => {
    if (!profile) return;

    const success = await updateProfile({
      name: formData.nome,
      telefone: formData.telefone,
      endereco: formData.endereco,
      avatar_url: formData.avatar
    });

    if (success) {
      setIsEditing(false);
    }
  };

  const handleCancel = () => {
    setIsEditing(false);
    if (profile && user) {
      setFormData({
        nome: profile.name || "",
        email: user.email || "",
        telefone: profile.telefone || "",
        endereco: profile.endereco || "",
        avatar: profile.avatar_url || ""
      });
    }
  };

  const getInitials = (name: string) => {
    if (!name) return "??";
    return name
      .split(' ')
      .map(n => n[0])
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const formatRegistrationDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-BR', {
      year: 'numeric',
      month: 'long'
    });
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="flex-1 flex items-center justify-center p-6">
          <div className="text-center space-y-4">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center text-primary mx-auto animate-pulse">
              <span className="material-symbols-rounded text-[32px] animate-spin">sync</span>
            </div>
            <p className="text-sm font-bold uppercase tracking-widest text-muted-foreground opacity-60">Carregando perfil...</p>
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="p-4 md:p-6 space-y-8 max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/5">
              <span className="material-symbols-rounded text-[32px]">account_circle</span>
            </div>
            <div>
              <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground">
                Perfil de Usuário
              </h2>
              <p className="text-sm md:text-base text-muted-foreground flex items-center gap-2">
                <span className="material-symbols-rounded text-sm text-primary/60">verified_user</span>
                Gerencie suas informações e segurança
              </p>
            </div>
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          {/* Avatar e informações básicas */}
          <Card className="lg:col-span-1 rounded-[32px] border-none shadow-premium bg-card overflow-hidden">
            <CardHeader className="text-center pb-6 pt-10 px-6">
              <div className="flex justify-center">
                <div className="relative group">
                  <div className="w-32 h-32 rounded-[40px] p-1 bg-gradient-to-tr from-primary/20 via-primary/5 to-primary/20 shadow-xl">
                    <Avatar className="w-full h-full rounded-[36px] cursor-pointer ring-4 ring-background" onClick={handleAvatarClick}>
                      <AvatarImage src={formData.avatar} className="object-cover" />
                      <AvatarFallback className="bg-primary/5 text-primary text-3xl font-bold">
                        {getInitials(formData.nome)}
                      </AvatarFallback>
                    </Avatar>
                  </div>

                  <Button
                    size="icon"
                    className="absolute -bottom-2 -right-2 rounded-2xl w-10 h-10 bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all scale-90 group-hover:scale-100"
                    onClick={handleAvatarClick}
                  >
                    <span className="material-symbols-rounded text-[20px]">photo_camera</span>
                  </Button>

                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                </div>
              </div>
              <CardTitle className="mt-6 text-xl font-bold text-foreground truncate px-2">{formData.nome}</CardTitle>
              <p className="text-sm text-muted-foreground opacity-70 font-medium truncate px-4">{formData.email}</p>
            </CardHeader>
            <CardContent className="space-y-4 px-8 pb-10">
              <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-2xl border border-border/5">
                <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <span className="material-symbols-rounded text-[20px]">calendar_today</span>
                </div>
                <div className="flex flex-col">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Membro desde</span>
                  <span className="text-sm font-bold text-foreground">{profile ? formatRegistrationDate(profile.created_at) : 'N/A'}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 p-3 bg-muted/20 rounded-2xl border border-border/5">
                <div className="w-8 h-8 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <span className="material-symbols-rounded text-[20px]">location_on</span>
                </div>
                <div className="flex flex-col min-w-0">
                  <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60">Endereço</span>
                  <span className="text-sm font-bold text-foreground truncate">{formData.endereco || "Não informado"}</span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Configurações de segurança */}
          <Card className="lg:col-span-2 rounded-[32px] border-none shadow-premium bg-card overflow-hidden">
            <CardHeader className="p-6 md:p-8 pb-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-500/10 rounded-2xl flex items-center justify-center text-orange-500 shadow-lg shadow-orange-500/5">
                  <span className="material-symbols-rounded text-[28px]">shield</span>
                </div>
                <div>
                  <CardTitle className="text-xl font-bold text-foreground">
                    Segurança
                  </CardTitle>
                  <p className="text-sm text-muted-foreground">Proteja sua conta e seus dados</p>
                </div>
              </div>
            </CardHeader>
            <CardContent className="p-6 md:p-8 pt-4 space-y-4">
              <Button
                variant="outline"
                className="w-full justify-start h-14 rounded-2xl border-border/10 hover:bg-muted/30 transition-all gap-4 group"
                onClick={() => setShowChangePasswordModal(true)}
              >
                <div className="w-10 h-10 bg-primary/10 rounded-xl flex items-center justify-center text-primary group-hover:scale-110 transition-transform">
                  <span className="material-symbols-rounded text-[20px]">lock_reset</span>
                </div>
                <div className="flex flex-col items-start translate-y-[1px]">
                  <span className="text-sm font-bold">Alterar Senha</span>
                  <span className="text-[10px] uppercase font-black tracking-widest text-muted-foreground opacity-60">Atualize sua credencial de acesso</span>
                </div>
                <span className="material-symbols-rounded ml-auto text-muted-foreground/40 group-hover:text-primary transition-colors">chevron_right</span>
              </Button>

              <Button
                variant="outline"
                className="w-full justify-start h-14 rounded-2xl border-red-500/10 hover:bg-red-500/5 transition-all gap-4 group text-red-500"
                onClick={() => setShowDeleteAccountModal(true)}
              >
                <div className="w-10 h-10 bg-red-500/10 rounded-xl flex items-center justify-center text-red-500 group-hover:scale-110 transition-transform">
                  <span className="material-symbols-rounded text-[20px]">person_remove</span>
                </div>
                <div className="flex flex-col items-start translate-y-[1px]">
                  <span className="text-sm font-bold">Excluir Conta</span>
                  <span className="text-[10px] uppercase font-black tracking-widest opacity-60">Remover permanentemente seus dados</span>
                </div>
                <span className="material-symbols-rounded ml-auto text-red-500/40 group-hover:text-red-500 transition-colors">chevron_right</span>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Informações Pessoais */}
        <Card className="rounded-[32px] border-none shadow-premium bg-card overflow-hidden">
          <CardHeader className="p-6 md:p-8 pb-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-primary/10 rounded-2xl flex items-center justify-center text-primary shadow-lg shadow-primary/5">
                <span className="material-symbols-rounded text-[28px]">badge</span>
              </div>
              <div>
                <CardTitle className="text-xl font-bold text-foreground">
                  Informações Pessoais
                </CardTitle>
                <p className="text-sm text-muted-foreground">Seus dados cadastrais básicos</p>
              </div>
            </div>

            {!isEditing ? (
              <Button
                onClick={() => setIsEditing(true)}
                className="h-11 px-6 rounded-2xl bg-primary hover:bg-primary/90 text-white shadow-lg shadow-primary/20 transition-all font-bold gap-2"
              >
                <span className="material-symbols-rounded text-[20px]">edit</span>
                Editar Perfil
              </Button>
            ) : (
              <div className="flex gap-2">
                <Button
                  onClick={handleSave}
                  className="h-11 px-6 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 transition-all font-bold gap-2"
                >
                  <span className="material-symbols-rounded text-[20px]">save</span>
                  Salvar
                </Button>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="h-11 px-6 rounded-2xl border-border/10 font-bold gap-2"
                >
                  <span className="material-symbols-rounded text-[20px]">close</span>
                  Cancelar
                </Button>
              </div>
            )}
          </CardHeader>
          <CardContent className="p-6 md:p-8 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-2">
                <Label htmlFor="nome" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 ml-1">
                  Nome Completo
                </Label>
                <div className="relative group">
                  <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                    person
                  </span>
                  <Input
                    id="nome"
                    value={formData.nome}
                    onChange={(e) => handleInputChange('nome', e.target.value)}
                    disabled={!isEditing}
                    className="h-12 pl-12 rounded-2xl bg-muted/20 border-border/5 focus:border-primary/30 focus:ring-primary/20 transition-all font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="email" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 ml-1">
                  E-mail Principal
                </Label>
                <div className="relative group">
                  <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                    mail
                  </span>
                  <Input
                    id="email"
                    type="email"
                    value={formData.email}
                    onChange={(e) => handleInputChange('email', e.target.value)}
                    disabled={!isEditing}
                    className="h-12 pl-12 rounded-2xl bg-muted/20 border-border/5 focus:border-primary/30 focus:ring-primary/20 transition-all font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="telefone" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 ml-1">
                  Telefone / WhatsApp
                </Label>
                <div className="relative group">
                  <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                    call
                  </span>
                  <Input
                    id="telefone"
                    value={formData.telefone}
                    onChange={(e) => handleInputChange('telefone', e.target.value)}
                    disabled={!isEditing}
                    className="h-12 pl-12 rounded-2xl bg-muted/20 border-border/5 focus:border-primary/30 focus:ring-primary/20 transition-all font-medium"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="endereco" className="text-[10px] font-black uppercase tracking-widest text-muted-foreground opacity-60 ml-1">
                  Endereço Residencial
                </Label>
                <div className="relative group">
                  <span className="material-symbols-rounded absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground group-focus-within:text-primary transition-colors">
                    home_pin
                  </span>
                  <Input
                    id="endereco"
                    value={formData.endereco}
                    onChange={(e) => handleInputChange('endereco', e.target.value)}
                    disabled={!isEditing}
                    className="h-12 pl-12 rounded-2xl bg-muted/20 border-border/5 focus:border-primary/30 focus:ring-primary/20 transition-all font-medium"
                  />
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Modais */}
      <ChangePasswordModal
        isOpen={showChangePasswordModal}
        onClose={() => setShowChangePasswordModal(false)}
      />

      <DeleteAccountModal
        isOpen={showDeleteAccountModal}
        onClose={() => setShowDeleteAccountModal(false)}
      />
    </DashboardLayout>
  );
};

export default Perfil;

