import { useState } from "react";
import { Lock, Eye, EyeOff, AlertCircle, UserCheck, Radio } from "lucide-react";
import logoEau from "../../logoeau.webp";

interface LoginPageProps {
  onLogin: (role: "admin" | "visitor") => void;
}

const ADMIN_EMAIL = "admin@aquasense.fr";
const ADMIN_PASSWORD = "Admin2024!";

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function handleLogin(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    setTimeout(() => {
      if (email === ADMIN_EMAIL && password === ADMIN_PASSWORD) {
        onLogin("admin");
      } else {
        setError("Email ou mot de passe incorrect.");
      }
      setLoading(false);
    }, 600);
  }

  return (
    <div
      className="min-h-screen flex items-center justify-center relative overflow-hidden"
      style={{ background: "linear-gradient(135deg, #050810 0%, #0a1628 50%, #050d1a 100%)" }}
    >
      {/* Grid background */}
      <div
        className="absolute inset-0 opacity-10"
        style={{
          backgroundImage:
            "linear-gradient(rgba(14,165,233,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(14,165,233,0.3) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      {/* Glow orb */}
      <div
        className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 rounded-full opacity-10 blur-3xl pointer-events-none"
        style={{ background: "radial-gradient(circle, #0ea5e9 0%, transparent 70%)" }}
      />

      <div className="relative z-10 w-full max-w-md px-6">
        {/* Logo */}
        <div className="flex flex-col items-center mb-8">
          <div className="relative mb-4">
            <img
              src={logoEau}
              alt="Logo aquasense"
              className="w-40 h-16 rounded-2xl object-cover"
            />
            <div className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-green-400 border-2 border-background animate-pulse" />
          </div>
          <h1 className="text-white" style={{ fontFamily: "Inter, sans-serif" }}>Observatoir de l'eau</h1>
          <p className="text-sm mt-1" style={{ color: "#64748b" }}>Système de surveillance du niveau d'eau</p>
        </div>
        {/* Card */}
        <div
          className="rounded-2xl p-8"
          style={{
            background: "rgba(15, 23, 42, 0.85)",
            border: "1px solid rgba(148, 163, 184, 0.1)",
            backdropFilter: "blur(12px)",
          }}
        >
          <div className="flex items-center gap-2 mb-6">
            <Lock size={16} style={{ color: "#0ea5e9" }} />
            <span className="text-sm text-foreground">Connexion Administrateur</span>
          </div>

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label className="block text-xs mb-1.5" style={{ color: "#64748b" }}>
                Adresse email
              </label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                placeholder="admin@aquasense.fr"
                className="w-full px-3 py-2.5 rounded-lg text-foreground placeholder:text-muted-foreground outline-none transition-all"
                style={{
                  background: "#1e293b",
                  border: "1px solid rgba(148,163,184,0.12)",
                  fontSize: "14px",
                }}
                onFocus={e => (e.target.style.borderColor = "#0ea5e9")}
                onBlur={e => (e.target.style.borderColor = "rgba(148,163,184,0.12)")}
                required
              />
            </div>

            <div>
              <label className="block text-xs mb-1.5" style={{ color: "#64748b" }}>
                Mot de passe
              </label>
              <div className="relative">
                <input
                  type={showPwd ? "text" : "password"}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full px-3 py-2.5 pr-10 rounded-lg text-foreground placeholder:text-muted-foreground outline-none transition-all"
                  style={{
                    background: "#1e293b",
                    border: "1px solid rgba(148,163,184,0.12)",
                    fontSize: "14px",
                  }}
                  onFocus={e => (e.target.style.borderColor = "#0ea5e9")}
                  onBlur={e => (e.target.style.borderColor = "rgba(148,163,184,0.12)")}
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPwd(!showPwd)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 p-0.5 transition-colors"
                  style={{ color: "#64748b" }}
                >
                  {showPwd ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {error && (
              <div
                className="flex items-center gap-2 px-3 py-2.5 rounded-lg text-sm"
                style={{ background: "rgba(239,68,68,0.1)", border: "1px solid rgba(239,68,68,0.2)", color: "#f87171" }}
              >
                <AlertCircle size={14} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg text-white transition-all disabled:opacity-60"
              style={{ background: "linear-gradient(135deg, #0ea5e9, #0d9488)" }}
            >
              {loading ? "Connexion..." : "Se connecter"}
            </button>
          </form>

          <div className="flex items-center gap-3 my-5">
            <div className="flex-1 h-px" style={{ background: "rgba(148,163,184,0.1)" }} />
            <span className="text-xs" style={{ color: "#475569" }}>ou</span>
            <div className="flex-1 h-px" style={{ background: "rgba(148,163,184,0.1)" }} />
          </div>

          <button
            onClick={() => onLogin("visitor")}
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-lg transition-all text-sm"
            style={{
              background: "rgba(30, 41, 59, 0.6)",
              border: "1px solid rgba(148,163,184,0.12)",
              color: "#94a3b8",
            }}
            onMouseEnter={e => (e.currentTarget.style.borderColor = "rgba(148,163,184,0.25)")}
            onMouseLeave={e => (e.currentTarget.style.borderColor = "rgba(148,163,184,0.12)")}
          >
            <UserCheck size={16} />
            Continuer en visiteur
          </button>

          <div className="mt-6 pt-5" style={{ borderTop: "1px solid rgba(148,163,184,0.08)" }}>
            <div className="flex items-center gap-2 justify-center">
              <Radio size={12} className="text-green-400 animate-pulse" />
              <span className="text-xs" style={{ color: "#475569" }}>
                Système en ligne · Dernière mesure il y a 28s
              </span>
            </div>
          </div>
        </div>

        <p className="text-center text-xs mt-5" style={{ color: "#334155" }}>
          aquasense Pro v1.0 · ESP32 + SIM800L · HC-SR04
        </p>
      </div>
    </div>
  );
}
