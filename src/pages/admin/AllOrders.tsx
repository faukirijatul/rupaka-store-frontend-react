import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Title } from '@/components/ui/Title';
import { OrdersSkeleton } from '@/components/skeletons/OrdersSkeleton';
import { CURRENCY } from '@/lib/shopConstants';
import { getErrorMessage } from '@/lib/apiError';
import { moveToTop } from '@/lib/moveToTop';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { getAllOrders, updateOrderStatus } from '@/redux/slices/orderSlice';
import { getOrderTracking, type OrderTrackingResponse } from '@/services/http/order';
import type { OrderStatus } from '@/types';

interface OrderFilterParams {
  page: number;
  status: string;
  paymentMethod: string;
  sortBy: string;
  sortOrder: string;
}

const validStatuses: OrderStatus[] = [
  'Unpaid',
  'Placed',
  'Processing',
  'Shipped',
  'Delivered',
  'Cancelled',
  'Returned',
];

export function AllOrders() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const [searchParams, setSearchParams] = useSearchParams();
  const { getOrdersLoading, orders, totalPages } = useAppSelector((state) => state.order);
  const currency = CURRENCY;

  const [filterStatus, setFilterStatus] = useState('');
  const [filterPaymentMethod, setFilterPaymentMethod] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortOrder, setSortOrder] = useState('desc');
  const [page, setPage] = useState(1);
  const limit = 10;

  const [trackingInputs, setTrackingInputs] = useState<Record<string, string>>({});
  const [trackingByOrder, setTrackingByOrder] = useState<Record<string, OrderTrackingResponse>>({});
  const [trackingLoadingId, setTrackingLoadingId] = useState<string | null>(null);
  const [openTrackingId, setOpenTrackingId] = useState<string | null>(null);

  const fetchOrders = (params: OrderFilterParams) => {
    dispatch(
      getAllOrders({
        page: params.page,
        limit,
        status: params.status,
        paymentMethod: params.paymentMethod,
        sortBy: params.sortBy,
        sortOrder: params.sortOrder,
      })
    );
  };

  useEffect(() => {
    const params: OrderFilterParams = {
      page: Number(searchParams.get('page')) || 1,
      status: searchParams.get('status') || '',
      paymentMethod: searchParams.get('paymentMethod') || '',
      sortBy: searchParams.get('sortBy') || 'createdAt',
      sortOrder: searchParams.get('sortOrder') || 'desc',
    };
    setPage(params.page);
    setFilterStatus(params.status);
    setFilterPaymentMethod(params.paymentMethod);
    setSortBy(params.sortBy);
    setSortOrder(params.sortOrder);
    fetchOrders(params);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams, dispatch]);

  const handleFilterSort = () => {
    setPage(1);
    setSearchParams({
      page: '1',
      status: filterStatus,
      paymentMethod: filterPaymentMethod,
      sortBy,
      sortOrder,
    });
  };

  const handlePageChange = (newPage: number) => {
    setPage(newPage);
    setSearchParams({
      page: String(newPage),
      status: filterStatus,
      paymentMethod: filterPaymentMethod,
      sortBy,
      sortOrder,
    });
  };

  const handleStatusUpdate = (orderId: string, newStatus: OrderStatus, currentTracking?: string) => {
    const inputTracking = trackingInputs[orderId];
    dispatch(
      updateOrderStatus({
        orderId,
        status: newStatus,
        ...(inputTracking !== undefined ? { trackingNumber: inputTracking } : currentTracking ? { trackingNumber: currentTracking } : {}),
      })
    );
  };

  const handleSaveTracking = (orderId: string, status: OrderStatus) => {
    const value = (trackingInputs[orderId] ?? '').trim();
    if (!value) {
      toast.error('Tracking number is required');
      return;
    }
    dispatch(updateOrderStatus({ orderId, status, trackingNumber: value }));
    setTrackingByOrder((prev) => {
      const next = { ...prev };
      delete next[orderId];
      return next;
    });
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

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy, HH:mm');
    } catch (error) {
      console.log(error);
      return dateString;
    }
  };

  if (getOrdersLoading) {
    return (
      <div className="border-t pt-16 min-h-[60vh]">
        <div className="text-2xl mb-6">
          <Title text1="ALL" text2="ORDERS" />
        </div>
        <OrdersSkeleton />
      </div>
    );
  }

  return (
    <div className="border-t pt-16 min-h-[60vh]">
      <div className="text-2xl mb-6">
        <Title text1="ALL" text2="ORDERS" />
      </div>

      <div className="mb-6 bg-gray-50 p-4 rounded-lg">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Status</label>
            <select
              value={filterStatus}
              onChange={(e) => setFilterStatus(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="">All Status</option>
              {validStatuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Payment Method</label>
            <select
              value={filterPaymentMethod}
              onChange={(e) => setFilterPaymentMethod(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="">All Methods</option>
              <option value="cod">Cash on Delivery</option>
              <option value="online">Online Payment</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Sort By</label>
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} className="w-full p-2 border rounded">
              <option value="createdAt">Date Created</option>
              <option value="totalAmount">Total Amount</option>
              <option value="status">Status</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Sort Order</label>
            <select
              value={sortOrder}
              onChange={(e) => setSortOrder(e.target.value)}
              className="w-full p-2 border rounded"
            >
              <option value="desc">Descending</option>
              <option value="asc">Ascending</option>
            </select>
          </div>
        </div>
        <button
          onClick={handleFilterSort}
          className="mt-4 bg-gray-700 text-white py-2 px-4 rounded hover:bg-gray-900 transition"
        >
          Apply Filters
        </button>
      </div>

      {orders && orders.length > 0 ? (
        <div className="space-y-8">
          {orders.map((order) => {
            const currentInput = trackingInputs[order._id] ?? order.shipping?.trackingNumber ?? '';
            const hasTracking = Boolean(order.shipping?.courier && order.shipping?.trackingNumber);
            const trackingData = trackingByOrder[order._id];
            const isTrackingOpen = openTrackingId === order._id;

            return (
              <div key={order._id} className="border rounded-lg shadow-sm overflow-hidden">
                <div className="bg-gray-50 p-4 flex flex-col md:flex-row md:justify-between md:items-center gap-2">
                  <div>
                    <p className="font-medium">Order #{order._id.substring(order._id.length - 8)}</p>
                    <p className="text-sm text-gray-500">Placed on: {formatDate(order.createdAt)}</p>
                    <p className="text-sm text-gray-500">Last updated: {formatDate(order.updatedAt)}</p>
                  </div>
                  <div className="flex flex-col md:items-end gap-2">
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
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusUpdate(
                            order._id,
                            e.target.value as OrderStatus,
                            order.shipping?.trackingNumber
                          )
                        }
                        className="p-1 border rounded text-sm"
                      >
                        {validStatuses.map((status) => (
                          <option key={status} value={status}>
                            {status}
                          </option>
                        ))}
                      </select>
                    </div>
                    <p className="text-sm">
                      {order.paymentMethod === 'cod' ? 'Cash on Delivery' : 'Online Payment'}
                      {order.payment ? ' (Paid)' : ' (Pending)'}
                    </p>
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
                          <p className="text-xs text-gray-600 mt-1">
                            Courier: <span className="font-medium uppercase">{order.shipping.courier}</span>{' '}
                            {order.shipping.service} ({order.shipping.weight} g)
                          </p>
                        )}
                      </div>

                      {order.shipping && (
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="text"
                            placeholder="Tracking number (AWB)"
                            value={currentInput}
                            onChange={(e) =>
                              setTrackingInputs((prev) => ({
                                ...prev,
                                [order._id]: e.target.value,
                              }))
                            }
                            className="border border-gray-300 rounded px-2.5 py-1.5 text-xs w-52"
                          />
                          <button
                            type="button"
                            onClick={() => handleSaveTracking(order._id, order.status)}
                            className="bg-gray-700 text-white px-3 py-1.5 text-xs rounded hover:bg-gray-900 transition"
                          >
                            Save AWB
                          </button>
                          <button
                            type="button"
                            onClick={() => handleTrackOrder(order._id)}
                            disabled={!hasTracking || trackingLoadingId === order._id}
                            className="border border-gray-400 px-3 py-1.5 text-xs rounded hover:bg-gray-50 transition disabled:opacity-50"
                          >
                            {trackingLoadingId === order._id
                              ? 'Loading...'
                              : isTrackingOpen
                                ? 'Hide Tracking'
                                : 'Track Order'}
                          </button>
                        </div>
                      )}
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
          <p className="text-gray-500">No orders match your current filters.</p>
        </div>
      )}

      {orders && orders.length > 0 && (
        <div className="mt-8 flex justify-center gap-4">
          <button
            onClick={() => handlePageChange(page - 1)}
            disabled={page === 1}
            className="px-4 py-2 border rounded disabled:opacity-50 hover:bg-gray-100"
          >
            Previous
          </button>
          <span className="self-center">
            Page {page} of {totalPages}
          </span>
          <button
            onClick={() => handlePageChange(page + 1)}
            disabled={page === totalPages}
            className="px-4 py-2 border rounded disabled:opacity-50 hover:bg-gray-100"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
