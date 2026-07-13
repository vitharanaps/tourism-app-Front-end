"use client";
import React, { useState, useEffect, useRef } from "react";
import { useRouter, useParams } from "next/navigation";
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
  Calendar,
  Users,
  DollarSign,
  Loader2,
  Lightbulb,
  Bold,
  Palette,
  Type,
  Check,
} from "lucide-react";
import { motion } from "framer-motion";

export default function EditIdeaPage() {
  const router = useRouter();
  const params = useParams();
  const id = params?.id as string;
  const { user } = useAuth();

  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [categories, setCategories] = useState<any[]>([]);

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
      router.push("/sign-in");
      return;
    }
    if (!id) return;

    const fetchData = async () => {
      setFetching(true);
      try {
        // Fetch categories and request in parallel
        const [catRes, reqRes] = await Promise.all([
          api.getCategories(),
          api.getTourRequestById(id)
        ]);

        setCategories(catRes || []);

        const request = reqRes?.request ?? reqRes;
        if (!request) {
          toast.error("Idea not found");
          router.push("/userBooking");
          return;
        }

        if (String(request.user_id) !== String(user.id)) {
          toast.error("You don't have permission to edit this idea");
          router.push("/userBooking");
          return;
        }

        setTitle(request.title || "");
        setDescription(request.description || "");
        setCategoryId(request.category_id ? String(request.category_id) : "");
        setStartDate(request.start_date ? request.start_date.split("T")[0] : "");
        setStartLocation(request.start_location || "");
        setNumberOfPeople(request.number_of_people || 1);
        setSpecialRequirements(request.special_requirements || "");
        setBudgetMin(request.budget_min != null ? String(request.budget_min) : "");
        setBudgetMax(request.budget_max != null ? String(request.budget_max) : "");

        if (editorRef.current) {
          editorRef.current.innerHTML = request.description || "";
        }
      } catch (error: any) {
        console.error("Failed to fetch data:", error);
        toast.error("Failed to load idea details");
        router.push("/userBooking");
      } finally {
        setFetching(false);
      }
    };

    fetchData();
  }, [user, id, router]);

  const execCommand = (command: string, value: string = "") => {
    document.execCommand(command, false, value);
    if (editorRef.current) {
      setDescription(editorRef.current.innerHTML);
    }
  };

  const handleDescriptionChange = () => {
    if (editorRef.current) {
      setDescription(editorRef.current.innerHTML);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!id) return;
    setLoading(true);

    try {
      if (!title || !description || description === "<br>" || !startDate || !startLocation || !categoryId) {
        toast.error("Please fill in all required fields");
        setLoading(false);
        return;
      }

      const requestData = {
        title: title.trim(),
        description: description.trim(),
        category_id: parseInt(categoryId),
        start_date: startDate,
        start_location: startLocation.trim(),
        number_of_people: numberOfPeople,
        special_requirements: specialRequirements?.trim() || null,
        budget_min: budgetMin ? parseFloat(budgetMin) : null,
        budget_max: budgetMax ? parseFloat(budgetMax) : null,
        currency: "USD",
        itinerary: [], // Preserve empty itinerary for common ideas
      };

      const response = await api.updateTourRequest(id, requestData as any);

      if (response && response.request) {
        toast.success("Idea updated successfully!");
        router.push("/userBooking");
      } else {
        throw new Error("Invalid response from server");
      }
    } catch (error: any) {
      console.error("Failed to update idea:", error);
      toast.error(error?.message || "Failed to update idea");
    } finally {
      setLoading(false);
    }
  };

  if (!user) return null;

  if (fetching) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-950 flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-10 w-10 animate-spin text-blue-600" />
          <p className="text-muted-foreground">Loading your idea details...</p>
        </div>
      </div>
    );
  }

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
          <h1 className="text-4xl font-extrabold tracking-tight text-gray-900 dark:text-white">
            Refine Your <span className="text-blue-600">Idea</span>
          </h1>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Updating your requirements helps vendors provide more accurate proposals.
          </p>
        </motion.div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <Card className="border-none shadow-xl bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm overflow-hidden">
            <div className="h-2 bg-gradient-to-r from-blue-600 to-indigo-600" />
            <CardHeader>
              <CardTitle className="text-2xl">Idea Essence</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="title" className="text-sm font-semibold uppercase tracking-wider text-gray-500">Title</Label>
                  <Input
                    id="title"
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    required
                    className="h-12"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="category" className="text-sm font-semibold uppercase tracking-wider text-gray-500">Category</Label>
                  <Select value={categoryId} onValueChange={setCategoryId} required>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Select a category" />
                    </SelectTrigger>
                    <SelectContent>
                      {categories.map((cat) => (
                        <SelectItem key={cat.id} value={cat.id.toString()}>
                          {cat.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label className="text-sm font-semibold uppercase tracking-wider text-gray-500">Detailed Description</Label>
                <div className="border border-gray-200 dark:border-gray-800 rounded-xl overflow-hidden bg-white dark:bg-gray-950 shadow-sm">
                  <div className="flex items-center gap-1 p-2 border-b border-gray-100 dark:border-gray-800 bg-gray-50/50 dark:bg-gray-900/50">
                    <Button type="button" variant="ghost" size="sm" onClick={() => execCommand('bold')}><Bold className="h-4 w-4" /></Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => execCommand('foreColor', '#3b82f6')}><Palette className="h-4 w-4 text-blue-500" /></Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => execCommand('foreColor', '#ef4444')}><Palette className="h-4 w-4 text-red-500" /></Button>
                    <Button type="button" variant="ghost" size="sm" onClick={() => execCommand('foreColor', '#22c55e')}><Palette className="h-4 w-4 text-green-500" /></Button>
                    <div className="h-4 w-px bg-gray-200 dark:bg-gray-700 mx-1" />
                    <Button type="button" variant="ghost" size="sm" onClick={() => execCommand('formatBlock', 'h3')}><Type className="h-4 w-4" /></Button>
                  </div>
                  <div
                    ref={editorRef}
                    contentEditable
                    onInput={handleDescriptionChange}
                    className="min-h-[200px] p-4 focus:outline-none prose prose-sm dark:prose-invert max-w-none"
                    id="description-editor"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <Card className="border-none shadow-lg bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Calendar className="h-5 w-5 text-blue-500" />
                  Logistics
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-gray-500 uppercase">Looking Date</Label>
                  <Input type="date" value={startDate} onChange={(e) => setStartDate(e.target.value)} required className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-gray-500 uppercase">Place</Label>
                  <Input value={startLocation} onChange={(e) => setStartLocation(e.target.value)} required className="h-11" />
                </div>
              </CardContent>
            </Card>

            <Card className="border-none shadow-lg bg-white/50 dark:bg-gray-900/50 backdrop-blur-sm">
              <CardHeader>
                <CardTitle className="text-xl flex items-center gap-2">
                  <Users className="h-5 w-5 text-blue-500" />
                  Requirements
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-gray-500 uppercase">Number of People</Label>
                  <Input type="number" min="1" value={numberOfPeople} onChange={(e) => setNumberOfPeople(parseInt(e.target.value))} required className="h-11" />
                </div>
                <div className="space-y-2">
                  <Label className="text-xs font-bold text-gray-500 uppercase">Special Needs</Label>
                  <Input value={specialRequirements} onChange={(e) => setSpecialRequirements(e.target.value)} className="h-11" />
                </div>
              </CardContent>
            </Card>
          </div>


          <div className="flex flex-col sm:flex-row gap-4 pt-6">
            <Button type="button" variant="outline" onClick={() => router.back()} className="flex-1 h-12">Cancel</Button>
            <Button type="submit" disabled={loading} className="flex-[2] h-12 bg-blue-600 hover:bg-blue-700 text-white">
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : <Check className="h-5 w-5 mr-2" />}
              Save Changes
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
