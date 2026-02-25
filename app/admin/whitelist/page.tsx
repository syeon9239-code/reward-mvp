import { AdminWhitelistClient } from "@/components/admin-whitelist-client";
import { requireAdminPageSession } from "@/lib/admin-guard";
import { prisma } from "@/lib/prisma";

export default async function AdminWhitelistPage() {
  await requireAdminPageSession();

  const rows = await prisma.whitelistPhone.findMany({
    orderBy: { createdAt: "desc" }
  });

  const phoneNumbers = rows.map((row) => row.phoneNormalized);
  const users = phoneNumbers.length
    ? await prisma.user.findMany({
        where: {
          phoneNormalized: {
            in: phoneNumbers
          }
        },
        select: {
          phoneNormalized: true,
          _count: {
            select: {
              claims: true
            }
          }
        }
      })
    : [];

  const claimCountByPhone = new Map(users.map((user) => [user.phoneNormalized, user._count.claims]));

  const items = rows.map((row) => ({
    id: row.id,
    phoneNormalized: row.phoneNormalized,
    label: row.label,
    isActive: row.isActive,
    createdAt: row.createdAt.toISOString(),
    rewardClaimCount: claimCountByPhone.get(row.phoneNormalized) ?? 0
  }));

  return (
    <main className="min-h-screen p-4 md:p-8">
      <div className="mx-auto max-w-6xl">
        <AdminWhitelistClient initialItems={items} />
      </div>
    </main>
  );
}
