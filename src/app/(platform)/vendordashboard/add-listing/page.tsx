"use client";

import React, { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { CategorySelector } from "@/components/listings/CategorySelector";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, Upload, X, Loader2, Image as ImageIcon } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";

export default function AddListingPage() {
    const router = useRouter();
    const searchParams = useSearchParams();
    const businessId = searchParams.get("businessId");
    const { user } = useAuth();

    const [categories, setCategories] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
    const [submitting, setSubmitting] = useState(false);

    // Form State
    const [title, setTitle] = useState("");
    const [categoryId, setCategoryId] = useState("");
    const [subcategoryId, setSubcategoryId] = useState("");
    const [price, setPrice] = useState<number>(0);
    const [priceUnit, setPriceUnit] = useState("night");
    const [description, setDescription] = useState("");
    const [amenities, setAmenities] = useState("");
    const [images, setImages] = useState<File[]>([]);
    const [imagePreviews, setImagePreviews] = useState<string[]>([]);

    useEffect(() => {
        if (!businessId) {
            toast.error("No business selected");
            router.push("/vendordashboard");
            return;
        }
        fetchCategories();
    }, [businessId, router]);

    const fetchCategories = async () => {
        try {
            const data = await api.getCategories();
            setCategories(data);
        } catch (error) {
            console.error("Failed to fetch categories", error);
            toast.error("Failed to load categories");
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const newFiles = Array.from(e.target.files);

            // Limit to 5 images total
            if (images.length + newFiles.length > 5) {
                toast.error("You can only upload up to 5 images");
                return;
            }

            setImages((prev) => [...prev, ...newFiles]);

            // Create previews
            const newPreviews = newFiles.map((file) => URL.createObjectURL(file));
            setImagePreviews((prev) => [...prev, ...newPreviews]);
        }
    };

    const removeImage = (index: number) => {
        setImages((prev) => prev.filter((_, i) => i !== index));
        setImagePreviews((prev) => {
            // Revoke the URL to avoid memory leaks
            URL.revokeObjectURL(prev[index]);
            return prev.filter((_, i) => i !== index);
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();

        // Find category slug for type
        const category = categories.find((cat) => cat.id.toString() === categoryId);
        const type = category?.slug || "";

        if (!title || !type || price <= 0) {
            toast.error("Title, category, and price are required");
            return;
        }

        if (images.length === 0) {
            toast.error("Please upload at least one image");
            return;
        }

        setSubmitting(true);

        try {
            const formData = new FormData();
            formData.append("title", title.trim());
            formData.append("type", type);
            formData.append("price", price.toString());
            formData.append("currency", "USD");
            formData.append("price_unit", priceUnit);
            formData.append("description", description);

            if (amenities) formData.append("amenities", amenities);
            if (categoryId) formData.append("category_id", categoryId);
            if (subcategoryId) formData.append("subcategory_id", subcategoryId);
            if (businessId) formData.append("business_id", businessId);

            images.forEach((file) => formData.append("images", file));

            await api.createVendorListing(formData);
            toast.success("Listing published successfully!");
            router.push(`/vendordashboard?businessId=${businessId}&tab=listings`);
        } catch (error: any) {
            console.error("Failed to create listing", error);
            toast.error(error.message || "Failed to create listing");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-8 px-4 font-outfit">
            <div className="max-w-3xl mx-auto">
                {/* Header */}
                <div className="flex items-center gap-4 mb-8">
                    <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => router.back()}
                        className="rounded-full"
                    >
                        <ArrowLeft className="h-5 w-5" />
                    </Button>
                    <div>
                        <h1 className="text-2xl font-bold">Add New Listing</h1>
                        <p className="text-muted-foreground">Create a new service offering for your business</p>
                    </div>
                </div>

                <form onSubmit={handleSubmit} className="space-y-6">
                    {/* Basic Info Section */}
                    <Card className="border-none shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-lg">Basic Information</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="space-y-2">
                                <Label>Listing Title</Label>
                                <Input
                                    value={title}
                                    onChange={(e) => setTitle(e.target.value)}
                                    placeholder="e.g. Deluxe Ocean View Room"
                                    required
                                    className="h-12 text-lg"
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
                                    <Label>Price (USD)</Label>
                                    <div className="relative">
                                        <span className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground">$</span>
                                        <Input
                                            type="number"
                                            value={price || ""}
                                            onChange={(e) => setPrice(+e.target.value)}
                                            className="pl-8"
                                            placeholder="0.00"
                                        />
                                    </div>
                                </div>
                                <div className="space-y-2">
                                    <Label>Unit</Label>
                                    <select
                                        value={priceUnit}
                                        onChange={(e) => setPriceUnit(e.target.value)}
                                        className="w-full h-10 px-3 border rounded-md bg-background"
                                    >
                                        <option value="night">/ Night</option>
                                        <option value="day">/ Day</option>
                                        <option value="tour">/ Tour</option>
                                        <option value="person">/ Person</option>
                                        <option value="portion">/ Portion</option>
                                        <option value="two_portion">/ Two Portion</option>
                                        <option value="item">/ Item</option>
                                        <option value="hour">/ Hour</option>
                                        <option value="fixed">Fixed Price</option>
                                        <option value="Km">Per Km</option>
                                    </select>
                                </div>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Media Section */}
                    <Card className="border-none shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-lg">Photos</CardTitle>
                            <CardDescription>
                                Upload high-quality images to showcase your listing. First image will be the cover.
                            </CardDescription>
                        </CardHeader>
                        <CardContent className="space-y-4">
                            <div className="grid grid-cols-2 Standard:grid-cols-3 md:grid-cols-4 gap-4">
                                {imagePreviews.map((src, index) => (
                                    <div key={index} className="relative aspect-square rounded-xl overflow-hidden group border bg-muted">
                                        <img src={src} alt={`Preview ${index}`} className="w-full h-full object-cover" />
                                        <button
                                            type="button"
                                            onClick={() => removeImage(index)}
                                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                                        >
                                            <X className="h-4 w-4" />
                                        </button>
                                        {index === 0 && (
                                            <div className="absolute bottom-0 left-0 right-0 bg-black/60 text-white text-[10px] py-1 text-center font-bold uppercase">
                                                Cover Photo
                                            </div>
                                        )}
                                    </div>
                                ))}

                                {images.length < 5 && (
                                    <label className="aspect-square rounded-xl border-2 border-dashed border-gray-300 dark:border-gray-700 hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 flex flex-col items-center justify-center cursor-pointer transition-colors">
                                        <ImageIcon className="h-8 w-8 text-muted-foreground mb-2" />
                                        <span className="text-xs text-muted-foreground font-medium">Add Photo</span>
                                        <span className="text-[10px] text-muted-foreground/70 mt-1">{images.length}/5 slots used</span>
                                        <input
                                            type="file"
                                            className="hidden"
                                            accept="image/*"
                                            multiple
                                            onChange={handleImageChange}
                                        />
                                    </label>
                                )}
                            </div>
                        </CardContent>
                    </Card>

                    {/* Details Section */}
                    <Card className="border-none shadow-sm">
                        <CardHeader>
                            <CardTitle className="text-lg">Details</CardTitle>
                        </CardHeader>
                        <CardContent className="space-y-6">
                            <div className="space-y-2">
                                <Label>Description</Label>
                                <Textarea
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Describe your offering in detail..."
                                    className="min-h-[200px] text-base resize-y"
                                />
                                <p className="text-xs text-muted-foreground text-right">
                                    {description.length} characters
                                </p>
                            </div>

                            <div className="space-y-2">
                                <Label>Amenities</Label>
                                <Input
                                    value={amenities}
                                    onChange={(e) => setAmenities(e.target.value)}
                                    placeholder="e.g. WiFi, Pool, Parking, Air Conditioning"
                                />
                                <p className="text-xs text-muted-foreground">
                                    Separate amenities with commas
                                </p>
                            </div>
                        </CardContent>
                    </Card>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-4 pt-4 pb-12">
                        <Button
                            type="button"
                            variant="outline"
                            size="lg"
                            onClick={() => router.back()}
                            className="rounded-xl px-8"
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            size="lg"
                            className="bg-blue-600 hover:bg-blue-700 rounded-xl px-8 font-bold shadow-lg shadow-blue-500/20"
                            disabled={submitting}
                        >
                            {submitting ? (
                                <>
                                    <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                                    Publishing...
                                </>
                            ) : (
                                "Publish Listing"
                            )}
                        </Button>
                    </div>
                </form>
            </div>
        </div>
    );
}
