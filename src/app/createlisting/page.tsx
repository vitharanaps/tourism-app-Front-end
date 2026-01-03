"use client"
import React, { useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import PageHeader from '@/components/common/PageHeader';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Checkbox } from '@/components/ui/checkbox';
import { UploadCloud, Loader2, X } from 'lucide-react';
import { api } from '@/lib/api';
import { useRouter } from 'next/navigation';

const listingSchema = z.object({
  title: z.string().min(5, 'Title must be at least 5 characters'),
  description: z.string().min(20, 'Description must be at least 20 characters'),
  categoryId: z.string().min(1, 'Please select a category'),
  subcategoryId: z.string().optional(),
  price: z.number().positive('Price must be a positive number'),
  address: z.string().min(10, 'Address is required'),
  city: z.string().min(2, 'City is required'),
  country: z.string().min(2, 'Country is required'),
  amenities: z.array(z.string()).optional(),
  businessId: z.string().min(1, 'Please select a business'),
  priceUnit: z.string().min(1, 'Please select a price unit'),
});

type ListingFormData = z.infer<typeof listingSchema>;

export default function CreateListingPage() {
  const router = useRouter();
  const [imageFiles, setImageFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [businesses, setBusinesses] = useState<any[]>([]);
  const [loadingBusinesses, setLoadingBusinesses] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);
  const [loadingCategories, setLoadingCategories] = useState(true);
  const [subCategories, setSubCategories] = useState<any[]>([]);
  const [availableAmenities, setAvailableAmenities] = useState<string[]>(['WiFi', 'Parking', 'Pool', 'AC', 'Pet Friendly', 'Gym']);
  const [selectedCategoryId, setSelectedCategoryId] = useState<string>('');

  const { control, handleSubmit, watch, setValue, formState: { errors } } = useForm<ListingFormData>({
    resolver: zodResolver(listingSchema),
    defaultValues: {
      categoryId: '',
      subcategoryId: '',
      amenities: [],
      businessId: '',
      priceUnit: 'night',
    },
  });

  React.useEffect(() => {
    async function fetchData() {
      try {
        setLoadingBusinesses(true);
        setLoadingCategories(true);
        const [bizData, catData] = await Promise.all([
          api.getMyBusinesses(),
          api.getCategories()
        ]);
        setBusinesses(bizData);
        setCategories(catData);
      } catch (err) {
        console.error("Failed to fetch data", err);
      } finally {
        setLoadingBusinesses(false);
        setLoadingCategories(false);
      }
    }
    fetchData();
  }, []);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const newFiles = Array.from(files);
    setImageFiles(prev => [...prev, ...newFiles]);

    const newPreviews = newFiles.map(file => URL.createObjectURL(file));
    setPreviews(prev => [...prev, ...newPreviews]);
  };

  const removeImage = (index: number) => {
    setImageFiles(prev => prev.filter((_, i) => i !== index));
    setPreviews(prev => {
      URL.revokeObjectURL(prev[index]);
      return prev.filter((_, i) => i !== index);
    });
  };

  const onSubmit = async (data: ListingFormData) => {
    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("title", data.title);
      formData.append("description", data.description);
      formData.append("price", data.price.toString());
      formData.append("currency", "USD");
      formData.append("price_unit", data.priceUnit);
      formData.append("address", data.address);
      formData.append("city", data.city);
      formData.append("country", data.country);
      formData.append("lat", "0");
      formData.append("lng", "0");
      formData.append("business_id", data.businessId);
      formData.append("category_id", data.categoryId);
      if (data.subcategoryId) {
        formData.append("subcategory_id", data.subcategoryId);
      }

      // Also set type for backward compatibility / list rendering if needed
      const mainCat = categories.find(c => c.id.toString() === data.categoryId);
      if (mainCat) {
        formData.append("type", mainCat.slug);
      }

      if (data.amenities) {
        formData.append("amenities", data.amenities.join(","));
      }

      imageFiles.forEach(file => {
        formData.append("images", file);
      });

      await api.createVendorListing(formData);
      alert("Listing created successfully!");
      router.push('/explore');
    } catch (err: any) {
      console.error("Submission error:", err);
      alert(err.message || "Failed to create listing.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCategoryChange = (val: string, onChange: any) => {
    onChange(val);
    setSelectedCategoryId(val);
    setValue('subcategoryId', ''); // Reset subcategory when category changes

    const catId = parseInt(val);
    const category = categories.find(c => c.id === catId);

    // Filter subcategories for this category
    const subs = categories.filter(c => c.parent_id === catId);
    setSubCategories(subs);

    if (category && category.amenities && category.amenities.length > 0) {
      setAvailableAmenities(category.amenities);
    } else {
      setAvailableAmenities(['WiFi', 'Parking', 'Pool', 'AC', 'Pet Friendly', 'Gym']);
    }
  };

  return (
    <div className="bg-background">
      <PageHeader
        title="Create a New Listing"
        subtitle="Fill in the details to get your listing online and ready for bookings."
      />
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-8">
          <Card>
            <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="title">Listing Title</Label>
                <Controller name="title" control={control} render={({ field }) => <Input id="title" {...field} />} />
                {errors.title && <p className="text-red-500 text-sm mt-1">{errors.title.message}</p>}
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Controller name="description" control={control} render={({ field }) => <Textarea id="description" {...field} rows={5} />} />
                {errors.description && <p className="text-red-500 text-sm mt-1">{errors.description.message}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="categoryId">Category</Label>
                  <Controller name="categoryId" control={control} render={({ field }) => (
                    <Select onValueChange={(val) => handleCategoryChange(val, field.onChange)} value={field.value}>
                      <SelectTrigger><SelectValue placeholder={loadingCategories ? "Loading..." : "Select category"} /></SelectTrigger>
                      <SelectContent>
                        {categories.filter(c => !c.parent_id).map(cat => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>{cat.icon} {cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )} />
                  {errors.categoryId && <p className="text-red-500 text-sm mt-1">{errors.categoryId.message}</p>}
                </div>
                <div>
                  <Label htmlFor="subcategoryId">Sub-category (Optional)</Label>
                  <Controller name="subcategoryId" control={control} render={({ field }) => (
                    <Select onValueChange={field.onChange} value={field.value} disabled={subCategories.length === 0}>
                      <SelectTrigger><SelectValue placeholder={subCategories.length === 0 ? "No sub-categories" : "Select sub-category"} /></SelectTrigger>
                      <SelectContent>
                        {subCategories.map(cat => (
                          <SelectItem key={cat.id} value={cat.id.toString()}>{cat.icon} {cat.name}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )} />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="hidden">
                  {/* Keep type for schema but hide it if we're using categoryId now */}
                </div>
                <div>
                  <Label htmlFor="price">Price</Label>
                  <div className="flex gap-2">
                    <Controller name="price" control={control} render={({ field }) => (
                      <Input
                        id="price"
                        type="number"
                        className="flex-1"
                        placeholder="0.00"
                        {...field}
                        onChange={e => field.onChange(parseFloat(e.target.value))}
                      />
                    )} />
                    <Controller name="priceUnit" control={control} render={({ field }) => (
                      <Select onValueChange={field.onChange} value={field.value}>
                        <SelectTrigger className="w-[180px]">
                          <SelectValue placeholder="Unit" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="night">/ Night</SelectItem>
                          <SelectItem value="day">/ Day</SelectItem>
                          <SelectItem value="tour">/ Tour</SelectItem>
                          <SelectItem value="person">/ Person</SelectItem>
                          <SelectItem value="portion">/ Portion</SelectItem>
                          <SelectItem value="two_portion">/ Two Portion</SelectItem>
                          <SelectItem value="item">/ Item</SelectItem>
                          <SelectItem value="hour">/ Hour</SelectItem>
                          <SelectItem value="fixed">Fixed</SelectItem>
                        </SelectContent>
                      </Select>
                    )} />
                  </div>
                  {errors.price && <p className="text-red-500 text-sm mt-1">{errors.price.message}</p>}
                  {errors.priceUnit && <p className="text-red-500 text-sm mt-1">{errors.priceUnit.message}</p>}
                </div>
              </div>
              <div className="pt-2">
                <Label htmlFor="businessId">Allocate to Business</Label>
                <Controller name="businessId" control={control} render={({ field }) => (
                  <Select onValueChange={field.onChange} value={field.value}>
                    <SelectTrigger className="mt-1">
                      <SelectValue placeholder={loadingBusinesses ? "Loading businesses..." : "Select a business"} />
                    </SelectTrigger>
                    <SelectContent>
                      {businesses.map((biz) => (
                        <SelectItem key={biz.id} value={biz.id.toString()}>
                          {biz.name} ({biz.type})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                )} />
                {errors.businessId && <p className="text-red-500 text-sm mt-1">{errors.businessId.message}</p>}
                {businesses.length === 0 && !loadingBusinesses && (
                  <p className="text-amber-600 text-xs mt-2 font-medium">You need to register a business in the dashboard first.</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Location</CardTitle></CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="address">Address</Label>
                <Controller name="address" control={control} render={({ field }) => <Input id="address" {...field} />} />
                {errors.address && <p className="text-red-500 text-sm mt-1">{errors.address.message}</p>}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="city">City</Label>
                  <Controller name="city" control={control} render={({ field }) => <Input id="city" {...field} />} />
                  {errors.city && <p className="text-red-500 text-sm mt-1">{errors.city.message}</p>}
                </div>
                <div>
                  <Label htmlFor="country">Country</Label>
                  <Controller name="country" control={control} render={({ field }) => <Input id="country" {...field} />} />
                  {errors.country && <p className="text-red-500 text-sm mt-1">{errors.country.message}</p>}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Amenities</CardTitle></CardHeader>
            <CardContent>
              <Controller name="amenities" control={control} render={({ field }) => (
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {availableAmenities.map(amenity => (
                    <div key={amenity} className="flex items-center space-x-2">
                      <Checkbox
                        id={amenity}
                        checked={field.value?.includes(amenity)}
                        onCheckedChange={(checked) => {
                          return checked
                            ? field.onChange([...(field.value || []), amenity])
                            : field.onChange(field.value?.filter(value => value !== amenity));
                        }}
                      />
                      <Label htmlFor={amenity}>{amenity}</Label>
                    </div>
                  ))}
                </div>
              )} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Upload Photos</CardTitle></CardHeader>
            <CardContent>
              <div className="border-2 border-dashed border-gray-300 dark:border-gray-600 rounded-lg p-8 text-center">
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="hidden"
                  id="imageToken"
                  onChange={handleImageUpload}
                // disabled={uploading} // No longer needed
                />
                <label htmlFor="imageToken" className="cursor-pointer flex flex-col items-center">
                  <UploadCloud className="mx-auto h-12 w-12 text-gray-400" />
                  <p className="mt-2 text-sm text-muted-foreground">
                    Drag & drop files here, or click to browse
                  </p>
                  <span className="mt-4 inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-10 px-4 py-2">Browse Files</span>
                </label>
              </div>
              {previews.length > 0 && (
                <div className="grid grid-cols-4 gap-4 mt-4">
                  {previews.map((img, idx) => (
                    <div key={idx} className="relative group aspect-square rounded-md overflow-hidden bg-gray-100">
                      <img src={img} alt="Uploaded" className="object-cover w-full h-full" />
                      <button
                        type="button"
                        onClick={() => removeImage(idx)}
                        className="absolute top-1 right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex justify-end gap-4">
            <Button type="button" variant="outline" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" disabled={submitting}>
              {submitting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : null}
              Publish Listing
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
