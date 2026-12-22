import * as Dialog from '@radix-ui/react-dialog';
import { X } from 'lucide-react';
import type { ReactNode, RefObject } from 'react';
import { cn } from '@/shared/lib/cn';

export interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  returnFocusRef?: RefObject<HTMLElement | null>;
  children: ReactNode;
  className?: string;
}

export const Modal = ({
  isOpen,
  onClose,
  returnFocusRef,
  title,
  children,
  className,
}: ModalProps) => (
  <Dialog.Root
    open={isOpen}
    onOpenChange={(open) => {
      if (!open) onClose();
    }}
  >
    <Dialog.Portal>
      <Dialog.Overlay className='fixed inset-0 z-50 bg-slate-950/40 backdrop-blur-sm' />
      <Dialog.Content
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          if (returnFocusRef?.current) {
            event.preventDefault();
            returnFocusRef.current.focus({ preventScroll: true });
          }
        }}
        className={cn(
          'border-border bg-surface-elevated text-foreground shadow-float fixed top-1/2 left-1/2 z-50 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-x-1/2 -translate-y-1/2 overflow-y-auto rounded-3xl border p-5 focus:outline-none sm:p-6',
          className,
        )}
      >
        <div className='mb-5 flex items-center justify-between gap-4'>
          <Dialog.Title
            className={cn('text-xl font-bold', !title && 'sr-only')}
          >
            {title ?? 'Диалоговое окно'}
          </Dialog.Title>
          <Dialog.Close
            aria-label='Закрыть'
            className='text-muted-foreground hover:bg-surface-muted hover:text-foreground focus-visible:ring-ring inline-flex size-9 shrink-0 items-center justify-center rounded-lg transition-colors focus-visible:ring-2 focus-visible:outline-none'
          >
            <X aria-hidden='true' className='size-4' />
          </Dialog.Close>
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
