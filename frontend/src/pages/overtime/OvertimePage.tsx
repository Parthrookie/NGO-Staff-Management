import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";

import {
  Timer,
  Search,
  CalendarDays,
  Clock,
  CheckCircle2,
  Hourglass,
  RefreshCw,
  Mail,
} from "lucide-react";

import axios from "axios";

import { gsap, useGSAP } from "../../animations/gsap";
import PageHeader from "../../components/ui/PageHeader";
import { useAuth } from "../../context/AuthContext";

import {
  calculateOvertime,
  type OvertimeResult,
} from "../../services/overtimeService";

import { getStaffMembers } from "../../services/staffService";

interface OvertimeRow {
  id: string;
  name: string;
  email: string;
  result: OvertimeResult;
}

function getCurrentMonth() {
  const date = new Date();

  return `${date.getFullYear()}-${String(
    date.getMonth() + 1,
  ).padStart(2, "0")}`;
}

function formatHours(minutes: number) {
  return `${(minutes / 60).toFixed(1)} hrs`;
}

export default function OvertimePage() {
  const pageRef = useRef<HTMLDivElement>(null);

  const { user } = useAuth();

  const [records, setRecords] = useState<OvertimeRow[]>([]);
  const [search, setSearch] = useState("");
  const [selectedMonth, setSelectedMonth] = useState(
    getCurrentMonth(),
  );

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const isStaff = user?.role === "STAFF";

  const fetchOvertime = useCallback(async () => {
    if (!user) return;

    try {
      setIsLoading(true);
      setError("");

      const [year, month] = selectedMonth.split("-").map(Number);

      const from = new Date(year, month - 1, 1);
      const to = new Date(year, month, 1);

      const filters = {
        from: from.toISOString(),
        to: to.toISOString(),
      };

      if (isStaff) {
        const result = await calculateOvertime({
          ...filters,
          userId: user.id,
        });

        setRecords([
          {
            id: user.id,
            name: user.name,
            email: user.email,
            result,
          },
        ]);
      } else {
        const staffMembers = await getStaffMembers();

        const results = await Promise.all(
          staffMembers.map(async (staff) => {
            const result = await calculateOvertime({
              ...filters,
              userId: staff.id,
            });

            return {
              id: staff.id,
              name: staff.name,
              email: staff.email,
              result,
            };
          }),
        );

        setRecords(results);
      }
    } catch (err) {
      console.error("Overtime fetch error:", err);

      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : null;

      setError(
        message || "Unable to load overtime records. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  }, [user, isStaff, selectedMonth]);

  useEffect(() => {
    fetchOvertime();
  }, [fetchOvertime]);

  const filteredRecords = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return records;

    return records.filter(
      (record) =>
        record.name.toLowerCase().includes(query) ||
        record.email.toLowerCase().includes(query),
    );
  }, [records, search]);

  const statistics = useMemo(() => {
    return records.reduce(
      (totals, record) => ({
        worked: totals.worked + record.result.totalWorkedMinutes,
        overtime:
          totals.overtime + record.result.totalOvertimeMinutes,
        daily:
          totals.daily + record.result.dailyOvertimeMinutes,
        weekly:
          totals.weekly + record.result.weeklyOvertimeMinutes,
      }),
      {
        worked: 0,
        overtime: 0,
        daily: 0,
        weekly: 0,
      },
    );
  }, [records]);

  useGSAP(
    () => {
      if (isLoading || error) return;

      gsap.fromTo(
        ".overtime-content",
        {
          y: 25,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.1,
          ease: "power3.out",
        },
      );
    },
    {
      scope: pageRef,
      dependencies: [isLoading, error, filteredRecords],
    },
  );

  return (
    <div ref={pageRef} className="p-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <PageHeader
          title="Overtime Management"
          description="Monitor additional working hours and overtime calculations."
        />

        <button
          onClick={fetchOvertime}
          disabled={isLoading}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-emerald-500 hover:text-emerald-400 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Overtime Summary */}
      <div className="overtime-content mb-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center gap-3">
            <Timer size={22} className="text-orange-400" />
            <span className="text-sm text-slate-400">
              Total Overtime
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-semibold text-white">
            {isLoading ? "..." : formatHours(statistics.overtime)}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center gap-3">
            <Hourglass size={22} className="text-yellow-400" />
            <span className="text-sm text-slate-400">
              Daily Overtime
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-semibold text-white">
            {isLoading ? "..." : formatHours(statistics.daily)}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 size={22} className="text-emerald-400" />
            <span className="text-sm text-slate-400">
              Total Worked
            </span>
          </div>

          <h2 className="mt-4 text-2xl font-semibold text-white">
            {isLoading ? "..." : formatHours(statistics.worked)}
          </h2>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="overtime-content mb-6 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row">
        {!isStaff && (
          <div className="relative flex-1">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
            />

            <input
              type="text"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search staff members..."
              className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-500"
            />
          </div>
        )}

        <div className="relative">
          <CalendarDays
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="month"
            value={selectedMonth}
            onChange={(event) =>
              setSelectedMonth(event.target.value)
            }
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-slate-300 outline-none focus:border-emerald-500"
          />
        </div>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-60 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />

            <p className="mt-4 text-sm text-slate-400">
              Calculating overtime records...
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
          <p className="text-red-400">{error}</p>

          <button
            onClick={fetchOvertime}
            className="mt-4 rounded-lg bg-red-500/10 px-5 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/20"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Overtime Records */}
      {!isLoading && !error && (
        <>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Showing{" "}
              <span className="font-semibold text-white">
                {filteredRecords.length}
              </span>{" "}
              staff records
            </p>
          </div>

          {filteredRecords.length > 0 ? (
            <div className="space-y-4">
              {filteredRecords.map((record) => (
                <div
                  key={record.id}
                  className="overtime-content rounded-2xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-orange-400/10 text-lg font-semibold text-orange-400">
                        {record.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3 className="font-semibold text-white">
                          {record.name}
                        </h3>

                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <Mail size={12} />
                          {record.email}
                        </p>
                      </div>
                    </div>

                    <span className="rounded-full bg-orange-400/10 px-3 py-1 text-xs font-medium text-orange-400">
                      {formatHours(
                        record.result.totalOvertimeMinutes,
                      )}{" "}
                      Overtime
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock size={14} />
                        Total Worked
                      </div>

                      <p className="mt-2 text-sm font-medium text-white">
                        {formatHours(
                          record.result.totalWorkedMinutes,
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Timer size={14} />
                        Daily Overtime
                      </div>

                      <p className="mt-2 text-sm font-medium text-orange-400">
                        {formatHours(
                          record.result.dailyOvertimeMinutes,
                        )}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Hourglass size={14} />
                        Weekly Overtime
                      </div>

                      <p className="mt-2 text-sm font-medium text-yellow-400">
                        {formatHours(
                          record.result.weeklyOvertimeMinutes,
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-500">
                    <span>
                      Overtime Multiplier:{" "}
                      <span className="font-semibold text-white">
                        {record.result.overtimeMultiplier}x
                      </span>
                    </span>

                    <span>
                      Total Overtime:{" "}
                      <span className="font-semibold text-orange-400">
                        {formatHours(
                          record.result.totalOvertimeMinutes,
                        )}
                      </span>
                    </span>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="overtime-content flex min-h-64 flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
              <div className="mb-4 rounded-2xl bg-orange-500/10 p-4">
                <Clock size={30} className="text-orange-400" />
              </div>

              <h2 className="text-lg font-semibold text-white">
                No Overtime Records
              </h2>

              <p className="mt-2 max-w-md text-sm text-slate-400">
                No staff overtime records were found for the selected
                month or search criteria.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}