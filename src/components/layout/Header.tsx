import {
  Search,
  Bell,
  ChevronDown,
  UserCircle,
  CalendarDays,
  SlidersHorizontal,
} from "lucide-react";

export default function Header() {
  return (
    <header className="flex h-16 shrink-0 items-center justify-between gap-4 bg-[#1e1e22] px-4 pl-14 lg:pl-0 lg:pr-4">
      <div className="relative w-full max-w-md">
        <Search
          size={15}
          className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          type="text"
          placeholder="Search for products, orders, customers..."
          className="w-full rounded-xl border border-white/5 bg-[#2a2a2f] py-2.5 pl-10 pr-10 text-xs text-slate-200 placeholder:text-slate-400 outline-none transition focus:border-amber-500/60"
        />
        <button
          type="button"
          aria-label="Filter search"
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-white"
        >
          <SlidersHorizontal size={14} />
        </button>
      </div>

      <div className="flex items-center gap-3">
        <button className="hidden items-center gap-2 rounded-xl border border-white/5 bg-[#2a2a2f] px-3.5 py-2 text-xs text-slate-200 transition hover:bg-[#323238] sm:flex">
          <CalendarDays size={14} className="text-slate-400" />
          <span>01 Dec 2026 - 31 Dec 2026</span>
          <ChevronDown size={13} className="text-slate-400" />
        </button>

        <button className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/5 bg-[#2a2a2f] text-slate-300 transition hover:bg-[#323238] hover:text-white">
          <Bell size={16} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border border-[#2a2a2f] bg-amber-500" />
        </button>

        <div className="flex items-center gap-2.5 pl-1">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200">
            <UserCircle size={22} />
          </div>
          <div className="hidden md:block">
            <p className="text-xs font-semibold text-white">
              Obeng Richard
            </p>
            <p className="text-[10px] text-slate-400">
              Admin
            </p>
          </div>
          <ChevronDown size={13} className="hidden text-slate-400 md:block" />
        </div>
      </div>
    </header>
  );
}
