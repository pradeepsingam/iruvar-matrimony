import { privatePageMetadata } from "@/lib/seo";
import { getMemberProfile } from "@/lib/member-auth"
import { getAdminRole } from "@/lib/permissions"
import { MemberSidebar } from "@/components/member/sidebar"
import { MemberTopbar } from "@/components/member/topbar"

export const metadata = privatePageMetadata;

export default async function MemberLayout({
  children,
}: {
  children: React.ReactNode
}) {
  const { profile, user, isRestricted } = await getMemberProfile()
  const adminRole = await getAdminRole(user.id)
  const isAdmin = adminRole === 'super_admin' || adminRole === 'admin' || adminRole === 'staff'

  return (
    <div className="min-h-screen bg-[var(--color-background)]">
      <MemberSidebar isRestricted={isRestricted} isAdmin={isAdmin} />
      <div className="lg:pl-64 flex flex-col min-h-screen">
        <MemberTopbar profileName={`${profile.first_name} ${profile.last_name}`} publicId={profile.public_id} userId={user.id} />
        <main className="flex-1">
          {children}
        </main>
      </div>
    </div>
  )
}
