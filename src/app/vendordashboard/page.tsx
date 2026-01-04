"use client"
import React, { useEffect, useState } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { Progress } from '@/components/ui/progress'
import { Label } from '@/components/ui/label'
import {
  Plus,
  Eye,
  DollarSign,
  TrendingUp,
  Star,
  Edit,
  Banknote,
  Settings,
  MapPin,
  Loader2,
  MessageSquare,
  Send,
  X,
  Calendar,
  Trash2,
  MessageCircle,
  ExternalLink
} from 'lucide-react'
import { formatPrice } from '@/lib/utils'
import { BarChart } from '@/components/charts/BarChart'
import { generateData } from '@/lib/mockData'
import Link from 'next/link'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { api } from '@/lib/api'
import { useAuth } from '@/contexts/AuthContext'
import { useRouter, useSearchParams } from 'next/navigation'
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar'
import { toast } from "sonner"
import { format } from "date-fns"
import { useSocket } from '@/contexts/SocketContext'
import { ChatView } from '@/components/chat/ChatView'

const mockData = generateData(5)

export default function VendorDashboard() {
  const { user, loading: authLoading } = useAuth()
  const router = useRouter()
  const searchParams = useSearchParams()
  const businessIdParam = searchParams.get('businessId')

  const tabParam = searchParams.get('tab')
  const [activeTab, setActiveTab] = useState(tabParam || 'overview')

  useEffect(() => {
    if (tabParam) {
      setActiveTab(tabParam)
    }
  }, [tabParam])
  const [showNewListingModal, setShowNewListingModal] = useState(false)
  const [title, setTitle] = useState('')
  const [type, setType] = useState<'hotel' | 'restaurant' | 'vehicle' | 'activity' | 'tour'>('vehicle')
  const [price, setPrice] = useState<number>(0)
  const [currency, setCurrency] = useState('LKR')
  const [priceUnit, setPriceUnit] = useState('night')
  const [description, setDescription] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [imageFiles, setImageFiles] = useState<File[]>([])
  const [showEditModal, setShowEditModal] = useState(false)
  const [editingListing, setEditingListing] = useState<any>(null)
  const [address, setAddress] = useState('')
  const [city, setCity] = useState('')
  const [country, setCountry] = useState('Sri Lanka')
  const [amenities, setAmenities] = useState('')
  const [categoryId, setCategoryId] = useState<string>('')
  const [subcategoryId, setSubcategoryId] = useState<string>('')
  const [dashboardSubCategories, setDashboardSubCategories] = useState<any[]>([])
  const [vendorChats, setVendorChats] = useState<any[]>([])
  const [loadingChats, setLoadingChats] = useState(false)
  const [selectedChat, setSelectedChat] = useState<any | null>(null)
  const [deletingChat, setDeletingChat] = useState<string | number | null>(null)
  const { openChat } = useSocket()

  // Offer Request Logic
  const [userRequests, setUserRequests] = useState<any[]>([])
  const [loadingRequests, setLoadingRequests] = useState(false)
  const [showOfferModal, setShowOfferModal] = useState(false)
  const [selectedRequest, setSelectedRequest] = useState<any>(null)
  const [offeredPrice, setOfferedPrice] = useState<number>(0)
  const [offerMessage, setOfferMessage] = useState("")

  // Booking Logic
  const [vendorBookings, setVendorBookings] = useState<any[]>([])
  const [loadingBookings, setLoadingBookings] = useState(false)

  // Business Logic
  const [businesses, setBusinesses] = useState<any[]>([])
  const [selectedBusiness, setSelectedBusiness] = useState<any | null>(null)
  const [loadingBusinesses, setLoadingBusinesses] = useState(true)
  const [showNewBusinessModal, setShowNewBusinessModal] = useState(false)
  const [newBusinessData, setNewBusinessData] = useState({ name: '', type: 'hotel', description: '', address: '', city: '', country: 'Sri Lanka', email: '', phone: '' })

  // Staff Logic
  const [businessStaff, setBusinessStaff] = useState<any[]>([])
  const [loadingStaff, setLoadingStaff] = useState(false)
  const [newStaffEmail, setNewStaffEmail] = useState('')
  const [newStaffRole, setNewStaffRole] = useState('manager')

  // Listing Logic
  const [listings, setListings] = useState<any[]>([])
  const [loadingListings, setLoadingListings] = useState(false)

  // Categories
  const [categories, setCategories] = useState<any[]>([])

  // Redirect if not authenticated or not authorized
  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push('/sign-in')
      } else {
        // Allow staff (who might be 'user' role) to attempt fetching businesses
        fetchBusinesses()
        fetchCategories()
      }
    }
  }, [user, authLoading, router])

  async function fetchCategories() {
    try {
      const data = await api.getCategories();
      setCategories(data);
      if (data.length > 0 && !newBusinessData.name) {
        setNewBusinessData(prev => ({ ...prev, type: data[0].slug }));
      }
    } catch (error) {
      console.error("Failed to fetch categories", error);
    }
  }

  async function fetchBusinesses() {
    setLoadingBusinesses(true)
    try {
      const data = await api.getMyBusinesses()
      setBusinesses(data)

      // If user is not an owner/admin and has no assigned businesses, deny access
      if (data.length === 0 && user?.role !== 'businessOwner' && user?.role !== 'admin') {
        toast.error("You don't have access to any business dashboards.")
        router.push('/')
        return
      }

      // If businessId param exists, try to find and select that business
      if (businessIdParam) {
        const found = data.find((b: any) => b.id.toString() === businessIdParam);
        if (found) {
          setSelectedBusiness(found);
        } else {
          // invalid business id in url
          setSelectedBusiness(null);
        }
      } else {
        // No param
        setSelectedBusiness(null);
      }

    } catch (error) {
      console.error('Failed to load businesses', error)
      toast.error('Failed to load businesses')
    } finally {
      setLoadingBusinesses(false)
    }
  }

  // React to URL changes if businesses are already loaded
  useEffect(() => {
    if (!loadingBusinesses && businesses.length > 0) {
      if (businessIdParam) {
        const found = businesses.find((b: any) => b.id.toString() === businessIdParam)
        setSelectedBusiness(found || null)
      } else {
        setSelectedBusiness(null)
      }
    }
  }, [businessIdParam, loadingBusinesses, businesses])

  // Reset states when business changes
  useEffect(() => {
    setSelectedChat(null);
    setVendorChats([]);
    setVendorBookings([]);
    setUserRequests([]);
    setListings([]);
    setBusinessStaff([]);
  }, [selectedBusiness?.id]);

  useEffect(() => {
    if (!selectedBusiness) return;

    if (activeTab === 'offers') fetchUserRequests()
    if (activeTab === 'bookings') fetchBookings()
    if (activeTab === 'listings') fetchVendorListings()
    if (activeTab === 'messages') fetchChats()
    if (activeTab === 'staff') fetchStaff()
  }, [activeTab, selectedBusiness])

  async function fetchVendorListings() {
    if (!selectedBusiness) return;
    setLoadingListings(true)
    try {
      const data = await api.getVendorListings({ businessId: selectedBusiness.id })
      const mappedListings = (data || []).map((item: any) => ({
        ...item,
        location: {
          address: item.address,
          city: item.city,
          country: item.country,
          coordinates: { lat: item.lat, lng: item.lng }
        }
      }))
      setListings(mappedListings)
    } catch (error: any) {
      console.error('Failed to load listings', error)
      toast.error('Failed to load listings')
    } finally {
      setLoadingListings(false)
    }
  }

  async function fetchChats() {
    if (!selectedBusiness?.id) return;
    setLoadingChats(true)
    try {
      const data = await api.getMyChats({ businessId: selectedBusiness.id })
      const chatList = data || []
      setVendorChats(chatList)
      if (selectedChat) {
        const updated = chatList.find((c: any) => c.id === selectedChat.id);
        if (updated) setSelectedChat(updated);
      }
    } catch (error) {
      console.error("Failed to load chats", error)
    } finally {
      setLoadingChats(false)
    }
  }

  async function fetchUserRequests() {
    if (!selectedBusiness) return;
    setLoadingRequests(true)
    try {
      const data = await api.getVendorRequests({ businessId: selectedBusiness.id })
      setUserRequests(data.data || [])
    } catch (error: any) {
      toast.error('Failed to load requests')
    } finally {
      setLoadingRequests(false)
    }
  }

  async function fetchBookings() {
    if (!selectedBusiness) return;
    setLoadingBookings(true)
    try {
      const data = await api.getVendorBookings({ businessId: selectedBusiness.id })
      setVendorBookings(data || [])
    } catch (error: any) {
      toast.error('Failed to load bookings')
    } finally {
      setLoadingBookings(false)
    }
  }

  const handleDeleteChat = async (chatId: string | number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (!confirm('Are you sure you want to delete this conversation?')) return;
    setDeletingChat(chatId);
    try {
      await api.deleteChat(chatId);
      toast.success('Conversation deleted');
      if (selectedChat?.id === chatId) setSelectedChat(null);
      fetchChats();
    } catch (error: any) {
      toast.error(error.message || 'Failed to delete chat');
    } finally {
      setDeletingChat(null);
    }
  }

  const handleToggleStatus = async (listingId: string, currentStatus: boolean) => {
    try {
      await api.toggleListingStatus(listingId, !currentStatus);
      toast.success(`Listing ${!currentStatus ? 'activated' : 'deactivated'} successfully`);
      fetchVendorListings();
    } catch (err: any) {
      toast.error(err.message || "Failed to update status");
    }
  }

  // Tour specific state
  const [tourStartLocation, setTourStartLocation] = useState("");
  const [tourEndLocation, setTourEndLocation] = useState("");
  const [tourStartDate, setTourStartDate] = useState("");
  const [tourEndDate, setTourEndDate] = useState("");
  const [tourCapacity, setTourCapacity] = useState<number>(0);

  const handleCreateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("type", type);
      formData.append("price", price.toString());
      formData.append("currency", currency);
      formData.append("price_unit", priceUnit);

      // Tour fields
      if (type === 'tour') {
        formData.append("tour_start_location", tourStartLocation);
        formData.append("tour_end_location", tourEndLocation);
        formData.append("tour_start_date", tourStartDate);
        formData.append("tour_end_date", tourEndDate);
        formData.append("tour_capacity", tourCapacity.toString());
      }

      // Location details are inherited from business profile

      formData.append("lat", "0");
      formData.append("lng", "0");
      if (amenities) formData.append("amenities", amenities);
      if (selectedBusiness) formData.append("business_id", selectedBusiness.id.toString());
      if (categoryId) formData.append("category_id", categoryId);
      if (subcategoryId) formData.append("subcategory_id", subcategoryId);

      imageFiles.forEach(file => formData.append("images", file));

      await api.createVendorListing(formData);
      setShowNewListingModal(false);
      resetForm();
      toast.success("Listing created successfully!");
      fetchVendorListings();
    } catch (err: any) {
      setError(err.message || "Failed to create listing");
      toast.error(err.message || "Failed to create listing");
    } finally {
      setSubmitting(false);
    }
  }

  const resetForm = () => {
    setTitle("");
    setDescription("");
    setPrice(0);
    setImageFiles([]);
    setAddress("");
    setCity("");
    setAmenities("");
    setTourStartLocation("");
    setTourEndLocation("");
    setTourStartDate("");
    setTourEndDate("");
    setTourCapacity(0);
  }

  const handleOpenEditModal = (listing: any) => {
    setEditingListing(listing);
    setTitle(listing.title);
    setType(listing.type);
    setPrice(listing.price);
    setCurrency(listing.currency);
    setPriceUnit(listing.price_unit || 'night');
    setDescription(listing.description);
    setAddress(listing.location?.address || "");
    setCity(listing.location?.city || "");
    setCountry(listing.location?.country || "Sri Lanka");
    setAmenities(listing.amenities?.join(", ") || "");
    setCategoryId(listing.category_id?.toString() || "");
    setSubcategoryId(listing.subcategory_id?.toString() || "");

    // Populate tour fields if available
    setTourStartLocation(listing.tour_start_location || "");
    setTourEndLocation(listing.tour_end_location || "");
    setTourStartDate(listing.tour_start_date ? new Date(listing.tour_start_date).toISOString().slice(0, 16) : "");
    setTourEndDate(listing.tour_end_date ? new Date(listing.tour_end_date).toISOString().slice(0, 16) : "");
    setTourCapacity(listing.tour_capacity || 0);

    // Update subcategories list for the select
    if (listing.category_id) {
      setDashboardSubCategories(categories.filter(c => c.parent_id === listing.category_id));
    } else {
      setDashboardSubCategories([]);
    }

    setImageFiles([]); // Reset new files
    setShowEditModal(true);
  }

  const handleUpdateListing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingListing) return;
    setSubmitting(true);
    setError(null);
    try {
      const formData = new FormData();
      formData.append("title", title);
      formData.append("description", description);
      formData.append("type", type);
      formData.append("price", price.toString());
      formData.append("currency", currency);
      formData.append("price_unit", priceUnit);



      // Tour fields
      if (type === 'tour') {
        formData.append("tour_start_location", tourStartLocation);
        formData.append("tour_end_location", tourEndLocation);
        formData.append("tour_start_date", tourStartDate);
        formData.append("tour_end_date", tourEndDate);
        formData.append("tour_capacity", tourCapacity.toString());
      }

      formData.append("lat", editingListing.location?.coordinates?.lat?.toString() || "0");
      formData.append("lng", editingListing.location?.coordinates?.lng?.toString() || "0");
      if (amenities) formData.append("amenities", amenities);
      if (selectedBusiness) formData.append("business_id", selectedBusiness.id.toString());
      if (categoryId) formData.append("category_id", categoryId);
      if (subcategoryId) formData.append("subcategory_id", subcategoryId);

      // Append existing images
      editingListing.images.forEach((img: string) => formData.append("existingImages", img));

      // Append new images
      imageFiles.forEach(file => formData.append("images", file));

      await api.updateVendorListing(editingListing.id, formData);
      setShowEditModal(false);
      setEditingListing(null);
      toast.success("Listing updated successfully!");
      fetchVendorListings();
    } catch (err: any) {
      setError(err.message || "Failed to update listing");
      toast.error(err.message || "Failed to update listing");
    } finally {
      setSubmitting(false);
    }
  }

  const handleDeleteListing = async (listingId: string) => {
    if (!confirm("Are you sure you want to delete this listing? This action cannot be undone.")) return;
    try {
      await api.deleteVendorListing(listingId);
      toast.success("Listing deleted successfully");
      fetchVendorListings();
    } catch (err: any) {
      toast.error(err.message || "Failed to delete listing");
    }
  }

  const handleOpenOfferModal = (request: any) => {
    setSelectedRequest(request)
    setOfferedPrice(Number(request.price) || 0)
    setOfferMessage(`Special rate for your stay at ${request.title}!`)
    setShowOfferModal(true)
  }

  const handleSendOffer = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedRequest) return
    setSubmitting(true)
    try {
      await api.sendVendorOffer({
        request_id: selectedRequest.id,
        offered_start: selectedRequest.requested_start,
        offered_end: selectedRequest.requested_end,
        offered_quantity: selectedRequest.quantity,
        offered_price: offeredPrice,
        offer_message: offerMessage
      })
      toast.success('Offer sent successfully!')
      setShowOfferModal(false)
      fetchUserRequests()
    } catch (error: any) {
      toast.error(error.message || 'Failed to send offer')
    } finally {
      setSubmitting(false)
    }
  }

  const handleDashboardCategoryChange = (val: string) => {
    setCategoryId(val);
    setSubcategoryId(""); // Reset subcategory

    const catId = parseInt(val);
    const mainCat = categories.find(c => c.id === catId);
    if (mainCat) {
      setType(mainCat.slug as any);
      setDashboardSubCategories(categories.filter(c => c.parent_id === catId));
    } else {
      setDashboardSubCategories([]);
    }
  }

  async function fetchStaff() {
    if (!selectedBusiness) return;
    setLoadingStaff(true)
    try {
      const data = await api.getBusinessStaff(selectedBusiness.id)
      setBusinessStaff(data)
    } catch (error: any) {
      toast.error('Failed to load staff')
    } finally {
      setLoadingStaff(false)
    }
  }

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!selectedBusiness) return
    try {
      await api.addBusinessStaff({
        businessId: selectedBusiness.id,
        email: newStaffEmail,
        role: newStaffRole
      })
      toast.success('Staff member added successfully')
      setNewStaffEmail('')
      fetchStaff()
    } catch (error: any) {
      toast.error(error.message || 'Failed to add staff')
    }
  }

  const chartData = [
    { name: 'Aug', value: 8250 },
    { name: 'Sep', value: 9800 },
    { name: 'Oct', value: 11200 },
    { name: 'Nov', value: 10500 },
    { name: 'Dec', value: 14300 },
    { name: 'Jan', value: 12850 },
  ]

  if (authLoading || loadingBusinesses) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
      </div>
    )
  }

  if (!selectedBusiness) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 px-4 py-12">
        <div className="max-w-4xl mx-auto text-center space-y-8">
          <div className="space-y-2 flex justify-between items-end">
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight">Welcome to Vendor Portal</h1>
              <p className="text-muted-foreground text-lg">Select a business to manage or create a new one to get started.</p>
            </div>
            {(user?.role === 'businessOwner' || user?.role === 'admin') && (
              <Button onClick={() => setShowNewBusinessModal(true)} className="bg-blue-600 hover:bg-blue-700 shadow-lg mb-2">
                <Plus className="h-5 w-5 mr-2" />
                Add New Business
              </Button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {businesses.map((biz) => (
              <Card
                key={biz.id}
                className="group cursor-pointer border-2 hover:border-blue-500 transition-all hover:shadow-xl rounded-[2rem] overflow-hidden"
                onClick={() => router.push(`/vendordashboard?businessId=${biz.id}`)}
              >
                <CardHeader className="text-left bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/10 dark:to-indigo-900/10 p-8">
                  <div className="h-12 w-12 rounded-2xl bg-white dark:bg-gray-800 flex items-center justify-center shadow-sm mb-4 group-hover:scale-110 transition-transform">
                    {biz.type === 'hotel' ? <MapPin className="text-blue-600" /> : biz.type === 'vehicle' ? <TrendingUp className="text-blue-600" /> : <Settings className="text-blue-600" />}
                  </div>
                  <CardTitle className="text-2xl font-bold">{biz.name}</CardTitle>
                  <CardDescription className="capitalize font-medium text-blue-600">{biz.type} · {biz.city}</CardDescription>
                </CardHeader>
                <CardContent className="p-8 text-left">
                  <p className="text-muted-foreground line-clamp-2 mb-4">{biz.description || "No description provided."}</p>
                  <Button variant="ghost" className="p-0 group-hover:text-blue-600 font-bold">
                    Manage Business <Send className="h-4 w-4 ml-2 group-hover:translate-x-1 transition-transform" />
                  </Button>
                </CardContent>
              </Card>
            ))}

            {(user?.role === 'businessOwner' || user?.role === 'admin') && (
              <Card
                className="group cursor-pointer border-2 border-dashed hover:border-blue-500 hover:bg-blue-50/50 dark:hover:bg-blue-900/10 transition-all rounded-[2rem] flex flex-col items-center justify-center p-12 text-center"
                onClick={() => setShowNewBusinessModal(true)}
              >
                <div className="h-16 w-16 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Plus className="h-8 w-8 text-blue-600" />
                </div>
                <h3 className="text-xl font-bold">Register Business</h3>
                <p className="text-muted-foreground mt-2">Add a new hotel, vehicle service, or boat business to your portfolio.</p>
              </Card>
            )}
          </div>
        </div>

        <Dialog open={showNewBusinessModal} onOpenChange={setShowNewBusinessModal}>
          <DialogContent className="max-w-xl rounded-[2.5rem]">
            <DialogHeader>
              <DialogTitle className="text-2xl font-bold">Register New Business</DialogTitle>
              <DialogDescription>Enter the details of your service entity.</DialogDescription>
            </DialogHeader>
            <form onSubmit={async (e) => {
              e.preventDefault();
              setSubmitting(true);
              try {
                await api.createBusiness(newBusinessData);
                toast.success("Business registered successfully!");
                setShowNewBusinessModal(false);
                setNewBusinessData({ name: '', type: 'hotel', description: '', address: '', city: '', country: 'Sri Lanka', email: '', phone: '' });
                fetchBusinesses();
              } catch (err: any) {
                toast.error(err.message);
              } finally {
                setSubmitting(false);
              }
            }} className="space-y-4 mt-4">
              <div className="space-y-2">
                <Label>Business Name</Label>
                <Input required value={newBusinessData.name} onChange={e => setNewBusinessData({ ...newBusinessData, name: e.target.value })} placeholder="e.g. Blue Water Resort" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Type</Label>
                  <select
                    className="w-full h-10 px-3 border-2 rounded-xl text-sm"
                    value={newBusinessData.type}
                    onChange={e => setNewBusinessData({ ...newBusinessData, type: e.target.value })}
                  >
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.slug}>{cat.name}</option>
                    ))}
                    {categories.length === 0 && (
                      <>
                        <option value="hotel">Hotel</option>
                        <option value="vehicle">Vehicle Service</option>
                        <option value="boat">Boat Service</option>
                        <option value="restaurant">Restaurant</option>
                      </>
                    )}
                  </select>
                </div>
                <div className="space-y-2">
                  <Label>Email Address</Label>
                  <Input type="email" required value={newBusinessData.email} onChange={e => setNewBusinessData({ ...newBusinessData, email: e.target.value })} placeholder="contact@resort.com" />
                </div>
                <div className="space-y-2">
                  <Label>Phone Number</Label>
                  <Input required value={newBusinessData.phone} onChange={e => setNewBusinessData({ ...newBusinessData, phone: e.target.value })} placeholder="+94 77..." />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>City</Label>
                  <Input required value={newBusinessData.city} onChange={e => setNewBusinessData({ ...newBusinessData, city: e.target.value })} />
                </div>
                <div className="space-y-2">
                  <Label>Full Address</Label>
                  <Input required value={newBusinessData.address} onChange={e => setNewBusinessData({ ...newBusinessData, address: e.target.value })} />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea value={newBusinessData.description} onChange={e => setNewBusinessData({ ...newBusinessData, description: e.target.value })} rows={2} />
              </div>
              <Button type="submit" disabled={submitting} className="w-full h-12 rounded-xl bg-blue-600">
                {submitting ? <Loader2 className="animate-spin h-5 w-5" /> : "Register Business"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8 font-outfit flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">{selectedBusiness.name}</h1>
              {selectedBusiness.user_role !== 'owner' && <Badge variant="secondary" className="bg-blue-100 text-blue-700 hover:bg-blue-100 cursor-default">Staff Access</Badge>}
            </div>
            <p className="text-muted-foreground mt-1">Managing {selectedBusiness.type} in {selectedBusiness.city}</p>
          </div>
          {businesses.length > 0 && (
            <Button variant="outline" size="sm" onClick={() => router.push('/vendordashboard')} className="rounded-xl font-bold">
              Switch Business
            </Button>
          )}
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="bg-white dark:bg-gray-900 border p-1 rounded-xl h-auto flex-wrap">
            <TabsTrigger value="overview" className="rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">Overview</TabsTrigger>
            <TabsTrigger value="listings" className="rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">Listings</TabsTrigger>
            <TabsTrigger value="tours" className="rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">Tours Specific Seat Booking</TabsTrigger>
            <TabsTrigger value="offers" className="rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">Offers</TabsTrigger>
            <TabsTrigger value="bookings" className="rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">Bookings</TabsTrigger>
            <TabsTrigger value="messages" className="rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">Messages</TabsTrigger>

            {selectedBusiness.user_role === 'owner' && (
              <>
                <TabsTrigger value="payouts" className="rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">Payouts</TabsTrigger>
                <TabsTrigger value="staff" className="rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">Staff</TabsTrigger>
                <TabsTrigger value="settings" className="rounded-lg data-[state=active]:bg-blue-50 data-[state=active]:text-blue-600">Settings</TabsTrigger>
              </>
            )}
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              {[
                { title: 'Revenue', val: formatPrice(12850), icon: DollarSign, sub: '+12% growth' },
                { title: 'Bookings', val: '38', icon: TrendingUp, sub: '+8% growth' },
                { title: 'Profile Views', val: '2,139', icon: Eye, sub: '+23% growth' },
                { title: 'Rating', val: '4.8', icon: Star, sub: '128 reviews' },
              ].map((stat, i) => (
                <Card key={i} className="border-none shadow-sm hover:shadow-md transition-shadow">
                  <CardHeader className="flex flex-row items-center justify-between pb-2">
                    <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
                    <stat.icon className="h-4 w-4 text-blue-500" />
                  </CardHeader>
                  <CardContent>
                    <div className="text-2xl font-bold">{stat.val}</div>
                    <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="border-none shadow-sm h-fit">
                <CardHeader>
                  <CardTitle className="text-lg">Monthly Performance</CardTitle>
                  <CardDescription>Booking trends over the last 6 months</CardDescription>
                </CardHeader>
                <CardContent>
                  <BarChart data={chartData} title="" />
                </CardContent>
              </Card>
              <Card className="border-none shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Profile Status</CardTitle>
                  <CardDescription>Keep your profile updated for better visibility</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6 pt-2">
                  {[
                    { label: 'Business Info', val: 80 },
                    { label: 'Media Gallery', val: 60 },
                    { label: 'Verification', val: 100 },
                  ].map((p, i) => (
                    <div key={i}>
                      <div className="flex justify-between text-sm mb-2 font-medium">
                        <span>{p.label}</span>
                        <span>{p.val}%</span>
                      </div>
                      <Progress value={p.val} className="h-2" />
                    </div>
                  ))}
                  <Button className="w-full mt-4 bg-gradient-to-r from-blue-600 to-indigo-600" variant="default">
                    Complete Profile
                  </Button>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="listings" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Your Listings</h2>
                <p className="text-sm text-muted-foreground">{listings.length} items managed</p>
              </div>
              <Button onClick={() => setShowNewListingModal(true)} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Add New Listing
              </Button>
            </div>
            {loadingListings ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : listings.length === 0 ? (
              <Card className="border-dashed border-2 bg-muted/20">
                <CardContent className="p-12 text-center">
                  <Plus className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-medium">No listings found</p>
                  <p className="text-muted-foreground text-sm">Create your first listing to start reaching customers.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.map((listing) => (
                  <Card key={listing.id} className={`overflow-hidden border-none shadow-sm hover:shadow-lg transition-all ${!listing.is_active ? 'opacity-75 grayscale-[0.2]' : ''}`}>
                    <div className="relative h-48 group">
                      {listing.images && listing.images[0] ? (
                        <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted">
                          <Plus className="h-8 w-8 text-muted-foreground opacity-20" />
                        </div>
                      )}
                      <div className="absolute top-3 right-3 flex gap-2">
                        <Badge className={`${listing.is_active ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-gray-500 hover:bg-gray-600'} text-white border-0 shadow-sm`}>
                          {listing.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <Badge variant="secondary" className="absolute top-3 left-3 capitalize backdrop-blur-sm bg-white/80 dark:bg-black/80">{listing.type}</Badge>
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-bold text-lg truncate leading-tight mb-1">{listing.title}</h3>
                      <div className="flex items-center text-xs text-muted-foreground mb-4">
                        <MapPin className="h-3 w-3 mr-1" />
                        {listing.location?.city}, {listing.location?.country}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-muted-foreground uppercase font-bold">Status Controls</span>
                          <button
                            onClick={() => handleToggleStatus(listing.id, !!listing.is_active)}
                            className={`flex items-center gap-2 mt-1 px-3 py-1 rounded-full text-xs font-bold transition-colors ${listing.is_active ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-orange-50 text-orange-600 hover:bg-orange-100'}`}
                          >
                            <div className={`h-1.5 w-1.5 rounded-full ${listing.is_active ? 'bg-emerald-500' : 'bg-orange-500'}`} />
                            {listing.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-black text-blue-600">{formatPrice(listing.price)}</p>
                          <p className="text-[10px] text-muted-foreground">
                            / {listing.price_unit === 'two_portion' ? 'two portions' : (listing.price_unit || 'night')}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-4">
                        <Button variant="outline" size="sm" className="rounded-lg h-9" onClick={() => handleOpenEditModal(listing)}>
                          <Edit className="h-3 w-3 mr-2" /> Edit
                        </Button>
                        <Button variant="outline" size="sm" className="rounded-lg h-9 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleDeleteListing(listing.id)}>
                          <Trash2 className="h-3 w-3 mr-2" /> Delete
                        </Button>
                      </div>
                      <div className="mt-2 text-center">
                        <Button variant="ghost" size="sm" className="w-full text-xs h-8" asChild>
                          <Link href={`/singleProduct/${listing.id}`}>
                            <Eye className="h-3 w-3 mr-1" /> View Listing
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="tours" className="space-y-6">
            <div className="flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-bold">Your Tours</h2>
                <p className="text-sm text-muted-foreground">{listings.filter(l => l.type === 'tour').length} tours managed</p>
              </div>
              <Button onClick={() => { setType('tour'); setPriceUnit('tour'); setShowNewListingModal(true); }} className="bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Add New Tour
              </Button>
            </div>
            {loadingListings ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : listings.filter(l => l.type === 'tour').length === 0 ? (
              <Card className="border-dashed border-2 bg-muted/20">
                <CardContent className="p-12 text-center">
                  <MapPin className="h-12 w-12 text-muted-foreground mx-auto mb-4 opacity-30" />
                  <p className="text-lg font-medium">No tours found</p>
                  <p className="text-muted-foreground text-sm">Create your first tour package to start booking passengers.</p>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {listings.filter(l => l.type === 'tour').map((listing) => (
                  <Card key={listing.id} className={`overflow-hidden border-none shadow-sm hover:shadow-lg transition-all ${!listing.is_active ? 'opacity-75 grayscale-[0.2]' : ''}`}>
                    <div className="relative h-48 group">
                      {listing.images && listing.images[0] ? (
                        <img src={listing.images[0]} alt={listing.title} className="w-full h-full object-cover transition-transform group-hover:scale-105" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center bg-muted">
                          <Plus className="h-8 w-8 text-muted-foreground opacity-20" />
                        </div>
                      )}
                      <div className="absolute top-3 right-3 flex gap-2">
                        <Badge className={`${listing.is_active ? 'bg-emerald-500 hover:bg-emerald-600' : 'bg-gray-500 hover:bg-gray-600'} text-white border-0 shadow-sm`}>
                          {listing.is_active ? 'Active' : 'Inactive'}
                        </Badge>
                      </div>
                      <Badge variant="secondary" className="absolute top-3 left-3 capitalize backdrop-blur-sm bg-white/80 dark:bg-black/80">Tour</Badge>
                    </div>
                    <CardContent className="p-5">
                      <h3 className="font-bold text-lg truncate leading-tight mb-1">{listing.title}</h3>
                      <div className="flex items-center text-xs text-muted-foreground mb-4">
                        <MapPin className="h-3 w-3 mr-1" />
                        {listing.location?.city}, {listing.location?.country}
                      </div>

                      <div className="flex items-center justify-between pt-4 border-t">
                        <div className="flex flex-col">
                          <span className="text-[10px] text-muted-foreground uppercase font-bold">Status Controls</span>
                          <button
                            onClick={() => handleToggleStatus(listing.id, !!listing.is_active)}
                            className={`flex items-center gap-2 mt-1 px-3 py-1 rounded-full text-xs font-bold transition-colors ${listing.is_active ? 'bg-emerald-50 text-emerald-600 hover:bg-emerald-100' : 'bg-orange-50 text-orange-600 hover:bg-orange-100'}`}
                          >
                            <div className={`h-1.5 w-1.5 rounded-full ${listing.is_active ? 'bg-emerald-500' : 'bg-orange-500'}`} />
                            {listing.is_active ? 'Deactivate' : 'Activate'}
                          </button>
                        </div>
                        <div className="text-right">
                          <p className="text-xl font-black text-blue-600">{formatPrice(listing.price)}</p>
                          <p className="text-[10px] text-muted-foreground">
                            / {listing.price_unit === 'two_portion' ? 'two portions' : (listing.price_unit || 'tour')}
                          </p>
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-2 mt-4">
                        <Button variant="outline" size="sm" className="rounded-lg h-9" onClick={() => handleOpenEditModal(listing)}>
                          <Edit className="h-3 w-3 mr-2" /> Edit
                        </Button>
                        <Button variant="outline" size="sm" className="rounded-lg h-9 text-red-600 hover:bg-red-50 hover:text-red-700" onClick={() => handleDeleteListing(listing.id)}>
                          <Trash2 className="h-3 w-3 mr-2" /> Delete
                        </Button>
                      </div>
                      <div className="mt-2 text-center">
                        <Button variant="ghost" size="sm" className="w-full text-xs h-8" asChild>
                          <Link href={`/singleProduct/${listing.id}`}>
                            <Eye className="h-3 w-3 mr-1" /> View Listing
                          </Link>
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="offers" className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-2xl font-bold">Offer Requests</h2>
              <Badge variant="secondary" className="text-xs font-bold py-1">
                {userRequests.filter((r: any) => r.status === 'pending').length} Action Required
              </Badge>
            </div>
            {loadingRequests ? (
              <div className="flex items-center justify-center py-12"><Loader2 className="h-8 w-8 animate-spin text-primary" /></div>
            ) : userRequests.length === 0 ? (
              <Card className="border-dashed border-2 py-12 text-center bg-muted/10">
                <MessageSquare className="h-10 w-10 text-muted-foreground mx-auto mb-3 opacity-20" />
                <p className="font-medium">No inquiries yet</p>
              </Card>
            ) : (
              <div className="grid gap-4">
                {userRequests.map((request: any) => (
                  <Card key={request.id} className="border-none shadow-sm hover:shadow-md transition-shadow">
                    <CardContent className="p-6">
                      <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
                        <div className="flex-1">
                          <div className="flex items-center gap-3 mb-4">
                            <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                              <AvatarFallback className="bg-blue-100 text-blue-700 font-bold">{request.user_name?.[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                              <h3 className="font-bold text-lg leading-tight">{request.title}</h3>
                              <p className="text-xs text-muted-foreground">Request from <span className="font-bold text-gray-900 dark:text-gray-100">{request.user_name}</span></p>
                            </div>
                          </div>
                          <div className="grid grid-cols-2 gap-4 text-xs">
                            <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50/50 dark:bg-blue-900/10">
                              <Calendar className="h-3.5 w-3.5 text-blue-500" />
                              <span>{format(new Date(request.requested_start), 'MMM dd')} - {format(new Date(request.requested_end), 'MMM dd, yyyy')}</span>
                            </div>
                            <div className="flex items-center gap-2 p-2 rounded-lg bg-emerald-50/50 dark:bg-emerald-900/10">
                              <Plus className="h-3.5 w-3.5 text-emerald-500" />
                              <span>{request.quantity} Guests</span>
                            </div>
                          </div>
                          {request.user_message && <p className="mt-4 text-sm text-muted-foreground leading-relaxed italic border-l-4 pl-3 bg-muted/30 py-2 rounded-r-lg">"{request.user_message}"</p>}
                        </div>

                        <div className="md:text-right flex flex-col justify-between h-full min-w-[140px]">
                          <div>
                            <p className="text-[10px] text-muted-foreground uppercase font-black mb-1">Base Price</p>
                            <p className="text-2xl font-black text-gray-900 dark:text-white mb-4">{formatPrice(request.price)}</p>
                          </div>

                          <div className="flex flex-col gap-2">
                            <Button variant="outline" size="sm" className="w-full text-xs h-8" onClick={() => window.open(`/singleProduct/${request.listing_id}`, '_blank')}>
                              <Eye className="h-3 w-3 mr-1" /> View Product
                            </Button>

                            <Button
                              size="sm"
                              className="bg-blue-600 hover:bg-blue-700 w-full h-8 text-xs flex items-center justify-center gap-1.5"
                              onClick={() => {
                                openChat(request.user_id, request.listing_id, request.user_name || 'Customer');
                              }}
                            >
                              <MessageCircle className="h-3 w-3" />
                              Chat with User
                            </Button>

                            {request.offer_status === null ? (
                              <Button onClick={() => handleOpenOfferModal(request)} className="bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/20 w-full">
                                <Plus className="h-4 w-4 mr-2" /> Create Offer
                              </Button>
                            ) : (
                              <div className="space-y-2 text-right">
                                <div className="flex justify-end gap-2">
                                  <Badge className={request.offer_status === 'accepted' ? 'bg-emerald-500' : request.offer_status === 'rejected' || request.offer_status === 'cancelled' ? 'bg-red-500' : 'bg-blue-500'}>
                                    {request.offer_status.toUpperCase()}
                                  </Badge>
                                </div>
                                {request.offered_price && <p className="font-bold text-lg">{formatPrice(request.offered_price)}</p>}

                                {request.offer_status === 'responded' && (
                                  <Button
                                    variant="ghost"
                                    size="sm"
                                    className="text-red-500 hover:text-red-700 hover:bg-red-50 h-6 text-xs w-full justify-end px-0"
                                    onClick={async () => {
                                      if (confirm("Cancel this offer?")) {
                                        try {
                                          await api.cancelOffer(request.offer_id);
                                          toast.success("Offer cancelled");
                                          fetchUserRequests();
                                        } catch (e) { toast.error("Failed to cancel offer"); }
                                      }
                                    }}
                                  >
                                    Cancel Offer
                                  </Button>
                                )}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          <TabsContent value="bookings" className="space-y-6">
            <Card className="border-none shadow-sm overflow-hidden">
              <CardHeader className="bg-white dark:bg-gray-900 border-b">
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-lg">Active Bookings</h3>
                  <Badge variant="outline" className="font-bold">{vendorBookings.length} Total</Badge>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                {loadingBookings ? (
                  <div className="py-20 text-center"><Loader2 className="h-10 w-10 animate-spin text-primary mx-auto" /></div>
                ) : vendorBookings.length === 0 ? (
                  <div className="py-20 text-center text-muted-foreground">
                    <Calendar className="h-12 w-12 mx-auto mb-3 opacity-20" />
                    <p>No confirmed bookings yet.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-sm">
                      <thead>
                        <tr className="border-b bg-muted/30 text-muted-foreground text-[10px] uppercase font-bold">
                          <th className="px-6 py-4 text-left">Guest / Item</th>
                          <th className="px-6 py-4 text-left">Duration</th>
                          <th className="px-6 py-4 text-left">Transaction</th>
                          <th className="px-6 py-4 text-right">Payment</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {vendorBookings.map(b => (
                          <tr key={b.id} className="hover:bg-muted/30 transition-colors">
                            <td className="px-6 py-5">
                              <div className="flex flex-col gap-1">
                                <p className="font-bold leading-tight">{b.user_name}</p>
                                <p className="text-xs text-muted-foreground truncate max-w-[150px]">{b.listing_title}</p>
                                <button onClick={() => window.open(`/singleProduct/${b.listing_id}`, '_blank')} className="text-[10px] text-blue-600 hover:underline text-left flex items-center gap-1">
                                  <ExternalLink className="h-3 w-3" /> View Product
                                </button>
                              </div>
                            </td>
                            <td className="px-6 py-5 whitespace-nowrap">
                              <p className="text-xs font-medium">{format(new Date(b.start_date), 'MMM dd')} - {format(new Date(b.end_date), 'dd, yyyy')}</p>
                              {b.status === 'cancelled' && <Badge variant="destructive" className="mt-1 text-[10px] py-0">CANCELLED</Badge>}
                              {b.status === 'appealed' && <Badge className="mt-1 text-[10px] py-0 bg-yellow-500">APPEALED</Badge>}
                            </td>
                            <td className="px-6 py-5">
                              <p className="font-black text-blue-600">{formatPrice(b.total_price)}</p>
                              <p className="text-[10px] text-muted-foreground uppercase">{b.payment_method}</p>
                            </td>
                            <td className="px-6 py-5 text-right">
                              <div className="flex flex-col items-end gap-2">
                                <Badge className={b.payment_status === 'paid' ? 'bg-emerald-500' : 'bg-orange-500'}>
                                  {b.payment_status.toUpperCase()}
                                </Badge>

                                <Button
                                  size="sm"
                                  className="bg-blue-600 hover:bg-blue-700 h-7 text-[10px] flex items-center gap-1"
                                  onClick={() => {
                                    openChat(b.user_id, b.listing_id, b.user_name || 'Customer');
                                  }}
                                >
                                  <MessageCircle className="h-3 w-3" />
                                  Chat with User
                                </Button>

                                {b.payment_status === 'unpaid' && b.payment_method === 'cash' && b.status !== 'cancelled' && (
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    className="h-6 text-[10px] border-emerald-200 text-emerald-600 hover:bg-emerald-50"
                                    onClick={async () => {
                                      if (confirm("Mark this cash payment as PAID?")) {
                                        try {
                                          await api.updateBookingPaymentStatus(b.id, 'paid');
                                          toast.success("Payment marked as PAID");
                                          fetchBookings();
                                        } catch (e) { toast.error("Failed to update status"); }
                                      }
                                    }}
                                  >
                                    Mark Paid
                                  </Button>
                                )}

                                {b.status !== 'cancelled' && (
                                  <Button
                                    size="sm"
                                    variant="ghost"
                                    className="h-6 text-[10px] text-red-500 hover:bg-red-50"
                                    onClick={async () => {
                                      if (confirm("Cancel this booking?")) {
                                        try {
                                          await api.cancelBooking(b.id);
                                          toast.success("Booking cancelled");
                                          fetchBookings();
                                        } catch (e) { toast.error("Failed to cancel"); }
                                      }
                                    }}
                                  >
                                    Cancel
                                  </Button>
                                )}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>



          <TabsContent value="staff" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="md:col-span-2 border-none shadow-sm">
                <CardHeader>
                  <CardTitle>Allocated Staff</CardTitle>
                  <CardDescription>Manage users who have access to this business.</CardDescription>
                </CardHeader>
                <CardContent>
                  {loadingStaff ? (
                    <div className="py-12 text-center"><Loader2 className="h-8 w-8 animate-spin mx-auto text-primary" /></div>
                  ) : businessStaff.length === 0 ? (
                    <div className="text-center py-12 text-muted-foreground bg-muted/20 rounded-xl">
                      <p>No staff members assigned yet.</p>
                    </div>
                  ) : (
                    <div className="space-y-4">
                      {businessStaff.map((staff) => (
                        <div key={staff.id} className="flex items-center justify-between p-4 bg-white dark:bg-gray-900 border rounded-xl hover:shadow-md transition-shadow">
                          <div className="flex items-center gap-4">
                            <Avatar>
                              <AvatarImage src={staff.avatar_url} />
                              <AvatarFallback>{staff.name?.[0]}</AvatarFallback>
                            </Avatar>
                            <div>
                              <p className="font-bold">{staff.name}</p>
                              <p className="text-sm text-muted-foreground">{staff.email}</p>
                            </div>
                          </div>
                          <Badge variant={staff.role === 'manager' ? 'default' : 'secondary'} className="capitalize">
                            {staff.role}
                          </Badge>
                        </div>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>

              <Card className="h-fit border-none shadow-sm">
                <CardHeader>
                  <CardTitle className="text-lg">Add New Staff</CardTitle>
                  <CardDescription>Invite a user by email.</CardDescription>
                </CardHeader>
                <CardContent>
                  <form onSubmit={handleAddStaff} className="space-y-4">
                    <div className="space-y-2">
                      <Label>Email Address</Label>
                      <Input required type="email" value={newStaffEmail} onChange={e => setNewStaffEmail(e.target.value)} placeholder="colleague@example.com" />
                    </div>
                    <div className="space-y-2">
                      <Label>Role</Label>
                      <select
                        className="w-full h-10 px-3 border rounded-md bg-transparent text-sm"
                        value={newStaffRole}
                        onChange={e => setNewStaffRole(e.target.value)}
                        disabled
                      >
                        <option value="manager">Staff Member</option>
                      </select>
                      <p className="text-[10px] text-muted-foreground">Staff members can manage listings, bookings, and messages.</p>
                    </div>
                    <Button type="submit" className="w-full bg-blue-600 hover:bg-blue-700">Add Staff Member</Button>
                  </form>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="messages" className="bg-white dark:bg-gray-950 rounded-2xl border shadow-lg overflow-hidden h-[650px]">
            <div className="flex h-full">
              <div className="w-full md:w-80 border-r flex flex-col bg-slate-50/30">
                <div className="p-5 border-b bg-white dark:bg-gray-900">
                  <h3 className="font-bold text-lg">Inquiries</h3>
                  <div className="flex gap-2 mt-2">
                    <Badge variant="secondary" className="text-[10px] py-0 px-2">{vendorChats.length} Conversations</Badge>
                  </div>
                </div>
                <div className="flex-1 overflow-y-auto">
                  {loadingChats ? (
                    <div className="py-12 text-center"><Loader2 className="h-6 w-6 animate-spin mx-auto text-muted-foreground" /></div>
                  ) : vendorChats.length > 0 ? (
                    <div className="divide-y dark:divide-gray-800">
                      {vendorChats.map(chat => (
                        <div
                          key={chat.id}
                          onClick={() => setSelectedChat(chat)}
                          className={`p-4 flex items-center gap-3 cursor-pointer relative group transition-all ${selectedChat?.id === chat.id ? 'bg-blue-50 dark:bg-blue-900/20 border-l-4 border-blue-600' : 'hover:bg-muted/50'}`}
                        >
                          <Avatar className="h-10 w-10 border shadow-sm shrink-0">
                            <AvatarImage src={chat.user_image} />
                            <AvatarFallback className="font-bold">{chat.user_name?.[0]}</AvatarFallback>
                          </Avatar>
                          <div className="flex-1 min-w-0 pr-4">
                            <h4 className="font-bold text-sm truncate">{chat.user_name}</h4>
                            <p className="text-[10px] text-muted-foreground truncate uppercase font-medium">{chat.listing_title}</p>
                          </div>
                          <button
                            onClick={(e) => handleDeleteChat(chat.id, e)}
                            className="absolute right-3 opacity-0 group-hover:opacity-100 p-1.5 hover:text-red-600 hover:bg-red-50 rounded-full transition-all"
                            disabled={deletingChat === chat.id}
                          >
                            {deletingChat === chat.id ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Trash2 className="h-3.5 w-3.5" />}
                          </button>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-20 text-center opacity-40"><MessageSquare className="h-8 w-8 mx-auto mb-2" /><p className="text-xs">No active chats</p></div>
                  )}
                </div>
              </div>
              <div className="flex-1 flex flex-col bg-white dark:bg-gray-950 min-w-0">
                {selectedChat ? (
                  <div className="flex flex-col h-full min-h-0">
                    <div className="p-4 border-b flex items-center justify-between bg-white dark:bg-gray-900 shrink-0">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10 border-2 border-white shadow-sm">
                          <AvatarImage src={selectedChat.user_image} />
                          <AvatarFallback>{selectedChat.user_name?.[0]}</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-bold text-sm">{selectedChat.user_name}</h3>
                          <p className="text-[10px] text-muted-foreground uppercase">{selectedChat.listing_title}</p>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="text-xs h-7 px-2" asChild>
                        <Link href={`/singleProduct/${selectedChat.listing_id}`}>Listing Details</Link>
                      </Button>
                    </div>
                    <div className="flex-1 overflow-hidden relative min-h-0"><ChatView chatId={selectedChat.id} recipientName={selectedChat.user_name} recipientImage={selectedChat.user_image} /></div>
                  </div>
                ) : (
                  <div className="flex-1 flex flex-col items-center justify-center text-center p-8"><div className="w-16 h-16 rounded-full bg-blue-50 dark:bg-blue-900/20 flex items-center justify-center mb-6"><MessageCircle className="h-8 w-8 text-blue-600 opacity-30" /></div><h3 className="font-bold text-lg">Client Messenger</h3><p className="text-xs text-muted-foreground max-w-[240px] mt-2 leading-relaxed">Select a guest inquiry to begin coordination and booking discussions.</p></div>
                )}
              </div>
            </div>
          </TabsContent>

          <TabsContent value="payouts" className="py-12 text-center bg-white dark:bg-gray-900 rounded-2xl border border-dashed"><Banknote className="h-10 w-10 mx-auto text-muted-foreground mb-4 opacity-20" /><p className="font-bold">Finances Coming Soon</p></TabsContent>
          <TabsContent value="settings" className="space-y-6">
            <Card className="border shadow-sm">
              <CardHeader>
                <CardTitle>Business Settings</CardTitle>
                <CardDescription>Manage your business configuration and danger zone.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="border border-red-200 bg-red-50 dark:bg-red-900/10 rounded-xl p-6">
                  <h3 className="text-red-600 font-bold flex items-center gap-2">
                    <TrendingUp className="h-5 w-5 rotate-180" /> Danger Zone
                  </h3>
                  <p className="text-sm text-red-600/80 mt-1">
                    Deleting your business will hide it from the platform and archive all associated data.
                  </p>
                  <div className="mt-4 flex justify-end">
                    <Button variant="destructive" onClick={async () => {
                      if (confirm("Are you sure you want to delete this business? This action cannot be easily undone.")) {
                        try {
                          await api.deleteBusiness(selectedBusiness.id);
                          toast.success("Business deleted");
                          setSelectedBusiness(null);
                          // clear param and refresh
                          router.push('/vendordashboard');
                          fetchBusinesses();
                        } catch (e: any) {
                          toast.error("Failed to delete business");
                        }
                      }
                    }}>
                      Delete Business
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div >

      <Dialog open={showNewListingModal} onOpenChange={setShowNewListingModal}>
        <DialogContent className="max-w-2xl rounded-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-2xl font-bold">New Property Listing</DialogTitle><DialogDescription>Detail your vehicle, hotel, or activity for travelers.</DialogDescription></DialogHeader>
          <form onSubmit={handleCreateListing} className="space-y-5 mt-4">
            {error && <p className="text-xs font-bold text-red-500 bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}

            {/* Property Title - Always visible */}
            <div className="space-y-2">
              <Label className="text-xs font-bold uppercase tracking-wider">Property Title</Label>
              <Input value={title} onChange={e => setTitle(e.target.value)} required placeholder="Scenic Ella Railway Tour" />
            </div>

            {/* Category and Subcategory - Hidden for Tours */}
            {type !== 'tour' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Category</Label>
                    <select
                      value={categoryId}
                      onChange={e => handleDashboardCategoryChange(e.target.value)}
                      className="w-full h-10 px-3 bg-white dark:bg-gray-900 border-2 rounded-xl text-sm font-medium focus:border-blue-500 transition-all outline-none"
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.filter(c => !c.parent_id).map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Sub-category (Optional)</Label>
                    <select
                      value={subcategoryId}
                      onChange={e => setSubcategoryId(e.target.value)}
                      className="w-full h-10 px-3 bg-white dark:bg-gray-900 border-2 rounded-xl text-sm font-medium focus:border-blue-500 transition-all outline-none"
                      disabled={dashboardSubCategories.length === 0}
                    >
                      <option value="">{dashboardSubCategories.length === 0 ? "No sub-categories" : "Select Sub-category"}</option>
                      {dashboardSubCategories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="hidden"></div>
                </div>
              </>
            )}

            {/* Tour Specific Fields for Create Modal */}
            {type === 'tour' && (
              <div className="space-y-4 border p-4 rounded-xl bg-muted/20">
                <h3 className="font-semibold text-sm">Tour Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Start Location</Label>
                    <Input value={tourStartLocation} onChange={e => setTourStartLocation(e.target.value)} placeholder="e.g. Hotel Pickup" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">End Location</Label>
                    <Input value={tourEndLocation} onChange={e => setTourEndLocation(e.target.value)} placeholder="e.g. Beach Dropoff" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Start Date & Time</Label>
                    <Input type="datetime-local" value={tourStartDate} onChange={e => setTourStartDate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">End Date & Time</Label>
                    <Input type="datetime-local" value={tourEndDate} onChange={e => setTourEndDate(e.target.value)} />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Total Seat Capacity</Label>
                    <Input type="number" min="1" value={tourCapacity} onChange={e => setTourCapacity(parseInt(e.target.value))} />
                  </div>
                </div>
              </div>
            )}
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider">Base Price</Label><Input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} required /></div>
              {/* Price Unit - Hidden for Tours (defaults to 'person') */}
              {type !== 'tour' && (
                <div className="space-y-2">
                  <Label className="text-xs font-bold uppercase tracking-wider">Unit</Label>
                  <select
                    value={priceUnit}
                    onChange={e => setPriceUnit(e.target.value)}
                    className="w-full h-10 px-3 bg-white dark:bg-gray-900 border-2 rounded-xl text-sm font-medium focus:border-blue-500 transition-all outline-none"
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
              )}
              <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider">Currency</Label><Input value={currency} onChange={e => setCurrency(e.target.value)} /></div>
              {/* Amenities - Hidden for Tours */}
              {type !== 'tour' && (
                <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider">Amenities</Label><Input value={amenities} onChange={e => setAmenities(e.target.value)} placeholder="WiFi, AC, Bed..." /></div>
              )}
            </div>
            <div className="p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100 flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-blue-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-map-pin"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg>
              </div>
              <p className="text-[10px] md:text-xs font-medium text-blue-700 leading-tight">
                Location data (Address, City) will be automatically pulled from your business profile: <span className="font-bold">{selectedBusiness?.name}</span>.
              </p>
            </div>
            <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider">Photos (max 5)</Label><Input type="file" multiple accept="image/*" onChange={e => setImageFiles(Array.from(e.target.files || []).slice(0, 5))} /></div>
            <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider">Description</Label><Textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Highlights, service details, specialities..." /></div>
            <div className="flex justify-end gap-3 pt-4"><Button type="button" variant="outline" onClick={() => setShowNewListingModal(false)} className="rounded-xl px-8">Cancel</Button><Button type="submit" disabled={submitting} className="rounded-xl px-10 bg-blue-600 hover:bg-blue-700">{submitting ? "Publishing..." : "Submit Listing"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showEditModal} onOpenChange={setShowEditModal}>
        <DialogContent className="max-w-2xl rounded-3xl max-h-[85vh] overflow-y-auto">
          <DialogHeader><DialogTitle className="text-2xl font-bold">Edit Property Listing</DialogTitle><DialogDescription>Update your vehicle, hotel, or activity details for travelers.</DialogDescription></DialogHeader>
          <form onSubmit={handleUpdateListing} className="space-y-5 mt-4">
            {error && <p className="text-xs font-bold text-red-500 bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>}

            {/* Category and Subcategory - Hidden for Tours */}
            {type !== 'tour' && (
              <>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Category</Label>
                    <select
                      value={categoryId}
                      onChange={e => handleDashboardCategoryChange(e.target.value)}
                      className="w-full h-10 px-3 bg-white dark:bg-gray-900 border-2 rounded-xl text-sm font-medium focus:border-blue-500 transition-all outline-none"
                      required
                    >
                      <option value="">Select Category</option>
                      {categories.filter(c => !c.parent_id).map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Sub-category (Optional)</Label>
                    <select
                      value={subcategoryId}
                      onChange={e => setSubcategoryId(e.target.value)}
                      className="w-full h-10 px-3 bg-white dark:bg-gray-900 border-2 rounded-xl text-sm font-medium focus:border-blue-500 transition-all outline-none"
                      disabled={dashboardSubCategories.length === 0}
                    >
                      <option value="">{dashboardSubCategories.length === 0 ? "No sub-categories" : "Select Sub-category"}</option>
                      {dashboardSubCategories.map(cat => (
                        <option key={cat.id} value={cat.id}>{cat.icon} {cat.name}</option>
                      ))}
                    </select>
                  </div>
                  <div className="hidden"></div>
                </div>
              </>
            )}

            {/* Tour Specific Fields for Edit Modal */}
            {type === 'tour' && (
              <div className="space-y-4 border p-4 rounded-xl bg-muted/20">
                <h3 className="font-semibold text-sm">Tour Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Start Location</Label>
                    <Input value={tourStartLocation} onChange={e => setTourStartLocation(e.target.value)} placeholder="e.g. Hotel Pickup" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">End Location</Label>
                    <Input value={tourEndLocation} onChange={e => setTourEndLocation(e.target.value)} placeholder="e.g. Beach Dropoff" />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Start Date & Time</Label>
                    <Input type="datetime-local" value={tourStartDate} onChange={e => setTourStartDate(e.target.value)} />
                  </div>
                  <div className="space-y-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">End Date & Time</Label>
                    <Input type="datetime-local" value={tourEndDate} onChange={e => setTourEndDate(e.target.value)} />
                  </div>
                  <div className="space-y-2 col-span-2">
                    <Label className="text-xs font-bold uppercase tracking-wider">Total Seat Capacity</Label>
                    <Input type="number" min="1" value={tourCapacity} onChange={e => setTourCapacity(parseInt(e.target.value))} />
                  </div>
                </div>
              </div>
            )}

            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider">Base Price</Label><Input type="number" value={price} onChange={e => setPrice(Number(e.target.value))} required /></div>
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Unit</Label>
                <select
                  value={priceUnit}
                  onChange={e => setPriceUnit(e.target.value)}
                  className="w-full h-10 px-3 bg-white dark:bg-gray-900 border-2 rounded-xl text-sm font-medium focus:border-blue-500 transition-all outline-none"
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
              <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider">Currency</Label><Input value={currency} onChange={e => setCurrency(e.target.value)} /></div>
              {/* Amenities - Hidden for Tours */}
              {type !== 'tour' && (
                <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider">Amenities</Label><Input value={amenities} onChange={e => setAmenities(e.target.value)} placeholder="WiFi, AC, Bed..." /></div>
              )}
            </div>

            <div className="p-3 bg-blue-50/50 dark:bg-blue-900/10 rounded-xl border border-blue-100 flex items-center gap-3">
              <div className="h-8 w-8 rounded-full bg-blue-100 flex items-center justify-center shrink-0 text-blue-600">
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="lucide lucide-map-pin"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0" /><circle cx="12" cy="10" r="3" /></svg>
              </div>
              <p className="text-[10px] md:text-xs font-medium text-blue-700 leading-tight">
                Location data (Address, City) will be automatically pulled from your business profile: <span className="font-bold">{selectedBusiness?.name}</span>.
              </p>
            </div>

            {/* Existing Images Preview */}
            {editingListing?.images?.length > 0 && (
              <div className="space-y-2">
                <Label className="text-xs font-bold uppercase tracking-wider">Current Photos</Label>
                <div className="flex gap-2 overflow-x-auto py-2">
                  {editingListing.images.map((img: string, idx: number) => (
                    <div key={idx} className="relative w-20 h-20 shrink-0">
                      <img src={img} alt="Current" className="w-full h-full object-cover rounded-lg border" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider">Add New Photos (max 5)</Label><Input type="file" multiple accept="image/*" onChange={e => setImageFiles(Array.from(e.target.files || []).slice(0, 5))} /></div>

            <div className="space-y-2"><Label className="text-xs font-bold uppercase tracking-wider">Description</Label><Textarea value={description} onChange={e => setDescription(e.target.value)} rows={3} placeholder="Highlights, service details, specialities..." /></div>

            <div className="flex justify-end gap-3 pt-4"><Button type="button" variant="outline" onClick={() => setShowEditModal(false)} className="rounded-xl px-8">Cancel</Button><Button type="submit" disabled={submitting} className="rounded-xl px-10 bg-blue-600 hover:bg-blue-700">{submitting ? "Updating..." : "Save Changes"}</Button></div>
          </form>
        </DialogContent>
      </Dialog>

      <Dialog open={showOfferModal} onOpenChange={setShowOfferModal}>
        <DialogContent className="max-w-md rounded-3xl">
          <DialogHeader><DialogTitle className="text-xl font-bold">Submit Personalized Offer</DialogTitle><DialogDescription>Set a special price and message for {selectedRequest?.user_name}.</DialogDescription></DialogHeader>
          <form onSubmit={handleSendOffer} className="space-y-5 mt-4">
            <div className="p-4 bg-blue-50/50 dark:bg-blue-900/10 rounded-2xl border border-blue-100 flex gap-4">
              <div className="flex-1"><p className="text-xs font-black uppercase text-blue-600 mb-1">Standard Rate</p><p className="font-bold text-lg">{formatPrice(selectedRequest?.price || 0)}</p></div>
              <div className="flex-1 border-l pl-4"><p className="text-xs font-black uppercase text-blue-600 mb-1">Guests</p><p className="font-bold text-lg">{selectedRequest?.quantity}</p></div>
            </div>
            <div className="space-y-2"><Label className="text-xs font-black uppercase tracking-widest">Special Rate ({selectedRequest?.currency || 'LKR'})</Label><Input type="number" value={offeredPrice} onChange={e => setOfferedPrice(Number(e.target.value))} required className="h-12 text-lg font-bold border-2" /></div>
            <div className="space-y-2"><Label className="text-xs font-black uppercase tracking-widest">Private Message</Label><Textarea value={offerMessage} onChange={e => setOfferMessage(e.target.value)} rows={3} placeholder="Add a personal touch..." className="border-2 rounded-2xl" /></div>
            <div className="flex justify-end gap-3 pt-2"><Button type="button" variant="ghost" onClick={() => setShowOfferModal(false)} className="rounded-xl">Discard</Button><Button type="submit" disabled={submitting} className="rounded-xl px-8 bg-blue-600 shadow-lg shadow-blue-200">Send Offer</Button></div>
          </form>
        </DialogContent>
      </Dialog>
    </div >
  )
}
