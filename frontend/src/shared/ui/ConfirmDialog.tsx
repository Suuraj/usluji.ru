import { Button, type ButtonProps } from '@/shared/ui/Button';
import { Modal } from '@/shared/ui/Modal';

export interface ConfirmDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  title: string;
  description?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  confirmVariant?: ButtonProps['variant'];
  isPending?: boolean;
}

export function ConfirmDialog({
  isOpen,
  onClose,
  onConfirm,
  title,
  description,
  confirmLabel = 'Подтвердить',
  cancelLabel = 'Отмена',
  confirmVariant = 'danger',
  isPending = false,
}: ConfirmDialogProps) {
  return (
    <Modal isOpen={isOpen} onClose={onClose} title={title}>
      {description && (
        <p className='text-muted-foreground mb-6 text-center text-sm'>
          {description}
        </p>
      )}
      <div className='flex justify-center gap-3'>
        <Button
          variant={confirmVariant}
          onClick={onConfirm}
          disabled={isPending}
        >
          {confirmLabel}
        </Button>
        <Button variant='ghost' onClick={onClose} disabled={isPending}>
          {cancelLabel}
        </Button>
      </div>
    </Modal>
  );
}
