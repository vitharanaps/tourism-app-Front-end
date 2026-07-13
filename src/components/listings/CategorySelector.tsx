import { Label } from "@/components/ui/label"



interface Props {
  categories: any[]
  categoryId: string
  subcategoryId: string
  onCategoryChange: (id: string) => void
  onSubcategoryChange: (id: string) => void
}

export function CategorySelector({
  categories,
  categoryId,
  subcategoryId,
  onCategoryChange,
  onSubcategoryChange,
}: Props) {
  const mainCategories = categories.filter(c => !c.parent_id)
  const subCategories = categories.filter(
    c => c.parent_id === Number(categoryId)
  )

  return (
    <>
      {/* Category */}
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">
          Category
        </Label>
        <select
          value={categoryId}
          onChange={e => onCategoryChange(e.target.value)}
          className="w-full h-10 px-3 border-2 rounded-xl"
          required
        >
          <option value="">Select Category</option>
          {mainCategories.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
      </div>

      {/* Subcategory */}
      <div className="space-y-2">
        <Label className="text-xs font-bold uppercase tracking-wider">
          Sub Category (Optional)
        </Label>
        <select
          value={subcategoryId}
          onChange={e => onSubcategoryChange(e.target.value)}
          disabled={!categoryId}
          className="w-full h-10 px-3 border-2 rounded-xl"
        >
          <option value="">
            {subCategories.length ? "Select Subcategory" : "No subcategories"}
          </option>
          {subCategories.map(cat => (
            <option key={cat.id} value={cat.id}>
              {cat.icon} {cat.name}
            </option>
          ))}
        </select>
      </div>
    </>
  )
}
