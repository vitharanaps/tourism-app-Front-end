"use client";

import React from "react";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export interface Step {
  label: string;
  description?: string;
  icon?: React.ComponentType<any>;
}

interface BookingStepperProps {
  steps: Step[];
  currentStep: number; // 0-indexed
  className?: string;
}

export function BookingStepper({ steps, currentStep, className }: BookingStepperProps) {
  return (
    <div className={cn("w-full py-4 px-2", className)}>
      <div className="flex items-center justify-between w-full relative">
        {/* Connection Line */}
        <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-gray-200 dark:bg-gray-800 -translate-y-1/2 z-0" />
        
        {/* Active/Completed connection line */}
        <div 
          className="absolute top-1/2 left-0 h-0.5 bg-blue-600 dark:bg-blue-500 -translate-y-1/2 transition-all duration-500 ease-in-out z-0" 
          style={{ width: `${(currentStep / (steps.length - 1)) * 100}%` }}
        />

        {steps.map((step, index) => {
          const isCompleted = index < currentStep;
          const isActive = index === currentStep;
          const StepIcon = step.icon;

          return (
            <div 
              key={step.label} 
              className="flex flex-col items-center relative z-10 flex-1"
            >
              {/* Step circle */}
              <div
                className={cn(
                  "w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all duration-300",
                  isCompleted
                    ? "bg-blue-600 border-blue-600 text-white dark:bg-blue-500 dark:border-blue-500"
                    : isActive
                    ? "bg-white border-blue-600 text-blue-600 dark:bg-gray-900 dark:border-blue-500 dark:text-blue-400 font-bold scale-110 shadow-md shadow-blue-100 dark:shadow-none"
                    : "bg-white border-gray-300 text-gray-400 dark:bg-gray-900 dark:border-gray-700 dark:text-gray-500"
                )}
              >
                {isCompleted ? (
                  <Check className="w-4 h-4" strokeWidth={3} />
                ) : StepIcon ? (
                  <StepIcon className="w-4 h-4" />
                ) : (
                  <span className="text-xs">{index + 1}</span>
                )}
              </div>

              {/* Step label & description */}
              <div className="mt-2 text-center">
                <span
                  className={cn(
                    "text-xs font-semibold block transition-colors duration-300",
                    isActive 
                      ? "text-blue-600 dark:text-blue-400" 
                      : isCompleted 
                      ? "text-gray-800 dark:text-gray-200" 
                      : "text-gray-400 dark:text-gray-600"
                  )}
                >
                  {step.label}
                </span>
                {step.description && (
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 hidden sm:block">
                    {step.description}
                  </span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
