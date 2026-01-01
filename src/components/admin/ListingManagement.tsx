"use client"
import React, { useState, useEffect } from 'react'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog'
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table'
import { Loader2, Search, Edit2, Trash2, Eye, EyeOff, ChevronLeft, ChevronRight, MapPin, CheckSquare, XSquare } from 'lucide-react'
import { api } from '../../lib/api'
import { toast } from 'sonner'
import { format } from 'date-fns'
import { formatPrice } from '../../lib/utils'

interface Listing {
    id: number;
    title: string;
    description: string;
    price: number;
    business_name: string;
    category_name: string;
    category_icon: string;
    category_id: number;
    is_active: boolean;
    created_at: string;
}

interface Category {
    id: number;
    name: string;
    icon: string;
}

export function ListingManagement() {
    const [listings, setListings] = useState<Listing[]>([]);
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, active: 0, inactive: 0 });
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [categoryFilter, setCategoryFilter] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingListing, setEditingListing] = useState<Listing | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [title, setTitle] = useState('');
    const [description, setDescription] = useState('');
    const [price, setPrice] = useState('');
    const [categoryId, setCategoryId] = useState('');

    useEffect(() => {
        fetchListings();
        fetchStats();
        fetchCategories();
    }, [page, search, categoryFilter]);

    const fetchListings = async () => {
        try {
            setLoading(true);
            const data = await api.getAllListingsAdmin({
                search,
                category_id: categoryFilter || undefined,
                page,
                limit: 20
            });
            setListings(data.listings);
            setTotalPages(data.totalPages);
        } catch (error) {
            console.error('Error fetching listings:', error);
            toast.error('Failed to load listings');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const data = await api.getListingStatsAdmin();
            setStats(data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const fetchCategories = async () => {
        try {
            const data = await api.getCategories();
            setCategories(data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        }
    };

    const handleEditListing = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingListing) return;
        setSubmitting(true);
        try {
            await api.updateListingAdmin(editingListing.id, {
                title,
                description,
                price: parseFloat(price),
                category_id: parseInt(categoryId)
            });
            toast.success('Listing updated successfully');
            setShowEditModal(false);
            setEditingListing(null);
            resetForm();
            fetchListings();
            fetchStats();
        } catch (error: any) {
            toast.error(error.message || 'Failed to update listing');
        } finally {
            setSubmitting(false);
        }
    };

    const handleToggleActive = async (listing: Listing) => {
        try {
            await api.toggleListingActive(listing.id, !listing.is_active);
            toast.success(`Listing ${listing.is_active ? 'deactivated' : 'activated'} successfully`);
            fetchListings();
            fetchStats();
        } catch (error: any) {
            toast.error(error.message || 'Failed to update listing status');
        }
    };

    const handleDeleteListing = async (listing: Listing) => {
        if (!confirm(`Are you sure you want to delete "${listing.title}"?`)) return;
        try {
            await api.deleteListingAdmin(listing.id);
            toast.success('Listing deleted successfully');
            fetchListings();
            fetchStats();
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete listing');
        }
    };

    const openEditModal = (listing: Listing) => {
        setEditingListing(listing);
        setTitle(listing.title);
        setDescription(listing.description || '');
        setPrice(listing.price.toString());
        setCategoryId(listing.category_id?.toString() || '');
        setShowEditModal(true);
    };

    const resetForm = () => {
        setTitle('');
        setDescription('');
        setPrice('');
        setCategoryId('');
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Listings</CardTitle>
                        <MapPin className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent><div className="text-2xl font-bold">{stats.total}</div></CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Active</CardTitle>
                        <CheckSquare className="h-4 w-4 text-green-600" />
                    </CardHeader>
                    <CardContent><div className="text-2xl font-bold text-green-600">{stats.active}</div></CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Inactive</CardTitle>
                        <XSquare className="h-4 w-4 text-orange-600" />
                    </CardHeader>
                    <CardContent><div className="text-2xl font-bold text-orange-600">{stats.inactive}</div></CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Listing Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="flex flex-col sm:flex-row gap-4 mb-6">
                        <div className="relative flex-1">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input placeholder="Search by listing title..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
                        </div>
                        <select value={categoryFilter} onChange={(e) => { setCategoryFilter(e.target.value); setPage(1); }} className="px-3 py-2 border rounded-md bg-white dark:bg-gray-800 text-sm">
                            <option value="">All Categories</option>
                            {categories.map(cat => (
                                <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                            ))}
                        </select>
                    </div>

                    {loading ? (
                        <div className="flex items-center justify-center py-12">
                            <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                    ) : (
                        <>
                            <div className="overflow-x-auto">
                                <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Title</TableHead>
                                            <TableHead>Business</TableHead>
                                            <TableHead>Category</TableHead>
                                            <TableHead>Price</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Created</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {listings.map((listing) => (
                                            <TableRow key={listing.id}>
                                                <TableCell className="font-medium max-w-xs truncate">{listing.title}</TableCell>
                                                <TableCell className="text-sm">{listing.business_name}</TableCell>
                                                <TableCell>
                                                    <Badge variant="outline">
                                                        {listing.category_icon} {listing.category_name}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="font-medium">{formatPrice(listing.price)}</TableCell>
                                                <TableCell>
                                                    <Badge variant={listing.is_active ? 'default' : 'secondary'}>
                                                        {listing.is_active ? 'Active' : 'Inactive'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {format(new Date(listing.created_at), 'MMM dd, yyyy')}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button variant="ghost" size="sm" onClick={() => openEditModal(listing)}><Edit2 className="h-4 w-4" /></Button>
                                                        <Button variant="ghost" size="sm" onClick={() => handleToggleActive(listing)} className={listing.is_active ? 'text-orange-600' : 'text-green-600'}>
                                                            {listing.is_active ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                                                        </Button>
                                                        <Button variant="ghost" size="sm" onClick={() => handleDeleteListing(listing)} className="text-red-600"><Trash2 className="h-4 w-4" /></Button>
                                                    </div>
                                                </TableCell>
                                            </TableRow>
                                        ))}
                                    </TableBody>
                                </Table>
                            </div>

                            <div className="flex items-center justify-between mt-4">
                                <p className="text-sm text-muted-foreground">Page {page} of {totalPages}</p>
                                <div className="flex gap-2">
                                    <Button variant="outline" size="sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page === 1}><ChevronLeft className="h-4 w-4" /></Button>
                                    <Button variant="outline" size="sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page === totalPages}><ChevronRight className="h-4 w-4" /></Button>
                                </div>
                            </div>
                        </>
                    )}
                </CardContent>
            </Card>

            <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
                <DialogContent className="sm:max-w-md">
                    <DialogHeader>
                        <DialogTitle>Edit Listing</DialogTitle>
                        <DialogDescription>Update listing information.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditListing} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-title">Title *</Label>
                            <Input id="edit-title" value={title} onChange={(e) => setTitle(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-description">Description</Label>
                            <Textarea id="edit-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-price">Price *</Label>
                            <Input id="edit-price" type="number" step="0.01" value={price} onChange={(e) => setPrice(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-category">Category *</Label>
                            <select id="edit-category" value={categoryId} onChange={(e) => setCategoryId(e.target.value)} className="w-full px-3 py-2 border rounded-md bg-white dark:bg-gray-800" required>
                                <option value="">Select category</option>
                                {categories.map(cat => (
                                    <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                                ))}
                            </select>
                        </div>
                        <DialogFooter>
                            <Button type="button" variant="outline" onClick={() => setShowEditModal(false)}>Cancel</Button>
                            <Button type="submit" disabled={submitting} className="bg-blue-600 hover:bg-blue-700">
                                {submitting ? <Loader2 className="h-4 w-4 animate-spin mr-2" /> : null}Save Changes
                            </Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>
        </div>
    );
}
