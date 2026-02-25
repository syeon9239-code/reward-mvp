"use client";

import { useEffect, useRef, useState } from "react";

import type { DashboardDto, RewardClaimDto } from "@/lib/types";

type SessionUser = {
  id: number;
  phoneNormalized: string;
  phoneMasked: string;
  label?: string | null;
  whitelistActive?: boolean;
};

type AuthResponse = {
  user: SessionUser | null;
  dashboard: DashboardDto | null;
};

const PACK_HINTS = ["🎁", "🪙", "💳", "✨", "🎟️"];

async function api<T>(url: string, init?: RequestInit): Promise<T> {
  const res = await fetch(url, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });
  if (!res.ok) {
    const body = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error ?? "요청에 실패했습니다.");
  }
  if (res.status === 204) return undefined as T;
  return res.json() as Promise<T>;
}

function formatKoreanDate(iso: string) {
  const date = new Date(iso);
  return new Intl.DateTimeFormat("ko-KR", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit"
  }).format(date);
}

function FloatingDecor() {
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="floating-shape left-4 top-12 h-16 w-16 animate-float md:left-10 md:h-24 md:w-24" />
      <div className="floating-shape right-6 top-24 h-12 w-12 animate-float [animation-delay:800ms] md:right-20 md:h-20 md:w-20" />
      <div className="floating-shape bottom-20 left-[8%] h-14 w-14 animate-float [animation-delay:1200ms] md:h-24 md:w-24" />
      <div className="floating-shape bottom-12 right-[12%] h-24 w-24 animate-float [animation-delay:400ms] md:h-32 md:w-32" />
      <div className="absolute left-[7%] top-[9%] h-6 w-6 rounded-full bg-white/60 shadow-[0_8px_24px_rgba(255,255,255,0.45)] md:h-8 md:w-8" />
      <div className="absolute left-[22%] top-[11%] h-4 w-4 rounded-full bg-white/55 shadow-[0_8px_20px_rgba(255,255,255,0.35)] md:h-5 md:w-5" />
      <div className="absolute right-[16%] top-[14%] h-5 w-5 rounded-full bg-white/60 shadow-[0_10px_22px_rgba(255,255,255,0.4)] md:h-7 md:w-7" />
      <div className="absolute right-[9%] top-[30%] h-3.5 w-3.5 rounded-full bg-white/55 shadow-[0_8px_18px_rgba(255,255,255,0.3)] md:h-4 md:w-4" />
      <div className="absolute left-[10%] top-[46%] h-5 w-5 rounded-full bg-white/55 shadow-[0_8px_18px_rgba(255,255,255,0.35)] md:h-6 md:w-6" />
      <div className="absolute left-[30%] top-[58%] h-3 w-3 rounded-full bg-white/60 shadow-[0_6px_14px_rgba(255,255,255,0.25)] md:h-4 md:w-4" />
      <div className="absolute right-[22%] top-[61%] h-4 w-4 rounded-full bg-white/60 shadow-[0_8px_18px_rgba(255,255,255,0.32)] md:h-5 md:w-5" />
      <div className="absolute right-[7%] bottom-[22%] h-6 w-6 rounded-full bg-white/50 shadow-[0_10px_22px_rgba(255,255,255,0.35)] md:h-8 md:w-8" />
      <div className="absolute left-[14%] bottom-[15%] h-4 w-4 rounded-full bg-white/55 shadow-[0_8px_18px_rgba(255,255,255,0.28)] md:h-5 md:w-5" />
      <div className="absolute left-[40%] bottom-[10%] h-3 w-3 rounded-full bg-white/55 shadow-[0_6px_14px_rgba(255,255,255,0.2)] md:h-4 md:w-4" />
      <div className="absolute left-[-10px] top-[18%] hidden h-28 w-28 rotate-[-12deg] place-items-center rounded-[28px] border border-white/70 bg-white/45 text-5xl shadow-lg backdrop-blur-md md:grid md:text-6xl">
        🎁
      </div>
      <div className="absolute right-[4%] top-[44%] hidden h-24 w-24 rotate-[10deg] place-items-center rounded-[24px] border border-white/70 bg-white/40 text-4xl shadow-lg backdrop-blur-md md:grid">
        🎁
      </div>
      <div className="absolute bottom-[10%] left-[18%] hidden h-20 w-20 rotate-[8deg] place-items-center rounded-[22px] border border-white/65 bg-white/35 text-4xl shadow-md backdrop-blur-sm lg:grid">
        🎁
      </div>
      <div className="absolute left-[14%] top-[22%] text-4xl opacity-25 animate-float">🎁</div>
      <div className="absolute right-[18%] top-[18%] text-3xl opacity-60 animate-float [animation-delay:1s]">🪙</div>
      <div className="absolute left-[18%] bottom-[26%] text-3xl opacity-60 animate-float [animation-delay:1.4s]">💳</div>
      <div className="absolute right-[14%] bottom-[18%] text-3xl opacity-70 animate-float [animation-delay:.6s]">✨</div>
      <div className="absolute right-[10%] top-[12%] hidden text-8xl opacity-5 blur-[1px] md:block">🎁</div>
    </div>
  );
}

