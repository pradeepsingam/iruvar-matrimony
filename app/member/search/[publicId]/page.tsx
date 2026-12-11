
import { T } from "@/components/i18n/language-provider";
import Link from "next/link"
import { notFound } from "next/navigation"
import { requireVerifiedMember } from "@/lib/member-auth"
import { createAdminClient } from "@/lib/supabase/admin"
import { ageOn } from "@/lib/matching"
import { mediaUrl } from "@/lib/media-url"
import { isDemoProfile } from "@/lib/demo-profiles"
import { InterestButton } from "@/components/member/interest-button"
import { FavouriteButton } from "@/components/member/favourite-button"
import { ArrowLeft, Info, UserCheck } from "lucide-react"

const one = <T,>(v: T | T[] | null | undefined): T | null => (Array.isArray(v) ? v[0] ?? null : v ?? null)

export default async function MemberProfileViewPage({ params }: { params: Promise<{ publicId: string }> }) {
  const { publicId } = await params
  const { profile: me } = await requireVerifiedMember()
  const supabase = createAdminClient()

  // Only verified, active, searchable profiles are visible to members
  const { data: p } = await supabase
    .from("profiles")
    .select(`
      id, public_id, gender, date_of_birth, height_cm, marital_status, mother_tongue,
      current_country, current_district, current_city, hometown, bio, expectations_text,
      religion:ref_religions(name), community:ref_communities(name), denomination:ref_denominations(name),
      profile_education(qualification_level, degree),
      profile_employment(occupation, employment_status),
      profile_family(family_values, siblings_count, father_occupation, mother_occupation),
      profile_horoscope(rasi, nakshatra),
      profile_photos(object_key, is_primary, visibility, position)
    `)
    .eq("public_id", publicId.toUpperCase())
    .eq("verification_status", "verified")
    .eq("account_status", "active")
    .eq("searchable", true)
    .maybeSingle()
  if (!p) notFound()

  const { data: sent } = await supabase
    .from("interests")
    .select("id")
    .eq("sender_profile_id", me.id)
    .eq("receiver_profile_id", p.id)
    .maybeSingle()

  const photos = ((p.profile_photos ?? []) as { object_key: string; is_primary: boolean; visibility: string | null; position: number | null }[])
    .filter((ph) => ph.visibility !== "hidden")
    .sort((a, b) => Number(b.is_primary) - Number(a.is_primary) || (a.position ?? 0) - (b.position ?? 0))
  const isFemale = p.gender?.toLowerCase() === "female"
  const edu = one(p.profile_education as { qualification_level: string | null; degree: string | null }[])
  const emp = one(p.profile_employment as { occupation: string | null; employment_status: string | null }[])
  const fam = one(p.profile_family as { family_values: string | null; siblings_count: number | null; father_occupation: string | null; mother_occupation: string | null }[])
  const hor = one(p.profile_horoscope as { rasi: string | null; nakshatra: string | null }[])
  const name = (v: unknown) => one(v as { name: string } | { name: string }[])?.name ?? null

  const sections: { title: string; rows: [string, string | number | null | undefined][] }[] = [
    {
      title: "Basic details",
      rows: [
        ["Age", ageOn(p.date_of_birth) ? `${ageOn(p.date_of_birth)} years` : null],
        ["Height", p.height_cm ? `${p.height_cm} cm` : null],
        ["Marital status", p.marital_status],
        ["Mother tongue", p.mother_tongue],
        ["Lives in", [p.current_city || p.current_district, p.current_country].filter(Boolean).join(", ")],
        ["Hometown", p.hometown],
      ],
    },
    {
      title: "Religion & community",
      rows: [
        ["Religion", name(p.religion)],
        ["Denomination", name(p.denomination)],
        ["Community", name(p.community)],
        ["Rasi", hor?.rasi],
        ["Nakshatra", hor?.nakshatra],
      ],
    },
    {
      title: "Education & career",
      rows: [
        ["Education", [edu?.qualification_level, edu?.degree].filter(Boolean).join(" · ")],
        ["Occupation", emp?.occupation],
        ["Employment", emp?.employment_status],
      ],
    },
    {
      title: "Family",
      rows: [
        ["Family values", fam?.family_values],
        ["Siblings", fam?.siblings_count],
        ["Father's occupation", fam?.father_occupation],
        ["Mother's occupation", fam?.mother_occupation],
      ],
    },
  ]

  return (
    <div className="p-4 sm:p-6 md:p-8 max-w-5xl mx-auto space-y-6">
      <Link href="/member/search" className="inline-flex items-center gap-1 text-sm text-[var(--color-primary)] hover:underline">
        <ArrowLeft className="w-4 h-4" /><T>{" Back to search"}</T></Link>

      <div className="grid md:grid-cols-[280px_1fr] gap-6">
        <div className="space-y-3">
          <img
            src={photos[0] ? mediaUrl(photos[0].object_key) : isFemale ? "/avatar-female.jpg" : "/avatar-male.jpg"}
            alt={`${p.public_id} profile photo`}
            className="w-full aspect-[3/4] object-cover object-top rounded-xl border border-[var(--color-border)] bg-gray-100"
          />
          {photos.length > 1 && (
            <div className="grid grid-cols-4 gap-2">
              {photos.slice(1, 5).map((ph) => (
                <img key={ph.object_key} src={mediaUrl(ph.object_key)} alt="" className="aspect-square object-cover rounded-md border border-[var(--color-border)]" />
              ))}
            </div>
          )}
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <h1 className="text-3xl font-serif font-extrabold text-[var(--color-primary)]">{p.public_id}</h1>
              {isDemoProfile(p.public_id) ? (
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-800">
                  <Info className="w-4 h-4" /><T>{" Demo profile, not a real member"}</T>
                </p>
              ) : (
                <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-green-700">
                  <UserCheck className="w-4 h-4" /><T>{" Verified profile"}</T>
                </p>
              )}
            </div>
            {p.id !== me.id && (
              <div className="flex items-center gap-2">
                <FavouriteButton targetProfileId={p.id} />
                <InterestButton targetProfileId={p.id} initialSent={Boolean(sent)} />
              </div>
            )}
          </div>

          {(p.bio || p.expectations_text) && (
            <section className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5 space-y-3">
              {p.bio && (
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted-text)] mb-1"><T>{"About"}</T></h2>
                  <p className="text-sm text-[var(--color-primary-text)] whitespace-pre-line">{p.bio}</p>
                </div>
              )}
              {p.expectations_text && (
                <div>
                  <h2 className="text-xs font-bold uppercase tracking-wider text-[var(--color-muted-text)] mb-1"><T>{"Looking for"}</T></h2>
                  <p className="text-sm text-[var(--color-primary-text)] whitespace-pre-line">{p.expectations_text}</p>
                </div>
              )}
            </section>
          )}

          <div className="grid sm:grid-cols-2 gap-4">
            {sections.map((s) => {
              const rows = s.rows.filter(([, v]) => v !== null && v !== undefined && v !== "")
              if (rows.length === 0) return null
              return (
                <section key={s.title} className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl p-5">
                  <h2 className="font-semibold text-[var(--color-primary-text)] mb-3"><T>{s.title}</T></h2>
                  <dl className="space-y-2 text-sm">
                    {rows.map(([label, value]) => (
                      <div key={label} className="flex justify-between gap-4">
                        <dt className="text-[var(--color-muted-text)]"><T>{label}</T></dt>
                        <dd className="text-right font-medium text-[var(--color-primary-text)]">{value}</dd>
                      </div>
                    ))}
                  </dl>
                </section>
              )
            })}
          </div>

          <p className="text-xs text-[var(--color-muted-text)]"><T>{"Contact details stay private. When you send an interest, our team facilitates the introduction."}</T></p>
        </div>
      </div>
    </div>
  )
}
