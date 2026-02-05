import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";

interface ForgotPasswordFormProps {
  onSwitchToLogin: () => void;
}

export const ForgotPasswordForm = ({ onSwitchToLogin }: ForgotPasswordFormProps) => {
  const [email, setEmail] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [emailSent, setEmailSent] = useState(false);
  const { resetPassword } = useAuth();
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    const { error } = await resetPassword(email);

    if (error) {
      toast({
        title: "Erro",
        description: error.message || "Ocorreu um erro ao tentar enviar o email de recuperação.",
        variant: "destructive",
      });
    } else {
      setEmailSent(true);
      toast({
        title: "Sucesso!",
        description: "Email de recuperação enviado.",
      });
    }

    setIsLoading(false);
  };

  if (emailSent) {
    return (
      <div className="text-center space-y-8 animate-in fade-in zoom-in duration-300">
        <div className="bg-green-500/10 border border-green-500/20 rounded-[32px] p-8">
          <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center text-white mb-6 mx-auto shadow-lg shadow-green-500/20">
            <span className="material-symbols-outlined text-3xl">check</span>
          </div>
          <h3 className="text-green-600 font-bold text-xl mb-3 tracking-tight">Email enviado!</h3>
          <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">
            Enviamos as instruções de redefinição para <span className="font-bold text-slate-900 dark:text-white">{email}</span>.
            Confira sua caixa de entrada e spam.
          </p>
        </div>

        <button
          type="button"
          onClick={onSwitchToLogin}
          className="w-full bg-slate-50 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold py-4 rounded-2xl transition-all hover:bg-slate-100 dark:hover:bg-slate-700"
        >
          Voltar para o login
        </button>
      </div>
    );
  }

  return (
    <div className="flex flex-col items-stretch">
      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="space-y-2">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-300 ml-1" htmlFor="email">Email</label>
          <input
            className="w-full px-5 py-4 rounded-2xl bg-slate-50 dark:bg-[#2A2A2A] border-none focus:ring-2 focus:ring-primary/40 transition-all text-slate-900 dark:text-white placeholder:text-slate-400 outline-none"
            id="email"
            placeholder="seu@email.com"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <p className="text-[11px] text-slate-500 dark:text-slate-400 ml-2 mt-1">
            Enviaremos um link de confirmação para este endereço.
          </p>
        </div>

        <div className="pt-2">
          <button
            className={`w-full bg-primary hover:bg-orange-600 text-white font-bold py-4.5 rounded-2xl transition-all glow-on-hover shadow-lg shadow-primary/20 text-lg active:scale-[0.98] ${isLoading ? "opacity-70 cursor-not-allowed" : ""}`}
            type="submit"
            disabled={isLoading}
          >
            {isLoading ? "Enviando..." : "Recuperar Senha"}
          </button>
        </div>
      </form>

      <div className="mt-12 text-center">
        <button
          type="button"
          onClick={onSwitchToLogin}
          className="text-primary font-bold hover:underline inline"
        >
          Lembrei minha senha
        </button>
      </div>
    </div>
  );
};