function SupplierCard({ supplier }: { supplier: RewardClaimDto["suppliers"][number] }) {
  return (
    <article className="rounded-2xl border border-black/15 bg-gradient-to-br from-amber-50/90 via-white to-rose-50/80 p-4 shadow-[0_8px_18px_rgba(15,15,16,0.04)]">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h4 className="text-base font-black">{supplier.name}</h4>
          <p className="mt-1 text-xs text-black/60">{supplier.moqPrice}</p>
        </div>
        <span className="rounded-full bg-black px-2 py-1 text-xs font-bold text-white">
          {supplier.trustGrade}
        </span>
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {supplier.tags.map((tag) => (
          <span
            key={`${supplier.id}-${tag}`}
            className="rounded-full border border-black/10 bg-white px-2 py-1 text-[11px] font-semibold"
          >
            #{tag}
          </span>
        ))}
      </div>
      <div className="mt-3 space-y-1 text-xs text-black/70">
        <p>배송권역: {supplier.shippingRegion}</p>
        <p>정산방식: {supplier.settlementMethod}</p>
      </div>
      <div className="mt-4 flex flex-wrap gap-2">
        {supplier.websiteLink ? (
          <a
            href={supplier.websiteLink}
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-black px-3 py-1.5 text-xs font-bold text-white"
          >
            사이트 보기
          </a>
        ) : null}
        {supplier.contactPhone ? (
          <a
            href={`tel:${supplier.contactPhone}`}
            className="rounded-full border border-black px-3 py-1.5 text-xs font-bold"
          >
            {supplier.contactPhone}
          </a>
        ) : null}
      </div>
    </article>
  );
}

