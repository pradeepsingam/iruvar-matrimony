import { getSuccessStoriesAction } from "@/actions/admin/success-stories"
import { SuccessStoriesManager } from "@/components/admin/success-stories/success-stories-manager"

export const metadata = {
  title: "Success Stories | Iruvar Admin",
  description: "Manage matrimonial success stories, testimonials, and couple photo galleries.",
}

export default async function AdminSuccessStoriesPage() {
  const result = await getSuccessStoriesAction()
  const stories = result.data || []
  const isDbTableReady = result.isDbTableReady ?? false

  return (
    <div className="space-y-6">
      <SuccessStoriesManager
        initialStories={stories}
        isDbTableReady={isDbTableReady}
      />
    </div>
  )
}
