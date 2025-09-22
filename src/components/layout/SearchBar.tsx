import { Search, Filter } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { useState } from "react";

export const SearchBar = () => {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedFilter, setSelectedFilter] = useState("todos");

  const filtros = [
    { id: "todos", label: "Todos los contenidos" },
    { id: "cursos", label: "Cursos" },
    { id: "materiales", label: "Materiales educativos" },
    { id: "comunicados", label: "Comunicados" },
    { id: "notas", label: "Notas" },
  ];

  return (
    <div className="relative flex-1 max-w-md">
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 flex items-center gap-2">
        <Search className="h-4 w-4 text-muted-foreground" />
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" size="icon" className="h-4 w-4 p-0">
              <Filter className="h-3 w-3 text-muted-foreground" />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="start" className="w-48">
            {filtros.map((filtro) => (
              <DropdownMenuItem
                key={filtro.id}
                onClick={() => setSelectedFilter(filtro.id)}
                className={`font-body ${selectedFilter === filtro.id ? 'bg-primary-light text-primary' : ''}`}
              >
                {filtro.label}
              </DropdownMenuItem>
            ))}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <Input
        type="search"
        placeholder={`Buscar en ${filtros.find(f => f.id === selectedFilter)?.label.toLowerCase()}...`}
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
        className="pl-16 pr-4 font-body bg-background-soft border-border focus:border-primary"
      />

      {selectedFilter !== "todos" && (
        <Badge
          variant="secondary"
          className="absolute right-3 top-1/2 transform -translate-y-1/2 text-xs"
        >
          {filtros.find(f => f.id === selectedFilter)?.label}
        </Badge>
      )}
    </div>
  );
};