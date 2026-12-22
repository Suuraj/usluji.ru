import { useEffect, useEffectEvent, useState } from 'react';
import { Search, X } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { useDebouncedValue } from '@/shared/lib/useDebouncedValue';

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
}

export function SearchBar({ value, onChange }: SearchBarProps) {
  const [previousValue, setPreviousValue] = useState(value);
  const [draft, setDraft] = useState(value);
  if (value !== previousValue) {
    setPreviousValue(value);
    setDraft(value);
  }
  const debouncedDraft = useDebouncedValue(draft, 300);
  const submit = useEffectEvent(onChange);

  useEffect(() => {
    if (debouncedDraft !== draft) return;
    if (debouncedDraft !== value) submit(debouncedDraft);
  }, [debouncedDraft, draft, value]);

  const clearSearch = () => {
    setDraft('');
    onChange('');
  };

  return (
    <div className='relative min-w-48 flex-1'>
      <Search
        aria-hidden='true'
        className='text-muted-foreground pointer-events-none absolute top-1/2 left-3 z-10 size-4 -translate-y-1/2'
      />
      <Input
        aria-label='Поиск'
        value={draft}
        onChange={(event) => setDraft(event.target.value)}
        placeholder='Поиск по каталогу'
        wrapperClassName='w-full'
        className='w-full py-2 pr-10 pl-10'
      />
      {draft && (
        <Button
          variant='ghost'
          size='icon'
          aria-label='Очистить поиск'
          onClick={clearSearch}
          className='absolute top-1/2 right-1 z-10 size-8 -translate-y-1/2 rounded-lg'
        >
          <X aria-hidden='true' className='size-4' />
        </Button>
      )}
    </div>
  );
}
