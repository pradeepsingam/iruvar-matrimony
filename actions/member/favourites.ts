"use server"

import { requireVerifiedMember } from "@/lib/member-auth"
import { createClient } from "@/lib/supabase/server"
import { revalidatePath } from "next/cache"

export async function toggleFavourite(targetProfileId: string, currentlyFavourited: boolean) {
  const { profile: owner } = await requireVerifiedMember()
  const supabase = await createClient()

  if (owner.id === targetProfileId) {
    return { error: "Cannot favourite your own profile." }
  }

  if (currentlyFavourited) {
    // Remove favourite
    const { error } = await supabase.from('favourites')
      .delete()
      .eq('owner_profile_id', owner.id)
      .eq('target_profile_id', targetProfileId)

    if (error) return { error: error.message }
  } else {
    // Check eligibility
    const { data: target } = await supabase.from('profiles')
      .select('verification_status, account_status, searchable')
      .eq('id', targetProfileId)
      .single()

    if (!target || target.verification_status !== 'verified' || target.account_status !== 'active' || !target.searchable) {
      return { error: "This profile cannot be favourited at this time." }
    }

    // Add favourite
    const { error } = await supabase.from('favourites')
      .insert({
        owner_profile_id: owner.id,
        target_profile_id: targetProfileId
      })

    if (error && error.code !== '23505') { // ignore duplicate key error
      return { error: error.message }
    }
  }

  revalidatePath('/member/dashboard')
  revalidatePath('/member/matches')
  revalidatePath('/member/search')
  revalidatePath('/member/favourites')
  return { success: true }
}

export async function checkFavouriteStatus(targetProfileId: string) {
  const { profile: owner } = await requireVerifiedMember()
  const supabase = await createClient()

  const { data } = await supabase.from('favourites')
    .select('id')
    .eq('owner_profile_id', owner.id)
    .eq('target_profile_id', targetProfileId)
    .single()

  return !!data
}
