import { useEffect, useMemo, useRef, useState } from "react";
import {
  Users,
  Search,
  Mail,
  CalendarDays,
  UserCheck,
  UserX,
  RefreshCw,
} from "lucide-react";

import { gsap, useGSAP } from "../../animations/gsap";
import PageHeader from "../../components/ui/PageHeader";

import { getStaffMembers } from "../../services/staffService";
import type { User } from "../../types/auth";

export default function StaffPage() {
  const pageRef = useRef<HTMLDivElement>(null);

  const [staff, setStaff] = useState<User[]>([]);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");

  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch staff members
  const fetchStaff = async () => {
    try {
      setIsLoading(true);
      setError("");

      const data = await getStaffMembers();

      setStaff(data);
    } catch (error) {
      console.error("Failed to fetch staff:", error);
      setError("Unable to load staff members. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchStaff();
  }, []);

  // Filter staff members
  const filteredStaff = useMemo(() => {
    return staff.filter((member) => {
      const matchesSearch =
        member.name.toLowerCase().includes(search.toLowerCase()) ||
        member.email.toLowerCase().includes(search.toLowerCase());

      const matchesStatus =
        statusFilter === "ALL" ||
        (statusFilter === "ACTIVE" && member.isActive) ||
        (statusFilter === "INACTIVE" && !member.isActive);

      return matchesSearch && matchesStatus;
    });
  }, [staff, search, statusFilter]);

  // Statistics
  const activeStaff = staff.filter((member) => member.isActive).length;
  const inactiveStaff = staff.length - activeStaff;

  // GSAP animations
  useGSAP(
    () => {
      gsap.fromTo(
        ".staff-content",
        {
          y: 25,
          opacity: 0,
        },
        {
          y: 0,
          opacity: 1,
          duration: 0.7,
          stagger: 0.12,
          ease: "power3.out",
        },
      );
    },
    {
      scope: pageRef,
      dependencies: [isLoading, filteredStaff.length],
      revertOnUpdate: true,
    },
  );

  return (
    <div ref={pageRef} className="p-8">
      <PageHeader
        title="Staff Management"
        description="Manage NGO staff members and their information."
      />

      {/* Statistics */}
      <div className="staff-content mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatCard
          title="Total Staff"
          value={staff.length}
          icon={<Users size={21} />}
        />

        <StatCard
          title="Active Staff"
          value={activeStaff}
          icon={<UserCheck size={21} />}
        />

        <StatCard
          title="Inactive Staff"
          value={inactiveStaff}
          icon={<UserX size={21} />}
        />
      </div>

      {/* Search and Filters */}
      <div className="staff-content mb-6 flex flex-col gap-4 rounded-2xl border border-slate-800 bg-slate-900 p-5 sm:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500"
          />

          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search by name or email..."
            className="w-full rounded-xl border border-slate-700 bg-slate-950 py-3 pl-10 pr-4 text-sm text-white outline-none placeholder:text-slate-500 focus:border-emerald-500"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
          className="rounded-xl border border-slate-700 bg-slate-950 px-4 py-3 text-sm text-slate-300 outline-none focus:border-emerald-500"
        >
          <option value="ALL">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
        </select>

        <button
          onClick={fetchStaff}
          disabled={isLoading}
          className="flex items-center justify-center gap-2 rounded-xl border border-slate-700 px-4 py-3 text-sm text-slate-300 transition-colors hover:border-emerald-500 hover:text-emerald-400 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <RefreshCw
            size={17}
            className={isLoading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Staff Directory */}
      <div className="staff-content rounded-2xl border border-slate-800 bg-slate-900">
        <div className="flex items-center justify-between border-b border-slate-800 px-6 py-5">
          <div>
            <h2 className="text-lg font-semibold text-white">
              Staff Directory
            </h2>

            <p className="mt-1 text-sm text-slate-400">
              {filteredStaff.length} staff members found
            </p>
          </div>

          <Users size={22} className="text-emerald-400" />
        </div>

        {/* Loading State */}
        {isLoading ? (
          <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((item) => (
              <div
                key={item}
                className="animate-pulse rounded-xl border border-slate-800 p-5"
              >
                <div className="mb-4 h-12 w-12 rounded-full bg-slate-800" />
                <div className="mb-3 h-4 w-2/3 rounded bg-slate-800" />
                <div className="h-3 w-full rounded bg-slate-800" />
              </div>
            ))}
          </div>
        ) : error ? (
          /* Error State */
          <div className="flex min-h-64 flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 rounded-2xl bg-red-500/10 p-4">
              <RefreshCw size={28} className="text-red-400" />
            </div>

            <h3 className="font-semibold text-white">
              Something went wrong
            </h3>

            <p className="mt-2 text-sm text-slate-400">
              {error}
            </p>

            <button
              onClick={fetchStaff}
              className="mt-5 rounded-xl bg-emerald-500 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-emerald-600"
            >
              Try Again
            </button>
          </div>
        ) : filteredStaff.length === 0 ? (
          /* Empty State */
          <div className="flex min-h-64 flex-col items-center justify-center p-8 text-center">
            <div className="mb-4 rounded-2xl bg-emerald-500/10 p-4">
              <Users size={30} className="text-emerald-400" />
            </div>

            <h3 className="text-lg font-semibold text-white">
              No Staff Members Found
            </h3>

            <p className="mt-2 max-w-md text-sm text-slate-400">
              {search || statusFilter !== "ALL"
                ? "Try adjusting your search or filters."
                : "Staff member information will appear here once accounts are created."}
            </p>
          </div>
        ) : (
          /* Staff Cards */
          <div className="grid gap-4 p-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredStaff.map((member) => (
              <div
                key={member.id}
                className="group rounded-xl border border-slate-800 bg-slate-950/60 p-5 transition-colors hover:border-emerald-500/40"
              >
                {/* Staff Header */}
                <div className="mb-5 flex items-center justify-between">
                  <div className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/10 text-lg font-semibold text-emerald-400">
                    {member.name.charAt(0).toUpperCase()}
                  </div>

                  <span
                    className={`rounded-full px-3 py-1 text-xs font-medium ${
                      member.isActive
                        ? "bg-emerald-500/10 text-emerald-400"
                        : "bg-red-500/10 text-red-400"
                    }`}
                  >
                    {member.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                {/* Staff Information */}
                <h3 className="truncate text-base font-semibold text-white">
                  {member.name}
                </h3>

                <div className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                  <Mail size={15} className="shrink-0" />
                  <span className="truncate">{member.email}</span>
                </div>

                <div className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                  <Users size={15} />
                  <span>{member.role}</span>
                </div>

                <div className="mt-3 flex items-center gap-2 text-sm text-slate-400">
                  <CalendarDays size={15} />
                  <span>
                    Joined{" "}
                    {member.createdAt
                      ? new Date(member.createdAt).toLocaleDateString(
                          "en-IN",
                          {
                            day: "numeric",
                            month: "short",
                            year: "numeric",
                          },
                        )
                      : "N/A"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

// Reusable Statistics Card
function StatCard({
  title,
  value,
  icon,
}: {
  title: string;
  value: number;
  icon: React.ReactNode;
}) {
  return (
    <div className="rounded-2xl border border-slate-800 bg-slate-900 p-5 transition-colors hover:border-emerald-500/40">
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-400">{title}</p>

        <div className="rounded-xl bg-emerald-500/10 p-2.5 text-emerald-400">
          {icon}
        </div>
      </div>

      <h3 className="text-3xl font-bold text-white">{value}</h3>
    </div>
  );
}