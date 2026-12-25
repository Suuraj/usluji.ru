import { cn } from '@/shared/lib/cn';
import { TelegramIcon } from '@/shared/ui/TelegramIcon';

export interface TelegramLinkProps {
  username?: string | null;
  className?: string;
}

export const TelegramLink = ({ username, className }: TelegramLinkProps) => {
  const icon = <TelegramIcon className='size-full' />;
  const classes = cn(
    'inline-flex size-10 shrink-0 rounded-full bg-background text-[#2AABEE] transition-opacity hover:opacity-80',
    className,
  );

  return username ? (
    <a
      href={`https://t.me/${username}`}
      target='_blank'
      rel='noopener noreferrer'
      aria-label={`Открыть Telegram: @${username}`}
      title={`Открыть Telegram: @${username}`}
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
