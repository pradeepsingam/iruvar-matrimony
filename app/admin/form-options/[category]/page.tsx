import { getFormOptions } from "@/actions/form-options"
import { notFound } from "next/navigation"
import { FormOptionManager } from "@/components/admin/form-option-manager"

const categoryToTable: Record<string, { table: string, title: string, hasParent?: string }> = {
  "countries": { table: "ref_countries", title: "Countries" },
  "provinces": { table: "ref_provinces", title: "Provinces", hasParent: "ref_countries" },
  "districts": { table: "ref_districts", title: "Districts" },
  "cities": { table: "ref_cities", title: "Cities" },
  "religions": { table: "ref_religions", title: "Religions" },
  "denominations": { table: "ref_denominations", title: "Denominations", hasParent: "ref_religions" },
  "communities": { table: "ref_communities", title: "Communities" },
  "sub-communities": { table: "ref_sub_communities", title: "Sub-communities", hasParent: "ref_communities" },
  "mother-tongues": { table: "ref_mother_tongues", title: "Mother Tongues" },
  "marital-statuses": { table: "ref_marital_statuses", title: "Marital Statuses" },
  "education-levels": { table: "ref_education_levels", title: "Education Levels" },
  "education-fields": { table: "ref_education_fields", title: "Fields of Study" },
  "occupations": { table: "ref_occupations", title: "Occupations" },
  "industries": { table: "ref_industries", title: "Industries" },
  "employment-statuses": { table: "ref_employment_statuses", title: "Employment Statuses" },
  "income-ranges": { table: "ref_income_ranges", title: "Income Ranges" },
  "profile-created-for": { table: "ref_profile_created_for", title: "Profile Created For" },
  "diet": { table: "ref_diet_options", title: "Diet Options" },
  "smoking": { table: "ref_smoking_options", title: "Smoking Options" },
  "drinking": { table: "ref_drinking_options", title: "Drinking Options" },
  "relocation": { table: "ref_relocation_options", title: "Relocation Options" },
  "rasi": { table: "ref_rasi", title: "Rasi" },
  "nakshatra": { table: "ref_nakshatra", title: "Nakshatra", hasParent: "ref_rasi" }
}

export default async function FormOptionsCategoryPage(props: { params: Promise<{ category: string }> }) {
  const params = await props.params;
  const config = categoryToTable[params.category]
  
  if (!config) {
    notFound()
  }

  // Fetch initial data
  const { data, error } = await getFormOptions(config.table)
  
  // If there's a parent, fetch parent options to display in select dropdowns
  let parentOptions = []
  if (config.hasParent) {
    const { data: pData } = await getFormOptions(config.hasParent)
    parentOptions = pData || []
  }

  return (
    <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-sm p-6 shadow-sm">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-serif font-bold text-[var(--color-primary)]">{config.title}</h2>
          <p className="text-sm text-[var(--color-muted-text)] mt-1">Manage all available {config.title.toLowerCase()} in the system.</p>
        </div>
      </div>

      {error ? (
        <div className="p-4 bg-red-50 text-red-700 border border-red-200 rounded-sm">
          Failed to load data: {error}
        </div>
      ) : (
        <FormOptionManager 
          tableName={config.table} 
          title={config.title} 
          initialData={data || []} 
          parentTable={config.hasParent}
          parentOptions={parentOptions}
        />
      )}
    </div>
  )
}
