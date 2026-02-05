import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface RegisterFormProps {
  onSwitchToLogin: () => void;
}

export const RegisterForm = ({ onSwitchToLogin }: RegisterFormProps) => {
  const [name, setName] = useState("");
  const [organizationName, setOrganizationName] = useState("");
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    if (password !== confirmPassword) {
      toast({
        title: "Erro",
        description: "As senhas não coincidem.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    if (password.length < 6) {
      toast({
        title: "Erro",
        description: "A senha deve ter pelo menos 6 caracteres.",
        variant: "destructive",
      });
      setIsLoading(false);
      return;
    }

    const { error } = await signUp(email, password, name, organizationName, telefone);

    if (error) {
      toast({
        title: "Erro ao criar conta",
        description: error.message || "Ocorreu um erro ao tentar criar sua conta.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Conta criada com sucesso!",
        description: "Enviamos um link de confirmação para seu email.",
      });
      onSwitchToLogin();
    }
    setIsLoading(false);
  };

  return (
    <div className="flex flex-col items-stretch">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 ml-1" htmlFor="name">Nome completo</label>
          <input
            className="w-full px-5 py-3 rounded-2xl bg-slate-50 dark:bg-[#2A2A2A] border-none focus:ring-2 focus:ring-primary/40 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 outline-none text-sm"
            id="name"
            placeholder="Seu nome"
            type="text"
            value={name}
            onChange={(e) => setName(e.target.value)}
            required
          />
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 ml-1" htmlFor="organization">Empresa/Organização</label>
          <input
            className="w-full px-5 py-3 rounded-2xl bg-slate-50 dark:bg-[#2A2A2A] border-none focus:ring-2 focus:ring-primary/40 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 outline-none text-sm"
            id="organization"
            placeholder="ContaAI Finance"
            type="text"
            value={organizationName}
            onChange={(e) => setOrganizationName(e.target.value)}
            required
          />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 ml-1" htmlFor="whatsapp">WhatsApp</label>
            <input
              className="w-full px-5 py-3 rounded-2xl bg-slate-50 dark:bg-[#2A2A2A] border-none focus:ring-2 focus:ring-primary/40 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 outline-none text-sm"
              id="whatsapp"
              placeholder="(11) 9..."
              type="tel"
              value={telefone}
              onChange={(e) => setTelefone(e.target.value)}
              required
            />
          </div>
          <div className="space-y-1">
            <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 ml-1" htmlFor="email">Email</label>
            <input
              className="w-full px-5 py-3 rounded-2xl bg-slate-50 dark:bg-[#2A2A2A] border-none focus:ring-2 focus:ring-primary/40 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 outline-none text-sm"
              id="email"
              placeholder="seu@email.com"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 ml-1" htmlFor="password">Senha</label>
          <div className="relative">
            <input
              className="w-full px-5 py-3 rounded-2xl bg-slate-50 dark:bg-[#2A2A2A] border-none focus:ring-2 focus:ring-primary/40 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 outline-none text-sm"
              id="password"
              placeholder="Mín. 6 caracteres"
              type={showPassword ? "text" : "password"}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              type="button"
              onClick={() => setShowPassword(!showPassword)}
            >
              <span className="material-symbols-outlined text-[20px]">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-xs font-semibold text-slate-700 dark:text-slate-300 ml-1" htmlFor="confirmPassword">Confirmar Senha</label>
          <div className="relative">
            <input
              className="w-full px-5 py-3 rounded-2xl bg-slate-50 dark:bg-[#2A2A2A] border-none focus:ring-2 focus:ring-primary/40 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 outline-none text-sm"
              id="confirmPassword"
              placeholder="Confirme sua senha"
              type={showConfirmPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
            <button
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 transition-colors"
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
            >
              <span className="material-symbols-outlined text-[20px]">
                {showConfirmPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
        </div>

        <div className="pt-2">
          <button
            className={`w-full bg-primary hover:bg-orange-600 text-white font-bold py-4 rounded-2xl transition-all glow-on-hover shadow-lg shadow-primary/20 text-md active:scale-[0.98] ${isLoading ? "opacity-70 cursor-not-allowed" : ""}`}
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Criando conta..." : "Criar Minha Conta"}
          </button>
        </div>
      </form>

      <div className="mt-8 text-center pb-4">
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Já tem uma conta?
          <button
            type="button"
            onClick={onSwitchToLogin}
            className="text-primary font-bold hover:underline ml-1 inline sm:mt-0"
          >
            Fazer login
          </button>
        </p>
      </div>
    </div>
  );
};
