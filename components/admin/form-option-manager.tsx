"use client"

import { useState } from "react"
import { addFormOption, updateFormOption, deleteFormOption } from "@/actions/form-options"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select } from "@/components/ui/select"
import { Plus, Edit2, Trash2, ArrowUp, ArrowDown, Search } from "lucide-react"

export function FormOptionManager({ 
  tableName, 
  title, 
  initialData, 
  parentTable,
  parentOptions 
}: { 
  tableName: string; 
  title: string; 
  initialData: any[]; 
  parentTable?: string;
  parentOptions?: any[];
}) {
  const [data, setData] = useState(initialData)
  const [searchQuery, setSearchQuery] = useState("")
  const [isEditing, setIsEditing] = useState<any | null>(null)
  const [isAdding, setIsAdding] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)

  // Parent ID field name (e.g., ref_countries -> country_id)
  const parentIdField = parentTable ? parentTable.replace("ref_", "").slice(0, -1) + "_id" : null
  // Special case for sub-communities where parent is community_id, handled correctly by slice(0, -1) mostly
  // Wait, ref_communities -> communitie_id. Let's fix that.
  let actualParentIdField = parentIdField;
  if (parentTable === "ref_communities") actualParentIdField = "community_id"
  if (parentTable === "ref_religions") actualParentIdField = "religion_id"
  if (parentTable === "ref_countries") actualParentIdField = "country_id"
  if (parentTable === "ref_provinces") actualParentIdField = "province_id"
  if (parentTable === "ref_districts") actualParentIdField = "district_id"
  if (parentTable === "ref_rasi") actualParentIdField = "rasi_id"

  const filteredData = data.filter(item => 
    item.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  const handleSave = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setLoading(true)
    setError(null)
    const formData = new FormData(e.currentTarget)
    
    const payload: any = {
      name: formData.get("name") as string,
      is_active: formData.get("is_active") === "true",
      display_order: parseInt((formData.get("display_order") as string) || "0")
    }

    if (actualParentIdField) {
      payload[actualParentIdField] = formData.get("parent_id")
    }

    if (tableName === 'ref_income_ranges') {
      payload.minimum = parseInt(formData.get("minimum") as string) || null
      payload.maximum = parseInt(formData.get("maximum") as string) || null
      payload.display_label = formData.get("name") // Use name field as label
      delete payload.name;
    }

    let result;
    if (isEditing) {
      result = await updateFormOption(tableName, isEditing.id, payload)
    } else {
      result = await addFormOption(tableName, payload)
    }

    setLoading(false)

    if (result.error) {
      setError(result.error)
    } else if (result.success) {
      if (isEditing) {
        setData(data.map(d => d.id === result.data.id ? result.data : d))
      } else {
        setData([...data, result.data].sort((a, b) => a.display_order - b.display_order))
      }
      setIsEditing(null)
      setIsAdding(false)
    }
  }

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this option? If it is being used, deletion will fail.")) return;
    
    setLoading(true)
    setError(null)
    const result = await deleteFormOption(tableName, id)
    setLoading(false)

    if (result.error) {
      setError(result.error)
    } else if (result.success) {
      setData(data.filter(d => d.id !== id))
    }
  }

  const moveOrder = async (index: number, direction: 'up' | 'down') => {
    if ((direction === 'up' && index === 0) || (direction === 'down' && index === data.length - 1)) return;
    
    const newIndex = direction === 'up' ? index - 1 : index + 1;
    const currentItem = data[index]
    const swapItem = data[newIndex]

    // Optimistic UI
    const newData = [...data]
    newData[index] = { ...swapItem, display_order: currentItem.display_order }
    newData[newIndex] = { ...currentItem, display_order: swapItem.display_order }
    setData(newData.sort((a, b) => a.display_order - b.display_order))

    // Background updates
    await updateFormOption(tableName, currentItem.id, { display_order: swapItem.display_order })
    await updateFormOption(tableName, swapItem.id, { display_order: currentItem.display_order })
  }

  return (
    <div className="space-y-4">
      {error && <div className="p-3 bg-red-50 text-red-700 text-sm border border-red-200 rounded-sm">{error}</div>}

      {(isAdding || isEditing) ? (
        <div className="bg-[var(--color-background)] p-4 rounded-md border border-[var(--color-border)] mb-6">
          <h3 className="font-semibold text-lg mb-4">{isEditing ? 'Edit Option' : 'Add New Option'}</h3>
          <form onSubmit={handleSave} className="space-y-4 max-w-md">
            
            <div className="space-y-2">
              <Label>Name / Label</Label>
              <Input 
                name="name" 
                defaultValue={(isEditing?.name || isEditing?.display_label) || ''} 
                required 
              />
            </div>

            {actualParentIdField && parentOptions && (
              <div className="space-y-2">
                <Label>Parent Category</Label>
                <Select name="parent_id" defaultValue={isEditing?.[actualParentIdField] || ''}>
                  <option value="" disabled>Select Parent</option>
                  {parentOptions.map(p => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </Select>
              </div>
            )}

            {tableName === 'ref_income_ranges' && (
              <div className="flex gap-4">
                <div className="space-y-2 flex-1">
                  <Label>Minimum (Optional)</Label>
                  <Input name="minimum" type="number" defaultValue={isEditing?.minimum || ''} />
                </div>
                <div className="space-y-2 flex-1">
                  <Label>Maximum (Optional)</Label>
                  <Input name="maximum" type="number" defaultValue={isEditing?.maximum || ''} />
                </div>
              </div>
            )}

            <div className="flex gap-4">
              <div className="space-y-2 flex-1">
                <Label>Status</Label>
                <Select name="is_active" defaultValue={isEditing ? String(isEditing.is_active) : "true"}>
                  <option value="" disabled>Status</option>
                  <option value="true">Active</option>
                  <option value="false">Disabled</option>
                </Select>
              </div>
              <div className="space-y-2 flex-1">
                <Label>Display Order</Label>
                <Input name="display_order" type="number" defaultValue={isEditing?.display_order || data.length} required />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <Button type="submit" disabled={loading} className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white">
                {loading ? 'Saving...' : 'Save'}
              </Button>
              <Button type="button" variant="outline" onClick={() => { setIsAdding(false); setIsEditing(null) }}>
                Cancel
              </Button>
            </div>
          </form>
        </div>
      ) : (
        <div className="flex justify-between items-center bg-[var(--color-background)] p-2 rounded-md border border-[var(--color-border)]">
          <div className="relative w-64">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-gray-400" />
            <Input 
              placeholder={`Search ${title.toLowerCase()}...`} 
              className="pl-9 h-9"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
            />
          </div>
          <Button onClick={() => setIsAdding(true)} size="sm" className="bg-[var(--color-primary)] hover:bg-[var(--color-primary-dark)] text-white">
            <Plus className="w-4 h-4 mr-2" /> Add Option
          </Button>
        </div>
      )}

      {!isAdding && !isEditing && (
        <div className="border border-[var(--color-border)] rounded-md overflow-x-auto bg-white">
          <table className="w-full text-sm text-left">
            <thead className="bg-[var(--color-background)] border-b border-[var(--color-border)] text-xs uppercase text-[var(--color-muted-text)] font-semibold">
              <tr>
                <th className="px-4 py-3">Order</th>
                <th className="px-4 py-3">Name</th>
                {actualParentIdField && <th className="px-4 py-3">Parent</th>}
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-border)]">
              {filteredData.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-8 text-center text-gray-500">No records found.</td>
                </tr>
              ) : filteredData.map((item, index) => (
                <tr key={item.id} className="hover:bg-gray-50/50 transition-colors">
                  <td className="px-4 py-2 w-24">
                    <div className="flex items-center gap-1 text-gray-400">
                      <button onClick={() => moveOrder(index, 'up')} className="p-1 hover:text-[var(--color-primary)] hover:bg-red-50 rounded" disabled={index === 0}>
                        <ArrowUp className="w-3 h-3" />
                      </button>
                      <span className="w-4 text-center text-xs">{item.display_order}</span>
                      <button onClick={() => moveOrder(index, 'down')} className="p-1 hover:text-[var(--color-primary)] hover:bg-red-50 rounded" disabled={index === data.length - 1}>
                        <ArrowDown className="w-3 h-3" />
                      </button>
                    </div>
                  </td>
                  <td className="px-4 py-3 font-medium text-[var(--color-primary-text)]">
                    {item.name || item.display_label}
                  </td>
                  {actualParentIdField && (
                    <td className="px-4 py-3 text-gray-500">
                      {parentOptions?.find(p => p.id === item[actualParentIdField])?.name || '-'}
                    </td>
                  )}
                  <td className="px-4 py-3">
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.is_active ? 'bg-green-100 text-green-700' : 'bg-gray-100 text-gray-600'}`}>
                      {item.is_active ? 'Active' : 'Disabled'}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-500 hover:text-[var(--color-primary)]" onClick={() => setIsEditing(item)}>
                        <Edit2 className="w-4 h-4" />
                      </Button>
                      <Button variant="ghost" size="icon" className="h-8 w-8 text-gray-400 hover:text-red-600 hover:bg-red-50" onClick={() => handleDelete(item.id)}>
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  )
}
