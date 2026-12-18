import { useRef } from "react";
import { NavLink } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Clock,
  TrendingUp,
  LogOut,
  ShieldCheck,
} from "lucide-react";

import { gsap, useGSAP } from "../animations/gsap";
import { useAuth } from "../context/AuthContext";

const navigation = [
  { name: "Dashboard", path: "/dashboard", icon: LayoutDashboard },
  {
    name: "Staff",
    path: "/staff",
    icon: Users,
    allowedRoles: ["ADMIN", "MANAGER"],
  },
  { name: "Shifts", path: "/shifts", icon: CalendarDays },
  { name: "Attendance", path: "/attendance", icon: Clock },
  { name: "Overtime", path: "/overtime", icon: TrendingUp },
];

export default function Sidebar() {
  const container = useRef<HTMLElement>(null);
  const { logout, user } = useAuth();

  const visibleNavigation = navigation.filter(
    (item) =>
      !item.allowedRoles || item.allowedRoles.includes(user?.role ?? ""),
  );

  useGSAP(
    () => {
      gsap.from(".sidebar-item", {
        opacity: 0,
        x: -25,
        duration: 0.6,
        stagger: 0.1,
        ease: "power3.out",
      });
    },
    { scope: container },
  );

  return (
    <aside
      ref={container}
      className="flex min-h-screen w-64 flex-col border-r border-slate-800 bg-slate-950 p-5 text-white"
    >
      <div className="mb-12 flex items-center gap-3">
        <div className="rounded-xl bg-emerald-500 p-2">
          <ShieldCheck size={25} />
        </div>

        <div>
          <h2 className="font-bold">NGO Connect</h2>
          <p className="text-xs text-slate-500">Management Portal</p>
        </div>
      </div>

      <nav className="flex-1 space-y-2">
        <p className="mb-4 px-3 text-xs font-semibold uppercase tracking-wider text-slate-500">
          Workspace
        </p>

        {visibleNavigation.map((item) => {
          const Icon = item.icon;

          return (
            <NavLink
              key={item.name}
              to={item.path}
              className={({ isActive }) =>
                `sidebar-item flex items-center gap-3 rounded-xl px-3 py-3 text-sm transition-colors ${
                  isActive
                    ? "bg-emerald-500 text-slate-950 font-semibold"
                    : "text-slate-400 hover:bg-slate-900 hover:text-white"
                }`
              }
            >
              <Icon size={19} />
              {item.name}
            </NavLink>
          );
        })}
      </nav>

      <button
        onClick={logout}
        className="sidebar-item flex items-center gap-3 rounded-xl px-3 py-3 text-sm text-slate-400 transition-colors hover:bg-red-500/10 hover:text-red-400"
      >
        <LogOut size={19} />
        Sign Out
      </button>
    </aside>
  );
}