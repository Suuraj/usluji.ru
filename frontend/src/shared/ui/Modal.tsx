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
      <Dialog.Overlay className='fixed inset-0 z-50 bg-stone-950/50 backdrop-blur-sm' />
      <Dialog.Content
        aria-describedby={undefined}
        onCloseAutoFocus={(event) => {
          if (returnFocusRef?.current) {
            event.preventDefault();
            returnFocusRef.current.focus({ preventScroll: true });
          }
        }}
        className={cn(
          'popup-panel fixed top-1/2 left-1/2 max-h-[90dvh] w-[calc(100%-2rem)] max-w-lg -translate-1/2 overflow-y-auto rounded-3xl p-5 sm:p-6',
          className,
        )}
      >
        <div className='mb-5 flex items-center justify-between gap-4'>
          <Dialog.Title className={title ? undefined : 'sr-only'}>
            {title ?? 'Диалоговое окно'}
          </Dialog.Title>
          <Dialog.Close
            aria-label='Закрыть'
            className='icon-button text-muted-foreground size-9'
          >
            <X aria-hidden='true' className='size-4' />
          </Dialog.Close>
        </div>
        {children}
      </Dialog.Content>
    </Dialog.Portal>
  </Dialog.Root>
);
