import * as TabsPrimitive from '@radix-ui/react-tabs';
import type { ComponentPropsWithoutRef, ElementRef } from 'react';
import { forwardRef } from 'react';
import { cn } from '@/shared/lib/cn';

export const Tabs = TabsPrimitive.Root;

export const TabsList = forwardRef<
  ElementRef<typeof TabsPrimitive.List>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.List>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.List
    {...props}
    ref={ref}
    className={cn(
      'bg-surface grid auto-cols-fr grid-flow-col gap-1 rounded-2xl border p-1.5',
      className,
    )}
  />
));
TabsList.displayName = TabsPrimitive.List.displayName;

export const TabsTrigger = forwardRef<
  ElementRef<typeof TabsPrimitive.Trigger>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.Trigger>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Trigger
    {...props}
    ref={ref}
    className={cn(
      'data-[state=active]:bg-accent-soft data-[state=active]:text-primary flex min-h-11 flex-col items-center justify-center gap-1.5 rounded-xl px-1 py-2 text-xs font-semibold transition-colors disabled:opacity-50 sm:flex-row sm:gap-2 sm:px-4 sm:text-sm',
      className,
    )}
  />
));
TabsTrigger.displayName = TabsPrimitive.Trigger.displayName;

export const TabsContent = forwardRef<
  ElementRef<typeof TabsPrimitive.Content>,
  ComponentPropsWithoutRef<typeof TabsPrimitive.Content>
>(({ className, ...props }, ref) => (
  <TabsPrimitive.Content
    {...props}
    ref={ref}
    className={cn('mt-5', className)}
  />
));
TabsContent.displayName = TabsPrimitive.Content.displayName;
