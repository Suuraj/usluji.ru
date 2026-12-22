import { useState, type RefObject } from 'react';
import { Modal } from '@/shared/ui/Modal';
import { Button } from '@/shared/ui/Button';
import { Input } from '@/shared/ui/Input';
import { SegmentedControl } from '@/shared/ui/SegmentedControl';
import { radii, useLocationContext } from '@/features/location/context';
import type { CatalogParams } from './useCatalogParams';

interface Props {
  params: CatalogParams;
  profiles: boolean;
  onClose: () => void;
  onReset: () => void;
  returnFocusRef: RefObject<HTMLButtonElement | null>;
}
export default function CatalogFiltersDialog({
  params,
  profiles,
  onClose,
  onReset,
  returnFocusRef,
}: Props) {
  const { location, setRadius } = useLocationContext();
  const [radius, setDraftRadius] = useState(location.radius);
  return (
    <Modal
      isOpen
      title='Фильтры'
      onClose={onClose}
      returnFocusRef={returnFocusRef}
    >
      <form
        className='space-y-6'
        onSubmit={(event) => {
          event.preventDefault();
          params.onMinimumChange(
            Number(new FormData(event.currentTarget).get('min')),
          );
          setRadius(radius);
          onClose();
        }}
      >
        <fieldset>
          <legend className='mb-2 text-sm font-semibold'>
            Радиус поиска · {location.label}
          </legend>
          <SegmentedControl
            ariaLabel='Радиус поиска'
            options={radii.map((r) => ({
              value: String(r),
              label: r + ' км',
            }))}
            value={String(radius)}
            onValueChange={(v) =>
              setDraftRadius(radii.find((r) => String(r) === v) ?? radius)
            }
          />
        </fieldset>
        <Input
          name='min'
          label={profiles ? 'Минимальный рейтинг' : 'Бюджет от, ₽'}
          defaultValue={params.minimum || ''}
          type='number'
          step={profiles ? 0.1 : 1}
          max={profiles ? 5 : undefined}
          min={0}
          placeholder='Не важно'
        />
        <div className='flex gap-2'>
          <Button
            variant='secondary'
            onClick={() => {
              onReset();
              onClose();
            }}
          >
            Сбросить
          </Button>
          <Button type='submit' className='flex-1'>
            Применить
          </Button>
        </div>
      </form>
    </Modal>
  );
}
