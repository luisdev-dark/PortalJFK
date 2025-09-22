import { SidebarProvider, SidebarTrigger } from "@/components/ui/sidebar";
import { AppSidebar } from "@/components/layout/AppSidebar";
import { SearchBar } from "@/components/layout/SearchBar";
import { NotificationDropdown } from "@/components/layout/NotificationDropdown";
import { UserMenu } from "@/components/layout/UserMenu";
import { Button } from "@/components/ui/button";
import { useAppearance } from "@/contexts/AppearanceContext";
import { Moon, Sun } from "lucide-react";
import { Outlet } from "react-router-dom";

const AppLayout = () => {
  const { settings, toggleTheme } = useAppearance();

  return (
    <SidebarProvider>
      <div className="min-h-screen flex w-full bg-background-soft">
        <AppSidebar />
        
        <div className="flex-1 flex flex-col">
          {/* Header */}
          <header className="h-16 bg-background border-b border-border flex items-center px-6 shadow-soft">
            <div className="flex items-center gap-4 flex-1">
              <SidebarTrigger />
              <h1 className="font-heading font-medium text-lg text-foreground">
                Portal Escolar
              </h1>
              <SearchBar />
            </div>
            
            <div className="flex items-center gap-2">
              <Button
                variant="ghost"
                size="icon"
                onClick={toggleTheme}
                className="h-9 w-9"
              >
                {settings.theme === 'light' ? (
                  <Moon className="h-4 w-4" />
                ) : (
                  <Sun className="h-4 w-4" />
                )}
              </Button>
              <NotificationDropdown />
              <UserMenu />
            </div>
          </header>

          {/* Main Content */}
          <main className="flex-1 p-6">
            <Outlet />
          </main>
        </div>
      </div>
    </SidebarProvider>
  );
};

export default AppLayout;