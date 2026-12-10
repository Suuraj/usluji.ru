import React, { forwardRef, useRef } from 'react';
import { useClickOutside } from '../../hooks/useClickOutside';
import { cn } from '../../utils/cn';

export const Card = ({
  children,
  className,
  onClick,
}: {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
}) => (
  <div
    onClick={onClick}
    className={cn(
      'rounded-2xl border border-stone-100 bg-white p-5 transition-all duration-300 dark:border-stone-800 dark:bg-stone-900',
      onClick && 'cursor-pointer hover:scale-105 active:scale-95',
      className,
    )}
  >
    {children}
  </div>
);

export const Button = ({
  children,
  onClick,
  variant = 'primary',
  className,
  isDisabled = false,
  disabled,
  type = 'button',
  ...props
}: {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'danger';
  isDisabled?: boolean;
} & React.ButtonHTMLAttributes<HTMLButtonElement>) => {
  const isButtonDisabled = isDisabled || disabled;

  const variants = {
    primary:
      'bg-blue-600 font-black text-white dark:bg-amber-500 dark:text-stone-900',
    secondary:
      'border border-stone-200 bg-stone-100 text-stone-600 dark:border-stone-700 dark:bg-stone-800 dark:text-stone-300',
    danger: 'font-medium text-red-500 hover:opacity-70',
  };

  return (
    <button
      type={type}
      disabled={isButtonDisabled}
      onClick={onClick}
      className={cn(
        'cursor-pointer rounded-full text-xs tracking-widest uppercase transition-all disabled:opacity-50',
        !isButtonDisabled && 'active:scale-95',
        variants[variant],
        className,
      )}
      {...props}
    >
      {children}
    </button>
  );
};

type InputProps = {
  label?: string;
  error?: string;
} & React.InputHTMLAttributes<HTMLInputElement | HTMLTextAreaElement>;

export const Input = forwardRef<
  HTMLInputElement | HTMLTextAreaElement,
  InputProps
>(({ label, error, className, type, ...props }, ref) => {
  const isTextArea = type === 'textarea';
  const baseClassName = cn(
    'w-full rounded-2xl border border-stone-200 bg-stone-100 px-5 py-3 font-bold transition-all outline-none focus:border-blue-600 dark:border-stone-700 dark:bg-stone-800 dark:focus:border-amber-500',
    isTextArea && 'min-h-32',
    error &&
      'border-red-500 focus:border-red-500 dark:border-red-500 dark:focus:border-red-500',
    className,
  );

  return (
    <div className='flex w-full flex-col gap-1 text-left'>
      {label && (
        <label className='ml-4 block text-xs tracking-widest text-stone-500 uppercase'>
          {label}
        </label>
      )}
      {isTextArea ? (
        <textarea
          ref={ref as React.Ref<HTMLTextAreaElement>}
          className={baseClassName}
          {...props}
        />
      ) : (
        <input
          ref={ref as React.Ref<HTMLInputElement>}
          type={type}
          className={baseClassName}
          {...props}
        />
      )}
      {error && (
        <p className='ml-4 text-xs font-medium text-red-500'>{error}</p>
      )}
    </div>
  );
});

Input.displayName = 'Input';

export const Badge = ({
  children,
  variant = 'default',
  className,
}: {
  children: React.ReactNode;
  variant?: 'default' | 'rating' | 'neutral';
  className?: string;
}) => {
  const variants = {
    default: '',
    rating: 'border-amber-500/20 bg-amber-500/5 text-amber-500',
    neutral:
      'border-stone-200 bg-stone-100 text-stone-500 dark:border-stone-700 dark:bg-stone-800',
  };

  return (
    <div
      className={cn(
        'flex w-fit items-center gap-1 rounded-full border px-3 py-1 text-xs font-black',
        variants[variant],
        className,
      )}
    >
      {children}
    </div>
  );
};

export const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  className,
}: {
  isOpen: boolean;
  onClose: () => void;
  title?: string;
  children: React.ReactNode;
  className?: string;
}) => {
  const modalRef = useRef<HTMLDivElement>(null);
  useClickOutside(modalRef, onClose);

  if (!isOpen) return null;

  return (
    <div className='animate-in fade-in fixed inset-0 z-100 flex items-center justify-center bg-stone-950/60 backdrop-blur-md'>
      <div ref={modalRef} className={cn('w-full max-w-md p-4', className)}>
        <Card className='rounded-4xl border-none'>
          {title && (
            <h2 className='mb-4 text-center text-lg font-black tracking-widest text-stone-800 uppercase dark:text-stone-200'>
              {title}
            </h2>
          )}
          {children}
        </Card>
      </div>
    </div>
  );
};

