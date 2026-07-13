"use client"

import React from "react"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { api } from "@/lib/api"
import { Category } from "@/types"
import { Loader2 } from "lucide-react"

interface Props {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSubmit: (data: any) => void
  tour: any | null
}

export function EditTourModal({ open, onOpenChange, onSubmit, tour }: Props) {
  const [title, setTitle] = React.useState("")
  const [fromLocation, setFromLocation] = React.useState("")
  const [toLocation, setToLocation] = React.useState("")
  const [pricePerSeat, setPricePerSeat] = React.useState(0)
  const [description, setDescription] = React.useState("")
  const currency = "USD"
  const [numberOfDays, setNumberOfDays] = React.useState(1)
  const [images, setImages] = React.useState<File[]>([])
  const [existingImages, setExistingImages] = React.useState<string[]>([])
  const [categories, setCategories] = React.useState<Category[]>([])
  const [categoryId, setCategoryId] = React.useState<string>("")
  const [loadingCats, setLoadingCats] = React.useState(false)

  // Fetch categories
  React.useEffect(() => {
    const fetchCats = async () => {
      setLoadingCats(true)
      try {
        const data = await api.getCategories()
        setCategories(data)
      } catch (err) {
        console.error("Failed to fetch categories", err)
      } finally {
        setLoadingCats(false)
      }
    }
    if (open) fetchCats()
  }, [open])

  // Load tour data when modal opens
  React.useEffect(() => {
    if (tour && open) {
      setTitle(tour.title || "")
      setFromLocation(tour.from_location || "")
      setToLocation(tour.to_location || "")
      setPricePerSeat(tour.price_per_seat || 0)
      setDescription(tour.description || "")
      setNumberOfDays(tour.number_of_days || 1)
      setExistingImages(tour.images || [])
      setCategoryId(tour.category_id?.toString() || "")
      setImages([])
    }
  }, [tour, open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      title,
      fromLocation,
      toLocation,
      pricePerSeat,
      description,
      currency,
      numberOfDays,
      images,
      existingImages: existingImages, // Pass remaining existing images
      categoryId: categoryId ? parseInt(categoryId) : undefined,
    })
  }

  const handleRemoveImage = (index: number) => {
    setExistingImages(prev => prev.filter((_, i) => i !== index))
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            Edit Tour
          </DialogTitle>
          <DialogDescription>
            Update tour details and images.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          <div className="space-y-2">
            <Label>Tour Title</Label>
            <Input value={title} onChange={e => setTitle(e.target.value)} required />
          </div>

          <div className="space-y-2">
            <Label>Category</Label>
            <Select value={categoryId} onValueChange={setCategoryId} required>
              <SelectTrigger className="w-full">
                <SelectValue placeholder={loadingCats ? "Loading categories..." : "Select category"} />
              </SelectTrigger>
              <SelectContent>
                {categories.filter(c => c.name.toLowerCase().includes('tour') || c.parent_id === null).map((cat) => (
                  <SelectItem key={cat.id} value={cat.id.toString()}>
                    <span className="flex items-center gap-2">
                      <span>{cat.icon}</span>
                      <span>{cat.name}</span>
                    </span>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>From</Label>
              <Input value={fromLocation} onChange={e => setFromLocation(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label>To</Label>
              <Input value={toLocation} onChange={e => setToLocation(e.target.value)} />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Price per Seat</Label>
              <Input
                type="number"
                value={pricePerSeat}
                onChange={e => setPricePerSeat(+e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Input value="USD (US Dollar)" disabled className="bg-muted" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Number of Days</Label>
            <Input
              type="number"
              min={1}
              value={numberOfDays}
              onChange={e => setNumberOfDays(+e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} rows={4} />
          </div>

          {/* Existing Images */}
          {existingImages.length > 0 && (
            <div className="space-y-2">
              <Label>Current Images</Label>
              <div className="grid grid-cols-3 gap-2">
                {existingImages.map((img, index) => (
                  <div key={index} className="relative group">
                    <img
                      src={img}
                      alt={`Tour image ${index + 1}`}
                      className="w-full h-24 object-cover rounded-md"
                    />
                    <button
                      type="button"
                      onClick={() => handleRemoveImage(index)}
                      className="absolute top-1 right-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center text-xs opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label>Add New Images (up to 5)</Label>
            <Input
              type="file"
              accept="image/*"
              multiple
              onChange={e =>
                setImages(
                  Array.from(e.target.files || []).slice(0, 5)
                )
              }
            />
            <p className="text-xs text-muted-foreground">
              New images will be added to existing ones
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Update Tour
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
