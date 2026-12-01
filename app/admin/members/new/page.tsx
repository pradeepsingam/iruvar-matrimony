import { requirePagePermission } from "@/lib/permissions"
import { NewMemberForm } from "./new-member-form"

export default async function CreateMemberPage() {
  await requirePagePermission("members.create")
  return <NewMemberForm />
}
