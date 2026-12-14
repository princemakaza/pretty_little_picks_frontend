import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AdminShell } from "@/components/admin/AdminShell";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s · Admin" },
  robots: { index: false, follow: false },
};
export const dynamic = "force-dynamic";

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  // Every admin page sits under this layout, so this check protects them all
  const session = await auth();
  if (session?.user?.role !== "ADMIN") redirect("/admin/login");
  const [pendingOrders, unreadEnquiries] = await Promise.all([
    prisma.order.count({ where: { status: { in: ["PAID", "PACKING"] } } }),
    prisma.enquiry.count({ where: { read: false } }),
  ]);
  return (
    <AdminShell
      userName={session.user.name || session.user.email || "Admin"}
      counts={{ pendingOrders, unreadEnquiries }}
    >
      {children}
    </AdminShell>
  );
}
