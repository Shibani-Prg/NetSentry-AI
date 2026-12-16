import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  ShieldCheck,
  Eye,
  Lock,
  Database,
  Clock,
  ArrowLeft,
  Loader2,
} from "lucide-react";
import useAuth from "../hooks/useAuth";

export default function GuestLogin() {
  const navigate = useNavigate();
  const { loginAsGuest } = useAuth();

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleGuestAccess() {
    setError("");
    setLoading(true);

    try {
      await loginAsGuest();
      navigate("/", { replace: true });
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to initialize Guest Sandbox session."
      );
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#060b14] px-4 py-10 text-slate-100">
      <div className="w-full max-w-md space-y-6">
        {/* Brand Header */}
        <div className="text-center">
          <div className="mx-auto mb-3 inline-flex rounded-2xl border border-cyan-500/20 bg-cyan-500/10 p-3 text-cyan-400">
            <ShieldCheck size={28} />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-white">
            NetSentry <span className="text-cyan-400">AI</span>
          </h1>
          <p className="mt-1 text-xs text-slate-400">
            Isolated Security Evaluation Sandbox
          </p>
        </div>

        {/* Main Sandbox Card */}
        <div className="rounded-2xl border border-slate-800 bg-[#0b1220] p-6 shadow-2xl sm:p-8">
          <div className="inline-flex items-center gap-2 rounded-full border border-cyan-500/20 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-300">
            <Eye size={13} />
            GUEST SANDBOX MODE
          </div>

          <h2 className="mt-4 text-xl font-semibold text-white">
            Explore without Admin Credentials
          </h2>
          <p className="mt-1.5 text-sm leading-6 text-slate-400">
            Launch an isolated, read-only SOC evaluation workspace populated with
            simulated telemetry.
          </p>

          {/* Isolation Guarantees */}
          <div className="mt-5 space-y-3 rounded-xl border border-slate-800/80 bg-slate-900/50 p-4 text-xs text-slate-300">
            <div className="flex items-start gap-2.5">
              <Database size={15} className="mt-0.5 shrink-0 text-cyan-400" />
              <span>
                <strong>Zero Production DB Access:</strong> Live Neon database
                records and admin accounts remain completely isolated.
              </span>
            </div>

            <div className="flex items-start gap-2.5">
              <Lock size={15} className="mt-0.5 shrink-0 text-cyan-400" />
              <span>
                <strong>Read-Only Controls:</strong> Configuration writes and
                admin management actions are locked.
              </span>
            </div>

            <div className="flex items-start gap-2.5">
              <Clock size={15} className="mt-0.5 shrink-0 text-cyan-400" />
              <span>
                <strong>30-Minute Session:</strong> Temporary sandbox token
                automatically expires after evaluation.
              </span>
            </div>
          </div>

          {error && (
            <div className="mt-4 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
              {error}
            </div>
          )}

          <button
            type="button"
            onClick={handleGuestAccess}
            disabled={loading}
            className="mt-6 flex w-full items-center justify-center gap-2 rounded-lg bg-cyan-500 px-4 py-3 font-semibold text-slate-950 transition hover:bg-cyan-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 size={18} className="animate-spin" />
                Launching Sandbox...
              </>
            ) : (
              <>
                <Eye size={18} />
                Enter Guest Sandbox
              </>
            )}
          </button>

          <div className="mt-5 border-t border-slate-800 pt-4 text-center">
            <Link
              to="/login"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-400 transition hover:text-cyan-400"
            >
              <ArrowLeft size={14} />
              Back to Admin Login
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}