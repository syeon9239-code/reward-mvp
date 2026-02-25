"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";

type WhitelistItem = {
  id: number;
  phoneNormalized: string;
  label: string | null;
  isActive: boolean;
  createdAt: string;
  rewardClaimCount: number;
};

type Props = {
  initialItems: WhitelistItem[];
};

export function AdminWhitelistClient({ initialItems }: Props) {
  const router = useRouter();
  const csvInputRef = useRef<HTMLInputElement | null>(null);
  const [items, setItems] = useState(initialItems);
  const [searchQuery, setSearchQuery] = useState("");
  const [phone, setPhone] = useState("");
  const [label, setLabel] = useState("");
  const [csvFile, setCsvFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [csvLoading, setCsvLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [csvMessage, setCsvMessage] = useState<string | null>(null);
  const [savingId, setSavingId] = useState<number | null>(null);
  const [draftLabels, setDraftLabels] = useState<Record<number, string>>(
    Object.fromEntries(initialItems.map((item) => [item.id, item.label ?? ""]))
  );

  async function refreshList() {
    const res = await fetch("/api/admin/whitelist");
    if (!res.ok) {
      const body = (await res.json().catch(() => ({}))) as { error?: string };
      throw new Error(body.error ?? "목록 조회 실패");
    }
    const data = (await res.json()) as { items: WhitelistItem[] };
    setItems(data.items);
    setDraftLabels((prev) => {
      const next = { ...prev };
      for (const item of data.items) {
        if (!(item.id in next)) {
          next[item.id] = item.label ?? "";
        }
      }
      return next;
    });
  }

  const trimmedSearch = searchQuery.trim().toLowerCase();
  const phoneSearch = searchQuery.replace(/\D/g, "");
  const filteredItems = items.filter((item) => {
    if (!trimmedSearch && !phoneSearch) return true;

    const labelText = (item.label ?? "").toLowerCase();
    const phoneText = item.phoneNormalized;

    if (trimmedSearch && labelText.includes(trimmedSearch)) return true;
    if (phoneSearch.length > 0 && phoneText.includes(phoneSearch)) return true;

    return false;
  });

  return (
    <div className="space-y-5">
      <div className="glass-panel rounded-3xl p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-black/55">Whitelist Admin</p>
            <h1 className="mt-2 text-2xl font-black tracking-tight md:text-4xl">리워드 관리</h1>
          </div>
          <button
            type="button"
            onClick={async () => {
              await fetch("/api/admin/logout", { method: "POST" });
              router.push("/admin/login");
              router.refresh();
            }}
            className="rounded-full border border-black px-4 py-2 text-sm font-bold"
          >
            로그아웃
          </button>
        </div>
      </div>

      <div className="glass-panel rounded-3xl p-5 md:p-6">
        <h2 className="text-lg font-black">전화번호 추가</h2>
        <form
          className="mt-4 grid gap-3 md:grid-cols-[1fr_1fr_auto]"
          onSubmit={async (event) => {
            event.preventDefault();
            setLoading(true);
            setError(null);
            try {
              const res = await fetch("/api/admin/whitelist", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ phone, label })
              });
              if (!res.ok) {
                const body = (await res.json().catch(() => ({}))) as { error?: string };
                throw new Error(body.error ?? "추가 실패");
              }
              setPhone("");
              setLabel("");
              await refreshList();
            } catch (e) {
              setError(e instanceof Error ? e.message : "추가 실패");
            } finally {
              setLoading(false);
            }
          }}
        >
          <input
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            placeholder="010-1234-5678"
            className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black/30"
          />
          <input
            value={label}
            onChange={(e) => setLabel(e.target.value)}
            placeholder="메모 라벨 (선택)"
            className="rounded-2xl border border-black/10 bg-white px-4 py-3 text-sm outline-none focus:border-black/30"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-full bg-black px-5 py-3 text-sm font-bold text-white disabled:opacity-60"
          >
            {loading ? "추가 중..." : "추가"}
          </button>
        </form>
        {error ? (
          <p className="mt-3 rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>
        ) : null}
      </div>

      <div className="glass-panel rounded-3xl p-5 md:p-6">
        <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
          <div>
            <h2 className="text-lg font-black">CSV 일괄 등록</h2>
            <p className="mt-1 text-sm text-black/60">
              CSV 업로드로 화이트리스트를 한 번에 추가/활성화할 수 있습니다.
            </p>
            <p className="mt-1 text-xs text-black/50">
              지원 형식: `phone,label` / `전화번호,이름` 헤더 또는 전화번호만 있는 CSV
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={csvInputRef}
              type="file"
              accept=".csv,text/csv"
              className="hidden"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                setCsvFile(file);
              }}
            />
            <button
              type="button"
              onClick={() => csvInputRef.current?.click()}
              className="rounded-full border border-black px-4 py-2 text-sm font-bold"
            >
              파일 선택
            </button>
            <button
              type="button"
              disabled={!csvFile || csvLoading}
              onClick={async () => {
                if (!csvFile) return;
                setCsvLoading(true);
                setError(null);
                setCsvMessage(null);
                try {
                  const form = new FormData();
                  form.append("file", csvFile);

                  const res = await fetch("/api/admin/whitelist/import", {
                    method: "POST",
                    body: form
                  });

                  const body = (await res.json().catch(() => ({}))) as {
                    error?: string;
                    summary?: {
                      validRows: number;
                      createdCount: number;
                      updatedCount: number;
                      activatedCount: number;
                      unchangedCount: number;
                      invalidCount: number;
                      duplicateRowsInFile: number;
                    };
                  };

                  if (!res.ok) {
                    throw new Error(body.error ?? "CSV 등록 실패");
                  }

                  if (body.summary) {
                    setCsvMessage(
                      `CSV 반영 완료: 유효 ${body.summary.validRows}건 / 생성 ${body.summary.createdCount}건 / 수정 ${body.summary.updatedCount}건 / 재활성 ${body.summary.activatedCount}건 / 유지 ${body.summary.unchangedCount}건 / 무효 ${body.summary.invalidCount}건 / 파일중복 ${body.summary.duplicateRowsInFile}건`
                    );
                  } else {
                    setCsvMessage("CSV 반영 완료");
                  }

                  setCsvFile(null);
                  if (csvInputRef.current) {
                    csvInputRef.current.value = "";
                  }
                  await refreshList();
                } catch (e) {
                  setError(e instanceof Error ? e.message : "CSV 등록 실패");
                } finally {
                  setCsvLoading(false);
                }
              }}
              className="rounded-full bg-black px-4 py-2 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-60"
            >
              {csvLoading ? "CSV 반영 중..." : "CSV 등록"}
            </button>
          </div>
        </div>
        <div className="mt-3 min-h-6">
          {csvFile ? (
            <p className="text-sm text-black/70">선택 파일: {csvFile.name}</p>
          ) : (
            <p className="text-sm text-black/45">선택된 CSV 파일이 없습니다.</p>
          )}
        </div>
        {csvMessage ? (
          <p className="mt-2 rounded-xl border border-emerald-200 bg-emerald-50 px-3 py-2 text-sm text-emerald-800">
            {csvMessage}
          </p>
        ) : null}
      </div>

      <div className="glass-panel rounded-3xl p-5 md:p-6">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <h2 className="text-lg font-black">등록 목록</h2>
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="relative">
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="이름 또는 연락처 검색"
                className="w-full min-w-[220px] rounded-full border border-black/15 bg-white px-4 py-2.5 pr-16 text-sm outline-none focus:border-black/30 sm:w-[260px]"
              />
              {searchQuery ? (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full border border-black/15 bg-white px-2.5 py-1 text-[11px] font-bold"
                >
                  초기화
                </button>
              ) : null}
            </div>
            <span className="w-fit rounded-full bg-black px-3 py-1 text-xs font-bold text-white">
              {searchQuery.trim() ? `${filteredItems.length}/${items.length}건` : `${items.length}건`}
            </span>
          </div>
        </div>
        <div className="space-y-3">
          {filteredItems.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-black/20 bg-white/60 p-4 text-sm text-black/60">
              검색 결과가 없습니다.
            </div>
          ) : null}
          {filteredItems.map((item) => (
            <div key={item.id} className="rounded-2xl border border-white/80 bg-white/70 p-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-sm font-black">{item.phoneNormalized}</p>
                  <p className="text-xs text-black/55">
                    생성일 {new Date(item.createdAt).toLocaleString("ko-KR")}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <span className="rounded-full border border-black/20 bg-white px-3 py-1 text-xs font-bold text-black">
                    리워드 {item.rewardClaimCount}/3회
                  </span>
                  <span
                    className={`rounded-full px-3 py-1 text-xs font-bold ${
                      item.isActive ? "bg-emerald-600 text-white" : "bg-zinc-200 text-zinc-800"
                    }`}
                  >
                    {item.isActive ? "활성" : "비활성"}
                  </span>
                  <button
                    type="button"
                    disabled={savingId === item.id}
                    onClick={async () => {
                      setSavingId(item.id);
                      setError(null);
                      try {
                        const res = await fetch(`/api/admin/whitelist/${item.id}`, {
                          method: "PATCH",
                          headers: { "Content-Type": "application/json" },
                          body: JSON.stringify({ isActive: !item.isActive })
                        });
                        if (!res.ok) {
                          const body = (await res.json().catch(() => ({}))) as { error?: string };
                          throw new Error(body.error ?? "토글 실패");
                        }
                        await refreshList();
                      } catch (e) {
                        setError(e instanceof Error ? e.message : "토글 실패");
                      } finally {
                        setSavingId(null);
                      }
                    }}
                    className="rounded-full border border-black px-3 py-1.5 text-xs font-bold disabled:opacity-60"
                  >
                    토글
                  </button>
                  <button
                    type="button"
                    disabled={savingId === item.id}
                    onClick={async () => {
                      if (!confirm("정말 삭제할까요?")) return;
                      setSavingId(item.id);
                      setError(null);
                      try {
                        const res = await fetch(`/api/admin/whitelist/${item.id}`, { method: "DELETE" });
                        if (!res.ok) {
                          const body = (await res.json().catch(() => ({}))) as { error?: string };
                          throw new Error(body.error ?? "삭제 실패");
                        }
                        await refreshList();
                      } catch (e) {
                        setError(e instanceof Error ? e.message : "삭제 실패");
                      } finally {
                        setSavingId(null);
                      }
                    }}
                    className="rounded-full border border-red-300 px-3 py-1.5 text-xs font-bold text-red-700 disabled:opacity-60"
                  >
                    삭제
                  </button>
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-2 md:flex-row">
                <input
                  value={draftLabels[item.id] ?? ""}
                  onChange={(e) =>
                    setDraftLabels((prev) => ({
                      ...prev,
                      [item.id]: e.target.value
                    }))
                  }
                  placeholder="label 메모"
                  className="flex-1 rounded-2xl border border-black/10 bg-white px-4 py-2.5 text-sm outline-none focus:border-black/30"
                />
                <button
                  type="button"
                  disabled={savingId === item.id}
                  onClick={async () => {
                    setSavingId(item.id);
                    setError(null);
                    try {
                      const res = await fetch(`/api/admin/whitelist/${item.id}`, {
                        method: "PATCH",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({ label: draftLabels[item.id] ?? "" })
                      });
                      if (!res.ok) {
                        const body = (await res.json().catch(() => ({}))) as { error?: string };
                        throw new Error(body.error ?? "라벨 저장 실패");
                      }
                      await refreshList();
                    } catch (e) {
                      setError(e instanceof Error ? e.message : "라벨 저장 실패");
                    } finally {
                      setSavingId(null);
                    }
                  }}
                  className="rounded-full bg-black px-4 py-2.5 text-sm font-bold text-white disabled:opacity-60"
                >
                  라벨 저장
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
