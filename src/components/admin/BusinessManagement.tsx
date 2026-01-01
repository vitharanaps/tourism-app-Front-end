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
import { Loader2, Search, Edit2, Trash2, Ban, CheckCircle, ChevronLeft, ChevronRight, Building2, CheckSquare, XSquare } from 'lucide-react'
import { api } from '../../lib/api'
import { toast } from 'sonner'
import { format } from 'date-fns'

interface Business {
    id: number;
    name: string;
    description: string;
    type: string;
    owner_name: string;
    owner_email: string;
    is_blocked: boolean;
    listing_count: number;
    created_at: string;
}

export function BusinessManagement() {
    const [businesses, setBusinesses] = useState<Business[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState({ total: 0, active: 0, blocked: 0 });
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState('');

    useEffect(() => {
        fetchBusinesses();
        fetchStats();
    }, [page, search]);

    const fetchBusinesses = async () => {
        try {
            setLoading(true);
            const data = await api.getAllBusinessesAdmin({ search, page, limit: 20 });
            setBusinesses(data.businesses);
            setTotalPages(data.totalPages);
        } catch (error) {
            console.error('Error fetching businesses:', error);
            toast.error('Failed to load businesses');
        } finally {
            setLoading(false);
        }
    };

    const fetchStats = async () => {
        try {
            const data = await api.getBusinessStatsAdmin();
            setStats(data);
        } catch (error) {
            console.error('Error fetching stats:', error);
        }
    };

    const handleEditBusiness = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!editingBusiness) return;
        setSubmitting(true);
        try {
            await api.updateBusinessAdmin(editingBusiness.id, { name, description, type });
            toast.success('Business updated successfully');
            setShowEditModal(false);
            setEditingBusiness(null);
            resetForm();
            fetchBusinesses();
            fetchStats();
        } catch (error: any) {
            toast.error(error.message || 'Failed to update business');
        } finally {
            setSubmitting(false);
        }
    };

    const handleBlockToggle = async (business: Business) => {
        try {
            if (business.is_blocked) {
                await api.unblockBusinessAdmin(business.id);
                toast.success('Business unblocked successfully');
            } else {
                await api.blockBusinessAdmin(business.id);
                toast.success('Business blocked successfully');
            }
            fetchBusinesses();
            fetchStats();
        } catch (error: any) {
            toast.error(error.message || 'Failed to update business status');
        }
    };

    const handleDeleteBusiness = async (business: Business) => {
        if (!confirm(`Are you sure you want to delete ${business.name}?`)) return;
        try {
            await api.deleteBusinessAdmin(business.id);
            toast.success('Business deleted successfully');
            fetchBusinesses();
            fetchStats();
        } catch (error: any) {
            toast.error(error.message || 'Failed to delete business');
        }
    };

    const openEditModal = (business: Business) => {
        setEditingBusiness(business);
        setName(business.name);
        setDescription(business.description || '');
        setType(business.type || '');
        setShowEditModal(true);
    };

    const resetForm = () => {
        setName('');
        setDescription('');
        setType('');
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Total Businesses</CardTitle>
                        <Building2 className="h-4 w-4 text-muted-foreground" />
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
                        <CardTitle className="text-sm font-medium">Blocked</CardTitle>
                        <XSquare className="h-4 w-4 text-red-600" />
                    </CardHeader>
                    <CardContent><div className="text-2xl font-bold text-red-600">{stats.blocked}</div></CardContent>
                </Card>
            </div>

            <Card>
                <CardHeader>
                    <CardTitle>Business Management</CardTitle>
                </CardHeader>
                <CardContent>
                    <div className="mb-6">
                        <div className="relative">
                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                            <Input placeholder="Search by business name..." value={search} onChange={(e) => { setSearch(e.target.value); setPage(1); }} className="pl-10" />
                        </div>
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
                                            <TableHead>Business Name</TableHead>
                                            <TableHead>Owner</TableHead>
                                            <TableHead>Type</TableHead>
                                            <TableHead>Listings</TableHead>
                                            <TableHead>Status</TableHead>
                                            <TableHead>Created</TableHead>
                                            <TableHead className="text-right">Actions</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {businesses.map((business) => (
                                            <TableRow key={business.id}>
                                                <TableCell className="font-medium">{business.name}</TableCell>
                                                <TableCell>
                                                    <div className="text-sm">
                                                        <div>{business.owner_name}</div>
                                                        <div className="text-muted-foreground">{business.owner_email}</div>
                                                    </div>
                                                </TableCell>
                                                <TableCell><Badge variant="outline">{business.type || 'N/A'}</Badge></TableCell>
                                                <TableCell>{business.listing_count}</TableCell>
                                                <TableCell>
                                                    <Badge variant={business.is_blocked ? 'destructive' : 'default'}>
                                                        {business.is_blocked ? 'Blocked' : 'Active'}
                                                    </Badge>
                                                </TableCell>
                                                <TableCell className="text-sm text-muted-foreground">
                                                    {format(new Date(business.created_at), 'MMM dd, yyyy')}
                                                </TableCell>
                                                <TableCell className="text-right">
                                                    <div className="flex items-center justify-end gap-2">
                                                        <Button variant="ghost" size="sm" onClick={() => openEditModal(business)}><Edit2 className="h-4 w-4" /></Button>
                                                        <Button variant="ghost" size="sm" onClick={() => handleBlockToggle(business)} className={business.is_blocked ? 'text-green-600' : 'text-orange-600'}>
                                                            {business.is_blocked ? <CheckCircle className="h-4 w-4" /> : <Ban className="h-4 w-4" />}
                                                        </Button>
                                                        <Button variant="ghost" size="sm" onClick={() => handleDeleteBusiness(business)} className="text-red-600"><Trash2 className="h-4 w-4" /></Button>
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
                        <DialogTitle>Edit Business</DialogTitle>
                        <DialogDescription>Update business information.</DialogDescription>
                    </DialogHeader>
                    <form onSubmit={handleEditBusiness} className="space-y-4">
                        <div className="space-y-2">
                            <Label htmlFor="edit-name">Business Name *</Label>
                            <Input id="edit-name" value={name} onChange={(e) => setName(e.target.value)} required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-description">Description</Label>
                            <Textarea id="edit-description" value={description} onChange={(e) => setDescription(e.target.value)} rows={3} />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="edit-type">Type</Label>
                            <Input id="edit-type" value={type} onChange={(e) => setType(e.target.value)} placeholder="e.g., Hotel, Restaurant" />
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
