import { DeferredMenu } from '@/shared/ui/DeferredPopup';
import { sorts, type SortOption, type CatalogType } from './sorting';
import { ArrowDownUp, ChevronDown } from 'lucide-react';

import { Button } from '@/shared/ui/Button';

interface SortMenuProps {
  activeTab: CatalogType;
  sortBy: SortOption;
  setSortBy: (sort: SortOption) => void;
}

export const SortMenu = ({ activeTab, sortBy, setSortBy }: SortMenuProps) => {
  const options = sorts[activeTab];
  const label = options.find((option) => option.id === sortBy)?.label;
  return (
    <DeferredMenu
      trigger={
        <Button
          variant='ghost'
          aria-label={`Сортировка · ${label}`}
          className='px-2 font-medium'
        >
          <ArrowDownUp aria-hidden='true' />
          <span className='hidden sm:block'>{label}</span>
          <ChevronDown className='hidden sm:block' />
        </Button>
      }
    >
      {({
        DropdownMenuContent,
        DropdownMenuRadioGroup,
        DropdownMenuRadioItem,
      }) => (
        <DropdownMenuContent align='end' aria-label='Сортировка'>
          <DropdownMenuRadioGroup
            value={sortBy}
            onValueChange={(selected) => {
              const option = options.find(
                (candidate) => candidate.id === selected,
              );
              if (option) setSortBy(option.id);
            }}
          >
            {options.map((option) => (
              <DropdownMenuRadioItem key={option.id} value={option.id}>
                {option.label}
              </DropdownMenuRadioItem>
            ))}
          </DropdownMenuRadioGroup>
        </DropdownMenuContent>
      )}
    </DeferredMenu>
  );
};
