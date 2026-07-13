"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { api } from "@/lib/api";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Lightbulb, MapPin, ChevronRight } from "lucide-react";
import { Loader2 } from "lucide-react";

export default function FewIdeasSection() {
  const [ideas, setIdeas] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getTourRequests({ limit: 8, status: "open" })
      .then((data) => {
        const list = Array.isArray(data) ? data : data?.requests || data?.data || [];
        setIdeas(list.slice(0, 8));
      })
      .catch(() => setIdeas([]))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <section className="py-12 bg-white dark:bg-gray-950">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-center py-12">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        </div>
      </section>
    );
  }
  if (ideas.length === 0) return null;

  return (
    <section className="py-12 bg-white dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Few Ideas</h2>
          <Link href="/explore-requests">
            <Button variant="ghost" size="sm" className="text-primary">
              See All <ChevronRight className="h-4 w-4 ml-1" />
            </Button>
          </Link>
        </div>
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-4 px-4 scrollbar-hide">
          {ideas.map((idea) => (
            <Link key={idea.id} href={`/tour-request/${idea.id}`} className="shrink-0">
              <Card className="w-64 group hover:shadow-xl transition-all cursor-pointer overflow-hidden border-2 hover:border-primary/50">
                <div className="h-40 bg-primary/10 flex items-center justify-center">
                  <Lightbulb className="h-12 w-12 text-primary" />
                </div>
                <CardHeader className="pb-2">
                  <h3 className="font-semibold line-clamp-2">{idea.title || "Tour Idea"}</h3>
                  <div className="flex items-center text-sm text-muted-foreground">
                    <MapPin className="h-4 w-4 mr-1" />
                    {idea.start_location || idea.end_location || "Custom trip"}
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  {idea.budget_min != null && (
                    <span className="font-bold text-primary">
                      {idea.currency || "USD"} {idea.budget_min?.toLocaleString()}+
                    </span>
                  )}
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
