import { useEffect, useRef, useState } from "react";
import {
  Search,
  Bell,
  ChevronDown,
  UserCircle,
  CalendarDays,
  SlidersHorizontal,
  Settings,
  LogOut,
  User,
} from "lucide-react";

function toDateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function formatDate(value: string) {
  if (!value) return "";
  const date = new Date(`${value}T00:00:00`);
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(date);
}

type DatePreset = "Today" | "Yesterday" | "Custom";

export default function Header() {
  const today = toDateInputValue(new Date());
  const yesterdayDate = new Date();
  yesterdayDate.setDate(yesterdayDate.getDate() - 1);
  const yesterday = toDateInputValue(yesterdayDate);

  const [startDate, setStartDate] = useState(today);
  const [endDate, setEndDate] = useState(today);
  const [datePreset, setDatePreset] = useState<DatePreset>("Today");
  const [dateOpen, setDateOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const dateRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handlePointerDown(event: MouseEvent) {
      if (!dateRef.current?.contains(event.target as Node)) setDateOpen(false);
      if (!profileRef.current?.contains(event.target as Node)) setProfileOpen(false);
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setDateOpen(false);
        setProfileOpen(false);
      }
    }

    document.addEventListener("mousedown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, []);

  function selectPreset(preset: "Today" | "Yesterday") {
    const selectedDate = preset === "Today" ? today : yesterday;
    setStartDate(selectedDate);
    setEndDate(selectedDate);
    setDatePreset(preset);
    setDateOpen(false);
  }

  function applyCustomRange() {
    if (startDate && endDate && startDate <= endDate) {
      setDatePreset("Custom");
      setDateOpen(false);
    }
  }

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
        <div ref={dateRef} className="relative hidden sm:block">
          <button
            type="button"
            aria-expanded={dateOpen}
            onClick={() => {
              setDateOpen((open) => !open);
              setProfileOpen(false);
            }}
            className="flex items-center gap-2 rounded-xl border border-white/5 bg-[#2a2a2f] px-3.5 py-2 text-xs text-slate-200 transition hover:bg-[#323238]"
          >
            <CalendarDays size={14} className="text-slate-400" />
            <span>
              {datePreset === "Today"
                ? `Today · ${formatDate(today)}`
                : datePreset === "Yesterday"
                  ? `Yesterday · ${formatDate(yesterday)}`
                  : startDate === endDate
                    ? `Custom · ${formatDate(startDate)}`
                    : `Custom · ${formatDate(startDate)} - ${formatDate(endDate)}`}
            </span>
            <ChevronDown size={13} className="text-slate-400" />
          </button>

          {dateOpen && (
            <div className="absolute right-0 top-[calc(100%+10px)] z-50 w-[300px] rounded-xl border border-white/10 bg-[#2a2a2f] p-4 shadow-2xl">
              <p className="mb-3 text-xs font-semibold text-white">Date range</p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => selectPreset("Today")}
                  className={`flex-1 rounded-lg py-2 text-center text-xs font-semibold transition ${
                    datePreset === "Today"
                      ? "bg-amber-500 text-black shadow-md"
                      : "bg-white/5 text-slate-200 hover:bg-white/10"
                  }`}
                >
                  Today
                </button>
                <button
                  type="button"
                  onClick={() => selectPreset("Yesterday")}
                  className={`flex-1 rounded-lg py-2 text-center text-xs font-semibold transition ${
                    datePreset === "Yesterday"
                      ? "bg-amber-500 text-black shadow-md"
                      : "bg-white/5 text-slate-200 hover:bg-white/10"
                  }`}
                >
                  Yesterday
                </button>
                <button
                  type="button"
                  onClick={() => setDatePreset("Custom")}
                  className={`flex-1 rounded-lg py-2 text-center text-xs font-semibold transition ${
                    datePreset === "Custom"
                      ? "bg-amber-500 text-black shadow-md"
                      : "bg-white/5 text-slate-200 hover:bg-white/10"
                  }`}
                >
                  Custom
                </button>
              </div>
              <div className="my-3 h-px bg-white/5" />
              <div className="grid grid-cols-2 gap-3">
                <label className="text-[10px] font-medium text-slate-400">
                  From
                  <input
                    type="date"
                    value={startDate}
                    max={today}
                    onChange={(event) => {
                      setStartDate(event.target.value);
                      setDatePreset("Custom");
                    }}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#202024] px-2 py-2 text-xs text-slate-200 outline-none focus:border-amber-500"
                  />
                </label>
                <label className="text-[10px] font-medium text-slate-400">
                  To
                  <input
                    type="date"
                    value={endDate}
                    min={startDate}
                    max={today}
                    onChange={(event) => {
                      setEndDate(event.target.value);
                      setDatePreset("Custom");
                    }}
                    className="mt-1.5 w-full rounded-lg border border-white/10 bg-[#202024] px-2 py-2 text-xs text-slate-200 outline-none focus:border-amber-500"
                  />
                </label>
              </div>
              {startDate > endDate && (
                <p className="mt-2 text-[10px] text-rose-400">End date must be after the start date.</p>
              )}
              <button
                type="button"
                disabled={!startDate || !endDate || startDate > endDate}
                onClick={applyCustomRange}
                className="mt-4 w-full rounded-lg bg-amber-500 py-2 text-xs font-semibold text-black transition hover:bg-amber-400 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Apply range
              </button>
            </div>
          )}
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl border border-white/5 bg-[#2a2a2f] text-slate-300 transition hover:bg-[#323238] hover:text-white"
        >
          <Bell size={16} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border border-[#2a2a2f] bg-amber-500" />
        </button>

        <div ref={profileRef} className="relative">
          <button
            type="button"
            aria-haspopup="menu"
            aria-expanded={profileOpen}
            onClick={() => {
              setProfileOpen((open) => !open);
              setDateOpen(false);
            }}
            className="flex items-center gap-2.5 rounded-lg pl-1 transition hover:bg-white/5 md:px-2 md:py-1"
          >
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-white/10 text-slate-200">
              <UserCircle size={22} />
            </div>
            <div className="hidden text-left md:block">
              <p className="text-xs font-semibold text-white">Obeng Richard</p>
              <p className="text-[10px] text-slate-400">Admin</p>
            </div>
            <ChevronDown
              size={13}
              className={`hidden text-slate-400 transition-transform md:block ${profileOpen ? "rotate-180" : ""}`}
            />
          </button>

          {profileOpen && (
            <div
              role="menu"
              className="absolute right-0 top-[calc(100%+10px)] z-50 w-48 rounded-xl border border-white/10 bg-[#2a2a2f] p-1.5 shadow-2xl"
            >
              <button type="button" role="menuitem" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs text-slate-200 transition hover:bg-white/5">
                <User size={14} className="text-slate-400" />
                Profile
              </button>
              <button type="button" role="menuitem" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs text-slate-200 transition hover:bg-white/5">
                <Settings size={14} className="text-slate-400" />
                Account settings
              </button>
              <div className="my-1 h-px bg-white/5" />
              <button type="button" role="menuitem" className="flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-xs text-rose-400 transition hover:bg-rose-500/10">
                <LogOut size={14} />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
