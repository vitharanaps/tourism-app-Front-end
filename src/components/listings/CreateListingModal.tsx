"use client";

import React, {useState} from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CategorySelector } from "./CategorySelector";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: any) => void;
  categories:  Category[];
}
interface Subcategory {
  id: string;
  name: string;
  category_id: string;
}

 interface Category {
  id: string;
  name: string;
  subcategories?: Subcategory[];
}
export function CreateListingModal({
  open,
  onOpenChange,
  onSubmit,
  categories ,
}: Props) {
  const [title, setTitle] = React.useState("");
  const [price, setPrice] = React.useState(0);
  const currency = "USD";
  const [priceUnit, setPriceUnit] = React.useState("night");
  const [description, setDescription] = React.useState("");
  const [amenities, setAmenities] = React.useState("");
  const [images, setImages] = React.useState<File[]>([]);
  const [categoryId, setCategoryId] = useState("");
  const [subcategoryId, setSubcategoryId] = useState("");

  // Reset form when modal closes
  React.useEffect(() => {
    if (!open) {
      setTitle("");
      setPrice(0);
      setPriceUnit("night");
      setDescription("");
      setAmenities("");
      setImages([]);
      setCategoryId("");
      setSubcategoryId("");
    }
  }, [open]);
// const [type, setType] = useState<
//   "hotel" | "restaurant" | "vehicle" | "activity" | "tour"
// >("vehicle");
  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit({
      title,
      price,
      currency,
      priceUnit,
      description,
      amenities,
      images,
      category_id: categoryId,
      subcategory_id: subcategoryId || null,
    });
  };
console.log("unit price, create listing", priceUnit);
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-xl rounded-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl font-bold">New Listing</DialogTitle>
          <DialogDescription>
            Create hotels, vehicles, restaurants, or activities.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 mt-4">
          <div className="space-y-2">
            <Label>Title</Label>
            <Input
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              required
            />
          </div>
          <CategorySelector
            categories={categories}
            categoryId={categoryId}
            subcategoryId={subcategoryId}
            onCategoryChange={(id) => {
              setCategoryId(id);
              setSubcategoryId("");
            }}
            onSubcategoryChange={setSubcategoryId}
          />
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Price</Label>
              <Input
                type="number"
                value={price}
                onChange={(e) => setPrice(+e.target.value)}
              />
            </div>
            <div className="space-y-2">
              <Label>Unit</Label>
              <select
                value={priceUnit}
                onChange={(e) => setPriceUnit(e.target.value)}
                className="w-full h-10 border rounded-xl px-3"
              >
               <option value="night">/ Night</option>
                  <option value="day">/ Day</option>
                  <option value="tour">/ Tour</option>
                  <option value="person">/ Person</option>
                  <option value="portion">/ Portion</option>
                  <option value="two_portion">/ Two Portion</option>
                  <option value="item">/ Item</option>
                  <option value="hour">/ Hour</option>
                  <option value="fixed">Fixed</option>
              </select>
            </div>
          </div>

          <div className="space-y-2">
            <Label>Currency</Label>
            <Input value="USD (US Dollar)" disabled className="bg-muted" />
          </div>

          <div className="space-y-2">
            <Label>Description</Label>
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
            />
          </div>

          <div className="space-y-2">
            <Label>Amenities</Label>
            <Input
              value={amenities}
              onChange={(e) => setAmenities(e.target.value)}
              placeholder="WiFi, Pool, Parking, Air Conditioning (comma-separated)"
            />
            <p className="text-xs text-muted-foreground">
              Enter amenities separated by commas (e.g., WiFi, Pool, Parking)
            </p>
          </div>

          <div className="space-y-2">
            <Label>Images</Label>
            <Input
              type="file"
              multiple
              accept="image/*"
              onChange={(e) => setImages(Array.from(e.target.files || []))}
            />
            <p className="text-xs text-muted-foreground">
              You can select multiple images
            </p>
          </div>

          <div className="flex justify-end gap-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
            >
              Cancel
            </Button>
            <Button type="submit">Publish</Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
