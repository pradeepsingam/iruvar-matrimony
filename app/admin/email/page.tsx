import { requirePagePermission } from "@/lib/permissions"

export default async function Page() {
  await requirePagePermission("email.manage")
  return <div>Placeholder</div>
}
