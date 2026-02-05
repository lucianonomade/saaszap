import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { LoginForm } from "@/components/auth/LoginForm";
import { RegisterForm } from "@/components/auth/RegisterForm";
import { ForgotPasswordForm } from "@/components/auth/ForgotPasswordForm";
import { ResetPasswordForm } from "@/components/auth/ResetPasswordForm";

type AuthMode = "login" | "register" | "forgot-password" | "reset-password";

const Login = () => {
  const [searchParams] = useSearchParams();
  const [mode, setMode] = useState<AuthMode>(() => {
    return searchParams.get("type") === "recovery" ? "reset-password" : "login";
  });

  const toggleDarkMode = () => {
    document.documentElement.classList.toggle("dark");
  };

  const renderAuthForm = () => {
    switch (mode) {
      case "login":
        return (
          <LoginForm
            onSwitchToRegister={() => setMode("register")}
            onSwitchToForgot={() => setMode("forgot-password")}
          />
        );
      case "register":
        return <RegisterForm onSwitchToLogin={() => setMode("login")} />;
      case "forgot-password":
        return <ForgotPasswordForm onSwitchToLogin={() => setMode("login")} />;
      case "reset-password":
        return <ResetPasswordForm onSwitchToLogin={() => setMode("login")} />;
    }
  };

  return (
    <div className="bg-background-light dark:bg-background-dark text-slate-900 dark:text-slate-100 min-h-screen flex items-center justify-center overflow-x-hidden transition-colors duration-300">
      <div className="flex w-full min-h-screen">
        {/* Left Side - Illustration (Hidden on mobile) */}
        <div className="hidden lg:flex lg:w-1/2 flex-col justify-center items-center p-12 relative overflow-hidden bg-gradient-to-br from-[#FFFBF5] to-[#f7efe3] dark:from-[#1a1a1a] dark:to-[#121212]">
          <div className="absolute top-12 left-12 flex items-center gap-2">
            <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-white font-bold text-xl shadow-lg">C</div>
            <span className="text-2xl font-bold tracking-tight text-slate-800 dark:text-white">ContaAI</span>
          </div>

          <div className="relative w-full max-w-lg pr-4">
            {/* Conversation UI Simulation */}
            <div className="space-y-6 relative z-10 animate-in fade-in slide-in-from-bottom-8 duration-1000">
              {/* User Message */}
              <div className="flex justify-end">
                <div className="bg-white/80 dark:bg-white/10 backdrop-blur-md p-4 rounded-2xl rounded-tr-none shadow-xl border border-white/20 max-w-[85%] transform hover:scale-[1.02] transition-transform">
                  <p className="text-slate-800 dark:text-slate-200 font-medium">Gastei R$800 no carro</p>
                </div>
              </div>

              {/* AI Agent Message */}
              <div className="flex justify-start">
                <div className="bg-primary p-6 rounded-3xl rounded-tl-none shadow-2xl shadow-primary/30 max-w-[95%] transform hover:scale-[1.02] transition-transform">
                  <div className="flex items-center gap-2 mb-3">
                    <div className="w-6 h-6 bg-white/20 rounded-full flex items-center justify-center">
                      <span className="material-symbols-outlined text-white text-[14px]">smart_toy</span>
                    </div>
                    <span className="text-white text-[10px] font-bold uppercase tracking-wider">Agente IA</span>
                  </div>
                  <div className="space-y-3 text-white">
                    <p className="font-bold flex items-center gap-2 text-base">
                      <span className="text-xl">✅</span> Despesa registrada:
                    </p>
                    <div className="pl-6 space-y-2 border-l-2 border-white/20">
                      <p className="flex items-center gap-3 text-sm font-medium">
                        <span className="text-base">📝</span> Gasto com carro
                      </p>
                      <p className="flex items-center gap-3 text-sm font-medium">
                        <span className="text-base">💰</span> R$ 800,00
                      </p>
                      <p className="flex items-center gap-3 text-sm font-medium">
                        <span className="text-base">🏷️</span> Transporte
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Decorative Background Elements */}
            <div className="absolute -top-20 -right-20 w-64 h-64 bg-primary/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-primary/10 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
          </div>

          <div className="mt-16 text-center max-w-md">
            <h2 className="text-3xl font-bold mb-4">Seu assistente financeiro pessoal</h2>
            <p className="text-slate-500 dark:text-slate-400 text-lg">Inteligência e simplicidade para gerir seu patrimônio de forma automática.</p>
          </div>
        </div>

        {/* Right Side - Auth Form */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6 md:p-12 bg-white dark:bg-[#121212] lg:bg-transparent">
          <div className="w-full max-w-md">
            {/* Mobile Logo */}
            <div className="lg:hidden flex flex-col items-center mb-10">
              <div className="w-16 h-16 bg-primary rounded-2xl flex items-center justify-center text-white font-bold text-3xl shadow-xl mb-4">C</div>
              <h1 className="text-3xl font-bold tracking-tight">ContaAI</h1>
            </div>

            <div className="bg-white dark:bg-[#1E1E1E] p-8 md:p-12 rounded-[40px] shadow-2xl shadow-slate-200/50 dark:shadow-none border border-slate-100 dark:border-white/5 flex flex-col items-stretch min-h-[580px] justify-center transition-all duration-300 overflow-y-auto max-h-[90vh] custom-scrollbar">
              <div className="mb-12 text-center">
                <h2 className="text-3xl font-bold text-slate-900 dark:text-white tracking-tight">
                  {mode === "login" && "Bem-vindo de volta"}
                  {mode === "register" && "Comece agora"}
                  {mode === "forgot-password" && "Recupere sua senha"}
                  {mode === "reset-password" && "Nova senha"}
                </h2>
                <p className="text-slate-500 dark:text-slate-400 mt-3 text-base">
                  {mode === "login" && "Acesse sua conta para continuar"}
                  {mode === "register" && "Crie sua conta em poucos segundos"}
                  {mode === "forgot-password" && "Enviaremos um link de recuperação"}
                  {mode === "reset-password" && "Crie uma senha forte e segura"}
                </p>
              </div>

              {renderAuthForm()}
            </div>

            {/* Footer Links */}
            <div className="flex justify-center gap-8 text-[11px] font-medium uppercase tracking-widest text-slate-400 mt-10">
              <a className="hover:text-primary transition-colors cursor-pointer" href="#">Termos</a>
              <a className="hover:text-primary transition-colors cursor-pointer" href="#">Privacidade</a>
              <a className="hover:text-primary transition-colors cursor-pointer" href="#">Suporte</a>
            </div>
          </div>
        </div>
      </div>

      {/* Dark Mode Toggle */}
      <button
        className="fixed bottom-6 right-6 p-4 bg-white dark:bg-slate-800 rounded-full shadow-xl border border-slate-100 dark:border-white/10 hover:scale-110 transition-transform z-50 group"
        onClick={toggleDarkMode}
      >
        <span className="material-symbols-outlined dark:hidden group-hover:text-primary transition-colors">dark_mode</span>
        <span className="material-symbols-outlined hidden dark:block text-yellow-400">light_mode</span>
      </button>

      <style>{`
        .custom-scrollbar::-webkit-scrollbar {
          width: 6px;
        }
        .custom-scrollbar::-webkit-scrollbar-track {
          background: transparent;
        }
        .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #e2e8f0;
          border-radius: 10px;
        }
        .dark .custom-scrollbar::-webkit-scrollbar-thumb {
          background: #334155;
        }
      `}</style>
    </div>
  );
};

export default Login;
