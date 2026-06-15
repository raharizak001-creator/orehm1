{/* MARKER-MAKE-KIT-INVOKED */}
import { useEffect, useState } from "react";
import { LoginPage } from "./components/LoginPage";
import { Dashboard } from "./components/Dashboard";
import type { UserRole } from "./components/types";

const AUTH_STORAGE_KEY = "aquasense-role";

function readStoredRole(): UserRole | null {
  const stored = localStorage.getItem(AUTH_STORAGE_KEY);
  return stored === "admin" || stored === "visitor" ? stored : null;
}

export default function App() {
  const [role, setRole] = useState<UserRole | null>(() => readStoredRole());

  useEffect(() => {
    if (role) {
      localStorage.setItem(AUTH_STORAGE_KEY, role);
    } else {
      localStorage.removeItem(AUTH_STORAGE_KEY);
    }
  }, [role]);

  if (!role) {
    return <LoginPage onLogin={setRole} />;
  }

  return <Dashboard role={role} onLogout={() => setRole(null)} />;
}
