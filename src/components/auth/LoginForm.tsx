import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";

interface LoginFormProps {
  onSwitchToRegister: () => void;
  onSwitchToForgot: () => void;
}

export const LoginForm = ({ onSwitchToRegister, onSwitchToForgot }: LoginFormProps) => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { error } = await signIn(email, password);

    if (error) {
      toast({
        title: "Erro na autenticação",
        description: "Email ou senha incorretos.",
        variant: "destructive",
      });
    } else {
      toast({
        title: "Sucesso",
        description: "Bem-vindo de volta!",
      });
      navigate("/dashboard");
    }

    setIsLoading(false);
  };

  return (
    <div className="flex flex-col items-stretch">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1" htmlFor="email">Email</label>
          <input
            className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-[#2A2A2A] border-none focus:ring-2 focus:ring-primary/40 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
            id="email"
            name="email"
            placeholder="seu@email.com"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
        </div>

        <div className="space-y-2">
          <div className="flex justify-between items-center ml-1">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-300" htmlFor="password">Senha</label>
          </div>
          <div className="relative">
            <input
              className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-[#2A2A2A] border-none focus:ring-2 focus:ring-primary/40 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
              id="password"
              name="password"
              placeholder="Sua senha"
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
              <span className="material-symbols-outlined text-[22px]">
                {showPassword ? "visibility_off" : "visibility"}
              </span>
            </button>
          </div>
          <div className="flex justify-end pt-1">
            <button
              type="button"
              onClick={onSwitchToForgot}
              className="text-xs font-semibold text-primary hover:text-orange-600 transition-colors tracking-wide uppercase outline-none"
            >
              Esqueceu a senha?
            </button>
          </div>
        </div>

        <div className="pt-4">
          <button
            className={`w-full bg-primary hover:bg-orange-600 text-white font-bold py-4.5 rounded-2xl transition-all glow-on-hover shadow-lg shadow-primary/20 text-lg active:scale-[0.98] ${isLoading ? "opacity-70 cursor-not-allowed" : ""}`}
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Entrando..." : "Entrar na Conta"}
          </button>
        </div>
      </form>

      <div className="mt-12 text-center">
        <p className="text-slate-500 dark:text-slate-400 text-sm">
          Ainda não tem acesso?
          <button
            type="button"
            onClick={onSwitchToRegister}
            className="text-primary font-bold hover:underline ml-1 inline sm:mt-0"
          >
            Cadastre-se agora
          </button>
        </p>
      </div>
    </div>
  );
};
