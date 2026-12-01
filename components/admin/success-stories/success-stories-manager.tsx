"use client"

import { useState, useMemo } from "react"
import { 
  Plus, Search, Filter, Calendar, Eye, EyeOff, 
  Edit3, Trash2, ImageIcon, Sparkles, Database, 
  ExternalLink, Check, Heart, CheckCircle2, AlertCircle, ArrowUpDown
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { SuccessStory } from "@/schemas/success-story"
import { toggleStoryVisibilityAction } from "@/actions/admin/success-stories"
import { StoryFormModal } from "./story-form-modal"
import { DeleteStoryDialog } from "./delete-story-dialog"
import { StoryDetailsModal } from "./story-details-modal"
import { SqlMigrationModal } from "./sql-migration-modal"

interface SuccessStoriesManagerProps {
  initialStories: SuccessStory[]
  isDbTableReady: boolean
}

type FilterTab = "all" | "published" | "hidden"
type SortOrder = "newest" | "oldest"

export function SuccessStoriesManager({
  initialStories,
  isDbTableReady,
}: SuccessStoriesManagerProps) {
  const [stories, setStories] = useState<SuccessStory[]>(initialStories)
  const [searchQuery, setSearchQuery] = useState("")
  const [activeTab, setActiveTab] = useState<FilterTab>("all")
  const [sortOrder, setSortOrder] = useState<SortOrder>("newest")
  const [toastMessage, setToastMessage] = useState<string | null>(null)

  // Modals state
  const [isFormOpen, setIsFormOpen] = useState(false)
  const [editingStory, setEditingStory] = useState<SuccessStory | null>(null)

  const [isDeleteOpen, setIsDeleteOpen] = useState(false)
  const [deletingStory, setDeletingStory] = useState<SuccessStory | null>(null)

  const [isPreviewOpen, setIsPreviewOpen] = useState(false)
  const [previewingStory, setPreviewingStory] = useState<SuccessStory | null>(null)

  const [isSqlModalOpen, setIsSqlModalOpen] = useState(false)
  const [togglingId, setTogglingId] = useState<string | null>(null)

  const showToast = (msg: string) => {
    setToastMessage(msg)
    setTimeout(() => setToastMessage(null), 3000)
  }

  // Stats calculation
  const stats = useMemo(() => {
    const total = stories.length
    const published = stories.filter((s) => !s.is_hidden).length
    const hidden = stories.filter((s) => s.is_hidden).length
    const totalPhotos = stories.reduce((acc, curr) => acc + (curr.photos?.length || 0), 0)
    return { total, published, hidden, totalPhotos }
  }, [stories])

  // Filter & Search stories
  const filteredStories = useMemo(() => {
    return stories
      .filter((story) => {
        // Tab filter
        if (activeTab === "published" && story.is_hidden) return false
        if (activeTab === "hidden" && !story.is_hidden) return false

        // Search query
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase()
          const matchHeading = story.heading.toLowerCase().includes(q)
          const matchDesc = story.description.toLowerCase().includes(q)
          const matchContents = story.contents.toLowerCase().includes(q)
          return matchHeading || matchDesc || matchContents
        }

        return true
      })
      .sort((a, b) => {
        const timeA = new Date(a.published_date).getTime()
        const timeB = new Date(b.published_date).getTime()
        return sortOrder === "newest" ? timeB - timeA : timeA - timeB
      })
  }, [stories, activeTab, searchQuery, sortOrder])

  // Handlers
  const handleOpenCreate = () => {
    setEditingStory(null)
    setIsFormOpen(true)
  }

  const handleOpenEdit = (story: SuccessStory) => {
    setEditingStory(story)
    setIsFormOpen(true)
  }

  const handleOpenDelete = (story: SuccessStory) => {
    setDeletingStory(story)
    setIsDeleteOpen(true)
  }

  const handleOpenPreview = (story: SuccessStory) => {
    setPreviewingStory(story)
    setIsPreviewOpen(true)
  }

  const handleStorySaved = (savedStory: SuccessStory, isNew: boolean) => {
    if (isNew) {
      setStories((prev) => [savedStory, ...prev])
      showToast(`Success story "${savedStory.heading}" published!`)
    } else {
      setStories((prev) =>
        prev.map((s) => (s.id === savedStory.id ? savedStory : s))
      )
      showToast(`Success story updated successfully!`)
    }
  }

  const handleStoryDeleted = (deletedId: string) => {
    setStories((prev) => prev.filter((s) => s.id !== deletedId))
    showToast("Success story deleted.")
  }

  const handleToggleVisibility = async (story: SuccessStory) => {
    const nextHidden = !story.is_hidden
    setTogglingId(story.id)
    try {
      const res = await toggleStoryVisibilityAction(story.id, nextHidden)
      if (res.success) {
        setStories((prev) =>
          prev.map((s) =>
            s.id === story.id ? { ...s, is_hidden: nextHidden } : s
          )
        )
        showToast(
          nextHidden
            ? `Story hidden from public view.`
            : `Story published and visible to visitors.`
        )
      } else {
        alert(res.error || "Failed to update story visibility")
      }
    } catch {
      alert("Error toggling visibility")
    } finally {
      setTogglingId(null)
    }
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed bottom-6 right-6 z-50 bg-[var(--color-primary-dark)] text-white px-4 py-3 rounded-lg shadow-xl flex items-center gap-2.5 animate-in slide-in-from-bottom-4 text-sm font-medium">
          <CheckCircle2 className="w-4 h-4 text-[var(--color-secondary-gold)] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Header Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[var(--color-surface)] p-6 rounded-lg border border-[var(--color-border)] shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-2xl font-serif font-bold text-[var(--color-primary)]">
              Success Stories Management
            </h1>
            <span className="bg-red-50 text-[var(--color-primary)] text-xs font-semibold px-2 py-0.5 rounded-full border border-red-100">
              Admin CMS
            </span>
          </div>
          <p className="text-sm text-[var(--color-muted-text)] mt-1">
            Create, edit, and curate inspirational matrimonial stories and photo galleries for Iruvar.
          </p>
        </div>
        <div className="flex items-center gap-2.5 shrink-0">
          <Button onClick={handleOpenCreate} className="gap-2 shadow-sm">
            <Plus className="w-4 h-4" />
            Create Success Story
          </Button>
        </div>
      </div>

      {/* Database Status Alert (if Supabase table not created yet) */}
      {!isDbTableReady && (
        <div className="bg-amber-50/80 border border-amber-200 rounded-lg p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-amber-900 text-xs">
          <div className="flex items-start gap-2.5">
            <Database className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-amber-950">
                Notice: Supabase PostgreSQL table &ldquo;success_stories&rdquo; is pending setup
              </p>
              <p className="text-amber-800 mt-0.5">
                Stories are currently running seamlessly with persistent local storage. Run the SQL migration in your Supabase Dashboard to enable PostgreSQL storage.
              </p>
            </div>
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() => setIsSqlModalOpen(true)}
            className="shrink-0 bg-white border-amber-300 text-amber-900 hover:bg-amber-100/60"
          >
            View SQL Migration
          </Button>
        </div>
      )}

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-4 shadow-xs">
          <p className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider">
            Total Stories
          </p>
          <p className="text-2xl font-serif font-bold text-[var(--color-primary-text)] mt-1">
            {stats.total}
          </p>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-4 shadow-xs">
          <p className="text-xs font-semibold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
            <Eye className="w-3.5 h-3.5" /> Published (Live)
          </p>
          <p className="text-2xl font-serif font-bold text-emerald-700 mt-1">
            {stats.published}
          </p>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-4 shadow-xs">
          <p className="text-xs font-semibold text-amber-700 uppercase tracking-wider flex items-center gap-1">
            <EyeOff className="w-3.5 h-3.5" /> Hidden (Draft)
          </p>
          <p className="text-2xl font-serif font-bold text-amber-800 mt-1">
            {stats.hidden}
          </p>
        </div>

        <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-4 shadow-xs">
          <p className="text-xs font-semibold text-[var(--color-muted-text)] uppercase tracking-wider flex items-center gap-1">
            <ImageIcon className="w-3.5 h-3.5" /> Photos Hosted
          </p>
          <p className="text-2xl font-serif font-bold text-[var(--color-secondary-gold)] mt-1">
            {stats.totalPhotos}
          </p>
        </div>
      </div>

      {/* Toolbar: Search, Filters, Sort */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg p-4 shadow-xs flex flex-col md:flex-row gap-4 justify-between items-stretch md:items-center">
        {/* Tabs */}
        <div className="flex bg-[var(--color-background)] p-1 rounded-md border border-[var(--color-border)] shrink-0">
          <button
            onClick={() => setActiveTab("all")}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              activeTab === "all"
                ? "bg-[var(--color-surface)] text-[var(--color-primary)] shadow-xs font-semibold"
                : "text-[var(--color-muted-text)] hover:text-[var(--color-primary-text)]"
            }`}
          >
            All Stories ({stats.total})
          </button>
          <button
            onClick={() => setActiveTab("published")}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              activeTab === "published"
                ? "bg-[var(--color-surface)] text-emerald-700 shadow-xs font-semibold"
                : "text-[var(--color-muted-text)] hover:text-[var(--color-primary-text)]"
            }`}
          >
            Published ({stats.published})
          </button>
          <button
            onClick={() => setActiveTab("hidden")}
            className={`px-3 py-1.5 text-xs font-medium rounded transition-colors ${
              activeTab === "hidden"
                ? "bg-[var(--color-surface)] text-amber-800 shadow-xs font-semibold"
                : "text-[var(--color-muted-text)] hover:text-[var(--color-primary-text)]"
            }`}
          >
            Hidden ({stats.hidden})
          </button>
        </div>

        {/* Search & Sort */}
        <div className="flex items-center gap-3 flex-1 md:max-w-md">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--color-muted-text)]" />
            <Input
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by heading or description..."
              className="pl-9 text-xs h-9"
            />
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value as SortOrder)}
              className="text-xs h-9 rounded-md border border-[var(--color-border)] bg-[var(--color-surface)] px-2.5 py-1 text-[var(--color-primary-text)] focus:outline-hidden focus:ring-1 focus:ring-[var(--color-primary)]"
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
            </select>
          </div>
        </div>
      </div>

      {/* Stories Table / List */}
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-lg shadow-xs overflow-hidden">
        {filteredStories.length === 0 ? (
          <div className="p-12 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-red-50 text-[var(--color-primary)] flex items-center justify-center mx-auto">
              <Sparkles className="w-6 h-6 text-[var(--color-secondary-gold)]" />
            </div>
            <h3 className="font-serif font-bold text-lg text-[var(--color-primary-text)]">
              No Success Stories Found
            </h3>
            <p className="text-xs text-[var(--color-muted-text)] max-w-sm mx-auto">
              {searchQuery.trim()
                ? `No stories matched "${searchQuery}". Try refining your search query.`
                : activeTab !== "all"
                ? `There are currently no ${activeTab} stories.`
                : "Create your very first success story to inspire Iruvar prospective couples."}
            </p>
            {!searchQuery.trim() && (
              <div className="pt-2">
                <Button size="sm" onClick={handleOpenCreate} className="gap-1.5">
                  <Plus className="w-4 h-4" />
                  Create First Story
                </Button>
              </div>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-[var(--color-border)] bg-[var(--color-background)] text-[11px] font-bold text-[var(--color-muted-text)] uppercase tracking-wider">
                  <th className="py-3 px-4">Story & Couple</th>
                  <th className="py-3 px-4">Photos</th>
                  <th className="py-3 px-4">Published Date</th>
                  <th className="py-3 px-4">Visibility</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-border)] text-sm">
                {filteredStories.map((story) => {
                  const hasPhoto = story.photos && story.photos.length > 0
                  const firstPhotoUrl = hasPhoto ? story.photos[0].url : null

                  return (
                    <tr
                      key={story.id}
                      className="hover:bg-neutral-50/70 transition-colors group"
                    >
                      {/* Heading & Description */}
                      <td className="py-4 px-4 max-w-md">
                        <div className="flex items-start gap-3">
                          {/* Thumbnail */}
                          <div
                            onClick={() => handleOpenPreview(story)}
                            className="relative w-14 h-14 rounded-md overflow-hidden bg-neutral-100 border border-[var(--color-border)] shrink-0 cursor-pointer group-hover:ring-2 group-hover:ring-[var(--color-primary)]/20 transition-all flex items-center justify-center"
                          >
                            {firstPhotoUrl ? (
                              <img
                                src={firstPhotoUrl}
                                alt={story.heading}
                                className="w-full h-full object-cover"
                              />
                            ) : (
                              <Heart className="w-5 h-5 text-neutral-300" />
                            )}
                            {hasPhoto && story.photos.length > 1 && (
                              <span className="absolute bottom-1 right-1 bg-black/75 text-white text-[9px] font-bold px-1 rounded">
                                +{story.photos.length - 1}
                              </span>
                            )}
                          </div>

                          <div className="space-y-1">
                            <button
                              onClick={() => handleOpenPreview(story)}
                              className="font-serif font-bold text-[var(--color-primary-text)] hover:text-[var(--color-primary)] text-left line-clamp-1 cursor-pointer transition-colors"
                            >
                              {story.heading}
                            </button>
                            <p className="text-xs text-[var(--color-muted-text)] line-clamp-2 leading-relaxed">
                              {story.description}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Photos Count */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-xs text-[var(--color-primary-text)]">
                          <ImageIcon className="w-3.5 h-3.5 text-[var(--color-muted-text)]" />
                          <span className="font-medium">
                            {story.photos?.length || 0} / 3 photos
                          </span>
                        </div>
                      </td>

                      {/* Published Date */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-1.5 text-xs text-[var(--color-muted-text)]">
                          <Calendar className="w-3.5 h-3.5" />
                          <span>
                            {new Date(story.published_date).toLocaleDateString(
                              "en-US",
                              { month: "short", day: "numeric", year: "numeric" }
                            )}
                          </span>
                        </div>
                      </td>

                      {/* Visibility Status Badge */}
                      <td className="py-4 px-4 whitespace-nowrap">
                        <button
                          onClick={() => handleToggleVisibility(story)}
                          disabled={togglingId === story.id}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-semibold cursor-pointer transition-all ${
                            story.is_hidden
                              ? "bg-amber-100 text-amber-800 hover:bg-amber-200"
                              : "bg-emerald-100 text-emerald-800 hover:bg-emerald-200"
                          }`}
                          title={story.is_hidden ? "Click to Publish story" : "Click to Hide story"}
                        >
                          {story.is_hidden ? (
                            <>
                              <EyeOff className="w-3.5 h-3.5" />
                              <span>Hidden</span>
                            </>
                          ) : (
                            <>
                              <Eye className="w-3.5 h-3.5" />
                              <span>Published</span>
                            </>
                          )}
                        </button>
                      </td>

                      {/* Actions */}
                      <td className="py-4 px-4 text-right whitespace-nowrap">
                        <div className="flex items-center justify-end gap-1">
                          {/* Toggle visibility */}
                          <button
                            onClick={() => handleToggleVisibility(story)}
                            disabled={togglingId === story.id}
                            className={`p-1.5 rounded-md transition-colors ${
                              story.is_hidden
                                ? "text-amber-700 hover:bg-amber-50"
                                : "text-emerald-700 hover:bg-emerald-50"
                            }`}
                            title={story.is_hidden ? "Publish story" : "Hide story"}
                          >
                            {story.is_hidden ? (
                              <Eye className="w-4 h-4" />
                            ) : (
                              <EyeOff className="w-4 h-4" />
                            )}
                          </button>

                          {/* Preview */}
                          <button
                            onClick={() => handleOpenPreview(story)}
                            className="p-1.5 text-[var(--color-muted-text)] hover:text-[var(--color-primary-text)] hover:bg-neutral-100 rounded-md transition-colors"
                            title="Preview story"
                          >
                            <ExternalLink className="w-4 h-4" />
                          </button>

                          {/* Edit */}
                          <button
                            onClick={() => handleOpenEdit(story)}
                            className="p-1.5 text-[var(--color-muted-text)] hover:text-[var(--color-primary)] hover:bg-red-50 rounded-md transition-colors"
                            title="Edit story"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>

                          {/* Delete */}
                          <button
                            onClick={() => handleOpenDelete(story)}
                            className="p-1.5 text-[var(--color-muted-text)] hover:text-red-600 hover:bg-red-50 rounded-md transition-colors"
                            title="Delete story"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Story Form Modal (Create / Edit) */}
      <StoryFormModal
        isOpen={isFormOpen}
        story={editingStory}
        onClose={() => setIsFormOpen(false)}
        onSuccess={handleStorySaved}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteStoryDialog
        isOpen={isDeleteOpen}
        story={deletingStory}
        onClose={() => setIsDeleteOpen(false)}
        onDeleted={handleStoryDeleted}
      />

      {/* Details Preview Modal */}
      <StoryDetailsModal
        isOpen={isPreviewOpen}
        story={previewingStory}
        onClose={() => setIsPreviewOpen(false)}
        onEdit={(story) => {
          setIsPreviewOpen(false)
          handleOpenEdit(story)
        }}
      />

      {/* SQL Migration Modal */}
      <SqlMigrationModal
        isOpen={isSqlModalOpen}
        onClose={() => setIsSqlModalOpen(false)}
      />
    </div>
  )
}
