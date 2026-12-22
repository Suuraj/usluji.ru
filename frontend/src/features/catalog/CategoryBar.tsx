import { DeferredMenu } from '@/shared/ui/DeferredPopup';
import { useLayoutEffect, useRef } from 'react';
import { ChevronDown, X } from 'lucide-react';
import { Button } from '@/shared/ui/Button';
import { cn } from '@/shared/lib/cn';
import type { CatalogParams } from './useCatalogParams';
import { allCategories, categories } from './categories';

const visibleOnTablet = 3;
const more = categories.slice(visibleOnTablet);

export function CategoryBar({ params }: { params: CatalogParams }) {
  const active = useRef<HTMLButtonElement>(null);
  useLayoutEffect(() => {
    const button = active.current;
    const bar = button?.parentElement;
    if (!button || !bar || !button.clientWidth) return;
    bar.scrollLeft +=
      button.getBoundingClientRect().left -
      bar.getBoundingClientRect().left +
      (button.offsetWidth - bar.clientWidth) / 2;
  }, [params.category]);
  const selected = more.find((item) => item.id === params.category);
  return (
    <div
      role='group'
      aria-label='Категории'
      className='-mx-4 mt-4 flex [scrollbar-width:none] gap-2 overflow-x-auto px-4 py-1 min-[1140px]:gap-2 sm:-mx-1 sm:mt-5 sm:px-1 lg:gap-1.5 xl:gap-2.5'
    >
      {[allCategories, ...categories].map(({ id, label, Icon }, i) => (
        <button
          key={id}
          ref={params.category === id ? active : null}
          type='button'
          aria-pressed={params.category === id}
          className={cn(
            'inline-flex min-h-11 shrink-0 grow items-center justify-center gap-2 rounded-full border px-4 text-sm font-medium whitespace-nowrap transition-colors min-[1140px]:gap-2 min-[1140px]:px-2.5 min-[1140px]:text-sm lg:gap-1 lg:px-2 lg:text-[13px] xl:px-4',
            i > visibleOnTablet && 'sm:max-lg:hidden',
            params.category === id
              ? 'bg-foreground border-foreground text-background'
              : 'bg-surface text-foreground border-border hover:border-primary/50 hover:text-primary',
          )}
          onClick={() =>
            params.onCategoryChange(params.category === id ? '' : id)
          }
        >
          <Icon size={18} strokeWidth={1.8} />
          {label}
          {id && params.category === id && <X size={15} aria-hidden />}
        </button>
      ))}
      <DeferredMenu
        trigger={
          <Button
            className='hidden grow rounded-full sm:flex lg:hidden'
            variant={selected ? 'primary' : 'outline'}
          >
            {selected?.label ?? 'Ещё'}
            <ChevronDown size={16} />
          </Button>
        }
      >
        {({
          DropdownMenuContent,
          DropdownMenuRadioGroup,
          DropdownMenuRadioItem,
        }) => (
          <DropdownMenuContent align='end'>
            <DropdownMenuRadioGroup
              value={params.category}
              onValueChange={params.onCategoryChange}
            >
              {more.map(({ label, id, Icon }) => (
                <DropdownMenuRadioItem key={id} value={id} className='gap-2'>
                  <Icon size={16} />
                  {label}
                </DropdownMenuRadioItem>
              ))}
            </DropdownMenuRadioGroup>
          </DropdownMenuContent>
        )}
      </DeferredMenu>
    </div>
  );
}
