import { requirePagePermission } from "@/lib/permissions"
import Link from "next/link"

const categories = [
  {
    title: "LOCATION",
    links: [
      { name: "Countries", href: "/admin/form-options/countries" },
      { name: "Provinces", href: "/admin/form-options/provinces" },
      { name: "Districts", href: "/admin/form-options/districts" },
      { name: "Cities", href: "/admin/form-options/cities" },
    ]
  },
  {
    title: "RELIGION & COMMUNITY",
    links: [
      { name: "Religions", href: "/admin/form-options/religions" },
      { name: "Denominations", href: "/admin/form-options/denominations" },
      { name: "Communities / Castes", href: "/admin/form-options/communities" },
      { name: "Sub-communities", href: "/admin/form-options/sub-communities" },
    ]
  },
  {
    title: "EDUCATION & CAREER",
    links: [
      { name: "Education Levels", href: "/admin/form-options/education-levels" },
      { name: "Fields of Study", href: "/admin/form-options/education-fields" },
      { name: "Occupations", href: "/admin/form-options/occupations" },
      { name: "Industries", href: "/admin/form-options/industries" },
      { name: "Employment Status", href: "/admin/form-options/employment-statuses" },
      { name: "Income Ranges", href: "/admin/form-options/income-ranges" },
    ]
  },
  {
    title: "PERSONAL",
    links: [
      { name: "Mother Tongues", href: "/admin/form-options/mother-tongues" },
      { name: "Marital Status", href: "/admin/form-options/marital-statuses" },
      { name: "Profile Created For", href: "/admin/form-options/profile-created-for" },
    ]
  },
  {
    title: "LIFESTYLE",
    links: [
      { name: "Diet", href: "/admin/form-options/diet" },
      { name: "Smoking", href: "/admin/form-options/smoking" },
      { name: "Drinking", href: "/admin/form-options/drinking" },
      { name: "Relocation", href: "/admin/form-options/relocation" },
    ]
  },
  {
    title: "HOROSCOPE",
    links: [
      { name: "Rasi", href: "/admin/form-options/rasi" },
      { name: "Nakshatra", href: "/admin/form-options/nakshatra" },
    ]
  }
]

export default async function FormOptionsLayout({
  children,
}: {
  children: React.ReactNode
}) {
  await requirePagePermission("form_options.manage")

  return (
    <div className="flex flex-col md:flex-row gap-8">
      <aside className="w-full md:w-64 shrink-0 border-r border-[var(--color-border)] pr-6">
        <div className="mb-6">
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)]">Form Options</h2>
          <p className="text-sm text-[var(--color-muted-text)] mt-1">Manage dropdown selections across the application.</p>
        </div>
        
        <nav className="space-y-6">
          {categories.map((cat) => (
            <div key={cat.title}>
              <h3 className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider mb-2">
                {cat.title}
              </h3>
              <ul className="space-y-1">
                {cat.links.map((link) => (
                  <li key={link.href}>
                    <Link 
                      href={link.href}
                      className="block px-2 py-1.5 text-sm text-[var(--color-primary-text)] hover:bg-[var(--color-background)] hover:text-[var(--color-primary)] rounded-md transition-colors"
                    >
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </nav>
      </aside>
      <main className="flex-1">
        {children}
      </main>
    </div>
  )
}
