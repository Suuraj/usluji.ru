import {
  cloneElement,
  useState,
  type ButtonHTMLAttributes,
  type ReactElement,
  type ReactNode,
} from 'react';
import { toast } from 'sonner';

type Trigger = ReactElement<ButtonHTMLAttributes<HTMLButtonElement>>;
interface Props<T extends object> {
  trigger: Trigger;
  load: () => Promise<T>;
  kind?: 'menu' | 'dialog';
  children: (module: T, trigger: Trigger) => ReactNode;
}

export function DeferredPopup<T extends object>({
  trigger,
  load,
  kind = 'menu',
  children,
}: Props<T>) {
  const [module, setModule] = useState<T>();
  const [pending, setPending] = useState(false);
  if (module) return children(module, trigger);
  async function open() {
    if (pending) return;
    setPending(true);
    try {
      const loaded = await load();
      setModule(loaded);
    } catch {
      toast.error('Не удалось загрузить меню. Попробуйте ещё раз.');
    } finally {
      setPending(false);
    }
  }
  return cloneElement(trigger, {
    'aria-haspopup': kind,
    'aria-expanded': false,
    'aria-busy': pending,
    onClick: open,
    onKeyDown: (event) => {
      if (kind === 'menu' && event.key === 'ArrowDown') {
        event.preventDefault();
        void open();
      }
    },
  });
}

type MenuModule = typeof import('./DropdownMenu');
export function DeferredMenu({
  trigger,
  children,
}: {
  trigger: Trigger;
  children: (menu: MenuModule) => ReactNode;
}) {
  return (
    <DeferredPopup trigger={trigger} load={() => import('./DropdownMenu')}>
      {(menu, button) => (
        <menu.DropdownMenu defaultOpen>
          <menu.DropdownMenuTrigger asChild>{button}</menu.DropdownMenuTrigger>
          {children(menu)}
        </menu.DropdownMenu>
      )}
    </DeferredPopup>
  );
}
