import { LogOut, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";

interface AppHeaderProps {
  title: string;
  subtitle?: string;
  onLogout?: () => void;
}

const AppHeader = ({ title, subtitle, onLogout }: AppHeaderProps) => {
  const navigate = useNavigate();
  return (
    <header className="sticky top-0 z-30 border-b bg-card/80 backdrop-blur-md">
      <div className="container flex items-center justify-between gap-2 py-3 sm:py-4">
        <button
          onClick={() => navigate("/")}
          className="flex items-center gap-2 sm:gap-3 min-w-0"
        >
          <div className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-xl gradient-primary shadow-soft shrink-0">
            <GraduationCap className="h-5 w-5 sm:h-6 sm:w-6 text-primary-foreground" />
          </div>
          <div className="text-left min-w-0">
            <h1 className="text-sm sm:text-base font-bold truncate">{title}</h1>
            {subtitle && (
              <p className="text-xs text-muted-foreground truncate hidden sm:block">{subtitle}</p>
            )}
          </div>
        </button>
        {onLogout && (
          <Button variant="outline" size="sm" onClick={onLogout} className="shrink-0">
            <LogOut className="h-4 w-4 sm:mr-2" />
            <span className="hidden sm:inline">Logout</span>
          </Button>
        )}
      </div>
    </header>
  );
};

export default AppHeader;
