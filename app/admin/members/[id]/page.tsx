import { createAdminClient } from "@/lib/supabase/admin"
import { requireAdmin } from "@/lib/permissions"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { notFound } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { ProfileActions } from "@/components/admin/profile-actions"
import { AdminNotesForm } from "@/components/admin/admin-notes-form"
import { PrivateContactForm } from "@/components/admin/private-contact-form"
import { HomepageToggle } from "@/components/admin/homepage-toggle"
import { getFeaturedProfileIds } from "@/lib/featured-profiles"
import { PhotoManager } from "@/components/shared/photo-manager"

export default async function ProfileReviewPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params
  const auth = await requireAdmin()
  if (!auth) return null

  const supabase = createAdminClient()
  
  // Fetch everything
  const [
    { data: profile },
    { data: religion },
    { data: location },
    { data: education },
    { data: family },
    { data: lifestyle },
    { data: horoscope },
    { data: preferences },
    { data: privateInfo },
    { data: notes },
    { data: reviews }
  ] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', id).single(),
    supabase.from('profile_religion').select('*, ref_religions(name), ref_communities(name)').eq('profile_id', id).maybeSingle(),
    supabase.from('profile_location').select('*').eq('profile_id', id).maybeSingle(),
    supabase.from('profile_education').select('*').eq('profile_id', id).maybeSingle(),
    supabase.from('profile_family').select('*').eq('profile_id', id).maybeSingle(),
    supabase.from('profile_lifestyle').select('*').eq('profile_id', id).maybeSingle(),
    supabase.from('profile_horoscope').select('*').eq('profile_id', id).maybeSingle(),
    supabase.from('profile_preferences').select('*').eq('profile_id', id).maybeSingle(),
    supabase.from('profile_private').select('*').eq('profile_id', id).maybeSingle(),
    supabase.from('admin_notes').select('*, admin_users(role)').eq('profile_id', id).order('created_at', { ascending: false }),
    supabase.from('verification_reviews').select('*').eq('profile_id', id).order('created_at', { ascending: false })
  ])

  const { data: photos } = await supabase
    .from('profile_photos')
    .select('id, object_key, is_primary, visibility, position')
    .eq('profile_id', id)
    .order('position', { ascending: true })

  if (!profile) notFound()

  const featuredProfileIds = await getFeaturedProfileIds()
  const isFeatured = featuredProfileIds.includes(profile.id)

  let authUser = null
  if (profile.owner_user_id) {
    const { data: userData } = await supabase.auth.admin.getUserById(profile.owner_user_id)
    authUser = userData?.user
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link href="/admin/members" className="text-[var(--color-muted-text)] hover:text-[var(--color-primary)]">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="flex-1 flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-serif font-extrabold text-[var(--color-primary)]">
              {profile.first_name} {profile.last_name}
            </h1>
            <p className="text-sm font-mono text-[var(--color-muted-text)] mt-1">{profile.public_id}</p>
          </div>
          <div className="flex items-center gap-3">
            <HomepageToggle profileId={profile.id} initialFeatured={isFeatured} variant="button" />
            <Link href={`/admin/members/${id}/edit`}>
              <Button variant="outline">Edit Profile</Button>
            </Link>
            <ProfileActions
              profileId={profile.id}
              status={profile.verification_status}
              publicId={profile.public_id}
              memberName={`${profile.first_name || ""} ${profile.last_name || ""}`.trim()}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* LEFT COL: Core Details */}
        <div className="lg:col-span-2 space-y-6">
          
          <Section title="Personal Details">
            <DataRow label="Profile Created For" value={profile.profile_created_for} />
            <DataRow label="Gender" value={profile.gender} />
            <DataRow label="Date of Birth" value={profile.date_of_birth} />
            <DataRow label="Marital Status" value={profile.marital_status} />
            <DataRow label="Height" value={`${profile.height_cm} cm`} />
            <DataRow label="Mother Tongue" value={profile.mother_tongue} />
          </Section>

          <Section title="Religion & Community">
            <DataRow label="Religion" value={religion?.ref_religions?.name} />
            <DataRow label="Community" value={religion?.ref_communities?.name} />
            <DataRow label="Sub Community" value={religion?.sub_community} />
          </Section>

          <Section title="Location">
            <DataRow label="Country" value={location?.current_country} />
            <DataRow label="District/State" value={location?.current_district} />
            <DataRow label="City" value={location?.current_city} />
            <DataRow label="Hometown" value={location?.hometown} />
          </Section>
          
          <Section title="Profile Photos">
            <PhotoManager
              profileId={profile.id}
              photos={photos || []}
              gender={profile.gender}
              isAdmin={true}
            />
          </Section>

          <Section title="Education & Career">
            <DataRow label="Highest Qualification" value={education?.qualification_level} />
            <DataRow label="Degree" value={education?.degree} />
            <DataRow label="Institution" value={education?.institution} />
            <DataRow label="Employment Status" value={education?.employment_status} />
            <DataRow label="Occupation" value={education?.occupation} />
          </Section>

        </div>

        {/* RIGHT COL: Admin Meta & Private */}
        <div className="space-y-6">
          
          <Section title="System Status" bg="bg-[var(--color-background)]">
            <DataRow label="Verification" value={<StatusBadge status={profile.verification_status} />} />
            <DataRow label="Account" value={<StatusBadge status={profile.account_status} />} />
            <DataRow label="Homepage Showcase" value={<HomepageToggle profileId={profile.id} initialFeatured={isFeatured} variant="switch" />} />
            <DataRow label="Registration" value={profile.registration_status} />
            <DataRow label="Joined" value={new Date(profile.created_at).toLocaleString()} />
            <DataRow label="Last Update" value={new Date(profile.updated_at).toLocaleString()} />
            {profile.verified_at && <DataRow label="Verified At" value={new Date(profile.verified_at).toLocaleString()} />}
          </Section>

          <Section title="Private Contact Details">
            <PrivateContactForm 
              profileId={profile.id}
              initialPhone={authUser?.phone || privateInfo?.phone_number || ""}
              initialEmail={authUser?.email || privateInfo?.email_address || ""}
              hasAuthUser={!!profile.owner_user_id}
            />
            {!profile.owner_user_id && (
              <p className="text-xs text-[var(--color-muted-text)] mt-4">Only visible to administrators and connected matches. Hover to edit.</p>
            )}
          </Section>

          <Section title="Admin Notes">
            <div className="space-y-3 max-h-64 overflow-y-auto pr-2">
              {notes && notes.length > 0 ? notes.map(note => (
                <div key={note.id} className="p-3 bg-yellow-50 border border-yellow-200 rounded-sm text-sm">
                  <p className="text-[var(--color-primary-text)]">{note.note}</p>
                  <p className="text-xs text-[var(--color-muted-text)] mt-2 font-mono">{new Date(note.created_at).toLocaleString()} by {note.admin_users?.role}</p>
                </div>
              )) : (
                <p className="text-sm text-[var(--color-muted-text)]">No internal notes yet.</p>
              )}
            </div>
            <AdminNotesForm profileId={profile.id} />
          </Section>

          <Section title="Verification History">
            <div className="space-y-3">
              {reviews && reviews.length > 0 ? reviews.map(rev => (
                <div key={rev.id} className="text-sm border-b border-[var(--color-border)] pb-2 last:border-0">
                  <p className="font-semibold capitalize text-[var(--color-primary)]">{rev.decision}</p>
                  {(rev.reason || rev.review_notes) && <p className="text-[var(--color-muted-text)]">{rev.reason || rev.review_notes}</p>}
                  <p className="text-xs text-[var(--color-muted-text)] mt-1">{new Date(rev.created_at).toLocaleString()}</p>
                </div>
              )) : (
                <p className="text-sm text-[var(--color-muted-text)]">No review history.</p>
              )}
            </div>
          </Section>

        </div>
      </div>
    </div>
  )
}

function Section({ title, children, bg = "bg-[var(--color-surface)]" }: { title: string, children: React.ReactNode, bg?: string }) {
  return (
    <div className={`border border-[var(--color-border)] rounded-md overflow-hidden ${bg}`}>
      <div className="px-6 py-3 border-b border-[var(--color-border)] bg-gray-50/50">
        <h3 className="font-semibold text-sm text-[var(--color-primary-text)] uppercase tracking-wider">{title}</h3>
      </div>
      <div className="p-6">
        <dl className="divide-y divide-[var(--color-border)] space-y-3">
          {children}
        </dl>
      </div>
    </div>
  )
}

function DataRow({ label, value }: { label: string, value: React.ReactNode }) {
  if (!value) return null
  return (
    <div className="pt-3 first:pt-0 grid grid-cols-3 gap-4">
      <dt className="text-sm font-medium text-[var(--color-muted-text)]">{label}</dt>
      <dd className="text-sm text-[var(--color-primary-text)] col-span-2">{value}</dd>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  return (
    <span className="px-2 py-1 rounded-sm text-xs font-bold uppercase bg-gray-100 text-gray-800">
      {status}
    </span>
  )
}
