"use client"

import { useState, useEffect, useRef } from "react"
import { 
  X, Upload, Image as ImageIcon, Trash2, 
  AlertCircle, Loader2, CheckCircle2, Eye, EyeOff, Sparkles, Calendar
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { 
  SuccessStory, 
  SuccessStoryFormData, 
  SuccessStoryPhoto,
  MAX_STORY_IMAGES,
  MAX_STORY_IMAGE_SIZE_BYTES,
  ALLOWED_STORY_IMAGE_TYPES,
  ALLOWED_STORY_IMAGE_EXTS
} from "@/schemas/success-story"
import { 
  createSuccessStoryAction, 
  updateSuccessStoryAction, 
  uploadStoryPhotoAction 
} from "@/actions/admin/success-stories"

interface StoryFormModalProps {
  story?: SuccessStory | null
  isOpen: boolean
  onClose: () => void
  onSuccess: (story: SuccessStory, isNew: boolean) => void
}

export function StoryFormModal({
  story,
  isOpen,
  onClose,
  onSuccess,
}: StoryFormModalProps) {
  const isEditing = Boolean(story)

  // Form states
  const [heading, setHeading] = useState("")
  const [description, setDescription] = useState("")
  const [contents, setContents] = useState("")
  const [publishedDate, setPublishedDate] = useState("")
  const [isHidden, setIsHidden] = useState(false)
  const [photos, setPhotos] = useState<SuccessStoryPhoto[]>([])

  // UI & validation states
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isUploadingPhoto, setIsUploadingPhoto] = useState(false)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [formError, setFormError] = useState<string | null>(null)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const fileInputRef = useRef<HTMLInputElement>(null)

  // Populate data when modal opens or story changes
  useEffect(() => {
    if (story) {
      setHeading(story.heading || "")
      setDescription(story.description || "")
      setContents(story.contents || "")
      setPublishedDate(story.published_date || new Date().toISOString().split("T")[0])
      setIsHidden(Boolean(story.is_hidden))
      setPhotos(story.photos || [])
    } else {
      setHeading("")
      setDescription("")
      setContents("")
      setPublishedDate(new Date().toISOString().split("T")[0])
      setIsHidden(false)
      setPhotos([])
    }
    setFormError(null)
    setUploadError(null)
    setFieldErrors({})
  }, [story, isOpen])

  if (!isOpen) return null

  // Validate single file client-side
  const validateFile = (file: File): string | null => {
    // 1. Format check
    const ext = ("." + (file.name.split(".").pop() || "")).toLowerCase()
    const isValidType = ALLOWED_STORY_IMAGE_TYPES.includes(file.type) || ALLOWED_STORY_IMAGE_EXTS.includes(ext)
    if (!isValidType) {
      return `"${file.name}" has an unsupported format. Only JPG, PNG, and WEBP formats are allowed.`
    }

    // 2. File size check (max 2MB)
    if (file.size > MAX_STORY_IMAGE_SIZE_BYTES) {
      const sizeMB = (file.size / (1024 * 1024)).toFixed(2)
      return `"${file.name}" is ${sizeMB} MB. Maximum allowed image size is 2.00 MB.`
    }

    return null
  }

  // Handle file selection
  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files
    if (!files || files.length === 0) return

    setUploadError(null)

    // Check count constraint
    const currentCount = photos.length
    const incomingCount = files.length
    if (currentCount + incomingCount > MAX_STORY_IMAGES) {
      const allowedCount = MAX_STORY_IMAGES - currentCount
      setUploadError(
        `You can only add up to ${MAX_STORY_IMAGES} photos per story. You already have ${currentCount}, so you can only add ${allowedCount} more.`
      )
      if (fileInputRef.current) fileInputRef.current.value = ""
      return
    }

    // Validate each file
    const fileArray = Array.from(files)
    for (const file of fileArray) {
      const err = validateFile(file)
      if (err) {
        setUploadError(err)
        if (fileInputRef.current) fileInputRef.current.value = ""
        return
      }
    }

    // Upload each valid file
    setIsUploadingPhoto(true)
    const newPhotos: SuccessStoryPhoto[] = []

    for (const file of fileArray) {
      try {
        const formData = new FormData()
        formData.append("file", file)
        const res = await uploadStoryPhotoAction(formData)

        if (!res.success || !res.photo) {
          setUploadError(res.error || `Failed to upload "${file.name}"`)
          break
        }

        newPhotos.push(res.photo)
      } catch (err: any) {
        setUploadError(err?.message || `Error uploading "${file.name}"`)
        break
      }
    }

    if (newPhotos.length > 0) {
      setPhotos((prev) => [...prev, ...newPhotos])
    }

    setIsUploadingPhoto(false)
    if (fileInputRef.current) fileInputRef.current.value = ""
  }

  // Remove photo
  const handleRemovePhoto = (indexToRemove: number) => {
    setPhotos((prev) => prev.filter((_, idx) => idx !== indexToRemove))
    setUploadError(null)
  }

  // Validate form client-side
  const validateForm = (): boolean => {
    const errors: Record<string, string> = {}

    if (!heading.trim() || heading.trim().length < 3) {
      errors.heading = "Heading is required (min 3 characters)"
    } else if (heading.trim().length > 255) {
      errors.heading = "Heading cannot exceed 255 characters"
    }

    if (!description.trim() || description.trim().length < 10) {
      errors.description = "Description is required (min 10 characters)"
    } else if (description.trim().length > 1000) {
      errors.description = "Description cannot exceed 1000 characters"
    }

    if (!contents.trim() || contents.trim().length < 20) {
      errors.contents = "Story contents are required (min 20 characters)"
    }

    if (!publishedDate) {
      errors.publishedDate = "Published date is required"
    }

    if (photos.length > MAX_STORY_IMAGES) {
      errors.photos = `Maximum ${MAX_STORY_IMAGES} photos allowed`
    }

    setFieldErrors(errors)
    return Object.keys(errors).length === 0
  }

  // Submit Handler
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setFormError(null)

    if (!validateForm()) {
      return
    }

    setIsSubmitting(true)

    const payload: SuccessStoryFormData = {
      heading: heading.trim(),
      description: description.trim(),
      contents: contents.trim(),
      published_date: publishedDate,
      is_hidden: isHidden,
      photos,
    }

    try {
      if (isEditing && story) {
        const res = await updateSuccessStoryAction(story.id, payload)
        if (!res.success) {
          setFormError(res.error || "Failed to update success story")
          setIsSubmitting(false)
          return
        }

        const updated: SuccessStory = {
          ...story,
          ...payload,
          updated_at: new Date().toISOString(),
        }
        onSuccess(updated, false)
        onClose()
      } else {
        const res = await createSuccessStoryAction(payload)
        if (!res.success || !res.story) {
          setFormError(res.error || "Failed to create success story")
          setIsSubmitting(false)
          return
        }

        onSuccess(res.story, true)
        onClose()
      }
    } catch (err: any) {
      setFormError(err?.message || "An unexpected error occurred while saving.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const remainingPhotos = MAX_STORY_IMAGES - photos.length

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-in fade-in">
      <div className="bg-[var(--color-surface)] border border-[var(--color-border)] rounded-xl max-w-3xl w-full shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
        {/* Header */}
        <div className="flex items-center justify-between p-5 border-b border-[var(--color-border)] bg-[var(--color-background)]">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-red-50 text-[var(--color-primary)] rounded-lg">
              <Sparkles className="w-5 h-5 text-[var(--color-secondary-gold)]" />
            </div>
            <div>
              <h2 className="font-serif font-bold text-lg text-[var(--color-primary-text)]">
                {isEditing ? "Edit Success Story" : "Create New Success Story"}
              </h2>
              <p className="text-xs text-[var(--color-muted-text)]">
                Share a beautiful story of union to inspire prospective brides and grooms.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[var(--color-muted-text)] hover:text-[var(--color-primary-text)] rounded-md hover:bg-neutral-200 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
          {formError && (
            <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-sm rounded-md flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* Heading */}
          <div className="space-y-1.5">
            <Label htmlFor="heading" className="text-sm font-semibold flex items-center justify-between">
              <span>Story Heading / Title <span className="text-red-500">*</span></span>
              <span className="text-xs text-[var(--color-muted-text)]">{heading.length}/255</span>
            </Label>
            <Input
              id="heading"
              value={heading}
              onChange={(e) => setHeading(e.target.value)}
              placeholder="e.g. Karthik & Meera - A Bond Across Oceans"
              maxLength={255}
              className={fieldErrors.heading ? "border-red-400 focus-visible:ring-red-400" : ""}
            />
            {fieldErrors.heading && (
              <p className="text-xs text-red-600">{fieldErrors.heading}</p>
            )}
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <Label htmlFor="description" className="text-sm font-semibold flex items-center justify-between">
              <span>Short Description / Summary Quote <span className="text-red-500">*</span></span>
              <span className="text-xs text-[var(--color-muted-text)]">{description.length}/1000</span>
            </Label>
            <Textarea
              id="description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Brief summary or highlight quote from the couple..."
              rows={2}
              maxLength={1000}
              className={fieldErrors.description ? "border-red-400 focus-visible:ring-red-400" : ""}
            />
            {fieldErrors.description && (
              <p className="text-xs text-red-600">{fieldErrors.description}</p>
            )}
          </div>

          {/* Contents */}
          <div className="space-y-1.5">
            <Label htmlFor="contents" className="text-sm font-semibold">
              Full Story Contents <span className="text-red-500">*</span>
            </Label>
            <Textarea
              id="contents"
              value={contents}
              onChange={(e) => setContents(e.target.value)}
              placeholder="Write the complete journey, how they connected, family involvement, wedding ceremony memories..."
              rows={6}
              className={`leading-relaxed ${fieldErrors.contents ? "border-red-400 focus-visible:ring-red-400" : ""}`}
            />
            {fieldErrors.contents && (
              <p className="text-xs text-red-600">{fieldErrors.contents}</p>
            )}
          </div>

          {/* Photo Upload Section */}
          <div className="space-y-3 pt-2 border-t border-[var(--color-border)]">
            <div className="flex items-center justify-between">
              <div>
                <Label className="text-sm font-semibold flex items-center gap-1.5">
                  <ImageIcon className="w-4 h-4 text-[var(--color-primary)]" />
                  <span>Story Photos</span>
                  <span className="text-xs font-normal text-[var(--color-muted-text)]">
                    (JPG, PNG, WEBP &bull; Max 2MB per image &bull; Max 3 images)
                  </span>
                </Label>
              </div>
              <span className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                photos.length === MAX_STORY_IMAGES 
                  ? "bg-amber-100 text-amber-800" 
                  : "bg-neutral-100 text-[var(--color-primary-text)]"
              }`}>
                {photos.length} of {MAX_STORY_IMAGES} photos
              </span>
            </div>

            {uploadError && (
              <div className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-md flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{uploadError}</span>
              </div>
            )}

            {/* Photos Preview Grid */}
            {photos.length > 0 && (
              <div className="grid grid-cols-3 gap-3">
                {photos.map((photo, index) => (
                  <div
                    key={photo.id || index}
                    className="relative group rounded-lg overflow-hidden border border-[var(--color-border)] bg-neutral-100 aspect-4/3 flex items-center justify-center shadow-xs"
                  >
                    <img
                      src={photo.url}
                      alt={photo.name || `Photo ${index + 1}`}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col justify-between p-2">
                      <div className="flex justify-between items-center text-[10px] text-white">
                        <span className="bg-black/60 px-1.5 py-0.5 rounded">
                          #{index + 1}
                        </span>
                        {photo.size && (
                          <span className="bg-black/60 px-1.5 py-0.5 rounded">
                            {(photo.size / (1024 * 1024)).toFixed(2)} MB
                          </span>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemovePhoto(index)}
                        className="self-center p-1.5 bg-red-600 hover:bg-red-700 text-white rounded-full transition-transform transform hover:scale-110 shadow-sm"
                        title="Remove photo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {/* Upload Area / Dropzone */}
            {photos.length < MAX_STORY_IMAGES ? (
              <div>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                  multiple={remainingPhotos > 1}
                  onChange={handleFileChange}
                  disabled={isUploadingPhoto}
                  className="hidden"
                  id="story-photo-input"
                />
                <label
                  htmlFor="story-photo-input"
                  className={`border-2 border-dashed rounded-lg p-5 flex flex-col items-center justify-center text-center cursor-pointer transition-colors ${
                    isUploadingPhoto
                      ? "border-neutral-300 bg-neutral-50 cursor-not-allowed"
                      : "border-[var(--color-border)] hover:border-[var(--color-primary)] hover:bg-red-50/20"
                  }`}
                >
                  {isUploadingPhoto ? (
                    <div className="flex flex-col items-center gap-2 text-[var(--color-primary)]">
                      <Loader2 className="w-6 h-6 animate-spin" />
                      <span className="text-xs font-medium">Uploading and processing image...</span>
                    </div>
                  ) : (
                    <div className="flex flex-col items-center gap-1.5">
                      <div className="p-2 bg-neutral-100 text-[var(--color-primary)] rounded-full">
                        <Upload className="w-4 h-4" />
                      </div>
                      <p className="text-xs font-semibold text-[var(--color-primary-text)]">
                        Click to upload photos ({remainingPhotos} slot{remainingPhotos > 1 ? "s" : ""} remaining)
                      </p>
                      <p className="text-[11px] text-[var(--color-muted-text)]">
                        Supports JPG, PNG, WEBP &bull; Max 2MB per file
                      </p>
                    </div>
                  )}
                </label>
              </div>
            ) : (
              <div className="p-3 bg-neutral-50 border border-neutral-200 rounded-lg text-center text-xs text-[var(--color-muted-text)] flex items-center justify-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-emerald-600" />
                <span>Maximum 3 photos reached for this story. Remove any photo above to upload a new one.</span>
              </div>
            )}
          </div>

          {/* Published Date & Visibility Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2 border-t border-[var(--color-border)]">
            {/* Published Date */}
            <div className="space-y-1.5">
              <Label htmlFor="publishedDate" className="text-sm font-semibold flex items-center gap-1.5">
                <Calendar className="w-4 h-4 text-[var(--color-primary)]" />
                <span>Published Date <span className="text-red-500">*</span></span>
              </Label>
              <Input
                id="publishedDate"
                type="date"
                value={publishedDate}
                onChange={(e) => setPublishedDate(e.target.value)}
                className={fieldErrors.publishedDate ? "border-red-400 focus-visible:ring-red-400" : ""}
              />
              {fieldErrors.publishedDate && (
                <p className="text-xs text-red-600">{fieldErrors.publishedDate}</p>
              )}
            </div>

            {/* Visibility / Hide Story Toggle */}
            <div className="space-y-1.5">
              <Label className="text-sm font-semibold">Visibility Status</Label>
              <div
                onClick={() => setIsHidden(!isHidden)}
                className={`p-3 rounded-lg border cursor-pointer transition-colors flex items-center justify-between ${
                  isHidden
                    ? "bg-amber-50/70 border-amber-300 text-amber-900"
                    : "bg-emerald-50/60 border-emerald-300 text-emerald-900"
                }`}
              >
                <div className="flex items-center gap-2">
                  {isHidden ? (
                    <EyeOff className="w-4 h-4 text-amber-600" />
                  ) : (
                    <Eye className="w-4 h-4 text-emerald-600" />
                  )}
                  <div>
                    <span className="text-xs font-bold block">
                      {isHidden ? "Hidden Story (Draft / Private)" : "Published (Visible on Website)"}
                    </span>
                    <span className="text-[10px] text-neutral-600">
                      {isHidden
                        ? "Not displayed to public website visitors"
                        : "Visible on /success-stories page"}
                    </span>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={isHidden}
                  onChange={(e) => setIsHidden(e.target.checked)}
                  className="rounded text-[var(--color-primary)] focus:ring-[var(--color-primary)] cursor-pointer h-4 w-4"
                />
              </div>
            </div>
          </div>
        </form>

        {/* Footer */}
        <div className="p-4 border-t border-[var(--color-border)] bg-[var(--color-background)] flex items-center justify-between">
          <Button
            type="button"
            variant="ghost"
            onClick={onClose}
            disabled={isSubmitting}
          >
            Cancel
          </Button>
          <Button
            type="button"
            onClick={handleSubmit}
            disabled={isSubmitting || isUploadingPhoto}
            className="gap-2"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                {isEditing ? "Saving Changes..." : "Publishing Story..."}
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[var(--color-secondary-gold)]" />
                {isEditing ? "Save Changes" : "Publish Story"}
              </>
            )}
          </Button>
        </div>
      </div>
    </div>
  )
}
