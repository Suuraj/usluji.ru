import { ArrowLeft } from 'lucide-react';
import { useBack } from '@/shared/lib/useBack';
import { Button } from '@/shared/ui/Button';

export interface BackButtonProps {
  fallbackTo: string;
  children?: string;
}

export function BackButton({
  fallbackTo,
  children = 'Назад',
}: BackButtonProps) {
  const goBack = useBack(fallbackTo);

  return (
    <Button
      variant='ghost'
      onClick={goBack}
      className='text-muted-foreground hover:text-foreground mb-3 -ml-3 px-3'
    >
      <ArrowLeft aria-hidden='true' />
      {children}
    </Button>
  );
}