function ResultCard({ claim }: { claim: RewardClaimDto }) {
  return (
    <section className="fancy-card animate-card-reveal rounded-[28px] border border-white/70 p-4 shadow-xl md:p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <p className="text-xs font-semibold text-black/60">{formatKoreanDate(claim.claimedAt)}</p>
      </div>
      <div className="grid gap-5 md:grid-cols-[1.05fr_1fr]">
        <div className="overflow-hidden rounded-3xl border border-white/80 bg-white/70 p-3">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl bg-gradient-to-br from-lime-100 via-white to-orange-100">
            <img
              src={claim.reward.imageUrl}
              alt={claim.reward.keyword}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="mt-4">
            <p className="text-xs font-semibold text-black/50">상위 판매 목록 키워드</p>
            <h3 className="mt-1 text-3xl font-black tracking-tight md:text-4xl">
              {claim.reward.keyword}
            </h3>
            <div className="mt-3 flex flex-wrap gap-2">
              {claim.reward.tags.map((tag) => (
                <span
                  key={`${claim.reward.id}-${tag}`}
                  className="rounded-full bg-black px-2.5 py-1 text-xs font-semibold text-white"
                >
                  #{tag}
                </span>
              ))}
            </div>
          </div>
        </div>
        <div className="rounded-3xl border border-black/15 bg-white/20 p-3 md:p-4">
          <div className="flex items-center justify-between">
            <h4 className="text-lg font-black">추천 공급처</h4>
          </div>
          <div className="mt-3 max-h-[420px] space-y-3 overflow-auto pr-1">
            {claim.suppliers.map((supplier) => (
              <SupplierCard key={supplier.id} supplier={supplier} />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

function HistoryItem({
  claim,
  isSelected,
  onSelect
}: {
  claim: RewardClaimDto;
  isSelected: boolean;
  onSelect: (claim: RewardClaimDto) => void;
}) {
  return (
    <li>
      <button
        type="button"
        onClick={() => onSelect(claim)}
        className={`w-full rounded-2xl border p-4 text-left transition ${
          isSelected
            ? "border-black/35 bg-white/90 shadow-sm"
            : "border-white/70 bg-white/70 hover:border-black/20 hover:bg-white/80"
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <p className="text-sm font-black">{claim.reward.keyword}</p>
          <p className="text-xs font-semibold text-black/55">{formatKoreanDate(claim.claimedAt)}</p>
        </div>
      </button>
    </li>
  );
}

function LoginPanel({
  onLoggedIn
}: {
  onLoggedIn: (payload: AuthResponse) => void;
}) {
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  return (
    <div className="glass-panel relative overflow-hidden rounded-[30px] p-6 shadow-glow md:p-8">
      <div className="absolute -right-8 -top-10 text-7xl opacity-20">🎁</div>
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-black/60">Event Login</p>
      <h1 className="mt-2 text-4xl font-black leading-tight tracking-tight md:text-6xl">
        리워드 이벤트
      </h1>
      <p className="mt-4 text-sm text-black/70 md:text-base">
        전화번호로 로그인하고 3번의 카드팩 오픈 기회를 사용하세요.
      </p>

      <form
        className="mt-8 space-y-4"
        onSubmit={async (event) => {
          event.preventDefault();
          setLoading(true);
          setError(null);
          try {
            const payload = await api<AuthResponse>("/api/auth/login", {
              method: "POST",
              body: JSON.stringify({ phone, password })
            });
            onLoggedIn(payload);
          } catch (e) {
            setError(e instanceof Error ? e.message : "로그인 실패");
          } finally {
            setLoading(false);
          }
        }}
      >
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">전화번호 (아이디)</span>
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="010-1111-2222"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none ring-0 placeholder:text-black/35 focus:border-black/30"
          />
        </label>
        <label className="block">
          <span className="mb-1 block text-sm font-semibold">비밀번호 (전화번호 뒷 4자리)</span>
          <input
            type="password"
            maxLength={4}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="2222"
            className="w-full rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none ring-0 placeholder:text-black/35 focus:border-black/30"
          />
        </label>
        {error ? (
          <p className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        ) : null}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-full bg-black px-5 py-3 text-sm font-black text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {loading ? "로그인 중..." : "리워드 받기"}
        </button>
      </form>
    </div>
  );
}

export function RewardEventClient() {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [dashboard, setDashboard] = useState<DashboardDto | null>(null);
  const [latestClaim, setLatestClaim] = useState<RewardClaimDto | null>(null);
  const [loadingMe, setLoadingMe] = useState(true);
  const [claiming, setClaiming] = useState(false);
  const [opening, setOpening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const isMounted = useRef(true);

  useEffect(() => {
    isMounted.current = true;
    (async () => {
      try {
        const data = await api<AuthResponse>("/api/auth/me");
        setUser(data.user);
        setDashboard(data.dashboard);
        setLatestClaim(data.dashboard?.history?.[0] ?? null);
      } catch {
        setUser(null);
      } finally {
        if (isMounted.current) setLoadingMe(false);
      }
    })();

    return () => {
      isMounted.current = false;
    };
  }, []);

  async function fireConfetti() {
    try {
      const confetti = (await import("canvas-confetti")).default;
      confetti({
        particleCount: 120,
        spread: 80,
        origin: { y: 0.62 },
        ticks: 200
      });
    } catch {
      // ignore confetti import failure in minimal environments
    }
  }

  async function handleClaim() {
    setClaiming(true);
    setError(null);
    setOpening(true);
    setLatestClaim(null);

    try {
      const result = await api<{ claim: RewardClaimDto | null; dashboard: DashboardDto }>(
        "/api/rewards/claim",
        { method: "POST" }
      );

      await new Promise((resolve) => window.setTimeout(resolve, 700));
      setDashboard(result.dashboard);
      setLatestClaim(result.claim);
      setOpening(false);
      await fireConfetti();
    } catch (e) {
      setOpening(false);
      setError(e instanceof Error ? e.message : "리워드 지급 실패");
    } finally {
      setClaiming(false);
    }
  }

  async function handleLogout() {
    await api<void>("/api/auth/logout", { method: "POST" });
    setUser(null);
    setDashboard(null);
    setLatestClaim(null);
    setError(null);
  }

  if (loadingMe) {
    return (
      <main className="relative min-h-screen p-6">
        <FloatingDecor />
        <div className="mx-auto mt-20 max-w-2xl glass-panel rounded-3xl p-8 text-center">
          <p className="text-sm font-semibold text-black/60">불러오는 중...</p>
        </div>
      </main>
    );
  }

  if (!user || !dashboard) {
    return (
      <main className="relative min-h-screen overflow-hidden p-6 md:p-10">
        <FloatingDecor />
        <div className="mx-auto flex min-h-[calc(100vh-3rem)] max-w-6xl items-center justify-center">
          <div className="grid w-full gap-6 md:grid-cols-[1.15fr_0.85fr]">
            <LoginPanel
              onLoggedIn={(payload) => {
                setUser(payload.user);
                setDashboard(payload.dashboard);
                setLatestClaim(payload.dashboard?.history?.[0] ?? null);
              }}
            />
            <div className="glass-panel rounded-[30px] p-6 shadow-glow md:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.24em] text-black/60">How it works</p>
              <h2 className="mt-2 text-2xl font-black md:text-3xl">
                최대 3번의 기회,
                <br />
                리워드를 받아보세요!
              </h2>
              <ol className="mt-6 space-y-4 text-sm text-black/80">
                <li className="rounded-2xl bg-white/70 p-4">
                  <span className="mb-1 block text-xs font-black text-black/50">STEP 1</span>
                  무료 강의 신청 시 등록한 번호로 로그인
                </li>
                <li className="rounded-2xl bg-white/70 p-4">
                  <span className="mb-1 block text-xs font-black text-black/50">STEP 2</span>
                  카드팩 오픈 버튼 클릭
                </li>
                <li className="rounded-2xl bg-white/70 p-4">
                  <span className="mb-1 block text-xs font-black text-black/50">STEP 3</span>
                  엄선한 리워드 즉시 제공!
                </li>
              </ol>
              <div className="mt-6 grid grid-cols-5 gap-2">
                {PACK_HINTS.map((icon, idx) => (
                  <div
                    key={`${icon}-${idx}`}
                    className="grid h-14 place-items-center rounded-2xl bg-white/70 text-2xl"
                  >
                    {icon}
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </main>
    );
  }

  const remaining = dashboard.remainingCount;

  return (
    <main className="relative min-h-screen overflow-hidden p-5 md:p-8">
      <FloatingDecor />
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="glass-panel rounded-3xl p-5 md:p-6">
          <div className="grid grid-cols-[1fr_auto] items-start gap-x-3 gap-y-2 md:flex md:items-center md:justify-between">
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-[0.22em] text-black/55">Reward Event</p>
              <h1 className="mt-1 text-2xl font-black tracking-tight md:text-4xl">
                {user.label ? `${user.label}님 리워드 현황` : `${user.phoneMasked} 리워드 현황`}
              </h1>
            </div>
            <div className="flex items-start gap-2 md:items-center md:gap-3">
              <div className="rounded-2xl bg-white/75 px-3 py-2 text-right md:px-4 md:py-3">
                <p className="text-sm font-black md:text-base">
                  <span className="mr-1.5 text-xs font-semibold text-black/55 md:text-xs">남은 횟수</span>
                  {remaining}/{dashboard.totalAllowed}
                </p>
              </div>
              <button
                type="button"
                onClick={handleLogout}
                className="rounded-full border border-black px-3.5 py-2 text-sm font-bold md:px-4"
              >
                로그아웃
              </button>
            </div>
          </div>
        </header>

        <section className="grid gap-5 lg:grid-cols-1">
          <div className="glass-panel rounded-3xl p-5 md:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/55">Card Pack</p>
            <h2 className="mt-2 text-2xl font-black tracking-tight">리워드 카드팩</h2>
            <p className="mt-2 text-sm text-black/70">
              카드팩을 오픈하면 상위 채소 키워드와 썸네일, 공급처를 확인할 수 있어요
            </p>

            <div className="mt-6 flex min-h-[280px] items-center justify-center">
              {opening ? (
                <div className="relative">
                  <div className="absolute -inset-8 rounded-full bg-white/60 blur-2xl" />
                  <div className="animate-pack-open relative grid h-52 w-40 place-items-center rounded-[24px] border border-black/10 bg-gradient-to-br from-black to-zinc-700 text-6xl text-white shadow-2xl">
                    🎁
                  </div>
                </div>
              ) : latestClaim ? (
                <div className="w-full">
                  <ResultCard claim={latestClaim} />
                </div>
              ) : (
                <div className="grid place-items-center rounded-[28px] border border-dashed border-black/20 bg-white/70 p-10 text-center">
                  <p className="text-6xl">🎴</p>
                  <p className="mt-4 text-sm font-semibold text-black/60">
                    아직 오픈한 카드가 없습니다.
                  </p>
                </div>
              )}
            </div>

            {error ? (
              <p className="mt-4 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
                {error}
              </p>
            ) : null}
            <button
              type="button"
              disabled={claiming || remaining <= 0}
              onClick={handleClaim}
              className="mt-4 w-full rounded-full bg-black px-5 py-4 text-base font-black text-white transition hover:opacity-90 disabled:cursor-not-allowed disabled:opacity-55"
            >
              {remaining <= 0 ? "모든 기회를 사용했습니다" : claiming ? "오픈 중..." : "리워드 카드팩 오픈하기"}
            </button>
          </div>

          <aside className="glass-panel rounded-3xl p-5 md:p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-black/55">History</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight">내가 뽑은 리워드</h2>
              </div>
              <span className="rounded-full bg-black px-3 py-1 text-xs font-bold text-white">
                {dashboard.history.length}/3
              </span>
            </div>

            <ul className="mt-5 space-y-3">
              {dashboard.history.length === 0 ? (
                <li className="rounded-2xl border border-dashed border-black/20 bg-white/60 p-4 text-sm text-black/60">
                  아직 기록이 없습니다. 첫 번째 카드팩을 열어보세요.
                </li>
              ) : (
                dashboard.history.map((claim) => (
                  <HistoryItem
                    key={claim.id}
                    claim={claim}
                    isSelected={latestClaim?.id === claim.id}
                    onSelect={(selectedClaim) => {
                      setOpening(false);
                      setError(null);
                      setLatestClaim(selectedClaim);
                    }}
                  />
                ))
              )}
            </ul>
          </aside>
        </section>
      </div>
    </main>
  );
}
