import { useRef } from "react";
import { Bell, CalendarDays, ChevronDown } from "lucide-react";
import { gsap , useGSAP } from "../animations/gsap";
import { useAuth } from "../context/AuthContext";

export default function Topbar() {
  const containerRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  useGSAP(
    () => {
      const tl = gsap.timeline();

      tl.from(".topbar-item", {
        y: -15,
        opacity: 0,
        duration: 0.6,
        stagger: 0.12,
        ease: "power3.out",
      });
    },
    { scope: containerRef },
  );

  return (
    <header
      ref={containerRef}
      className="flex items-center justify-between border-b border-slate-800 bg-slate-950 px-8 py-5"
    >
      <div className="topbar-item">
        <p className="text-sm text-slate-500">Workspace / Dashboard</p>
        <h1 className="mt-1 text-xl font-semibold text-white">
          Dashboard
        </h1>
      </div>

      <div className="flex items-center gap-6">
        <div className="topbar-item hidden items-center gap-2 text-sm text-slate-400 sm:flex">
          <CalendarDays size={17} />
          <span>
            {new Date().toLocaleDateString("en-IN", {
              day: "numeric",
              month: "short",
              year: "numeric",
            })}
          </span>
        </div>

        <button className="topbar-item relative rounded-xl border border-slate-800 p-2.5 text-slate-400 transition hover:bg-slate-800 hover:text-white">
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full bg-emerald-400" />
        </button>

        <div className="topbar-item flex cursor-pointer items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-500/15 font-semibold text-emerald-400">
            {user?.name?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="hidden sm:block">
            <p className="text-sm font-medium text-white">
              {user?.name || "User"}
            </p>
            <p className="text-xs text-slate-500">
              {user?.role || "Staff"}
            </p>
          </div>

          <ChevronDown size={16} className="text-slate-500" />
        </div>
      </div>
    </header>
  );
}