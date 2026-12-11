import { privatePageMetadata } from "@/lib/seo";
import { requireAdmin } from "@/lib/permissions"
import { redirect } from "next/navigation"
import { AdminSidebar } from "@/components/admin/sidebar"
import { AdminTopbar } from "@/components/admin/topbar"

export const metadata = privatePageMetadata;

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const auth = await requireAdmin()

  if (!auth) {
    redirect("/login")
  }

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <AdminSidebar role={auth.role} />
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <AdminTopbar role={auth.role} />
        <main className="flex-1 p-6 md:p-8">
          {children}
        </main>
      </div>
    </div>
  )
}
