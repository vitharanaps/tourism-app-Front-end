"use client";
import React, { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { formatPrice } from "@/lib/utils";
import { format } from "date-fns";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  MapPin,
  Calendar,
  Users,
  Navigation,
  DollarSign,
  Clock,
  MessageCircle,
  Loader2,
  Lightbulb,
  ArrowLeft,
  TrendingUp,
  Award,
  Eye,
  Edit,
  Layers,
  User,
  CheckCircle2,
  Globe,
  ShieldCheck,
  Star,
} from "lucide-react";
import Link from "next/link";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useSocket } from "@/contexts/SocketContext";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { motion } from "framer-motion";
import { BookingStepper } from "@/components/common/BookingStepper";


export default function TourRequestDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const { openChat } = useSocket();
  const requestId = params.id as string;

  const [request, setRequest] = useState<any>(null);
  const [bids, setBids] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submittingBid, setSubmittingBid] = useState(false);
  const [showBidModal, setShowBidModal] = useState(false);

  // Bid form state
  const [bidAmount, setBidAmount] = useState("");
  const bidCurrency = "USD";
  const [shortNote, setShortNote] = useState("");
  const [detailedProposal, setDetailedProposal] = useState("");
  const [selectedBusinessId, setSelectedBusinessId] = useState<number | null>(null);
  const [userBusinesses, setUserBusinesses] = useState<any[]>([]);
  const [loadingBusinesses, setLoadingBusinesses] = useState(false);

  useEffect(() => {
    if (requestId) {
      fetchRequestDetails();
    }
  }, [requestId]);

  // Fetch user's businesses when modal opens
  useEffect(() => {
    if (showBidModal && user) {
      fetchUserBusinesses();
    }
  }, [showBidModal, user]);

  const fetchUserBusinesses = async () => {
    if (!user) return;

    setLoadingBusinesses(true);
    try {
      if (user.role === 'businessOwner' || user.role === 'manager') {
        const businesses = await api.getMyBusinesses();
        setUserBusinesses(Array.isArray(businesses) ? businesses : []);
        if (businesses.length === 1) {
          setSelectedBusinessId(businesses[0].id);
        }
      }
    } catch (error: any) {
      console.error("Failed to fetch businesses:", error);
    } finally {
      setLoadingBusinesses(false);
    }
  };

  const fetchRequestDetails = async () => {
    setLoading(true);
    try {
      const response = await api.getTourRequestById(requestId);
      setRequest(response.request);
      setBids(response.bids || []);
    } catch (error: any) {
      console.error("Failed to fetch tour request:", error);
      toast.error(error?.message || "Failed to load tour request");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmitBid = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("Please sign in to submit a bid");
      router.push("/sign-in");
      return;
    }

    if (!bidAmount || !shortNote) {
      toast.error("Please fill in bid amount and short note");
      return;
    }

    if (user.role === 'businessOwner' && userBusinesses.length > 1 && !selectedBusinessId) {
      toast.error("Please select a business");
      return;
    }

    setSubmittingBid(true);
    try {
      await api.createBid(requestId, {
        business_id: selectedBusinessId || undefined,
        bid_amount: parseFloat(bidAmount),
        currency: bidCurrency,
        short_note: shortNote,
        detailed_proposal: detailedProposal || undefined,
      });

      toast.success("Bid submitted successfully!");
      setShowBidModal(false);
      setBidAmount("");
      setShortNote("");
      setDetailedProposal("");
      setSelectedBusinessId(null);
      fetchRequestDetails();
    } catch (error: any) {
      toast.error(error?.message || "Failed to submit bid");
    } finally {
      setSubmittingBid(false);
    }
  };

  const isOwner = user && request && String(user.id) === String(request.user_id);
  const hasSubmittedProposal = user && bids.some((bid: any) => String(bid.vendor_id) === String(user.id));

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-blue-600" />
      </div>
    );
  }

  if (!request) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center p-4">
        <Card className="max-w-md w-full text-center py-12">
          <Navigation className="h-16 w-16 text-muted-foreground/20 mx-auto mb-4" />
          <h2 className="text-2xl font-bold mb-2">Idea Not Found</h2>
          <Button onClick={() => router.push("/explore-requests")} className="mt-4">Back to Guest Ideas</Button>
        </Card>
      </div>
    );
  }

  const itinerary = Array.isArray(request.itinerary) ? request.itinerary : [];

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-gray-950 py-10">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Navigation Breadcrumbs / Back */}
        <div className="flex items-center justify-between mb-6">
          <Button
            variant="ghost"
            onClick={() => router.back()}
            className="text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-full"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Ideas
          </Button>
          
          {isOwner && (
            <Link href={`/edit-request/${requestId}`}>
              <Button className="bg-white hover:bg-gray-50 text-blue-600 border border-blue-200 shadow-sm rounded-xl px-4 py-2 text-sm font-semibold flex items-center gap-2">
                <Edit className="h-4 w-4" />
                Refine Your Idea
              </Button>
            </Link>
          )}
        </div>

        {/* Main Content Box (Upwork Card Style) */}
        <div className="bg-white dark:bg-gray-900 border border-slate-200 dark:border-slate-800 rounded-3xl overflow-hidden shadow-sm animate-fade-in">
          
          {/* Main Content Split Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 dark:divide-slate-800">
            
            {/* Left 2/3 Column: Content */}
            <div className="lg:col-span-2 p-6 md:p-8 space-y-8">
              
              {/* Category & Status Badges */}
              <div className="flex flex-wrap items-center gap-2">
                {request.category_name && (
                  <Badge variant="secondary" className="bg-blue-50 text-blue-700 dark:bg-blue-900/20 dark:text-blue-400 border-none font-semibold">
                    <Layers className="h-3 w-3 mr-1" />
                    {request.category_name}
                  </Badge>
                )}
                <Badge className={`py-0.5 px-2.5 font-bold ${request.status === 'open' ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-400' : 'bg-slate-100 text-slate-800 dark:bg-slate-800 dark:text-slate-300'}`}>
                  {request.status.toUpperCase()}
                </Badge>
              </div>

              {/* Title */}
              <h1 className="text-2xl md:text-3xl font-bold text-slate-900 dark:text-white leading-tight">
                {request.title}
              </h1>

              {/* Sub-info */}
              <div className="text-sm text-slate-500 flex flex-wrap items-center gap-4">
                <span>Posted {format(new Date(request.created_at), "MMM dd, yyyy")}</span>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <MapPin className="h-3.5 w-3.5 text-slate-400" />
                  {request.start_location}
                </span>
              </div>

              {(() => {
                const steps = [
                  { label: "Idea Created", description: "Request published", icon: Lightbulb },
                  { label: "Bids Received", description: `${bids.length} bid(s)`, icon: Award },
                  { label: "Bid Selected", description: "Waiting for confirm", icon: CheckCircle2 },
                  { label: "Confirmed", description: "Tour is set", icon: DollarSign }
                ];
                let currentStep = 0;
                if (request.status === "open") {
                  if (bids.length > 0) {
                    currentStep = 1;
                  } else {
                    currentStep = 0;
                  }
                } else if (request.status === "in_progress") {
                  currentStep = 2;
                } else if (request.status === "closed" || request.status === "completed") {
                  currentStep = 3;
                }
                return (
                  <div className="bg-slate-50/50 dark:bg-slate-900/30 p-4 rounded-xl border border-slate-100 dark:border-slate-800 my-4">
                    <BookingStepper steps={steps} currentStep={currentStep} />
                  </div>
                );
              })()}

              <hr className="border-slate-200 dark:border-slate-800" />

              {/* Upwork-style Horizontal Specifications Grid */}
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-6 py-2">
                
                {/* Spec 1: Start point */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    Start Point
                  </div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">{request.start_location}</p>
                </div>

                {/* Spec 2: Looking date */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <Calendar className="h-4 w-4 text-slate-400" />
                    Looking Date
                  </div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">
                    {format(new Date(request.start_date), "MMM dd, yyyy")}
                  </p>
                </div>

                {/* Spec 3: Group size */}
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5 text-slate-500 text-xs font-semibold uppercase tracking-wider">
                    <Users className="h-4 w-4 text-slate-400" />
                    Group Size
                  </div>
                  <p className="font-bold text-slate-800 dark:text-slate-200">{request.number_of_people} People</p>
                </div>

              </div>

              <hr className="border-slate-200 dark:border-slate-800" />

              {/* Idea Concept (Description) */}
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Lightbulb className="h-5 w-5 text-amber-500" />
                  Idea Concept
                </h2>
                <div
                  className="prose prose-slate dark:prose-invert max-w-none text-slate-600 dark:text-slate-400 leading-relaxed text-sm md:text-base"
                  dangerouslySetInnerHTML={{ __html: request.description }}
                />

                {request.special_requirements && (
                  <div className="mt-4 p-4 bg-amber-50/50 dark:bg-amber-950/10 rounded-2xl border border-amber-100 dark:border-amber-900/20">
                    <div className="text-amber-700 dark:text-amber-400 font-bold uppercase text-xs tracking-wider mb-1">
                      Special Requirements
                    </div>
                    <p className="text-amber-900 dark:text-amber-200 text-sm font-medium">{request.special_requirements}</p>
                  </div>
                )}
              </div>

              {/* Sample Itinerary */}
              {itinerary.length > 0 && (
                <>
                  <hr className="border-slate-200 dark:border-slate-800" />
                  <div className="space-y-6">
                    <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                      <Navigation className="h-5 w-5 text-blue-600" />
                      Sample Itinerary
                    </h2>
                    <div className="space-y-4">
                      {itinerary.map((item: any, index: number) => (
                        <div key={index} className="flex gap-4 items-start relative pb-6 last:pb-0">
                          {index < itinerary.length - 1 && (
                            <div className="absolute left-4 top-8 bottom-0 w-0.5 bg-slate-100 dark:bg-slate-800" />
                          )}
                          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-50 dark:bg-blue-900/20 text-blue-600 flex items-center justify-center font-semibold text-sm border-2 border-white dark:border-gray-900 z-10">
                            {index + 1}
                          </div>
                          <div className="flex-1 bg-slate-50/60 dark:bg-slate-800/40 p-4 rounded-xl border border-slate-100 dark:border-slate-800/60">
                            <h3 className="font-bold text-slate-800 dark:text-slate-200 text-base">{item.location}</h3>
                            <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1 mb-2">
                              <Clock className="h-3.5 w-3.5" />
                              {item.days} Day{item.days !== 1 ? 's' : ''}
                            </div>
                            {item.notes && <p className="text-slate-600 dark:text-slate-400 text-sm leading-relaxed">{item.notes}</p>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              )}

              <hr className="border-slate-200 dark:border-slate-800" />

              {/* Upwork-style "Activity on this Idea" Section */}
              <div className="space-y-4">
                <h2 className="text-lg font-bold text-slate-900 dark:text-white">Activity on this Idea</h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-sm">
                  <div className="space-y-0.5">
                    <p className="text-slate-400 text-xs uppercase font-semibold tracking-wider">Proposals</p>
                    <p className="font-bold text-slate-800 dark:text-slate-200">{request.bid_count || 0}</p>
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-slate-400 text-xs uppercase font-semibold tracking-wider">Views</p>
                    <p className="font-bold text-slate-800 dark:text-slate-200">{request.views_count || 0}</p>
                  </div>
                  {request.last_bid_time && (
                    <div className="space-y-0.5">
                      <p className="text-slate-400 text-xs uppercase font-semibold tracking-wider">Last Proposal</p>
                      <p className="font-bold text-slate-800 dark:text-slate-200">
                        {format(new Date(request.last_bid_time), "MMM dd, yyyy")}
                      </p>
                    </div>
                  )}
                </div>
              </div>

            </div>

            {/* Right 1/3 Column: Sidebar Actions & Guest Details */}
            <div className="p-6 md:p-8 space-y-8">
              
              {/* Sidebar Action Buttons */}
              <div className="space-y-3">
                {!isOwner && user && user.role !== 'user' && request.status === 'open' && (
                  <>
                    {hasSubmittedProposal ? (
                      <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 border border-emerald-100 dark:border-emerald-900/30 rounded-2xl text-center">
                        <CheckCircle2 className="h-8 w-8 text-emerald-600 dark:text-emerald-400 mx-auto mb-2" />
                        <p className="font-bold text-emerald-800 dark:text-emerald-300 text-sm">Proposal Submitted</p>
                        <p className="text-xs text-emerald-600 dark:text-emerald-400/80 mt-1">
                          You have already submitted a proposal for this guest idea.
                        </p>
                      </div>
                    ) : (
                      <Button
                        onClick={() => setShowBidModal(true)}
                        className="w-full h-12 bg-blue-600 hover:bg-blue-700 text-sm font-semibold rounded-xl shadow-sm text-white"
                      >
                        <TrendingUp className="h-4 w-4 mr-2" />
                        Submit Proposal
                      </Button>
                    )}

                    <Button
                      variant="outline"
                      className="w-full h-12 rounded-xl text-sm font-semibold border border-slate-200 hover:bg-slate-50 dark:border-slate-800 dark:hover:bg-slate-800/50"
                      onClick={async () => {
                        try {
                          await api.initChat(String(request.user_id), null, requestId);
                          await openChat(String(request.user_id), null, request.user_name || "Guest", request.user_avatar);
                        } catch (error: any) {
                          toast.error(error?.message || "Failed to start chat");
                        }
                      }}
                    >
                      <MessageCircle className="h-4 w-4 mr-2" />
                      Chat with Guest
                    </Button>
                  </>
                )}

                {!user && (
                  <div className="text-center p-4 bg-slate-50 dark:bg-slate-800/40 rounded-2xl border border-slate-100 dark:border-slate-800">
                    <p className="text-xs text-slate-500 mb-3">You must be logged in as a vendor to collaborate on this idea.</p>
                    <Link href="/sign-in" className="w-full">
                      <Button className="w-full h-11 bg-blue-600 text-sm font-semibold rounded-xl text-white">Sign In to Respond</Button>
                    </Link>
                  </div>
                )}

                {isOwner && (
                  <Link href="/userBooking?tab=my-requests" className="w-full">
                    <Button variant="outline" className="w-full h-12 rounded-xl font-semibold border border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800">
                      View Submitted Bids
                    </Button>
                  </Link>
                )}
              </div>

              <hr className="border-slate-200 dark:border-slate-800" />

              {/* About the Guest Card */}
              <div className="space-y-4">
                <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400">About the Guest</h3>
                
                <div className="space-y-4">
                  {/* Guest User Profile */}
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden flex items-center justify-center font-bold text-slate-500 border border-slate-200 dark:border-slate-700">
                      {request.user_avatar ? (
                        <img src={request.user_avatar} alt={request.user_name} className="w-full h-full object-cover animate-fade-in" />
                      ) : (
                        <User className="h-5 w-5" />
                      )}
                    </div>
                    <div>
                      <p className="font-semibold text-slate-900 dark:text-white text-sm">{request.user_name || 'Guest User'}</p>
                      <div className="flex items-center gap-1 text-xs text-amber-500 mt-0.5">
                        <Star className="h-3 w-3 fill-current" />
                        <span className="font-semibold">4.9</span>
                        <span className="text-slate-400">(2 reviews)</span>
                      </div>
                    </div>
                  </div>

                  {/* Payment Verification / Trust badge */}
                  <div className="flex items-center gap-1.5 text-xs text-emerald-600 dark:text-emerald-400 font-semibold">
                    <ShieldCheck className="h-4 w-4 text-emerald-500" />
                    Payment Method Verified
                  </div>

                  {/* Location & Details */}
                  <div className="space-y-2.5 pt-1.5 text-xs text-slate-500">
                    <div className="flex items-center gap-2">
                      <Globe className="h-3.5 w-3.5 text-slate-400" />
                      <span>Sri Lanka</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock className="h-3.5 w-3.5 text-slate-400" />
                      <span>Member since 2026</span>
                    </div>
                  </div>

                </div>
              </div>

            </div>

          </div>
        </div>

      </div>

      {/* Modernized Bid Modal */}
      <Dialog open={showBidModal} onOpenChange={setShowBidModal}>
        <DialogContent className="max-w-xl rounded-3xl p-6 md:p-8 border-none shadow-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader className="mb-6 text-left sm:text-left">
            <DialogTitle className="text-3xl font-black flex items-center gap-4 leading-tight">
              <div className="bg-blue-50 dark:bg-blue-900/20 p-2.5 rounded-2xl shrink-0">
                <TrendingUp className="h-7 w-7 text-blue-600" />
              </div>
              Your Proposal
            </DialogTitle>
            <DialogDescription className="text-lg mt-2 text-gray-600 dark:text-gray-400">
              Deliver a world-class proposal for this guest idea.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmitBid} className="space-y-6">
            {user?.role === 'businessOwner' && userBusinesses.length > 1 && (
              <div className="space-y-2">
                <Label className="font-bold uppercase text-xs tracking-widest text-gray-500">Respond As</Label>
                <Select value={selectedBusinessId?.toString()} onValueChange={(v) => setSelectedBusinessId(parseInt(v))}>
                  <SelectTrigger className="h-12 rounded-xl">
                    <SelectValue placeholder="Select business" />
                  </SelectTrigger>
                  <SelectContent>
                    {userBusinesses.map(b => (
                      <SelectItem key={b.id} value={b.id.toString()}>{b.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <Label className="font-bold uppercase text-xs tracking-widest text-gray-500">Proposal Amount (USD)</Label>
                <Input
                  type="number"
                  step="0.01"
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  placeholder="0.00"
                  className="h-12 rounded-xl font-bold text-lg"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label className="font-bold uppercase text-xs tracking-widest text-gray-500">Currency</Label>
                <Input value="USD" disabled className="h-12 rounded-xl bg-gray-50 opacity-100" />
              </div>
            </div>

            <div className="space-y-2">
              <Label className="font-bold uppercase text-xs tracking-widest text-gray-500">Public Note</Label>
              <Textarea
                value={shortNote}
                onChange={(e) => setShortNote(e.target.value)}
                placeholder="High-level summary of what makes your offer perfect..."
                className="rounded-xl min-h-[80px]"
                required
              />
            </div>

            <div className="space-y-2">
              <Label className="font-bold uppercase text-xs tracking-widest text-gray-500">Detailed Inclusions (Private)</Label>
              <Textarea
                value={detailedProposal}
                onChange={(e) => setDetailedProposal(e.target.value)}
                placeholder="Describe your full package details here..."
                className="rounded-xl min-h-[150px]"
              />
            </div>

            <div className="flex gap-4 pt-6">
              <Button type="button" variant="ghost" onClick={() => setShowBidModal(false)} className="flex-1 h-14 font-bold text-gray-500">Discard</Button>
              <Button type="submit" disabled={submittingBid} className="flex-[2] h-14 bg-blue-600 text-lg font-bold rounded-2xl shadow-lg">
                {submittingBid ? <Loader2 className="h-5 w-5 animate-spin" /> : 'Confirm Proposal'}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
