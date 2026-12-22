import { cn } from '@/shared/lib/cn';
import { TelegramIcon } from '@/shared/ui/TelegramIcon';

export interface TelegramLinkProps {
  username?: string | null;
  className?: string;
}

export const TelegramLink = ({ username, className }: TelegramLinkProps) => {
  const normalizedUsername = username?.trim().replace(/^@/, '');
  const icon = <TelegramIcon className='size-full' />;
  const classes = cn(
    'inline-flex size-12 items-center justify-center rounded-full border border-border bg-background text-[#24A1DE] shadow-sm transition-colors hover:border-primary focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none sm:size-14',
    className,
  );

  return normalizedUsername ? (
    <a
      href={`https://t.me/${encodeURIComponent(normalizedUsername)}`}
      target='_blank'
      rel='noopener noreferrer'
      aria-label={`Открыть Telegram: @${normalizedUsername}`}
      title={`Открыть Telegram: @${normalizedUsername}`}
      className={classes}
    >
      {icon}
    </a>
  ) : (
    <span
      aria-label='Telegram недоступен'
      title='Telegram недоступен'
      className={cn(classes, 'text-primary-foreground')}
    >
      {icon}
    </span>
  );
};
