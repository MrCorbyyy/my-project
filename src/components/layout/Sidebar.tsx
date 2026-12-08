
import { useState } from "react";
import {
  LayoutDashboard,
  ChartNoAxesCombined,
  ShoppingCart,
  Package,
  Users,
  Megaphone,
  FileText,
  Settings,
  Menu,
  X,
  BarChart3,
  ScanBarcode,
} from "lucide-react";

const menuItems = [
  { name: "Dashboard", icon: LayoutDashboard },
  { name: "POS Checkout", icon: ScanBarcode },
  { name: "Analytics", icon: ChartNoAxesCombined },
  { name: "Orders", icon: ShoppingCart },
  { name: "Products", icon: Package },
  { name: "Customers", icon: Users },
  { name: "Marketing", icon: Megaphone },
  { name: "Reports", icon: FileText },
  { name: "Settings", icon: Settings },
];

interface SidebarProps {
  activeItem: string;
  onSelect: (item: string) => void;
}

export default function Sidebar({ activeItem, onSelect }: SidebarProps) {
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setMobileOpen(!mobileOpen)}
        className="fixed left-4 top-4 z-[60] rounded-xl border border-white/10 bg-[#2a2a2f] p-2 text-white lg:hidden"
      >
        {mobileOpen ? <X size={20} /> : <Menu size={20} />}
      </button>


      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 z-40 bg-black/60 lg:hidden"
        />
      )}

a      <aside
        className={`
          fixed inset-y-0 left-0 z-50 flex w-64 flex-col
          overflow-y-auto bg-[#1e1e22]
          px-4 py-5 text-white
          transition-transform duration-300
          lg:relative lg:inset-auto lg:z-auto
          lg:h-full lg:w-[200px]
          lg:shrink-0 lg:translate-x-0
          xl:w-[210px]
          ${mobileOpen ? "translate-x-0" : "-translate-x-full"}
        `}
      >
        {/* Logo */}
        <div className="mb-9 flex items-center gap-2.5 px-2">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-500/15 text-amber-400">
            <BarChart3 size={19} />
          </div>

          <div>
            <h1 className="text-base font-bold tracking-tight">
              
            </h1>
            <p className="text-[8px] uppercase tracking-[1.5px] text-slate-500">
              POS Management
            </p>
          </div>
        </div>

        
        <p className="mb-3 px-3 text-[9px] font-semibold uppercase tracking-widest text-slate-500">
          Main Menu
        </p>

      
        <nav className="flex-1 space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.name;

            return (
              <button
                key={item.name}
                onClick={() => {
                  onSelect(item.name);
                  setMobileOpen(false);
                }}
                className={`
                  flex w-full items-center gap-3 rounded-xl
                  px-3 py-3 text-left text-[12px] font-medium
                  transition-all duration-200
                  ${
                    isActive
                      ? "bg-[#343438] text-white"
                      : "text-slate-400 hover:bg-white/5 hover:text-white"
                  }
                `}
              >
                <Icon
                  size={16}
                  className={
                    isActive ? "text-amber-400" : "text-slate-400"
                  }
                />

                <span>{item.name}</span>

                {isActive && (
                  <span className="ml-auto h-1.5 w-1.5 rounded-full bg-amber-400" />
                )}
              </button>
            );
          })}
        </nav>

        

        {/* Footer */}
        <div className="mt-4 border-t border-white/5 pt-3 text-center">
          <p className="text-[9px] text-slate-500">
            Quantro POS © 2026
          </p>
        </div>
      </aside>
    </>
  );
}
