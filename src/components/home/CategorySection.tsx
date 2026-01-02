"use client"
import React, { useEffect, useState } from 'react'
import { Card, CardContent } from '../ui/card'
import { Loader2 } from 'lucide-react'
import { api } from '../../lib/api'
import Link from 'next/link'

interface Category {
    id: number;
    name: string;
    slug: string;
    icon: string;
    description: string | null;
    is_active: boolean;
    display_order: number;
}

export function CategorySection() {
    const [categories, setCategories] = useState<Category[]>([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        try {
            const data = await api.getCategories({ mainOnly: 'true' });
            setCategories(data);
        } catch (error) {
            console.error('Error fetching categories:', error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return (
            <div className="py-12 text-center">
                <Loader2 className="h-8 w-8 animate-spin text-primary mx-auto" />
            </div>
        );
    }

    if (categories.length === 0) {
        return null;
    }

    return (
        <section className="py-12 sm:py-16 bg-gray-50 dark:bg-gray-900">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-10">
                    <h2 className="text-3xl sm:text-4xl font-bold text-gray-900 dark:text-white mb-3">
                        Explore by Category
                    </h2>
                    <p className="text-lg text-gray-600 dark:text-gray-300">
                        Discover amazing experiences across different categories
                    </p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-4 sm:gap-6">
                    {categories.map((category) => (
                        <Link
                            key={category.id}
                            href={`/explore?category=${category.slug}`}
                            className="group"
                        >
                            <Card className="h-full hover:shadow-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer border-2 hover:border-primary">
                                <CardContent className="p-4 sm:p-6 flex flex-col items-center justify-center text-center space-y-2 sm:space-y-3">
                                    <div className="text-4xl sm:text-5xl md:text-6xl group-hover:scale-110 transition-transform duration-300">
                                        {category.icon}
                                    </div>
                                    <h3 className="font-bold text-sm sm:text-base text-gray-900 dark:text-white group-hover:text-primary transition-colors">
                                        {category.name}
                                    </h3>
                                    {category.description && (
                                        <p className="text-xs text-muted-foreground line-clamp-2 hidden sm:block">
                                            {category.description}
                                        </p>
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
