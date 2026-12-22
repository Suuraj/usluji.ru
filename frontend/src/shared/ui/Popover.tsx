import * as PopoverPrimitive from '@radix-ui/react-popover';
import type { ComponentPropsWithoutRef, ElementRef } from 'react';
import { forwardRef } from 'react';
import { cn } from '@/shared/lib/cn';

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export const PopoverContent = forwardRef<
  ElementRef<typeof PopoverPrimitive.Content>,
  ComponentPropsWithoutRef<typeof PopoverPrimitive.Content>
>(({ className, align = 'center', sideOffset = 8, ...props }, ref) => (
  <PopoverPrimitive.Portal>
    <PopoverPrimitive.Content
      collisionPadding={12}
      {...props}
      ref={ref}
      align={align}
      sideOffset={sideOffset}
      className={cn(
        'border-border bg-surface-elevated text-foreground data-[state=closed]:animate-out data-[state=open]:animate-in shadow-float z-50 max-h-[var(--radix-popover-content-available-height)] min-w-48 overflow-y-auto rounded-2xl border p-5 outline-none',
        className,
      )}
    />
  </PopoverPrimitive.Portal>
));
PopoverContent.displayName = PopoverPrimitive.Content.displayName;
