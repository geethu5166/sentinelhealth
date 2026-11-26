import React, { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { ArrowRight, Loader2 } from "lucide-react";
import { useAuth } from "../auth/AuthProvider";
import { cn } from "../lib/utils";

const OPERATOR_ROLES = [
  {
    role: "workplace_safety_manager",
    email: "safety@demo.local",
    name: "Vikram Patel",
    title: "Workplace Safety Manager",
    focus: "Site playbooks, heat and PPE response",
  },
  {
    role: "public_health_analyst",
    email: "analyst@demo.local",
    name: "Dr. Ananya Sharma",
    title: "Public Health Lead",
    focus: "District signals, episode triage",
  },
  {
    role: "occupational_health_analyst",
    email: "ohanalyst@demo.local",
    name: "Rajesh Kumar",
    title: "Occupational Health Analyst",
    focus: "Workforce absence and exposure review",
  },
  {
    role: "privacy_officer",
    email: "privacy@demo.local",
    name: "Meera Iyer",
    title: "Privacy Officer",
    focus: "Suppression policy and disclosure controls",
  },
];

export const LoginPage: React.FC = () => {
  const { loginAsDemoUser, isAuthenticated, isLoading } = useAuth();
  const navigate = useNavigate();
  const [pendingEmail, setPendingEmail] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  if (!isLoading && isAuthenticated) {
    return <Navigate to="/overview" replace />;
  }

  const handleOperatorLogin = async (role: string, email: string) => {
    setError(null);
    setPendingEmail(email);
    try {
      await loginAsDemoUser(role, email);
      navigate("/overview");
    } catch {
      setError("Could not start the operator session. Try again.");
    } finally {
      setPendingEmail(null);
    }
  };

  return (
    <div className="relative min-h-screen login-atmosphere text-[#eef0f5]">
      <div className="relative z-10 mx-auto flex min-h-screen max-w-6xl flex-col justify-center gap-12 px-6 py-12 lg:flex-row lg:items-center lg:gap-20">
        <section className="animate-enter max-w-xl space-y-6 lg:flex-1">
          <div className="inline-flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-[#eef0f5] font-display text-sm font-medium tracking-tight text-[#0b0d14]">
              SH
            </div>
            <div>
              <p className="font-display text-xl font-medium tracking-tight">SentinelHealth</p>
              <p className="text-xs text-[#a3a9b8]">Early warning console</p>
            </div>
          </div>

          <h1 className="font-display max-w-md text-[2rem] font-medium leading-[1.15] tracking-tight text-[#eef0f5] sm:text-[2.5rem]">
            Live environmental screening for accountable prevention
          </h1>
          <p className="max-w-md text-sm leading-relaxed text-[#a3a9b8]">
            Train ensemble baselines on Open-Meteo feeds, fuse EWMA and CUSUM residual monitors, and route
            privacy-preserving episodes to role-based playbooks with audit trails.
          </p>

          <ul className="space-y-1.5 text-xs text-[#7a8296]">
            <li>Small-cell suppression</li>
            <li>Ensemble · EWMA · CUSUM</li>
            <li>Asia/Kolkata · realtime weather</li>
          </ul>
        </section>

        <section className="w-full max-w-md lg:flex-1">
          <div className="rounded-2xl border border-white/[0.08] bg-[#11141c] p-6 text-[#eef0f5]">
            <div className="mb-5 space-y-1">
              <h2 className="font-display text-base font-medium tracking-tight">Operator access</h2>
              <p className="text-xs leading-relaxed text-[#a3a9b8]">
                Select your role to enter the decision console. Sessions stay scoped to this browser.
              </p>
            </div>

            <ul className="space-y-2">
              {OPERATOR_ROLES.map((operator) => {
                const busy = pendingEmail === operator.email;
                return (
                  <li key={operator.email}>
                    <button
                      type="button"
                      data-testid={`operator-login-${operator.role}`}
                      aria-label={`${operator.name}, ${operator.title}`}
                      disabled={!!pendingEmail}
                      onClick={() => handleOperatorLogin(operator.role, operator.email)}
                      className={cn(
                        "group flex w-full items-center justify-between gap-3 rounded-[10px] border border-white/[0.08] bg-[#1a1e28] px-3.5 py-3 text-left",
                        "transition-colors duration-150 ease-unslop hover:bg-[#232836]",
                        "disabled:cursor-wait disabled:opacity-70"
                      )}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-[#eef0f5]">{operator.name}</p>
                        <p className="truncate text-[12px] text-[#a3a9b8]">{operator.title}</p>
                        <p className="mt-0.5 truncate text-[11px] text-[#7a8296]">{operator.focus}</p>
                      </div>
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#a3a9b8]">
                        {busy ? <Loader2 className="h-4 w-4 animate-spin" /> : <ArrowRight className="h-4 w-4" />}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>

            {error ? (
              <p role="alert" className="mt-3 text-xs text-[#e5484d]">
                {error}
              </p>
            ) : null}

            <p className="mt-5 text-[11px] leading-relaxed text-[#7a8296]">
              Screening decision support only — not clinically validated for diagnosis, individual care, or punitive use.
            </p>

            <p className="mt-3 text-center text-[11px] text-[#7a8296]">
              Keycloak OIDC available in the full stack; local operators use scoped session tokens.
            </p>
          </div>
        </section>
      </div>
    </div>
  );
};
