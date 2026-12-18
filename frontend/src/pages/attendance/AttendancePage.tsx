import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  ClipboardCheck,
  Search,
  CalendarDays,
  CheckCircle2,
  Clock,
  Timer,
  RefreshCw,
  Mail,
  LogIn,
  LogOut,
} from "lucide-react";
import axios from "axios";

import { gsap, useGSAP } from "../../animations/gsap";
import PageHeader from "../../components/ui/PageHeader";
import { useAuth } from "../../context/AuthContext";

import {
  getAttendanceHistory,
  clockIn,
  clockOut,
  type Attendance,
} from "../../services/attendanceService";

function getLocalDateString() {
  const date = new Date();
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export default function AttendancePage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  const [records, setRecords] = useState<Attendance[]>([]);
  const [activeSession, setActiveSession] = useState<Attendance | null>(null);

  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState(getLocalDateString());

  const [isLoading, setIsLoading] = useState(true);
  const [isProcessing, setIsProcessing] = useState(false);

  const [error, setError] = useState("");
  const [actionMessage, setActionMessage] = useState("");
  const [actionError, setActionError] = useState("");

  const isStaff = user?.role === "STAFF";

  const fetchAttendance = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const start = new Date(`${selectedDate}T00:00:00`);
      const end = new Date(`${selectedDate}T23:59:59.999`);

      const requests: Promise<Attendance[]>[] = [
        getAttendanceHistory({
          from: start.toISOString(),
          to: end.toISOString(),
        }),
      ];

      // Fetch all records for the logged-in staff member
      // to detect active sessions from previous dates too.
      if (isStaff && user) {
        requests.push(
          getAttendanceHistory({
            userId: user.id,
          }),
        );
      }

      const results = await Promise.all(requests);

      setRecords(results[0]);

      if (isStaff) {
        const staffRecords = results[1] ?? [];

        const active = staffRecords.find(
          (record) => !record.clockOut,
        );

        setActiveSession(active ?? null);
      }
    } catch (err) {
      console.error("Attendance fetch error:", err);
      setError("Unable to load attendance records. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedDate, isStaff, user]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const filteredRecords = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return records;

    return records.filter(
      (record) =>
        record.user.name.toLowerCase().includes(query) ||
        record.user.email.toLowerCase().includes(query),
    );
  }, [records, search]);

  const statistics = useMemo(() => {
    const presentStaff = new Set(
      records
        .filter((record) => record.status === "PRESENT")
        .map((record) => record.userId),
    );

    const lateStaff = new Set(
      records
        .filter((record) => record.status === "LATE")
        .map((record) => record.userId),
    );

    const activeSessions = records.filter(
      (record) => !record.clockOut,
    ).length;

    return {
      present: presentStaff.size,
      late: lateStaff.size,
      active: activeSessions,
    };
  }, [records]);

  useGSAP(
    () => {
      if (isLoading || error) return;

      gsap.fromTo(
        ".attendance-content",
        {
          y: 25,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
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

  const handleClockIn = async () => {
    try {
      setIsProcessing(true);
      setActionError("");
      setActionMessage("");

      await clockIn();

      setActionMessage("Clock-in recorded successfully.");

      await fetchAttendance();
    } catch (err) {
      console.error("Clock-in error:", err);

      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : null;

      setActionError(message || "Unable to clock in. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleClockOut = async () => {
    try {
      setIsProcessing(true);
      setActionError("");
      setActionMessage("");

      await clockOut();

      setActionMessage("Clock-out recorded successfully.");

      await fetchAttendance();
    } catch (err) {
      console.error("Clock-out error:", err);

      const message = axios.isAxiosError(err)
        ? err.response?.data?.message
        : null;

      setActionError(message || "Unable to clock out. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const formatTime = (date: string | null) => {
    if (!date) return "Not clocked out";

    return new Date(date).toLocaleTimeString("en-IN", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const formatDate = (date: string) =>
    new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });

  const getStatusStyle = (status: string) => {
    switch (status) {
      case "PRESENT":
        return "bg-emerald-400/10 text-emerald-400";

      case "ABSENT":
        return "bg-red-400/10 text-red-400";

      case "LATE":
        return "bg-orange-400/10 text-orange-400";

      default:
        return "bg-slate-400/10 text-slate-400";
    }
  };

  return (
    <div ref={pageRef} className="p-8">
      {/* Header */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <PageHeader
          title="Attendance Management"
          description="Track daily staff attendance and monitor check-in records."
        />

        <button
          onClick={fetchAttendance}
          disabled={isLoading || isProcessing}
          className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-emerald-500 hover:text-emerald-400 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Staff Clock Controls */}
      {isStaff && (
        <div className="attendance-content mb-6 rounded-2xl border border-slate-800 bg-slate-900 p-6">
          <div className="flex flex-wrap items-center justify-between gap-5">
            <div>
              <h2 className="text-lg font-semibold text-white">
                My Attendance
              </h2>

              <p className="mt-1 text-sm text-slate-400">
                Record your daily working hours.
              </p>

              <div className="mt-3 flex items-center gap-2 text-sm">
                <span
                  className={`h-2.5 w-2.5 rounded-full ${
                    activeSession ? "bg-emerald-400" : "bg-slate-500"
                  }`}
                />

                <span className="text-slate-300">
                  {activeSession
                    ? `Clocked in at ${formatTime(activeSession.clockIn)}`
                    : "You are currently clocked out"}
                </span>
              </div>
            </div>

            {!activeSession ? (
              <button
                onClick={handleClockIn}
                disabled={isProcessing || isLoading}
                className="flex items-center gap-2 rounded-xl bg-emerald-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogIn size={18} />
                {isProcessing ? "Processing..." : "Clock In"}
              </button>
            ) : (
              <button
                onClick={handleClockOut}
                disabled={isProcessing || isLoading}
                className="flex items-center gap-2 rounded-xl bg-red-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-red-600 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <LogOut size={18} />
                {isProcessing ? "Processing..." : "Clock Out"}
              </button>
            )}
          </div>

          {actionMessage && (
            <p className="mt-4 rounded-lg bg-emerald-500/10 p-3 text-sm text-emerald-400">
              {actionMessage}
            </p>
          )}

          {actionError && (
            <p className="mt-4 rounded-lg bg-red-500/10 p-3 text-sm text-red-400">
              {actionError}
            </p>
          )}
        </div>
      )}

      {/* Statistics */}
      <div className="attendance-content mb-6 grid grid-cols-1 gap-5 sm:grid-cols-3">
        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="text-emerald-400" size={22} />
            <span className="text-sm text-slate-400">Present Staff</span>
          </div>

          <h2 className="mt-4 text-2xl font-semibold text-white">
            {isLoading ? "..." : statistics.present}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center gap-3">
            <Clock className="text-orange-400" size={22} />
            <span className="text-sm text-slate-400">Late Staff</span>
          </div>

          <h2 className="mt-4 text-2xl font-semibold text-white">
            {isLoading ? "..." : statistics.late}
          </h2>
        </div>

        <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5">
          <div className="flex items-center gap-3">
            <Timer className="text-blue-400" size={22} />
            <span className="text-sm text-slate-400">Active Sessions</span>
          </div>

          <h2 className="mt-4 text-2xl font-semibold text-white">
            {isLoading ? "..." : statistics.active}
          </h2>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="attendance-content mb-6 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row">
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

        <div className="relative">
          <CalendarDays
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="date"
            value={selectedDate}
            onChange={(event) => setSelectedDate(event.target.value)}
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
              Loading attendance records...
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
          <p className="text-red-400">{error}</p>

          <button
            onClick={fetchAttendance}
            className="mt-4 rounded-lg bg-red-500/10 px-5 py-2 text-sm font-medium text-red-400 transition hover:bg-red-500/20"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Attendance Records */}
      {!isLoading && !error && (
        <>
          <div className="mb-4 flex items-center justify-between">
            <p className="text-sm text-slate-400">
              Showing{" "}
              <span className="font-semibold text-white">
                {filteredRecords.length}
              </span>{" "}
              attendance records
            </p>
          </div>

          {filteredRecords.length > 0 ? (
            <div className="space-y-4">
              {filteredRecords.map((record) => (
                <div
                  key={record.id}
                  className="attendance-content rounded-2xl border border-slate-800 bg-slate-900 p-5"
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-emerald-400/10 text-lg font-semibold text-emerald-400">
                        {record.user.name.charAt(0).toUpperCase()}
                      </div>

                      <div>
                        <h3 className="font-semibold text-white">
                          {record.user.name}
                        </h3>

                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <Mail size={12} />
                          {record.user.email}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(record.status)}`}
                    >
                      {record.status}
                    </span>
                  </div>

                  <div className="mt-5 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <CalendarDays size={14} />
                        Attendance Date
                      </div>

                      <p className="mt-2 text-sm font-medium text-white">
                        {formatDate(record.clockIn)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <LogIn size={14} />
                        Clock In
                      </div>

                      <p className="mt-2 text-sm font-medium text-emerald-400">
                        {formatTime(record.clockIn)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <LogOut size={14} />
                        Clock Out
                      </div>

                      <p className="mt-2 text-sm font-medium text-white">
                        {formatTime(record.clockOut)}
                      </p>
                    </div>
                  </div>

                  {record.notes && (
                    <div className="mt-4 rounded-xl border border-slate-800 bg-slate-950/50 p-3">
                      <p className="text-xs text-slate-500">Notes</p>
                      <p className="mt-1 text-sm text-slate-300">
                        {record.notes}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            <div className="attendance-content flex min-h-64 flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
              <div className="mb-4 rounded-2xl bg-blue-500/10 p-4">
                <ClipboardCheck size={30} className="text-blue-400" />
              </div>

              <h2 className="text-lg font-semibold text-white">
                No Attendance Records
              </h2>

              <p className="mt-2 max-w-md text-sm text-slate-400">
                No attendance records were found for the selected date
                or search criteria.
              </p>
            </div>
          )}
        </>
      )}
    </div>
  );
}