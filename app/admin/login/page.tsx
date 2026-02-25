"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <main className="min-h-screen p-6">
      <div className="mx-auto mt-20 max-w-md glass-panel rounded-3xl p-6">
        <p className="text-xs font-semibold uppercase tracking-[0.24em] text-black/55">Admin</p>
        <h1 className="mt-2 text-3xl font-black">관리자 로그인</h1>
        <form
          className="mt-6 space-y-4"
          onSubmit={async (event) => {
            event.preventDefault();
            setLoading(true);
            setError(null);
            try {
              const res = await fetch("/api/admin/login", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ password })
              });
              if (!res.ok) {
                const body = (await res.json().catch(() => ({}))) as { error?: string };
                throw new Error(body.error ?? "로그인 실패");
              }
              router.push("/admin/whitelist");
              router.refresh();
            } catch (e) {
              setError(e instanceof Error ? e.message : "로그인 실패");
            } finally {
              setLoading(false);
            }
          }}
        >
          <label className="block">
            <span className="mb-1 block text-sm font-semibold">ADMIN_PASSWORD</span>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black/30"
            />
          </label>
          {error ? (
            <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
          ) : null}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-full bg-black px-4 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {loading ? "로그인 중..." : "관리자 로그인"}
          </button>
        </form>
      </div>
    </main>
  );
}
