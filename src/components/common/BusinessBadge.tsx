"use client"
import React from 'react';
import { BadgeCheck, ShieldCheck, Star, AlertTriangle, Gem } from 'lucide-react';
import { Badge } from '../ui/badge';
import { cn } from '../../lib/utils';

interface BusinessBadgeProps {
    badgeType?: string;
    className?: string;
    showIcon?: boolean;
}

export const BusinessBadge = ({ badgeType, className, showIcon = true }: BusinessBadgeProps) => {
    if (!badgeType) return null;

    const getBadgeConfig = (type: string) => {
        switch (type.toLowerCase()) {
            case 'verified':
                return {
                    label: 'Verified',
                    icon: <BadgeCheck className="h-3 w-3" />,
                    classes: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400 border-emerald-200 dark:border-emerald-800',
                };
            case 'trusted':
                return {
                    label: 'Trusted Host',
                    icon: <ShieldCheck className="h-3 w-3" />,
                    classes: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400 border-blue-200 dark:border-blue-800',
                };
            case 'premium':
                return {
                    label: 'Premium',
                    icon: <Gem className="h-3 w-3" />,
                    classes: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400 border-purple-200 dark:border-purple-800',
                };
            case 'top_rated':
                return {
                    label: 'Top Rated',
                    icon: <Star className="h-3 w-3 fill-current" />,
                    classes: 'bg-amber-100 text-amber-700 dark:bg-amber-900/30 dark:text-amber-400 border-amber-200 dark:border-amber-800',
                };
            case 'caution':
                return {
                    label: 'Under Review',
                    icon: <AlertTriangle className="h-3 w-3" />,
                    classes: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400 border-red-200 dark:border-red-800',
                };
            default:
                return null;
        }
    };

    const config = getBadgeConfig(badgeType);
    if (!config) return null;

    return (
        <Badge
            variant="secondary"
            className={cn(
                "gap-1 uppercase tracking-wider font-bold py-0.5 px-2 text-[9px] sm:text-[10px]",
                config.classes,
                className
            )}
        >
            {showIcon && config.icon}
            {config.label}
        </Badge>
    );
};
