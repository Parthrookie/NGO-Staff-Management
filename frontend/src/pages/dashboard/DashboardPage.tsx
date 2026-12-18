import { useCallback, useEffect, useRef, useState } from "react";
import {
  Users,
  Clock,
  UserCheck,
  Timer,
  RefreshCw,
  CalendarDays,
  Mail,
  LogIn,
  LogOut,
  BriefcaseBusiness,
  Hourglass,
} from "lucide-react";

import { gsap, useGSAP } from "../../animations/gsap";
import PageHeader from "../../components/ui/PageHeader";
import StatCard from "../../components/ui/StatCard";
import { useAuth } from "../../context/AuthContext";

import {
  getDashboardSummary,
  type DashboardSummary,
} from "../../services/dashboardService";

export default function DashboardPage() {
  const pageRef = useRef<HTMLDivElement>(null);

  const { user } = useAuth();

  const [dashboard, setDashboard] =
    useState<DashboardSummary | null>(null);

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const isStaff = user?.role === "STAFF";

  const fetchDashboard = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getDashboardSummary();

      setDashboard(data);
    } catch (err) {
      console.error("Dashboard fetch error:", err);
      setError("Unable to load dashboard data. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  // GSAP animations
  useGSAP(
    () => {
      if (isLoading || error || !dashboard) return;

      gsap.fromTo(
        ".stat-card",
        {
          y: 35,
          opacity: 0,
          scale: 0.95,
        },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: "power3.out",
        },
      );

      gsap.fromTo(
        ".dashboard-panel",
        {
          y: 25,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.15,
          ease: "power3.out",
          delay: 0.4,
        },
      );
    },
    {
      scope: pageRef,
      dependencies: [isLoading, error, dashboard],
    },
  );

  // Role-based statistics
  const statistics = dashboard
    ? isStaff
      ? [
          {
            title: "My Shifts",
            value: dashboard.statistics.totalShifts ?? 0,
            description: "Total assigned shifts",
            icon: BriefcaseBusiness,
            iconColor: "text-blue-400",
            iconBackground: "bg-blue-400/10",
          },
          {
            title: "Present Today",
            value: dashboard.statistics.presentToday,
            description: "Your attendance today",
            icon: UserCheck,
            iconColor: "text-emerald-400",
            iconBackground: "bg-emerald-400/10",
          },
          {
            title: "Overtime Hours",
            value: dashboard.statistics.overtimeHours,
            description: "Overtime this month",
            icon: Timer,
            iconColor: "text-orange-400",
            iconBackground: "bg-orange-400/10",
          },
          {
            title: "Worked Hours",
            value: dashboard.statistics.totalWorkedHours ?? 0,
            description: "Total hours worked this month",
            icon: Hourglass,
            iconColor: "text-purple-400",
            iconBackground: "bg-purple-400/10",
          },
        ]
      : [
          {
            title: "Total Staff",
            value: dashboard.statistics.totalStaff ?? 0,
            description: "Registered staff members",
            icon: Users,
            iconColor: "text-blue-400",
            iconBackground: "bg-blue-400/10",
          },
          {
            title: "Scheduled Shifts",
            value: dashboard.statistics.activeShifts ?? 0,
            description: "Shifts currently scheduled",
            icon: Clock,
            iconColor: "text-purple-400",
            iconBackground: "bg-purple-400/10",
          },
          {
            title: "Present Today",
            value: dashboard.statistics.presentToday,
            description: "Staff members checked in",
            icon: UserCheck,
            iconColor: "text-emerald-400",
            iconBackground: "bg-emerald-400/10",
          },
          {
            title: "Overtime Hours",
            value: dashboard.statistics.overtimeHours,
            description: "Total overtime this month",
            icon: Timer,
            iconColor: "text-orange-400",
            iconBackground: "bg-orange-400/10",
          },
        ]
    : [];

  const formatDateTime = (date: string) => {
    return new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  return (
    <div ref={pageRef} className="p-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <PageHeader
          title={isStaff ? "My Dashboard" : "Dashboard Overview"}
          description={
            isStaff
              ? "Track your shifts, attendance, and working hours."
              : "Monitor staff activity, shifts, attendance, and overtime."
          }
        />

        <button
          onClick={fetchDashboard}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-emerald-500 hover:text-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Loading State */}
      {isLoading && (
        <div className="flex min-h-60 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />

            <p className="mt-4 text-sm text-slate-400">
              Loading dashboard data...
            </p>
          </div>
        </div>
      )}

      {/* Error State */}
      {!isLoading && error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
          <p className="text-red-400">{error}</p>

          <button
            onClick={fetchDashboard}
            className="mt-4 rounded-lg bg-red-500/10 px-5 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/20"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Dashboard Content */}
      {!isLoading && !error && dashboard && (
        <>
          {/* Statistics */}
          <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
            {statistics.map((stat) => (
              <StatCard key={stat.title} {...stat} />
            ))}
          </div>

          {/* Dashboard Panels */}
          <div className="mt-8 grid grid-cols-1 gap-5 xl:grid-cols-2">
            {/* Recent Attendance */}
            <section className="dashboard-panel rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {isStaff ? "My Recent Attendance" : "Today's Activity"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    {isStaff
                      ? "Your recent attendance records."
                      : "Recent staff attendance records."}
                  </p>
                </div>

                <div className="rounded-xl bg-emerald-400/10 p-3">
                  <UserCheck
                    size={20}
                    className="text-emerald-400"
                  />
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {dashboard.recentAttendance.length > 0 ? (
                  dashboard.recentAttendance.map((record) => (
                    <div
                      key={record.id}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/50 p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-emerald-400/10 font-semibold text-emerald-400">
                          {(record.user?.name ?? user?.name ?? "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {isStaff
                              ? "My Attendance"
                              : record.user?.name ?? "Unknown Staff"}
                          </p>

                          {!isStaff && record.user?.email && (
                            <p className="mt-1 flex items-center gap-1 truncate text-xs text-slate-500">
                              <Mail size={12} />
                              {record.user.email}
                            </p>
                          )}

                          <p className="mt-1 text-xs text-slate-500">
                            {record.status}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <div className="flex items-center justify-end gap-1 text-xs text-emerald-400">
                          <LogIn size={13} />
                          {formatDateTime(record.clockIn)}
                        </div>

                        <div className="mt-2 flex items-center justify-end gap-1 text-xs text-slate-500">
                          <LogOut size={13} />
                          {record.clockOut
                            ? formatDateTime(record.clockOut)
                            : "Still working"}
                        </div>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-700">
                    <p className="text-sm text-slate-500">
                      No recent attendance available.
                    </p>
                  </div>
                )}
              </div>
            </section>

            {/* Upcoming Shifts */}
            <section className="dashboard-panel rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="text-lg font-semibold text-white">
                    {isStaff ? "My Upcoming Shifts" : "Upcoming Shifts"}
                  </h2>

                  <p className="mt-1 text-sm text-slate-400">
                    {isStaff
                      ? "Your next scheduled shifts."
                      : "Next scheduled staff shifts."}
                  </p>
                </div>

                <div className="rounded-xl bg-purple-400/10 p-3">
                  <CalendarDays
                    size={20}
                    className="text-purple-400"
                  />
                </div>
              </div>

              <div className="mt-6 space-y-4">
                {dashboard.upcomingShifts.length > 0 ? (
                  dashboard.upcomingShifts.map((shift) => (
                    <div
                      key={shift.id}
                      className="flex items-center justify-between gap-4 rounded-xl border border-slate-800 bg-slate-950/50 p-4"
                    >
                      <div className="flex min-w-0 items-center gap-3">
                        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-purple-400/10 font-semibold text-purple-400">
                          {(shift.user?.name ?? user?.name ?? "U")
                            .charAt(0)
                            .toUpperCase()}
                        </div>

                        <div className="min-w-0">
                          <p className="truncate text-sm font-medium text-white">
                            {isStaff
                              ? "My Shift"
                              : shift.user?.name ?? "Unknown Staff"}
                          </p>

                          <p className="mt-1 truncate text-xs text-slate-500">
                            {formatDateTime(shift.startsAt)}
                          </p>
                        </div>
                      </div>

                      <div className="shrink-0 text-right">
                        <span className="rounded-full bg-emerald-400/10 px-3 py-1 text-xs font-medium text-emerald-400">
                          Scheduled
                        </span>

                        <p className="mt-2 text-xs text-slate-500">
                          Until {formatDateTime(shift.endsAt)}
                        </p>
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="flex h-40 items-center justify-center rounded-xl border border-dashed border-slate-700">
                    <p className="text-sm text-slate-500">
                      No upcoming shifts available.
                    </p>
                  </div>
                )}
              </div>
            </section>
          </div>
        </>
      )}
    </div>
  );
}