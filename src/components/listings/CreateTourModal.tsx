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
}

export function CreateTourModal({ open, onOpenChange, onSubmit }: Props) {
  const [title, setTitle] = React.useState("")
  const [fromLocation, setFromLocation] = React.useState("")
  const [toLocation, setToLocation] = React.useState("")
  const [pricePerSeat, setPricePerSeat] = React.useState(0)
  const [description, setDescription] = React.useState("")
  const [startDate, setStartDate] = React.useState("")
  const [endDate, setEndDate] = React.useState("")
  const [totalSeats, setTotalSeats] = React.useState(1)
  const currency = "USD"
  const [images, setImages] = React.useState<File[]>([])
  const [categories, setCategories] = React.useState<Category[]>([])
  const [categoryId, setCategoryId] = React.useState<string>("")
  const [loadingCats, setLoadingCats] = React.useState(false)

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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    onSubmit({
      title,
      fromLocation,
      toLocation,
      pricePerSeat,
      description,
      startDate,
      endDate,
      totalSeats,
      currency,
      images,
      categoryId: categoryId ? parseInt(categoryId) : undefined,
    })
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-3xl">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">
            New Tour
          </DialogTitle>
          <DialogDescription>
            Create a tour with seat booking.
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
            {loadingCats && <div className="flex items-center gap-2 text-xs text-muted-foreground"><Loader2 className="h-3 w-3 animate-spin" /> Fetching latest categories...</div>}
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

          <div className="space-y-2">
            <Label>Price per Seat</Label>
            <Input
              type="number"
              value={pricePerSeat}
              onChange={e => setPricePerSeat(+e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Start Date</Label>
              <Input type="date" value={startDate} onChange={e => setStartDate(e.target.value)} required />
            </div>
            <div className="space-y-2">
              <Label>End Date</Label>
              <Input type="date" value={endDate} onChange={e => setEndDate(e.target.value)} required />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Total Seats</Label>
              <Input
                type="number"
                min={1}
                value={totalSeats}
                onChange={e => setTotalSeats(+e.target.value)}
                required
              />
            </div>
            <div className="space-y-2">
              <Label>Currency</Label>
              <Input value="USD (US Dollar)" disabled className="bg-muted" />
            </div>
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea value={description} onChange={e => setDescription(e.target.value)} />
          </div>

          <div className="space-y-2">
            <Label>Images (up to 5)</Label>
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
          </div>

          <div className="flex justify-end gap-3">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button type="submit">
              Create Tour
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
