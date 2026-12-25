import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import type { CatalogParams } from './useCatalogParams';

export function CatalogSearch({
  profiles,
  params,
}: {
  profiles: boolean;
  params: CatalogParams;
}) {
  const [draft, setDraft] = useState(params.searchQuery);
  const [previousQuery, setPreviousQuery] = useState(params.searchQuery);
  if (params.searchQuery !== previousQuery) {
    setPreviousQuery(params.searchQuery);
    setDraft(params.searchQuery);
  }

  return (
    <form
      role='search'
      className='bg-surface dark:bg-surface-muted shadow-card focus-within:ring-ring flex w-full items-center gap-2 rounded-2xl border p-1 pl-3 transition-colors focus-within:ring-2 sm:gap-3 sm:p-1.5 sm:pl-5'
      onSubmit={(event) => {
        event.preventDefault();
        params.onSearchChange(draft.trim());
        document
          .getElementById('catalog-results')
          ?.focus({ preventScroll: true });
      }}
    >
      <Search
        aria-hidden='true'
        className='text-muted-foreground size-5 shrink-0'
      />
      <input
        aria-label={profiles ? 'Поиск по профилям' : 'Поиск по заказам'}
        placeholder={profiles ? 'Имя или услуга' : 'Поиск по заказам'}
        className='placeholder:text-muted-foreground min-w-0 flex-1 self-stretch text-base outline-none placeholder:text-sm sm:placeholder:text-base'
        value={draft}
        onChange={(event) => {
          setDraft(event.target.value);
          if (!event.target.value) params.onSearchChange('');
        }}
      />
      {draft && (
        <button
          type='button'
          className='icon-button text-muted-foreground size-9'
          aria-label='Очистить поиск'
          onClick={(event) => {
            event.currentTarget.form?.querySelector('input')?.focus();
            setDraft('');
            params.onSearchChange('');
          }}
        >
          <X size={18} />
        </button>
      )}
      <Button
        type='submit'
        className='min-h-10 shrink-0 px-4 sm:min-h-12 sm:px-8 sm:text-base'
      >
        Найти
      </Button>
    </form>
  );
}
