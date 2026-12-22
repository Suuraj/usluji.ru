import { Search, X } from 'lucide-react';
import { useState } from 'react';
import { Button } from '@/shared/ui/Button';
import { cn } from '@/shared/lib/cn';
import type { CatalogParams } from './useCatalogParams';

export function CatalogHero({
  profiles,
  params,
}: {
  profiles: boolean;
  params: CatalogParams;
}) {
  const [draft, setDraft] = useState(params.searchQuery);
  function search(query: string) {
    setDraft(query);
    params.onSearchChange(query.trim());
  }
  return (
    <section
      className={cn(
        'relative isolate overflow-hidden rounded-[24px] px-4 pb-4 text-[#171b29] sm:rounded-[30px] sm:px-7 sm:py-9 lg:px-11 lg:py-[42px]',
        profiles ? 'bg-[#cdebe6]' : 'bg-[#ffe691]',
      )}
    >
      <img
        alt=''
        src='/help.svg'
        className='pointer-events-none absolute -right-9 bottom-[65px] -z-10 max-h-[95%] w-[61%] max-w-[228px] object-contain object-bottom sm:right-[-5%] sm:bottom-0 sm:w-[48%] sm:max-w-none lg:right-0 lg:w-[46%]'
      />
      <h1 className='text-[clamp(23px,6.6vw,34px)] leading-[1.07] font-bold tracking-[-.05em] max-sm:flex max-sm:min-h-[108px] max-sm:w-[61%] max-sm:flex-col max-sm:justify-center sm:text-[clamp(26px,3.55vw,46px)]'>
        <span>{profiles ? 'Исполнители' : 'Найдите заказ'} </span>
        <span className='relative inline-block w-fit'>
          рядом
          <svg
            aria-hidden='true'
            viewBox='0 0 135 12'
            className='absolute -bottom-[.2em] -left-[3%] w-[108%] fill-[#375bed]'
          >
            <path d='M1 9C20 1 101-3 132 6q6 4-2 4Q83 3 3 12Q-1 12 1 9Z' />
          </svg>
        </span>
      </h1>
      <form
        role='search'
        className='shadow-card flex w-full items-center gap-2 rounded-[15px] bg-white p-[5px] pl-3 text-[#171b29] ring-blue-600 focus-within:ring-2 sm:mt-7 sm:max-w-[58%] sm:gap-3 sm:rounded-[18px] sm:p-1.5 lg:mt-8 lg:pl-5'
        onSubmit={(event) => {
          event.preventDefault();
          search(draft);
          document
            .getElementById('catalog-results')
            ?.focus({ preventScroll: true });
        }}
      >
        <Search
          aria-hidden='true'
          className='size-5 shrink-0 text-slate-500 sm:size-[22px]'
        />
        <input
          aria-label={profiles ? 'Поиск исполнителей' : 'Поиск заказов'}
          placeholder={profiles ? 'Имя или услуга' : 'Поиск по заказам'}
          className='min-w-0 flex-1 text-[16px] outline-none placeholder:text-[14px] placeholder:text-slate-500 md:placeholder:text-base'
          value={draft}
          onChange={(event) => {
            setDraft(event.target.value);
            if (!event.target.value) params.onSearchChange('');
          }}
        />
        {draft && (
          <button
            type='button'
            className='rounded-full p-1 text-slate-600 hover:bg-slate-100'
            aria-label='Очистить поиск'
            onClick={() => search('')}
          >
            <X size={18} />
          </button>
        )}
        <Button
          type='submit'
          className='min-h-10 bg-[#3659ed] px-4 text-white hover:bg-[#2448d9] sm:min-h-12 sm:text-[16px] lg:px-8'
        >
          Найти
        </Button>
      </form>
    </section>
  );
}
