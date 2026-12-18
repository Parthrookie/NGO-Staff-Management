import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import axios from "axios";
import {
  CalendarDays,
  Clock,
  Search,
  RefreshCw,
  Mail,
  User,
  Timer,
  Plus,
  X,
} from "lucide-react";

import { gsap, useGSAP } from "../../animations/gsap";
import PageHeader from "../../components/ui/PageHeader";
import { useAuth } from "../../context/AuthContext";

import {
  getShifts,
  createShift,
  type Shift,
  type ShiftStatus,
} from "../../services/shiftService";

import { getStaffMembers } from "../../services/staffService";
import type { User as StaffUser } from "../../types/auth";

interface ShiftForm {
  userId: string;
  date: string;
  startTime: string;
  endTime: string;
  breakMinutes: number;
}

const initialForm: ShiftForm = {
  userId: "",
  date: "",
  startTime: "09:00",
  endTime: "17:00",
  breakMinutes: 60,
};

export default function ShiftsPage() {
  const pageRef = useRef<HTMLDivElement>(null);
  const { user } = useAuth();

  const canCreateShift =
    user?.role === "ADMIN" || user?.role === "MANAGER";

  const [shifts, setShifts] = useState<Shift[]>([]);
  const [staffMembers, setStaffMembers] = useState<StaffUser[]>([]);

  const [search, setSearch] = useState("");
  const [selectedDate, setSelectedDate] = useState("");
  const [statusFilter, setStatusFilter] = useState<"ALL" | ShiftStatus>("ALL");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [form, setForm] = useState<ShiftForm>(initialForm);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchShifts = useCallback(async () => {
    try {
      setIsLoading(true);
      setError("");

      const filters: {
        status?: ShiftStatus;
        from?: string;
        to?: string;
      } = {};

      if (statusFilter !== "ALL") {
        filters.status = statusFilter;
      }

      if (selectedDate) {
        const start = new Date(`${selectedDate}T00:00:00`);
        const end = new Date(`${selectedDate}T23:59:59.999`);

        filters.from = start.toISOString();
        filters.to = end.toISOString();
      }

      const data = await getShifts(filters);
      setShifts(data);
    } catch (err) {
      console.error("Shifts fetch error:", err);
      setError("Unable to load shifts. Please try again.");
    } finally {
      setIsLoading(false);
    }
  }, [statusFilter, selectedDate]);

  useEffect(() => {
    fetchShifts();
  }, [fetchShifts]);

  const filteredShifts = useMemo(() => {
    const query = search.toLowerCase().trim();

    if (!query) return shifts;

    return shifts.filter(
      (shift) =>
        shift.user.name.toLowerCase().includes(query) ||
        shift.user.email.toLowerCase().includes(query),
    );
  }, [shifts, search]);

  useGSAP(
    () => {
      if (isLoading || error) return;

      gsap.fromTo(
        ".shift-content",
        { y: 25, opacity: 0 },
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
      dependencies: [isLoading, error, filteredShifts],
    },
  );

  const openCreateModal = async () => {
    setFormError("");
    setSuccessMessage("");
    setForm(initialForm);
    setIsModalOpen(true);

    try {
      const staff = await getStaffMembers();
      setStaffMembers(staff.filter((member) => member.isActive !== false));
    } catch (err) {
      console.error("Staff fetch error:", err);
      setFormError("Unable to load staff members. Please try again.");
    }
  };

  const handleCreateShift = async (
    event: React.FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault();
    setFormError("");
    setSuccessMessage("");

    if (!form.userId || !form.date || !form.startTime || !form.endTime) {
      setFormError("Please complete all required fields.");
      return;
    }

    const startsAt = new Date(
      `${form.date}T${form.startTime}`,
    );

    const endsAt = new Date(
      `${form.date}T${form.endTime}`,
    );

    if (endsAt <= startsAt) {
      setFormError("End time must be after start time.");
      return;
    }

    try {
      setIsSubmitting(true);

      await createShift({
        userId: form.userId,
        startsAt: startsAt.toISOString(),
        endsAt: endsAt.toISOString(),
        breakMinutes: form.breakMinutes,
      });

      setSuccessMessage("Shift created successfully.");
      setForm(initialForm);
      setIsModalOpen(false);

      await fetchShifts();
    } catch (err) {
      console.error("Create shift error:", err);

      if (axios.isAxiosError(err)) {
        setFormError(
          err.response?.data?.message || "Unable to create shift.",
        );
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const formatDateTime = (date: string) =>
    new Date(date).toLocaleString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });

  const getStatusStyle = (status: ShiftStatus) => {
    switch (status) {
      case "SCHEDULED":
        return "bg-blue-400/10 text-blue-400";
      case "COMPLETED":
        return "bg-emerald-400/10 text-emerald-400";
      case "CANCELLED":
        return "bg-red-400/10 text-red-400";
    }
  };

  return (
    <div ref={pageRef} className="p-8">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <PageHeader
          title="Shift Management"
          description="Create, manage, and monitor staff working schedules."
        />

        <div className="flex gap-3">
          <button
            onClick={fetchShifts}
            disabled={isLoading}
            className="flex items-center gap-2 rounded-xl border border-slate-700 bg-slate-900 px-4 py-2.5 text-sm font-medium text-slate-300 transition hover:border-emerald-500 hover:text-emerald-400 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={isLoading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          {canCreateShift && (
            <button
              onClick={openCreateModal}
              className="flex items-center gap-2 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-emerald-600"
            >
              <Plus size={18} />
              Create Shift
            </button>
          )}
        </div>
      </div>

      {successMessage && (
        <div className="mb-5 rounded-xl border border-emerald-500/20 bg-emerald-500/10 p-4 text-sm text-emerald-400">
          {successMessage}
        </div>
      )}

      {/* Search and Filters */}
      <div className="shift-content mb-6 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 md:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by staff name or email..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-500"
          />
        </div>

        <input
          type="date"
          value={selectedDate}
          onChange={(event) => setSelectedDate(event.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-300 outline-none focus:border-emerald-500"
        />

        <select
          value={statusFilter}
          onChange={(event) =>
            setStatusFilter(event.target.value as "ALL" | ShiftStatus)
          }
          className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-300 outline-none focus:border-emerald-500"
        >
          <option value="ALL">All Statuses</option>
          <option value="SCHEDULED">Scheduled</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {/* Loading */}
      {isLoading && (
        <div className="flex min-h-60 items-center justify-center">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-700 border-t-emerald-400" />
            <p className="mt-4 text-sm text-slate-400">
              Loading shifts...
            </p>
          </div>
        </div>
      )}

      {/* Error */}
      {!isLoading && error && (
        <div className="rounded-2xl border border-red-500/20 bg-red-500/5 p-8 text-center">
          <p className="text-red-400">{error}</p>
          <button
            onClick={fetchShifts}
            className="mt-4 rounded-lg bg-red-500/10 px-5 py-2 text-sm font-medium text-red-400"
          >
            Try Again
          </button>
        </div>
      )}

      {/* Shift List */}
      {!isLoading && !error && (
        <>
          <p className="mb-4 text-sm text-slate-400">
            Showing{" "}
            <span className="font-semibold text-white">
              {filteredShifts.length}
            </span>{" "}
            shifts
          </p>

          {filteredShifts.length > 0 ? (
            <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
              {filteredShifts.map((shift) => (
                <div
                  key={shift.id}
                  className="shift-content rounded-2xl border border-slate-800 bg-slate-900 p-6 transition-colors hover:border-slate-700"
                >
                  <div className="flex flex-wrap items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-400/10">
                        <User size={22} className="text-blue-400" />
                      </div>

                      <div>
                        <h3 className="font-semibold text-white">
                          {shift.user.name}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-slate-500">
                          <Mail size={12} />
                          {shift.user.email}
                        </p>
                      </div>
                    </div>

                    <span
                      className={`rounded-full px-3 py-1 text-xs font-medium ${getStatusStyle(shift.status)}`}
                    >
                      {shift.status}
                    </span>
                  </div>

                  <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <CalendarDays size={14} />
                        Starts
                      </div>
                      <p className="mt-2 text-sm font-medium text-white">
                        {formatDateTime(shift.startsAt)}
                      </p>
                    </div>

                    <div className="rounded-xl border border-slate-800 bg-slate-950/50 p-4">
                      <div className="flex items-center gap-2 text-xs text-slate-500">
                        <Clock size={14} />
                        Ends
                      </div>
                      <p className="mt-2 text-sm font-medium text-white">
                        {formatDateTime(shift.endsAt)}
                      </p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center gap-2 text-xs text-slate-400">
                    <Timer size={14} className="text-emerald-400" />
                    Break: {shift.breakMinutes} minutes
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="shift-content flex min-h-72 flex-col items-center justify-center rounded-2xl border border-slate-800 bg-slate-900 p-8 text-center">
              <div className="mb-4 rounded-2xl bg-blue-500/10 p-4">
                <CalendarDays size={30} className="text-blue-400" />
              </div>

              <h2 className="text-lg font-semibold text-white">
                No Shifts Found
              </h2>

              <p className="mt-2 max-w-md text-sm text-slate-400">
                No shifts match your current search or filter criteria.
              </p>
            </div>
          )}
        </>
      )}

      {/* Create Shift Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/70 p-4 backdrop-blur-sm">
          <div className="my-auto w-full max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-6 shadow-2xl">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-white">
                  Create New Shift
                </h2>
                <p className="mt-1 text-sm text-slate-400">
                  Assign a working schedule to a staff member.
                </p>
              </div>

              <button
                onClick={() => setIsModalOpen(false)}
                className="rounded-lg p-2 text-slate-400 transition hover:bg-slate-800 hover:text-white"
                aria-label="Close modal"
              >
                <X size={20} />
              </button>
            </div>

            {formError && (
              <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
                {formError}
              </div>
            )}

            <form onSubmit={handleCreateShift} className="space-y-5">
              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Select Staff Member
                </label>

                <select
                  required
                  value={form.userId}
                  onChange={(event) =>
                    setForm({ ...form, userId: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                >
                  <option value="">Choose a staff member</option>

                  {staffMembers.map((member) => (
                    <option key={member.id} value={member.id}>
                      {member.name} ({member.email})
                    </option>
                  ))}
                </select>

                {staffMembers.length === 0 && (
                  <p className="mt-2 text-xs text-amber-400">
                    No active staff members available.
                  </p>
                )}
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Shift Date
                </label>

                <input
                  required
                  type="date"
                  value={form.date}
                  onChange={(event) =>
                    setForm({ ...form, date: event.target.value })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    Start Time
                  </label>

                  <input
                    required
                    type="time"
                    value={form.startTime}
                    onChange={(event) =>
                      setForm({ ...form, startTime: event.target.value })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>

                <div>
                  <label className="mb-2 block text-sm font-medium text-slate-300">
                    End Time
                  </label>

                  <input
                    required
                    type="time"
                    value={form.endTime}
                    onChange={(event) =>
                      setForm({ ...form, endTime: event.target.value })
                    }
                    className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-slate-300">
                  Break Duration (minutes)
                </label>

                <input
                  required
                  type="number"
                  min="0"
                  value={form.breakMinutes}
                  onChange={(event) =>
                    setForm({
                      ...form,
                      breakMinutes: Number(event.target.value),
                    })
                  }
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-white outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-xl border border-slate-700 px-5 py-3 text-sm font-medium text-slate-300 transition hover:bg-slate-800"
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  disabled={isSubmitting || staffMembers.length === 0}
                  className="flex items-center justify-center gap-2 rounded-xl bg-emerald-500 px-5 py-3 text-sm font-medium text-white transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  {isSubmitting ? "Creating..." : "Create Shift"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}