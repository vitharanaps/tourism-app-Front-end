"use client"
import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
    DialogFooter,
} from '@/components/ui/dialog'
import {
    Plus,
    Edit2,
    Trash2,
    Loader2,
    GripVertical,
    Eye,
    EyeOff,
    X,
    Check
} from 'lucide-react'
import {
    Select,
    SelectContent,
    SelectItem,
    SelectTrigger,
    SelectValue,
} from "@/components/ui/select"
import { Switch } from "@/components/ui/switch"
import { api } from '../../lib/api'
import { toast } from 'sonner'

interface Category {
    id: number;
    name: string;
    slug: string;
    icon: string;
    description: string | null;
    is_active: boolean;
    display_order: number;
    amenities: string[];
    date_type: 'range' | 'single' | 'none';
    has_booking_flow: boolean;
    allows_reviews_without_booking?: boolean;
    parent_id: number | null;
    price_unit: string | null;
    created_at: string;
    updated_at: string;
}

export function CategoryManager() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [showAddModal, setShowAddModal] = useState(false);
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingCategory, setEditingCategory] = useState<Category | null>(null);
    const [submitting, setSubmitting] = useState(false);

    // Form states
    const [name, setName] = useState('');
    const [slug, setSlug] = useState('');
    const [icon, setIcon] = useState('');
    const [description, setDescription] = useState('');
    const [amenities, setAmenities] = useState<string[]>([]);
    const [newAmenity, setNewAmenity] = useState('');
    const [dateType, setDateType] = useState<'range' | 'single' | 'none'>('range');
    const [hasBookingFlow, setHasBookingFlow] = useState(true);
    const [allowsReviewsWithoutBooking, setAllowsReviewsWithoutBooking] = useState(false);
    const [parentId, setParentId] = useState<string | null>(null);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            setLoading(true);
            const data = await api.getAllCategoriesAdmin();
            setCategories(data);
        } catch (error) {
            console.error('Error fetching categories:', error);
            toast.error('Failed to load categories');
        } finally {
            setLoading(false);
        }
    };

    const handleAddCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        setSubmitting(true);

        try {
            await api.createCategory({
                name,
                slug,
                icon,
                description,
                display_order: categories.length + 1,
                amenities,
                date_type: dateType,
                has_booking_flow: hasBookingFlow,
                allows_reviews_without_booking: allowsReviewsWithoutBooking,
                parent_id: parentId ? parseInt(parentId) : null
            });

            toast.success('Category created successfully');
            setShowAddModal(false);
            resetForm();
            fetchCategories();
        } catch (error: any) {
            console.error('Error creating category:', error);
            toast.error(error.message || 'Failed to create category');
        } finally {
            setSubmitting(false);
        }
    };

    const handleEditCategory = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingCategory) return;

        setSubmitting(true);

        try {
            await api.updateCategory(editingCategory.id, {
                name,
                slug,
                icon,
                description,
                amenities,
                date_type: dateType,
                has_booking_flow: hasBookingFlow,
                allows_reviews_without_booking: allowsReviewsWithoutBooking,
                parent_id: parentId ? parseInt(parentId) : null
            });

            toast.success('Category updated successfully');
            setShowEditModal(false);
            setEditingCategory(null);
            resetForm();
            fetchCategories();
        } catch (error: any) {
            console.error('Error updating category:', error);
            toast.error(error.message || 'Failed to update category');
        } finally {
            setSubmitting(false);
        }
    };

    const handleDeleteCategory = async (id: number) => {
        if (!confirm('Are you sure you want to delete this category?')) return;

        try {
            await api.deleteCategory(id);
            toast.success('Category deleted successfully');
            fetchCategories();
        } catch (error: any) {
            console.error('Error deleting category:', error);
            toast.error(error.message || 'Failed to delete category');
        }
    };

    const handleToggleActive = async (category: Category) => {
        try {
            await api.updateCategory(category.id, {
                is_active: !category.is_active
            });
            toast.success(`Category ${category.is_active ? 'deactivated' : 'activated'}`);
            fetchCategories();
        } catch (error: any) {
            console.error('Error toggling category:', error);
            toast.error(error.message || 'Failed to update category');
        }
    };

    const openEditModal = (category: Category) => {
        setEditingCategory(category);
        setName(category.name);
        setSlug(category.slug);
        setIcon(category.icon);
        setDescription(category.description || '');
        setAmenities(category.amenities || []);
        setDateType(category.date_type || 'range');
        setHasBookingFlow(category.has_booking_flow !== false);
        setAllowsReviewsWithoutBooking(category.allows_reviews_without_booking || false);
        setParentId(category.parent_id?.toString() || null);
        setShowEditModal(true);
    };

    const resetForm = () => {
        setName('');
        setSlug('');
        setIcon('');
        setDescription('');
        setAmenities([]);
        setNewAmenity('');
        setDateType('range');
        setHasBookingFlow(true);
        setAllowsReviewsWithoutBooking(false);
        setParentId(null);
    };

    const addAmenity = () => {
        if (newAmenity && !amenities.includes(newAmenity)) {
            setAmenities([...amenities, newAmenity]);
            setNewAmenity('');
        }
    };

    const removeAmenity = (amenity: string) => {
        setAmenities(amenities.filter(a => a !== amenity));
    };

    const generateSlug = (text: string) => {
        return text.toLowerCase().replace(/\s+/g, '-').replace(/[^\w-]/g, '');
    };

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold">Category Management</h2>
                    <p className="text-muted-foreground">Manage listing categories for your platform</p>
                </div>
                <Button onClick={() => setShowAddModal(true)} className="bg-blue-600 hover:bg-blue-700">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Category
                </Button>
            </div>

            {loading ? (
                <div className="flex items-center justify-center py-12">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {categories.filter(c => !c.parent_id).map((category) => (
                        <React.Fragment key={category.id}>
                            <Card className={`${!category.is_active ? 'opacity-60' : ''} border-2`}>
                                <CardHeader className="pb-3">
                                    <div className="flex items-start justify-between">
                                        <div className="flex items-center gap-3">
                                            <div className="text-3xl">{category.icon}</div>
                                            <div>
                                                <CardTitle className="text-lg">{category.name}</CardTitle>
                                                <p className="text-xs text-muted-foreground">/{category.slug}</p>
                                            </div>
                                        </div>
                                        <Badge variant={category.is_active ? 'default' : 'secondary'}>
                                            {category.is_active ? 'Active' : 'Inactive'}
                                        </Badge>
                                    </div>
                                </CardHeader>
                                <CardContent className="space-y-3">
                                    {category.description && (
                                        <p className="text-sm text-muted-foreground line-clamp-2">{category.description}</p>
                                    )}
                                    <div className="flex items-center gap-2">
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="flex-1"
                                            onClick={() => openEditModal(category)}
                                        >
                                            <Edit2 className="h-3 w-3 mr-1" />
                                            Edit
                                        </Button>
                                        <Button
                                            variant="outline"
                                            size="sm"
                                            className="flex-1"
                                            onClick={() => handleToggleActive(category)}
                                        >
                                            {category.is_active ? <EyeOff className="h-3 w-3 mr-1" /> : <Eye className="h-3 w-3 mr-1" />}
                                            {category.is_active ? 'Hide' : 'Show'}
                                        </Button>
                                    </div>
                                </CardContent>
                            </Card>

                            {/* Subcategories */}
                            {categories.filter(sc => sc.parent_id === category.id).map(subcategory => (
                                <Card key={subcategory.id} className={`ml-8 ${!subcategory.is_active ? 'opacity-60' : ''} border shadow-none bg-muted/20 relative`}>
                                    <div className="absolute -left-6 top-1/2 w-6 h-px bg-muted" />
                                    <CardHeader className="pb-2 pt-4">
                                        <div className="flex items-start justify-between">
                                            <div className="flex items-center gap-2">
                                                <div className="text-xl">{subcategory.icon}</div>
                                                <div>
                                                    <CardTitle className="text-md">{subcategory.name}</CardTitle>
                                                </div>
                                            </div>
                                            <div className="flex gap-1">
                                                <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => openEditModal(subcategory)}>
                                                    <Edit2 className="h-3 w-3" />
                                                </Button>
                                                <Button size="icon" variant="ghost" className="h-8 w-8 text-red-500" onClick={() => handleDeleteCategory(subcategory.id)}>
                                                    <Trash2 className="h-3 w-3" />
                                                </Button>
                                            </div>
                                        </div>
                                    </CardHeader>
                                </Card>
                            ))}
                        </React.Fragment>
                    ))}
                </div>
            )}

            {/* Add Category Modal */}
            <Dialog open={showAddModal} onOpenChange={setShowAddModal}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Add New Category</DialogTitle>
                        <DialogDescription>Create a new listing category for your platform.</DialogDescription>
                    </DialogHeader>
                    <div className="max-h-[80vh] overflow-y-auto px-1">
                        <form onSubmit={handleAddCategory} className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="name">Category Name *</Label>
                                <Input
                                    id="name"
                                    value={name}
                                    onChange={(e) => {
                                        setName(e.target.value);
                                        setSlug(generateSlug(e.target.value));
                                    }}
                                    placeholder="e.g., Hotels"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="slug">Slug *</Label>
                                <Input
                                    id="slug"
                                    value={slug}
                                    onChange={(e) => setSlug(e.target.value)}
                                    placeholder="e.g., hotels"
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="icon">Icon (Emoji) *</Label>
                                <Input
                                    id="icon"
                                    value={icon}
                                    onChange={(e) => setIcon(e.target.value)}
                                    placeholder="🏨"
                                    required
                                    maxLength={10}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="description">Description</Label>
                                <Textarea
                                    id="description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    placeholder="Brief description of this category"
                                    rows={2}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Parent Category (Optional)</Label>
                                <Select value={parentId || "none"} onValueChange={(v) => setParentId(v === "none" ? null : v)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Parent Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">None (Main Category)</SelectItem>
                                        {categories.filter(c => !c.parent_id).map(c => (
                                            <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-3 pt-2 border-t">
                                <h3 className="text-sm font-medium">Category Settings</h3>

                                <div className="space-y-2">
                                    <Label>Default Amenities (For listings)</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            value={newAmenity}
                                            onChange={(e) => setNewAmenity(e.target.value)}
                                            placeholder="e.g. WiFi"
                                            onKeyPress={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    addAmenity();
                                                }
                                            }}
                                        />
                                        <Button type="button" size="sm" onClick={addAmenity}>Add</Button>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        {amenities.map(a => (
                                            <Badge key={a} variant="secondary" className="pl-2 pr-1 py-1">
                                                {a}
                                                <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => removeAmenity(a)} />
                                            </Badge>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Date Type</Label>
                                        <Select value={dateType} onValueChange={(v: any) => setDateType(v)}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="range">Date Range</SelectItem>
                                                <SelectItem value="single">Single Date</SelectItem>
                                                <SelectItem value="none">No Date</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Booking Flow</Label>
                                        <div className="flex items-center space-x-2 pt-2">
                                            <Switch
                                                checked={hasBookingFlow}
                                                onCheckedChange={setHasBookingFlow}
                                            />
                                            <span className="text-sm text-muted-foreground">
                                                {hasBookingFlow ? 'Enabled' : 'Disabled'}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <DialogFooter className="pt-4 border-t sticky bottom-0 bg-background">
                                <Button type="button" variant="outline" onClick={() => setShowAddModal(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700">
                                    {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                    Create Category
                                </Button>
                            </DialogFooter>
                        </form>
                    </div>
                </DialogContent>
            </Dialog>

            {/* Edit Category Modal */}
            <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit Category</DialogTitle>
                        <DialogDescription>Update category information.</DialogDescription>
                    </DialogHeader>
                    <div className="max-h-[80vh] overflow-y-auto px-1">
                        <form onSubmit={handleEditCategory} className="space-y-4 py-4">
                            <div className="space-y-2">
                                <Label htmlFor="edit-name">Category Name *</Label>
                                <Input
                                    id="edit-name"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-slug">Slug *</Label>
                                <Input
                                    id="edit-slug"
                                    value={slug}
                                    onChange={(e) => setSlug(e.target.value)}
                                    required
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-icon">Icon (Emoji) *</Label>
                                <Input
                                    id="edit-icon"
                                    value={icon}
                                    onChange={(e) => setIcon(e.target.value)}
                                    required
                                    maxLength={10}
                                />
                            </div>
                            <div className="space-y-2">
                                <Label htmlFor="edit-description">Description</Label>
                                <Textarea
                                    id="edit-description"
                                    value={description}
                                    onChange={(e) => setDescription(e.target.value)}
                                    rows={2}
                                />
                            </div>

                            <div className="space-y-2">
                                <Label>Parent Category (Optional)</Label>
                                <Select value={parentId || "none"} onValueChange={(v) => setParentId(v === "none" ? null : v)}>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select Parent Category" />
                                    </SelectTrigger>
                                    <SelectContent>
                                        <SelectItem value="none">None (Main Category)</SelectItem>
                                        {categories.filter(c => !c.parent_id && c.id !== editingCategory?.id).map(c => (
                                            <SelectItem key={c.id} value={c.id.toString()}>{c.name}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                            </div>

                            <div className="space-y-3 pt-2 border-t">
                                <h3 className="text-sm font-medium">Category Settings</h3>

                                <div className="space-y-2">
                                    <Label>Default Amenities</Label>
                                    <div className="flex gap-2">
                                        <Input
                                            value={newAmenity}
                                            onChange={(e) => setNewAmenity(e.target.value)}
                                            placeholder="e.g. WiFi"
                                            onKeyPress={(e) => {
                                                if (e.key === 'Enter') {
                                                    e.preventDefault();
                                                    addAmenity();
                                                }
                                            }}
                                        />
                                        <Button type="button" size="sm" onClick={addAmenity}>Add</Button>
                                    </div>
                                    <div className="flex flex-wrap gap-1.5 mt-2">
                                        {amenities.map(a => (
                                            <Badge key={a} variant="secondary" className="pl-2 pr-1 py-1">
                                                {a}
                                                <X className="h-3 w-3 ml-1 cursor-pointer" onClick={() => removeAmenity(a)} />
                                            </Badge>
                                        ))}
                                    </div>
                                </div>

                                <div className="grid grid-cols-2 gap-4">
                                    <div className="space-y-2">
                                        <Label>Date Type</Label>
                                        <Select value={dateType} onValueChange={(v: any) => setDateType(v)}>
                                            <SelectTrigger>
                                                <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                                <SelectItem value="range">Date Range</SelectItem>
                                                <SelectItem value="single">Single Date</SelectItem>
                                                <SelectItem value="none">No Date</SelectItem>
                                            </SelectContent>
                                        </Select>
                                    </div>
                                    <div className="space-y-2">
                                        <Label>Booking Flow</Label>
                                        <div className="flex items-center space-x-2 pt-2">
                                            <Switch
                                                checked={hasBookingFlow}
                                                onCheckedChange={setHasBookingFlow}
                                            />
                                            <span className="text-sm text-muted-foreground">
                                                {hasBookingFlow ? 'Enabled' : 'Disabled'}
                                            </span>
                                        </div>
                                    </div>
                                    <div className="space-y-2 pt-2 border-t">
                                        <div className="flex items-center justify-between">
                                            <div>
                                                <Label>Allow Reviews Without Booking</Label>
                                                <p className="text-xs text-muted-foreground mt-1">
                                                    Enable for food/restaurant categories
                                                </p>
                                            </div>
                                            <Switch
                                                checked={allowsReviewsWithoutBooking}
                                                onCheckedChange={setAllowsReviewsWithoutBooking}
                                            />
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <DialogFooter className="pt-4 border-t sticky bottom-0 bg-background">
                                <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>
                                    Cancel
                                </Button>
                                <Button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700">
                                    {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}
                                    Save Changes
                                </Button>
                            </DialogFooter>
                        </form>
                    </div>
                </DialogContent>
            </Dialog>
        </div>
    );
}
