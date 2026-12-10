import {
  useMyResponses,
  useOrder,
  useOrderResponses,
  useRespondToOrder,
  useUpdateResponseStatus,
} from '../../hooks/queries';
import {
  Badge,
  Button,
  Card,
  LocationIcon,
  StatusState,
  TelegramLink,
} from '../ui/Base';
import { Avatar } from '../ui/Avatar';
import { formatPrice } from '../../utils/format';

export const OrderPage = ({
  orderId,
  user,
  onProfileClick,
}: {
  orderId: string;
  user: { id: string; name: string } | null;
  onProfileClick: (id: string) => void;
}) => {
  const { data: order, isLoading, isError } = useOrder(orderId);
  const isOwner = Boolean(order && user?.id === order.user_id);

  const { data: responses = [] } = useOrderResponses(orderId, isOwner);
  const { data: myResponses = [] } = useMyResponses(
    Boolean(user && order && !isOwner),
  );
  const hasResponded = myResponses.some((r) => r.order_id === orderId);

  const respondMutation = useRespondToOrder(orderId);
  const updateStatusMutation = useUpdateResponseStatus(orderId);

  const handleRespond = async () => {
    try {
      await respondMutation.mutateAsync();
    } catch {
      alert('Ошибка при отклике');
    }
  };

  const handleStatusUpdate = async (
    respId: string,
    status: 'accepted' | 'rejected',
  ) => {
    try {
      await updateStatusMutation.mutateAsync({ responseId: respId, status });
    } catch {
      alert('Ошибка обновления');
    }
  };

  if (isLoading) return <StatusState message='Загрузка...' />;
  if (isError || !order) return <StatusState message='Заказ не найден' />;

  return (
    <div className='mx-auto max-w-3xl pb-20 text-left'>
      <Card className='mb-6 rounded-4xl p-10'>
        <div className='mb-6 flex items-center justify-between border-b border-stone-100 pb-6 dark:border-stone-800'>
          <div
            onClick={() => onProfileClick(order.user_id)}
            className='group flex cursor-pointer items-center gap-4'
          >
            <Avatar
              src={order.photo_url}
              name={order.user_name || ''}
              className='h-16 w-16 text-2xl'
            />
            <div>
              <p className='text-xl font-black tracking-tight text-stone-700 transition-colors group-hover:text-blue-600 dark:text-stone-300 dark:group-hover:text-amber-500'>
                {order.user_name}
              </p>
              <div className='mt-1 flex items-center gap-1'>
                {order.user_rating != null && (
                  <Badge variant='rating'>
                    ★ {order.user_rating.toFixed(1)}
                  </Badge>
                )}
                {order.address && (
                  <Badge variant='neutral'>
                    <LocationIcon />
                    {order.address}
                  </Badge>
                )}
              </div>
            </div>
          </div>

          <TelegramLink username={order.tg_username} />
        </div>

        <div className='space-y-6'>
          <div className='flex items-start justify-between gap-4 text-2xl font-black'>
            <h1 className='text-stone-900 dark:text-stone-100'>
              {order.title}
            </h1>
            {order.price != null && (
              <p className='shrink-0 text-blue-600 dark:text-amber-500'>
                {formatPrice(order.price)}
              </p>
            )}
          </div>

          <p className='text-lg leading-relaxed font-medium whitespace-pre-wrap text-stone-500'>
            {order.description}
          </p>
        </div>

        {!isOwner && user && (
          <div className='mt-6 flex justify-center border-t border-stone-100 pt-6 dark:border-stone-800'>
            <Button
              onClick={handleRespond}
              className='px-12 py-4'
              isDisabled={hasResponded}
            >
              {hasResponded ? 'Вы уже откликнулись' : 'Откликнуться'}
            </Button>
          </div>
        )}
      </Card>

      {isOwner && (
        <div className='space-y-4 px-2'>
          <h3 className='ml-4 text-xs font-medium tracking-widest text-stone-500 uppercase'>
            Отклики ({responses.length})
          </h3>
          {responses.length > 0 ? (
            <div className='grid gap-3'>
              {responses.map((resp) => (
                <Card
                  key={resp.id}
                  className='flex items-center justify-between border-stone-100 p-6 dark:border-stone-800'
                >
                  <div
                    onClick={() => onProfileClick(resp.user_id)}
                    className='group flex cursor-pointer items-center gap-4'
                  >
                    <Avatar
                      src={resp.photo_url}
                      name={resp.user_name || ''}
                      className='h-12 w-12 text-lg'
                    />
                    <div>
                      <p className='font-black text-stone-700 transition-colors group-hover:text-blue-600 dark:text-stone-300 dark:group-hover:text-amber-500'>
                        {resp.user_name}
                      </p>
                      {resp.user_rating != null && (
                        <p className='text-xs font-medium tracking-widest text-amber-500 uppercase'>
                          ★ {resp.user_rating.toFixed(1)}
                        </p>
                      )}
                    </div>
                  </div>
                  <div className='flex items-center gap-3'>
                    {resp.status === 'pending' ? (
                      <>
                        <Button
                          variant='danger'
                          onClick={() =>
                            handleStatusUpdate(resp.id, 'rejected')
                          }
                        >
                          Отклонить
                        </Button>
                        <Button
                          onClick={() =>
                            handleStatusUpdate(resp.id, 'accepted')
                          }
                          className='px-4 py-2'
                        >
                          Принять
                        </Button>
                      </>
                    ) : (
                      <Badge
                        className={`tracking-widest uppercase ${
                          resp.status === 'accepted'
                            ? 'border-green-500/20 bg-green-500/5 text-green-500'
                            : 'border-red-500/20 bg-red-500/5 text-red-500'
                        }`}
                      >
                        {resp.status === 'accepted' ? 'Принят' : 'Отклонен'}
                      </Badge>
                    )}
                  </div>
                </Card>
              ))}
            </div>
          ) : (
            <div className='rounded-2xl border border-dashed border-stone-200 bg-stone-100/30 py-10 text-center dark:border-stone-800 dark:bg-stone-800/20'>
              <p className='text-xs font-black tracking-widest text-stone-500 uppercase'>
                Откликов нет
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};
