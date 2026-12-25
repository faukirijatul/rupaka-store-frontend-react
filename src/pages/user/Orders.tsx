import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Title } from '@/components/ui/Title';
import { OrdersSkeleton } from '@/components/skeletons/OrdersSkeleton';
import { CURRENCY } from '@/lib/shopConstants';
import { getErrorMessage } from '@/lib/apiError';
import { moveToTop } from '@/lib/moveToTop';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { getUserOrders } from '@/redux/slices/orderSlice';
import { getOrderTracking, type OrderTrackingResponse } from '@/services/http/order';

export function Orders() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { getUserOrdersLoading, userOrders } = useAppSelector((state) => state.order);

  const [trackingByOrder, setTrackingByOrder] = useState<Record<string, OrderTrackingResponse>>({});
  const [trackingLoadingId, setTrackingLoadingId] = useState<string | null>(null);
  const [openTrackingId, setOpenTrackingId] = useState<string | null>(null);

  useEffect(() => {
    dispatch(getUserOrders());
  }, [dispatch]);

  const currency = CURRENCY;

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy, HH:mm');
    } catch (error) {
      console.log(error);
      return dateString;
    }
  };

  const handleTrackOrder = async (orderId: string) => {
    if (openTrackingId === orderId) {
      setOpenTrackingId(null);
      return;
    }

    setOpenTrackingId(orderId);
    if (trackingByOrder[orderId]) return;

    setTrackingLoadingId(orderId);
    try {
      const result = await getOrderTracking(orderId);
      setTrackingByOrder((prev) => ({ ...prev, [orderId]: result }));
    } catch (error) {
      setOpenTrackingId(null);
      toast.error(getErrorMessage(error, 'Failed to load tracking information'));
    } finally {
      setTrackingLoadingId(null);
    }
  };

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
            const trackingData = trackingByOrder[order._id];
            const isTrackingOpen = openTrackingId === order._id;
            const hasTracking = Boolean(order.shipping?.courier && order.shipping?.trackingNumber);

            return (
              <div key={order._id} className="border rounded-lg shadow-sm overflow-hidden">
                <div className="bg-gray-50 p-4 flex flex-col md:flex-row md:justify-between md:items-center gap-2">
                  <div>
                    <p className="font-medium">Order #{order._id.substring(order._id.length - 8)}</p>
                    <p className="text-sm text-gray-500">Placed on: {formatDate(order.createdAt)}</p>
                    <p className="text-sm text-gray-500">Last updated: {formatDate(order.updatedAt)}</p>
                  </div>
                  <div className="flex flex-col md:items-end">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          order.status === 'Delivered'
                            ? 'bg-green-500'
                            : order.status === 'Shipped'
                              ? 'bg-blue-500'
                              : order.status === 'Cancelled'
                                ? 'bg-red-500'
                                : 'bg-yellow-500'
                        }`}
                      ></div>
                      <p className="text-sm md:text-base">{order.status}</p>
                    </div>
                    <p className="text-sm">
                      {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                      {order.payment ? ' (Paid)' : ' (Pending)'}
                    </p>
                  </div>
                </div>

                <div className="p-4">
                  <div className="flex flex-col md:flex-row justify-between gap-4 mb-4">
                    <div className="flex flex-col sm:flex-row gap-4 sm:gap-10">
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

                      <button
                        type="button"
                        onClick={() => handleTrackOrder(order._id)}
                        disabled={!hasTracking || trackingLoadingId === order._id}
                        className="border border-gray-400 p-2 h-fit text-sm rounded hover:bg-gray-50 transition disabled:opacity-50"
                        title={!hasTracking ? 'Tracking number not available yet' : 'Track shipment'}
                      >
                        {trackingLoadingId === order._id
                          ? 'Loading...'
                          : isTrackingOpen
                            ? 'Hide Tracking'
                            : 'Track Order'}
                      </button>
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

                  {isTrackingOpen && trackingData && (
                    <div className="mb-4 p-3 bg-gray-50 border rounded text-xs space-y-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <p className="font-semibold text-gray-800">
                          {trackingData.courier.toUpperCase()} — {trackingData.trackingNumber}
                        </p>
                        {trackingData.tracking?.summary?.status && (
                          <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-700 font-medium">
                            {trackingData.tracking.summary.status}
                          </span>
                        )}
                      </div>
                      {trackingData.tracking?.manifest && trackingData.tracking.manifest.length > 0 ? (
                        <ul className="space-y-1.5 border-t pt-2">
                          {trackingData.tracking.manifest.map((entry, idx) => (
                            <li key={idx} className="flex flex-col sm:flex-row sm:justify-between gap-0.5">
                              <span className="text-gray-800">{entry.manifest_description}</span>
                              <span className="text-gray-500 whitespace-nowrap">
                                {[entry.city_name, entry.manifest_date, entry.manifest_time].filter(Boolean).join(' · ')}
                              </span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-gray-500 border-t pt-2">No tracking history available yet.</p>
                      )}
                    </div>
                  )}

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
                          <button
                            className="border border-gray-400 p-2 text-sm rounded hover:bg-gray-50 transition"
                            onClick={() => {
                              navigate(`/product/${item.product._id}`);
                              moveToTop();
                            }}
                          >
                            Details
                          </button>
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
          <button
            className="bg-gray-700 text-white py-2 px-4 hover:bg-gray-900 transition-colors rounded"
            onClick={() => navigate('/collection')}
          >
            Start Shopping
          </button>
        </div>
      )}
    </div>
  );
}
