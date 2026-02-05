import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useToast } from "@/hooks/use-toast";
import { useTheme } from "next-themes";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export const DashboardLayout = ({ children }: DashboardLayoutProps) => {
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const navigate = useNavigate();
  const { toast } = useToast();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const menuItems = [
    { icon: "dashboard", label: "Dashboard", path: "/dashboard" },
    { icon: "trending_up", label: "Receitas", path: "/receitas" },
    { icon: "trending_down", label: "Despesas", path: "/despesas" },
    { icon: "receipt_long", label: "Transações", path: "/transacoes" },
    { icon: "payments", label: "Dívidas", path: "/dividas" },
    { icon: "sell", label: "Categorias", path: "/categorias" },
    { icon: "analytics", label: "Relatórios", path: "/relatorios" },
    { icon: "ads_click", label: "Metas", path: "/metas" },
    { icon: "shopping_cart", label: "Mercado", path: "/mercado" },
    { icon: "directions_car", label: "Veículos", path: "/veiculos" },
    { icon: "person", label: "Perfil", path: "/perfil" },
    { icon: "smart_toy", label: "IA", path: "/ia" },
  ];

  const handleLogout = () => {
    localStorage.removeItem("userToken");
    localStorage.removeItem("userData");
    localStorage.removeItem("isAuthenticated");

    toast({
      title: "Logout realizado",
      description: "Você foi desconectado com sucesso.",
    });

    navigate("/");
  };

  const closeMobileMenu = () => {
    setIsMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-background flex relative font-sans">
      {/* Mobile Menu Button - Only show when menu is closed */}
      {!isMobileMenuOpen && (
        <div className="lg:hidden fixed top-4 left-4 z-50">
          <Button
            variant="ghost"
            size="icon"
            className="h-10 w-10 bg-white dark:bg-[#1E1E1E] shadow-md rounded-full hover:bg-gray-100 dark:hover:bg-white/10 transition-colors"
            onClick={() => setIsMobileMenuOpen(true)}
          >
            <span className="material-symbols-rounded">menu</span>
          </Button>
        </div>
      )}

      {/* Overlay for mobile menu */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 bg-black/40 backdrop-blur-sm z-40"
          onClick={closeMobileMenu}
        ></div>
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 h-screen
          ${isMobileMenuOpen
            ? "translate-x-0"
            : "-translate-x-full lg:translate-x-0"
          }
          transition-all duration-300
          bg-white dark:bg-[#0D0D0D] border-r border-border flex flex-col
          z-40
          ${isCollapsed ? "w-20" : "w-64"}
        `}
      >
        {/* Logo */}
        <div className="p-6 border-b border-border flex-shrink-0">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-primary rounded-xl p-2.5 shadow-lg shadow-primary/20">
                <span className="text-white font-bold text-xl leading-none">C</span>
              </div>
              {!isCollapsed && (
                <div className="flex flex-col">
                  <span className="text-xl font-bold text-foreground">ContaAI</span>
                  <span className="text-[10px] font-medium text-muted-foreground uppercase tracking-wider">Dashboard</span>
                </div>
              )}
            </div>

            {/* Mobile Close Button */}
            <Button
              variant="ghost"
              size="icon"
              className="lg:hidden h-8 w-8 hover:bg-gray-100 dark:hover:bg-white/5 transition-colors"
              onClick={closeMobileMenu}
            >
              <span className="material-symbols-rounded text-muted-foreground">close</span>
            </Button>
          </div>
        </div>

        {/* Collapse Button - Desktop only */}
        <Button
          variant="ghost"
          size="icon"
          className={`
            hidden lg:flex absolute top-7 -right-3
            h-6 w-6 rounded-full bg-white dark:bg-[#1A1A1A] border border-border
            hover:bg-gray-50 dark:hover:bg-white/10
            transition-all duration-200 shadow-sm
            items-center justify-center z-50
          `}
          onClick={() => setIsCollapsed(!isCollapsed)}
        >
          <span className="material-symbols-rounded text-xs text-muted-foreground">
            {isCollapsed ? "chevron_right" : "chevron_left"}
          </span>
        </Button>

        {/* Navigation */}
        <nav className="flex-1 p-4 overflow-y-auto space-y-1">
          {menuItems.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                onClick={closeMobileMenu}
                className={`
                  flex items-center rounded-xl text-sm font-medium transition-all duration-200 group
                  ${isActive
                    ? "bg-primary/10 text-primary"
                    : "text-muted-foreground hover:bg-gray-50 dark:hover:bg-white/5 hover:text-foreground"
                  } 
                  ${isCollapsed ? "justify-center px-0 py-3" : "px-4 py-3 space-x-3"}
                `}
                title={isCollapsed ? item.label : undefined}
              >
                <span className={`material-symbols-rounded ${isCollapsed ? "text-[24px]" : "text-[22px]"}`}>
                  {item.icon}
                </span>
                {!isCollapsed && <span>{item.label}</span>}
                {!isCollapsed && isActive && (
                  <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* Theme Toggle & Logout */}
        <div className="p-4 border-t border-border flex-shrink-0 space-y-2">
          <Button
            variant="ghost"
            className={`
              w-full text-muted-foreground hover:text-foreground hover:bg-gray-50 dark:hover:bg-white/5 rounded-xl transition-all
              ${isCollapsed ? "justify-center px-0 py-3" : "justify-start px-4 py-3"}
            `}
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            title={isCollapsed ? "Mudar Tema" : undefined}
          >
            <span className="material-symbols-rounded">
              {theme === "dark" ? "light_mode" : "dark_mode"}
            </span>
            {!isCollapsed && (
              <span className="ml-3 font-medium">
                {theme === "dark" ? "Modo Claro" : "Modo Escuro"}
              </span>
            )}
          </Button>

          <Button
            variant="ghost"
            className={`
              w-full text-muted-foreground hover:text-destructive hover:bg-destructive/5 rounded-xl transition-all
              ${isCollapsed ? "justify-center px-0 py-3" : "justify-start px-4 py-3"}
            `}
            onClick={() => {
              handleLogout();
              closeMobileMenu();
            }}
            title={isCollapsed ? "Sair" : undefined}
          >
            <span className="material-symbols-rounded">logout</span>
            {!isCollapsed && <span className="ml-3 font-medium">Sair da conta</span>}
          </Button>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`flex-1 min-h-screen ${isCollapsed ? "lg:ml-20" : "lg:ml-64"
          } transition-all duration-300`}
      >
        <div className="lg:hidden h-16"></div>
        <div className="max-w-[1600px] mx-auto">
          {children}
        </div>
      </main>
    </div>
  );
};

