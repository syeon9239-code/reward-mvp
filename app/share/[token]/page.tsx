import Link from "next/link";
import { notFound } from "next/navigation";

import { getClaimByShareToken } from "@/lib/reward-service";

type Params = { params: Promise<{ token: string }> };

export default async function SharePage({ params }: Params) {
  const { token } = await params;
  const claim = await getClaimByShareToken(token);

  if (!claim) {
    notFound();
  }

  return (
    <main className="min-h-screen p-5 md:p-10">
      <div className="mx-auto max-w-4xl space-y-5">
        <header className="glass-panel rounded-3xl p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.24em] text-black/55">Shared Reward</p>
          <h1 className="mt-2 text-3xl font-black tracking-tight md:text-5xl">
            {claim.reward.keyword} 리워드 공유 카드
          </h1>
          <p className="mt-2 text-sm text-black/65">
            공급처 추천 {claim.suppliers.length}개가 포함된 공유 결과입니다.
          </p>
          <Link
            href="/"
            className="mt-4 inline-flex rounded-full bg-black px-4 py-2 text-sm font-bold text-white"
          >
            이벤트 홈으로
          </Link>
        </header>

        <section className="fancy-card rounded-3xl border border-white/70 p-5 md:p-6">
          <div className="grid gap-4 md:grid-cols-[1fr_1.05fr]">
            <div className="overflow-hidden rounded-2xl bg-white/80 p-3">
              <img
                src={claim.reward.imageUrl}
                alt={claim.reward.keyword}
                className="aspect-[4/3] w-full rounded-xl object-cover"
              />
              <h2 className="mt-3 text-3xl font-black">{claim.reward.keyword}</h2>
              <div className="mt-3 flex flex-wrap gap-2">
                {claim.reward.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-black px-3 py-1 text-xs font-bold text-white">
                    #{tag}
                  </span>
                ))}
              </div>
            </div>
            <div className="space-y-3">
              {claim.suppliers.map((supplier) => (
                <article key={supplier.id} className="rounded-2xl border border-white/70 bg-white/80 p-4">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-black">{supplier.name}</h3>
                    <span className="rounded-full bg-black px-2 py-1 text-xs font-bold text-white">
                      {supplier.trustGrade}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-black/60">{supplier.moqPrice}</p>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {supplier.tags.map((tag) => (
                      <span key={`${supplier.id}-${tag}`} className="rounded-full border border-black/15 px-2 py-1 text-[11px]">
                        #{tag}
                      </span>
                    ))}
                  </div>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {supplier.websiteLink ? (
                      <a
                        href={supplier.websiteLink}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full bg-black px-3 py-1.5 text-xs font-bold text-white"
                      >
                        사이트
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
              ))}
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}
