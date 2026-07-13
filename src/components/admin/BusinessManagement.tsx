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
    badge: string | null;
    listing_count: number;
    created_at: string;
}

export function BusinessManagement() {
    const [businesses, setBusinesses] = useState<Business[]>([]);
    const [loading, setLoading] = useState(true);
    const [stats, setStats] = useState<any>({ total: 0, active: 0, blocked: 0, pending_approval: 0, approved: 0 });
    const [page, setPage] = useState(1);
    const [totalPages, setTotalPages] = useState(1);
    const [search, setSearch] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const [editingBusiness, setEditingBusiness] = useState<Business | null>(null);
    const [submitting, setSubmitting] = useState(false);
    const [name, setName] = useState('');
    const [description, setDescription] = useState('');
    const [type, setType] = useState('');
    const [badge, setBadge] = useState<string | null>(null);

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
            await api.updateBusinessAdmin(editingBusiness.id, { name, description, type, badge });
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
        setBadge(business.badge || null);
        setShowEditModal(true);
    };

    const resetForm = () => {
        setName('');
        setDescription('');
        setType('');
        setBadge(null);
    };

    return (
        <div className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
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
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Approved</CardTitle>
                        <CheckSquare className="h-4 w-4 text-teal-600" />
                    </CardHeader>
                    <CardContent><div className="text-2xl font-bold text-teal-600">{stats.approved || 0}</div></CardContent>
                </Card>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                        <CardTitle className="text-sm font-medium">Pending Approval</CardTitle>
                        <XSquare className="h-4 w-4 text-amber-500" />
                    </CardHeader>
                    <CardContent><div className="text-2xl font-bold text-amber-500">{stats.pending_approval || 0}</div></CardContent>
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
                                            <TableHead>Documents</TableHead>
                                            <TableHead>Verification</TableHead>
                                            <TableHead>Badge</TableHead>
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
                                                <TableCell>
                                                    <div className="flex flex-col gap-1 text-xs">
                                                        {(business as any).nic_url ? (
                                                            <a href={(business as any).nic_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">NIC Doc</a>
                                                        ) : (
                                                            <span className="text-red-500 font-medium text-[10px]">No NIC</span>
                                                        )}
                                                        {(business as any).registration_doc_url ? (
                                                            <a href={(business as any).registration_doc_url} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline font-medium">Reg Doc</a>
                                                        ) : (
                                                            <span className="text-muted-foreground text-[10px]">No Reg Doc</span>
                                                        )}
                                                    </div>
                                                </TableCell>
                                                <TableCell>
                                                    {(business as any).is_approved ? (
                                                        <Badge className="bg-green-100 text-green-800 border-none font-semibold hover:bg-green-100 text-[10px] py-0 px-1.5">Approved</Badge>
                                                    ) : (
                                                        <Badge className="bg-amber-100 text-amber-800 border-none font-semibold hover:bg-amber-100 animate-pulse text-[10px] py-0 px-1.5">Pending</Badge>
                                                    )}
                                                </TableCell>
                                                <TableCell>
                                                    {business.badge ? (
                                                        <Badge variant="secondary" className="bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300">
                                                            {business.badge}
                                                        </Badge>
                                                    ) : (
                                                        <span className="text-muted-foreground text-xs">None</span>
                                                    )}
                                                </TableCell>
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
                                                        {!(business as any).is_approved ? (
                                                            <Button
                                                                size="sm"
                                                                title="Approve Business"
                                                                className="h-8 text-xs bg-green-600 hover:bg-green-700 text-white"
                                                                onClick={async () => {
                                                                    if (confirm(`Approve business ${business.name}?`)) {
                                                                        try {
                                                                            await api.approveBusinessAdmin(business.id);
                                                                            toast.success("Business approved & verified");
                                                                            fetchBusinesses();
                                                                            fetchStats();
                                                                        } catch (e) {
                                                                            toast.error("Failed to approve business");
                                                                        }
                                                                    }
                                                                }}
                                                            >
                                                                Approve
                                                            </Button>
                                                        ) : (
                                                            <Button
                                                                variant="outline"
                                                                size="sm"
                                                                title="Reject Business"
                                                                className="h-8 text-xs border-red-200 text-red-600 hover:bg-red-50"
                                                                onClick={async () => {
                                                                    if (confirm(`Reject/unapprove business ${business.name}?`)) {
                                                                        try {
                                                                            await api.rejectBusinessAdmin(business.id);
                                                                            toast.success("Business verification rejected");
                                                                            fetchBusinesses();
                                                                            fetchStats();
                                                                        } catch (e) {
                                                                            toast.error("Failed to reject business");
                                                                        }
                                                                    }
                                                                }}
                                                            >
                                                                Reject
                                                            </Button>
                                                        )}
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
                        <div className="space-y-2">
                            <Label htmlFor="edit-badge">Badge</Label>
                            <select
                                id="edit-badge"
                                value={badge || ''}
                                onChange={(e) => setBadge(e.target.value || null)}
                                className="w-full h-10 px-3 py-2 rounded-md border border-input bg-background text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                <option value="">None</option>
                                <option value="verified">Verified</option>
                                <option value="trusted">Trusted</option>
                                <option value="premium">Premium</option>
                                <option value="top_rated">Top Rated</option>
                                <option value="caution">Caution</option>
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
