"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { api } from "@/lib/api";
import { toast } from "sonner";
import {
  MapPin,
  Calendar,
  Users,
  DollarSign,
  Loader2,
  Lightbulb,
  Bold,
  Italic,
  List,
  ListOrdered,
  Check,
} from "lucide-react";
import { motion } from "framer-motion";

export default function CreateRequestPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<any[]>([]);
  const [fetchingCategories, setFetchingCategories] = useState(true);

  // Form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [startDate, setStartDate] = useState("");
  const [startLocation, setStartLocation] = useState("");
  const [numberOfPeople, setNumberOfPeople] = useState(1);
  const [specialRequirements, setSpecialRequirements] = useState("");
  const [budgetMin, setBudgetMin] = useState("");
  const [budgetMax, setBudgetMax] = useState("");

  const editorRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!user) {
      router.push("/sign-in?redirect=/create-request");
      return;
    }

    const fetchCategories = async () => {
      try {
        const response = await api.getCategories();
        setCategories(response || []);
      } catch (error) {
        console.error("Failed to fetch categories:", error);
        toast.error("Failed to load categories");
      } finally {
        setFetchingCategories(false);
      }
    };

    fetchCategories();
  }, [user, router]);

  // Helper to apply formatting
  const execCommand = (command: string, value: string = "") => {
    document.execCommand(command, false, value);
    handleDescriptionChange();
  };

  const handleDescriptionChange = () => {
    if (editorRef.current) {
      setDescription(editorRef.current.innerHTML);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Validation: Check if description is empty or just whitespace/tags
    const plainText = editorRef.current?.innerText.trim();
    if (!title || !plainText || !startDate || !startLocation || !categoryId) {
      toast.error("Please fill in all required fields");
      return;
    }

    setLoading(true);

    try {
      const requestData = {
        title: title.trim(),
        description: description, // Sending the HTML from the editor
        category_id: parseInt(categoryId),
        start_date: startDate,
        start_location: startLocation.trim(),
        number_of_people: numberOfPeople,
        special_requirements: specialRequirements?.trim() || null,
        budget_min: budgetMin ? parseFloat(budgetMin) : null,
        budget_max: budgetMax ? parseFloat(budgetMax) : null,
        currency: "USD",
        itinerary: [],
      };

      const response = await api.createTourRequest(requestData as any);

      if (response && response.request) {
        toast.success("Idea created successfully!");
        router.push("/userBooking?tab=my-requests");
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error: any) {
      console.error("Failed to create idea:", error);
      toast.error(error?.message || "Failed to create idea");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  return (
    <div className="min-h-screen bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900 py-12">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-10 text-center"
        >
          <div className="inline-flex items-center justify-center p-3 bg-blue-100 dark:bg-blue-900/30 rounded-2xl mb-4">
            <Lightbulb className="h-10 w-10 text-blue-600 dark:text-blue-400" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white sm:text-5xl lg:text-6xl">
            Create Your <span className="text-blue-600">Idea</span>
          </h1>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="border-none shadow-xl bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600" />
            <CardHeader>
              <CardTitle className="text-2xl">Idea Essence</CardTitle>
              <CardDescription>Give your travel idea a compelling name and category</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-semibold text-gray-500 uppercase">Catchy Title *</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Ultimate Wellness Retreat"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category" className="text-sm font-semibold text-gray-500 uppercase">Category *</Label>
                  <Select value={categoryId} onValueChange={setCategoryId} required>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder={fetchingCategories ? "Loading..." : "Select a category"} />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>{cat.name}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              {/* FIXED DESCRIPTION EDITOR */}
              <div className="space-y-2">
                <Label className="text-sm font-semibold text-gray-500 uppercase">Detailed Description *</Label>
                <div className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden bg-white dark:bg-gray-950 focus-within:ring-2 focus-within:ring-blue-500/20 transition-all">
                  {/* Toolbar */}
                  <div className="flex items-center gap-1 p-2 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">

                  </div>
                  {/* Content Area */}
                  <div
                    ref={editorRef}
                    contentEditable
                    onInput={handleDescriptionChange}
                    className="p-4 min-h-[200px] max-h-[400px] overflow-y-auto focus:outline-none prose dark:prose-invert max-w-full"
                  //  placeholder="Write your description here..."
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-none shadow-lg bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
              <CardHeader><CardTitle className="text-xl flex items-center gap-2"><Calendar className="h-5 w-5 text-blue-500" /> Logistics</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="startDate" className="text-xs font-bold text-gray-500 uppercase">Looking Date *</Label>
                  <Input id="startDate" type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="startLocation" className="text-xs font-bold text-gray-500 uppercase">Place *</Label>
                  <Input id="startLocation" placeholder="e.g., Colombo, Sri Lanka" value={startLocation} onChange={(e) => setStartLocation(e.target.value)} required className="h-11" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
              <CardHeader><CardTitle className="text-xl flex items-center gap-2"><Users className="h-5 w-5 text-blue-500" /> Requirements</CardTitle></CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="numberOfPeople" className="text-xs font-bold text-gray-500 uppercase">Number of People *</Label>
                  <Input id="numberOfPeople" type="number" min="1" value={numberOfPeople} onChange={(e) => setNumberOfPeople(parseInt(e.target.value) || 1)} required className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="specialRequirements" className="text-xs font-bold text-gray-500 uppercase">Special Needs</Label>
                  <Input id="specialRequirements" placeholder="e.g., Wheelchair access" value={specialRequirements} onChange={(e) => setSpecialRequirements(e.target.value)} className="h-11" />
                </div>
              </CardContent>
            </Card>
          </div>


          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1 h-12">Back</Button>
            <Button type="submit" disabled={loading} className="flex-[2] h-12 bg-blue-600 hover:bg-blue-700 text-white">
              {loading ? <><Loader2 className="h-5 w-5 mr-3 animate-spin" /> Publishing...</> : <><Check className="h-5 w-5 mr-3" /> Publish Idea</>}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}