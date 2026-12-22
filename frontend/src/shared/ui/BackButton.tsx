import { ArrowLeft } from 'lucide-react';
import { useNavigate } from 'react-router';
import { Button } from '@/shared/ui/Button';

export interface BackButtonProps {
  fallbackTo: string;
  children?: string;
}

export function BackButton({
  fallbackTo,
  children = 'Назад',
}: BackButtonProps) {
  const navigate = useNavigate();

  return (
    <Button
      variant='ghost'
      onClick={() =>
        window.history.state?.idx > 0
          ? navigate(-1)
          : navigate(fallbackTo, { replace: true })
      }
      className='text-muted-foreground hover:text-foreground mb-3 -ml-3 px-3'
    >
      <ArrowLeft aria-hidden='true' className='size-4' />
      {children}
    </Button>
  );
}
