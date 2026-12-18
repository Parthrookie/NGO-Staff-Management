import { useRef, useState, type FormEvent } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { motion } from "motion/react";
import axios from "axios";

import {
  ShieldCheck,
  Users,
  Clock,
  ArrowRight,
  Sparkles,
} from "lucide-react";

import { gsap, useGSAP } from "../../animations/gsap";
import { loginUser } from "../../services/authService";
import { useAuth } from "../../context/AuthContext";

const features = [
  {
    icon: Users,
    title: "Centralized staff management",
    description: "Manage your entire team in one place.",
  },
  {
    icon: Clock,
    title: "Smart shift tracking",
    description: "Organize schedules and track attendance.",
  },
  {
    icon: ShieldCheck,
    title: "Secure role-based access",
    description: "Keep organizational data protected.",
  },
];

export default function LoginPage() {
  const container = useRef<HTMLDivElement>(null);

  const navigate = useNavigate();
  const { setUser, isAuthenticated } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  // GSAP Animations
  useGSAP(
    () => {
      const timeline = gsap.timeline({
        defaults: {
          ease: "power3.out",
        },
      });

      // Background decorations
      gsap.from(".login-decoration", {
        opacity: 0,
        scale: 0.5,
        duration: 1.5,
        stagger: 0.2,
        ease: "power2.out",
      });

      // Left section animations
      timeline
        .from(".login-brand", {
          opacity: 0,
          y: -25,
          duration: 0.7,
        })
        .from(
          ".login-eyebrow",
          {
            opacity: 0,
            y: 20,
            duration: 0.6,
          },
          "-=0.3",
        )
        .from(
          ".login-title-line",
          {
            opacity: 0,
            y: 65,
            rotateX: -20,
            duration: 0.9,
            stagger: 0.15,
          },
          "-=0.2",
        )
        .from(
          ".login-description",
          {
            opacity: 0,
            y: 25,
            duration: 0.7,
          },
          "-=0.5",
        )
        .from(
          ".login-feature",
          {
            opacity: 0,
            x: -45,
            duration: 0.7,
            stagger: 0.18,
          },
          "-=0.3",
        )
        .from(
          ".login-footer",
          {
            opacity: 0,
            y: 15,
            duration: 0.6,
          },
          "-=0.2",
        );

      // Login card animation
      timeline.from(
        ".login-card",
        {
          opacity: 0,
          scale: 0.92,
          x: 40,
          y: 30,
          duration: 0.9,
          ease: "back.out(1.2)",
        },
        "-=0.8",
      );

      // Floating background animation
      gsap.to(".login-decoration-one", {
        y: -25,
        x: 15,
        duration: 4,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });

      gsap.to(".login-decoration-two", {
        y: 25,
        x: -15,
        duration: 5,
        repeat: -1,
        yoyo: true,
        ease: "sine.inOut",
      });
    },
    { scope: container },
  );

  // Handle Login
  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setIsLoading(true);

    try {
      const response = await loginUser({
        email,
        password,
      });

      const { user, token } = response.data;

      localStorage.setItem("userToken", token);

      // AuthContext also saves user information in localStorage
      setUser(user);

      navigate("/dashboard");
    } catch (error: unknown) {
      if (axios.isAxiosError(error)) {
        setError(
          error.response?.data?.message ||
            "Login failed. Please try again.",
        );
      } else {
        setError("Something went wrong. Please try again.");
      }
    } finally {
      setIsLoading(false);
    }
  };

  // Redirect authenticated users
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <main
      ref={container}
      className="relative flex min-h-screen items-center justify-center overflow-hidden bg-slate-950 px-6 py-12 text-white"
    >
      {/* Background Decorations */}
      <div className="login-decoration login-decoration-one pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-emerald-500/10 blur-[100px]" />

      <div className="login-decoration login-decoration-two pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-teal-500/10 blur-[100px]" />

      <div className="relative z-10 grid w-full max-w-6xl items-center gap-16 lg:grid-cols-2">

        {/* LEFT SECTION */}
        <section className="relative">

          {/* Brand */}
          <div className="login-brand mb-12 flex items-center gap-3">
            <div className="rounded-2xl bg-emerald-500 p-3 text-slate-950 shadow-lg shadow-emerald-500/20">
              <ShieldCheck size={30} />
            </div>

            <div>
              <h2 className="text-xl font-bold tracking-tight">
                NGO Connect
              </h2>

              <p className="text-sm text-slate-400">
                Staff Management System
              </p>
            </div>
          </div>

          {/* Heading */}
          <div className="mb-6">
            <div className="login-eyebrow mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/20 bg-emerald-500/10 px-4 py-2 text-sm text-emerald-400">
              <Sparkles size={15} />
              Smarter NGO Management
            </div>

            <h1 className="text-5xl font-bold leading-tight tracking-tight md:text-6xl">
              <span className="login-title-line block">
                Manage your
              </span>

              <span className="login-title-line block">
                team.
              </span>

              <span className="login-title-line block text-emerald-400">
                Make an impact.
              </span>
            </h1>
          </div>

          {/* Description */}
          <p className="login-description max-w-lg text-lg leading-relaxed text-slate-400">
            A smarter way to manage staff schedules, attendance,
            shifts and overtime for your organization.
          </p>

          {/* Features */}
          <div className="mt-12 space-y-4">
            {features.map((feature) => {
              const Icon = feature.icon;

              return (
                <motion.div
                  key={feature.title}
                  whileHover={{
                    x: 8,
                    backgroundColor: "rgba(30, 41, 59, 0.65)",
                  }}
                  transition={{
                    duration: 0.25,
                    ease: "easeOut",
                  }}
                  className="login-feature flex cursor-default items-center gap-4 rounded-2xl border border-transparent p-3"
                >
                  <motion.div
                    whileHover={{
                      scale: 1.15,
                      rotate: 8,
                    }}
                    transition={{
                      type: "spring",
                      stiffness: 300,
                    }}
                    className="rounded-xl bg-emerald-500/10 p-3 text-emerald-400"
                  >
                    <Icon size={23} />
                  </motion.div>

                  <div>
                    <h3 className="font-semibold text-slate-200">
                      {feature.title}
                    </h3>

                    <p className="mt-1 text-sm text-slate-500">
                      {feature.description}
                    </p>
                  </div>
                </motion.div>
              );
            })}
          </div>

          {/* Footer */}
          <div className="login-footer mt-12 flex items-center gap-3 text-sm text-slate-500">
            <div className="h-px w-10 bg-slate-700" />
            <span>Empowering organizations through technology.</span>
          </div>
        </section>

        {/* RIGHT SECTION - LOGIN CARD */}
        <section className="login-card relative">

          <div className="absolute -inset-px rounded-[26px] bg-gradient-to-br from-emerald-500/30 via-transparent to-teal-500/20 opacity-70 blur-sm" />

          <div className="relative rounded-3xl border border-slate-800 bg-slate-900/95 p-8 shadow-2xl shadow-black/30 backdrop-blur-xl md:p-10">

            {/* Card Header */}
            <div className="mb-9">
              <div className="mb-6 inline-flex rounded-xl bg-emerald-500/10 p-3 text-emerald-400">
                <ShieldCheck size={26} />
              </div>

              <h2 className="text-3xl font-bold tracking-tight">
                Welcome back
              </h2>

              <p className="mt-2 text-slate-400">
                Sign in to access your organization dashboard.
              </p>
            </div>

            {/* Login Form */}
            <form onSubmit={handleLogin} className="space-y-6">

              {/* Email */}
              <div>
                <label
                  htmlFor="email"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Email address
                </label>

                <input
                  id="email"
                  type="email"
                  placeholder="admin@ngo.org"
                  value={email}
                  onChange={(event) =>
                    setEmail(event.target.value)
                  }
                  autoComplete="email"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3.5 text-white outline-none transition duration-300 placeholder:text-slate-600 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10"
                />
              </div>

              {/* Password */}
              <div>
                <label
                  htmlFor="password"
                  className="mb-2 block text-sm font-medium text-slate-300"
                >
                  Password
                </label>

                <input
                  id="password"
                  type="password"
                  placeholder="Enter your password"
                  value={password}
                  onChange={(event) =>
                    setPassword(event.target.value)
                  }
                  autoComplete="current-password"
                  required
                  className="w-full rounded-xl border border-slate-700 bg-slate-950 px-4 py-3.5 text-white outline-none transition duration-300 placeholder:text-slate-600 focus:border-emerald-400 focus:ring-4 focus:ring-emerald-400/10"
                />
              </div>

              {/* Error */}
              {error && (
                <motion.div
                  initial={{
                    opacity: 0,
                    y: -8,
                  }}
                  animate={{
                    opacity: 1,
                    y: 0,
                  }}
                  className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400"
                >
                  {error}
                </motion.div>
              )}

              {/* Submit */}
              <motion.button
                type="submit"
                disabled={isLoading}
                whileHover={
                  !isLoading
                    ? {
                        scale: 1.02,
                        boxShadow: "0px 8px 25px rgba(16, 185, 129, 0.2)",
                      }
                    : {}
                }
                whileTap={
                  !isLoading
                    ? {
                        scale: 0.97,
                      }
                    : {}
                }
                transition={{
                  duration: 0.2,
                }}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-emerald-500 py-3.5 font-semibold text-slate-950 transition-colors hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-slate-950/30 border-t-slate-950" />
                    Signing in...
                  </>
                ) : (
                  <>
                    Sign In
                    <ArrowRight size={18} />
                  </>
                )}
              </motion.button>
            </form>

            {/* Card Footer */}
            <div className="mt-9 border-t border-slate-800 pt-6 text-center">
              <p className="text-sm text-slate-500">
                NGO Staff Management Platform
              </p>
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}