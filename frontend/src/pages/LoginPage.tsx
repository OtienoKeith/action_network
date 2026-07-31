import { FormEvent, useState } from "react";
import { LockKeyhole, Waves } from "lucide-react";
import { api } from "../services/api";

export function LoginPage({ onLogin }: { onLogin: (token: string) => void }) {
  const [email, setEmail] = useState("admin@example.com");
  const [password, setPassword] = useState("admin123");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const result = await api.auth.login(email, password);
      localStorage.setItem("action-network-token", result.access_token);
      onLogin(result.access_token);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Unable to sign in");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-[#10231f] px-4">
      <form onSubmit={submit} className="w-full max-w-md bg-white p-7 shadow-2xl sm:p-9">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center bg-forest text-white"><Waves size={23} /></span>
          <div>
            <p className="text-sm font-bold">ACTION NETWORK</p>
            <p className="text-[10px] font-bold uppercase text-stone-500">IGAD regional operations</p>
          </div>
        </div>
        <h1 className="mt-9 text-2xl font-bold">Sign in to operations</h1>
        <p className="mt-2 text-sm text-stone-500">Use an authorized operations account to access alerts and verification data.</p>
        <div className="mt-6 space-y-4">
          <label className="field-label">Email<input className="field-input" value={email} onChange={(event) => setEmail(event.target.value)} type="email" autoComplete="username" /></label>
          <label className="field-label">Password<input className="field-input" value={password} onChange={(event) => setPassword(event.target.value)} type="password" autoComplete="current-password" /></label>
        </div>
        {error && <p className="mt-4 border border-red-200 bg-red-50 p-3 text-sm text-red-800">{error}</p>}
        <button type="submit" disabled={loading} className="button-primary mt-6 w-full"><LockKeyhole size={16} />{loading ? "Signing in..." : "Sign in"}</button>
        <p className="mt-4 text-center text-[11px] text-stone-400">Demo admin: admin@example.com / admin123</p>
      </form>
    </main>
  );
}