export const StatusState = ({
  message,
  variant = 'loading',
  actionLabel,
  onAction,
  className,
}: {
  message: string;
  variant?: 'loading' | 'empty';
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}) => {
  if (variant === 'loading') {
    return (
      <div
        className={cn(
          'animate-pulse py-20 text-center text-sm font-black tracking-widest text-stone-500 uppercase',
          className,
        )}
      >
        {message}
      </div>
    );
  }

  return (
    <div
      className={cn(
        'animate-in fade-in zoom-in-95 rounded-4xl border border-stone-100 bg-white py-32 text-center duration-500 dark:border-stone-800 dark:bg-stone-900',
        className,
      )}
    >
      <p className='text-xl font-black text-stone-500'>{message}</p>
      {actionLabel && onAction && (
        <button
          onClick={onAction}
          className='mt-6 cursor-pointer text-xs font-medium tracking-widest text-blue-600 uppercase transition-opacity hover:opacity-70 dark:text-amber-500'
        >
          {actionLabel}
        </button>
      )}
    </div>
  );
};

export const TelegramLink = ({
  username,
  className,
}: {
  username?: string | null;
  className?: string;
}) => {
  if (!username) return null;

  return (
    <a
      href={`https://t.me/${username}`}
      target='_blank'
      rel='noreferrer'
      className={cn(
        'rounded-full border border-stone-200 bg-stone-100 text-stone-500 transition-all hover:border-blue-600 hover:text-[#2AABEE] active:scale-95 dark:border-stone-700 dark:bg-stone-800 dark:hover:border-amber-500',
        className,
      )}
    >
      <TelegramIcon className='h-14 w-14' />
    </a>
  );
};

export const LocationIcon = ({
  className = 'w-4 h-4',
}: {
  className?: string;
}) => (
  <svg
    className={cn('shrink-0', className)}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='3'
  >
    <path d='M15 10.5a3 3 0 11-6 0 3 3 0 016 0z' />
    <path d='M19.5 10.5c0 7.142-7.5 11.25-7.5 11.25S4.5 17.642 4.5 10.5a7.5 7.5 0 1115 0z' />
  </svg>
);

export const ProfileIcon = ({
  className = 'w-5 h-5',
}: {
  className?: string;
}) => (
  <svg
    className={cn('shrink-0', className)}
    viewBox='0 0 24 24'
    fill='none'
    stroke='currentColor'
    strokeWidth='2'
  >
    <path d='M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2' strokeLinecap='round' />
    <circle cx='12' cy='7' r='4' />
  </svg>
);

export const TelegramIcon = ({
  className = 'w-6 h-6',
}: {
  className?: string;
}) => (
  <svg className={cn('shrink-0 fill-current', className)} viewBox='0 0 240 240'>
    <path d='M54.3,118.8c35-15.2,58.3-25.3,70-30.2 c33.3-13.9,40.3-16.3,44.8-16.4c1,0,3.2,0.2,4.7,1.4c1.2,1,1.5,2.3,1.7,3.3s0.4,3.1,0.2,4.7c-1.8,19-9.6,65.1-13.6,86.3 c-1.7,9-5,12-8.2,12.3c-7,0.6-12.3-4.6-19-9c-10.6-6.9-16.5-11.2-26.8-18c-11.9-7.8-4.2-12.1,2.6-19.1c1.8-1.8,32.5-29.8,33.1-32.3 c0.1-0.3,0.1-1.5-0.6-2.1c-0.7-0.6-1.7-0.4-2.5-0.2c-1.1,0.2-17.9,11.4-50.6,33.5c-4.8,3.3-9.1,4.9-13,4.8 c-4.3-0.1-12.5-2.4-18.7-4.4c-7.5-2.4-13.5-3.7-13-7.9C45.7,123.3,48.7,121.1,54.3,118.8z' />
  </svg>
);

export const PlusIcon = ({ className = 'h-7 w-7' }: { className?: string }) => (
  <svg
    className={cn('shrink-0', className)}
    fill='none'
    viewBox='0 0 24 24'
    stroke='currentColor'
    strokeWidth='3'
  >
    <path d='M12 5v14M5 12h14' strokeLinecap='round' strokeLinejoin='round' />
  </svg>
);
