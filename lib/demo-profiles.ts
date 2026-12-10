/** Fictional sample profiles. Members cannot set their own public ID. */
export function isDemoProfile(publicId: string | null | undefined) {
  return Boolean(publicId?.toUpperCase().startsWith("IRUDEMO"))
}
