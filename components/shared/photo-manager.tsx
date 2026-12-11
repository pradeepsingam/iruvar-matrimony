"use client"

import { T, useTranslation } from "@/components/i18n/language-provider";

import { useState } from "react"
import { deleteProfilePhotoAction, togglePhotoVisibilityAction, uploadProfilePhotoAction } from "@/actions/media"
import { Trash2, EyeOff, Eye, AlertTriangle, Upload } from "lucide-react"
import { Button } from "@/components/ui/button"
import { mediaUrl } from "@/lib/media-url"

interface Photo {
  id: string
  object_key: string
  is_primary: boolean
  visibility: string | null
  position: number | null
}

interface PhotoManagerProps {
  profileId: string
  photos: Photo[]
  gender?: string | null
  isAdmin?: boolean
}

export function PhotoManager({ profileId, photos: initialPhotos, gender, isAdmin = false }: PhotoManagerProps) {
  const { t } = useTranslation();
  const [photos, setPhotos] = useState<Photo[]>(initialPhotos)
  const [loading, setLoading] = useState<Record<string, boolean>>({})
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [uploadError, setUploadError] = useState<string | null>(null)
  const [isUploading, setIsUploading] = useState(false)

  const isFemale = gender?.toLowerCase() === "female"
  const defaultAvatar = isFemale ? "/avatar-female.jpg" : "/avatar-male.jpg"

  const setPhotoLoading = (id: string, val: boolean) =>
    setLoading(prev => ({ ...prev, [id]: val }))

  const handleDelete = async (photo: Photo) => {
    setPhotoLoading(photo.id, true)
    const res = await deleteProfilePhotoAction(photo.id, photo.object_key, isAdmin)
    setPhotoLoading(photo.id, false)
    if (res.error) {
      alert("Error: " + res.error)
    } else {
      setPhotos(prev => prev.filter(p => p.id !== photo.id))
      setConfirmDelete(null)
    }
  }

  const handleToggleVisibility = async (photo: Photo) => {
    const shouldHide = photo.visibility !== "hidden"
    setPhotoLoading(photo.id, true)
    const res = await togglePhotoVisibilityAction(photo.id, shouldHide, isAdmin)
    setPhotoLoading(photo.id, false)
    if (res.error) {
      alert("Error: " + res.error)
    } else {
      setPhotos(prev =>
        prev.map(p =>
          p.id === photo.id
            ? { ...p, visibility: shouldHide ? "hidden" : "visible" }
            : p
        )
      )
    }
  }

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    e.target.value = ""
    if (file.size > 5 * 1024 * 1024) {
      setUploadError("Photo must be 5MB or smaller")
      return
    }
    setIsUploading(true)
    setUploadError(null)
    const formData = new FormData()
    formData.append("file", file)
    try {
      const res = await uploadProfilePhotoAction(profileId, formData)
      if (res.error) {
        setUploadError(res.error)
      } else {
        window.location.reload()
      }
    } catch {
      setUploadError("Upload failed. Please try a smaller image.")
    } finally {
      setIsUploading(false)
    }
  }

  return (
    <div className="space-y-5">
      {photos.length === 0 ? (
        <div className="flex flex-col items-center justify-center gap-3 p-8 bg-gray-50 border-2 border-dashed border-gray-200 rounded-xl">
          <img
            src={defaultAvatar}
            alt="Default avatar"
            className="w-24 h-24 rounded-full object-cover opacity-60"
          />
          <p className="text-sm text-gray-500 text-center"><T>{"No photos uploaded — default gender avatar will be shown publicly."}</T></p>
        </div>
      ) : (
        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
          {photos.map(photo => {
            const isHidden = photo.visibility === "hidden"
            const isLoading = loading[photo.id]
            const imgSrc = mediaUrl(photo.object_key)

            return (
              <div
                key={photo.id}
                className={`relative group rounded-xl overflow-hidden border-2 transition-all shadow-sm ${
                  isHidden
                    ? "border-orange-300"
                    : "border-transparent hover:border-[var(--color-primary)]/40"
                }`}
              >
                <div className="aspect-square bg-gray-100 relative">
                  <img
                    src={imgSrc}
                    alt="Profile photo"
                    className={`w-full h-full object-cover object-top transition-all ${isHidden ? "grayscale opacity-60" : ""}`}
                    onError={e => { e.currentTarget.src = defaultAvatar }}
                  />

                  {isHidden && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center bg-black/40 text-white text-xs font-semibold gap-1 pointer-events-none">
                      <EyeOff className="w-5 h-5" />
                      <span><T>{"Hidden"}</T></span>
                    </div>
                  )}

                  {photo.is_primary && !isHidden && (
                    <span className="absolute top-1.5 left-1.5 text-[10px] font-bold bg-[var(--color-primary)] text-white px-1.5 py-0.5 rounded-full pointer-events-none"><T>{"Primary"}</T></span>
                  )}

                  {isLoading && (
                    <div className="absolute inset-0 bg-white/70 flex items-center justify-center">
                      <div className="w-6 h-6 border-2 border-[var(--color-primary)] border-t-transparent rounded-full animate-spin" />
                    </div>
                  )}
                </div>

                {/* Action bar */}
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-black/70 via-black/30 to-transparent p-2 flex gap-1.5 justify-end transition-opacity opacity-100 sm:opacity-0 sm:group-hover:opacity-100">
                  <button
                    onClick={() => handleToggleVisibility(photo)}
                    disabled={isLoading}
                    title={isHidden ? t("Show photo") : t("Hide photo (show default avatar instead)")}
                    className={`p-1.5 rounded-lg text-white transition-colors disabled:opacity-50 ${
                      isHidden ? "bg-green-500 hover:bg-green-600" : "bg-white/20 hover:bg-orange-500"
                    }`}
                  >
                    {isHidden ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
                  </button>

                  <button
                    onClick={() => setConfirmDelete(photo.id)}
                    disabled={isLoading}
                    title={t("Permanently delete this photo")}
                    className="p-1.5 rounded-lg bg-white/20 hover:bg-red-500 text-white transition-colors disabled:opacity-50"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Upload */}
      <div className="border border-dashed border-[var(--color-border)] rounded-xl p-4 hover:border-[var(--color-primary)] transition-colors">
        <label className="flex flex-col items-center gap-2 cursor-pointer group">
          <div className="w-10 h-10 rounded-full bg-gray-100 group-hover:bg-[var(--color-primary)]/10 flex items-center justify-center transition-colors">
            <Upload className="w-5 h-5 text-gray-400 group-hover:text-[var(--color-primary)] transition-colors" />
          </div>
          <span className="text-sm font-medium text-[var(--color-primary-text)] group-hover:text-[var(--color-primary)] transition-colors">
            {isUploading ? t("Uploading...") : t("Upload a photo")}
          </span>
          <span className="text-xs text-gray-400"><T>{"JPG, PNG, WEBP · Max 5MB"}</T></span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            onChange={handleUpload}
            disabled={isUploading}
          />
        </label>
        {uploadError && <p className="text-xs text-red-600 mt-2 text-center">{uploadError}</p>}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap gap-4 text-xs text-[var(--color-muted-text)] pt-1 border-t border-[var(--color-border)]">
        <span className="flex items-center gap-1.5">
          <EyeOff className="w-3.5 h-3.5 text-orange-400" />
          <strong><T>{"Hide"}</T></strong><T>{" — photo is kept but replaced with the default avatar publicly"}</T></span>
        <span className="flex items-center gap-1.5">
          <Trash2 className="w-3.5 h-3.5 text-red-400" />
          <strong><T>{"Delete"}</T></strong><T>{" — permanently removes the photo from storage"}</T></span>
      </div>

      {/* Confirm Delete Dialog */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white rounded-2xl shadow-2xl max-w-sm w-full p-6 space-y-4 animate-in fade-in slide-in-from-bottom-4 duration-200">
            <div className="flex items-start gap-3">
              <div className="w-10 h-10 rounded-full bg-red-100 flex items-center justify-center shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div>
                <h3 className="font-bold text-gray-900"><T>{"Delete this photo?"}</T></h3>
                <p className="text-sm text-gray-500 mt-1"><T>{"This permanently deletes the photo from storage. This cannot be undone."}</T><br /><span className="font-medium text-orange-600"><T>{"Use \"Hide\" instead to temporarily remove it from public view."}</T></span>
                </p>
              </div>
            </div>
            <div className="flex gap-3 pt-2">
              <Button variant="outline" className="flex-1" onClick={() => setConfirmDelete(null)}><T>{"Cancel"}</T></Button>
              <Button
                className="flex-1 bg-red-600 hover:bg-red-700 text-white border-red-600"
                onClick={() => {
                  const photo = photos.find(p => p.id === confirmDelete)
                  if (photo) handleDelete(photo)
                }}
              ><T>{"Delete Permanently"}</T></Button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
