import { redirect } from "next/navigation";
import { requireAdminPageSession } from "@/lib/admin-guard";

export default async function AdminIndexPage() {
  await requireAdminPageSession();
  redirect("/admin/whitelist");
}
