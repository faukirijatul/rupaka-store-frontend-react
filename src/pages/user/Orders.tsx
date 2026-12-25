import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Title } from '@/components/ui/Title';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { TrackingDialog } from '@/components/order/TrackingDialog';
import { OrdersSkeleton } from '@/components/skeletons/OrdersSkeleton';
import { CURRENCY } from '@/lib/shopConstants';
import { getErrorMessage } from '@/lib/apiError';
import { moveToTop } from '@/lib/moveToTop';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { getUserOrders } from '@/redux/slices/orderSlice';
import { getOrderTracking, type OrderTrackingResponse } from '@/services/http/order';
import type { OrderStatus } from '@/types';

const getStatusBadgeVariant = (status: OrderStatus) => {
  if (status === 'Delivered') return 'success';
  if (status === 'Shipped') return 'info';
  if (status === 'Cancelled' || status === 'Returned') return 'destructive';
  return 'warning';
};

export function Orders() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { getUserOrdersLoading, userOrders } = useAppSelector((state) => state.order);

  const [trackingByOrder, setTrackingByOrder] = useState<Record<string, OrderTrackingResponse>>({});
  const [trackingDialogOpen, setTrackingDialogOpen] = useState(false);
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<string | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

  useEffect(() => {
    dispatch(getUserOrders());
  }, [dispatch]);

  const currency = CURRENCY;

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy, HH:mm');
    } catch {
      return dateString;
    }
  };

  const handleTrackOrder = async (orderId: string) => {
    setActiveTrackingOrderId(orderId);
    setTrackingDialogOpen(true);

    if (trackingByOrder[orderId]) return;

    setTrackingLoading(true);
    try {
      const result = await getOrderTracking(orderId);
      setTrackingByOrder((prev) => ({ ...prev, [orderId]: result }));
    } catch (error) {
      setTrackingDialogOpen(false);
      toast.error(getErrorMessage(error, 'Failed to load tracking information'));
    } finally {
      setTrackingLoading(false);
    }
  };

  const activeTrackingData = activeTrackingOrderId ? (trackingByOrder[activeTrackingOrderId] ?? null) : null;

  return (
    <div className="border-t pt-16 min-h-[60vh]">
      <div className="text-2xl">
        <Title text1="YOUR" text2="ORDERS" />
      </div>

      {getUserOrdersLoading ? (
        <OrdersSkeleton />
      ) : userOrders && userOrders.length > 0 ? (
        <div className="space-y-8">
          {userOrders.map((order) => {
            const hasTracking = Boolean(order.shipping?.courier && order.shipping?.trackingNumber);

            return (
              <div key={order._id} className="border rounded-lg shadow-sm overflow-hidden">
                <div className="bg-gray-50 p-4 flex flex-col md:flex-row md:justify-between md:items-center gap-2">
                  <div>
                    <p className="font-medium">Order #{order._id.substring(order._id.length - 8)}</p>
                    <p className="text-sm text-gray-500">Placed on: {formatDate(order.createdAt)}</p>
                    <p className="text-sm text-gray-500">Last updated: {formatDate(order.updatedAt)}</p>
                  </div>
                  <div className="flex flex-col md:items-end gap-1.5">
                    <Badge variant={getStatusBadgeVariant(order.status)}>{order.status}</Badge>
                    <div className="flex items-center gap-2 text-xs text-gray-600">
                      <span>{order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}</span>
                      <Badge variant={order.payment ? 'success' : 'secondary'}>
                        {order.payment ? 'Paid' : 'Pending'}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                    <div className="flex flex-col gap-3">
                      <div>
                        <p className="text-sm font-medium mb-1">Shipping to:</p>
                        <p className="text-sm">
                          {order.deliveryData.fullName} | {order.deliveryData.phone}
                        </p>
                        <p className="text-sm">{order.deliveryData.email}</p>
                        <p className="text-sm">
                          {order.deliveryData.street && order.deliveryData.street + ', '}
                          {order.deliveryData.state}, {order.deliveryData.city}
                          {order.deliveryData.zipCode && ', ' + order.deliveryData.zipCode}
                        </p>
                        {order.shipping && (
                          <div className="mt-2 text-xs text-gray-600 space-y-0.5">
                            <p>
                              Courier: <span className="font-medium uppercase">{order.shipping.courier}</span>{' '}
                              {order.shipping.service}
                              {order.shipping.etd ? ` (${order.shipping.etd})` : ''}
                            </p>
                            {order.shipping.trackingNumber && (
                              <p>
                                Tracking No:{' '}
                                <span className="font-mono font-medium text-gray-800">
                                  {order.shipping.trackingNumber}
                                </span>
                              </p>
                            )}
                          </div>
                        )}
                      </div>

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="w-fit"
                        onClick={() => handleTrackOrder(order._id)}
                        disabled={!hasTracking}
                        title={!hasTracking ? 'Tracking number not available yet' : 'Track shipment'}
                      >
                        Track Order
                      </Button>
                    </div>
                    <div>
                      <p className="text-sm font-medium mb-1">Order Summary:</p>
                      <p className="text-sm">
                        Subtotal: {currency} {order.amount.toLocaleString('id')}
                      </p>
                      <p className="text-sm">
                        Shipping: {currency} {order.deliveryFee.toLocaleString('id')}
                      </p>
                      <p className="text-sm font-medium">
                        Total: {currency} {order.totalAmount.toLocaleString('id')}
                      </p>
                    </div>
                  </div>

                  <div className="border-t pt-4">
                    {order.products.map((item, index) => (
                      <div
                        key={index}
                        className="py-4 border-b last:border-b-0 text-gray-700 flex flex-col md:flex-row md:justify-between md:items-center gap-4"
                      >
                        <div className="flex items-center gap-6 text-sm flex-1">
                          <img
                            src={item.product.image[0].url}
                            alt={item.product.name}
                            className="w-16 sm:w-20 h-16 sm:h-20 object-cover rounded"
                          />
                          <div>
                            <p className="font-medium text-base line-clamp-2">{item.product.name}</p>
                            <div className="flex flex-wrap items-center gap-3 mt-2 text-base text-gray-700">
                              <p className="text-lg">
                                {currency} {item.product.price.toLocaleString('id')}
                              </p>
                              <p>Quantity: {item.quantity}</p>
                              <p>Size: {item.size}</p>
                            </div>
                          </div>
                        </div>
                        <div className="md:w-1/4 flex justify-end gap-2">
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => {
                              navigate(`/product/${item.product._id}`);
                              moveToTop();
                            }}
                          >
                            Details
                          </Button>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20">
          <h2 className="text-xl font-medium text-gray-700 mb-4">No Orders Found</h2>
          <p className="text-gray-500 mb-6">You haven't placed any orders yet. Start shopping now!</p>
          <Button onClick={() => navigate('/collection')}>Start Shopping</Button>
        </div>
      )}

      <TrackingDialog
        open={trackingDialogOpen}
        onOpenChange={setTrackingDialogOpen}
        loading={trackingLoading}
        data={activeTrackingData}
      />
    </div>
  );
}
