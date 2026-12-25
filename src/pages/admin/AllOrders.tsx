import { useEffect, useState } from 'react';
import { format } from 'date-fns';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Title } from '@/components/ui/Title';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { TrackingDialog } from '@/components/order/TrackingDialog';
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

const getStatusBadgeVariant = (status: OrderStatus) => {
  if (status === 'Delivered') return 'success';
  if (status === 'Shipped') return 'info';
  if (status === 'Cancelled' || status === 'Returned') return 'destructive';
  return 'warning';
};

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
  const [trackingDialogOpen, setTrackingDialogOpen] = useState(false);
  const [activeTrackingOrderId, setActiveTrackingOrderId] = useState<string | null>(null);
  const [trackingLoading, setTrackingLoading] = useState(false);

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
        ...(inputTracking !== undefined
          ? { trackingNumber: inputTracking }
          : currentTracking
            ? { trackingNumber: currentTracking }
            : {}),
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

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd MMM yyyy, HH:mm');
    } catch {
      return dateString;
    }
  };

  const activeTrackingData = activeTrackingOrderId ? (trackingByOrder[activeTrackingOrderId] ?? null) : null;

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
            <Select
              value={filterStatus || 'all'}
              onValueChange={(value) => setFilterStatus(value === 'all' ? '' : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                {validStatuses.map((status) => (
                  <SelectItem key={status} value={status}>
                    {status}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Payment Method</label>
            <Select
              value={filterPaymentMethod || 'all'}
              onValueChange={(value) => setFilterPaymentMethod(value === 'all' ? '' : value)}
            >
              <SelectTrigger>
                <SelectValue placeholder="All Methods" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Methods</SelectItem>
                <SelectItem value="cod">Cash on Delivery</SelectItem>
                <SelectItem value="online">Online Payment</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Sort By</label>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger>
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="createdAt">Date Created</SelectItem>
                <SelectItem value="totalAmount">Total Amount</SelectItem>
                <SelectItem value="status">Status</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Sort Order</label>
            <Select value={sortOrder} onValueChange={setSortOrder}>
              <SelectTrigger>
                <SelectValue placeholder="Sort order" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="desc">Descending</SelectItem>
                <SelectItem value="asc">Ascending</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>
        <Button onClick={handleFilterSort} className="mt-4">
          Apply Filters
        </Button>
      </div>

      {orders && orders.length > 0 ? (
        <div className="space-y-8">
          {orders.map((order) => {
            const currentInput = trackingInputs[order._id] ?? order.shipping?.trackingNumber ?? '';
            const hasTracking = Boolean(order.shipping?.courier && order.shipping?.trackingNumber);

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
                      <Badge variant={getStatusBadgeVariant(order.status)}>{order.status}</Badge>
                      <Select
                        value={order.status}
                        onValueChange={(value) =>
                          handleStatusUpdate(order._id, value as OrderStatus, order.shipping?.trackingNumber)
                        }
                      >
                        <SelectTrigger className="h-8 w-36 text-xs">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {validStatuses.map((status) => (
                            <SelectItem key={status} value={status}>
                              {status}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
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
                          <p className="text-xs text-gray-600 mt-1">
                            Courier: <span className="font-medium uppercase">{order.shipping.courier}</span>{' '}
                            {order.shipping.service} ({order.shipping.weight} g)
                          </p>
                        )}
                      </div>

                      {order.shipping && (
                        <div className="flex flex-wrap items-center gap-2">
                          <Input
                            type="text"
                            placeholder="Tracking number (AWB)"
                            value={currentInput}
                            onChange={(e) =>
                              setTrackingInputs((prev) => ({
                                ...prev,
                                [order._id]: e.target.value,
                              }))
                            }
                            className="h-8 w-52 text-xs"
                          />
                          <Button
                            type="button"
                            size="sm"
                            className="shrink-0"
                            onClick={() => handleSaveTracking(order._id, order.status)}
                          >
                            Save AWB
                          </Button>
                          <Button
                            type="button"
                            variant="outline"
                            size="sm"
                            className="shrink-0"
                            onClick={() => handleTrackOrder(order._id)}
                            disabled={!hasTracking}
                          >
                            Track Order
                          </Button>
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
          <p className="text-gray-500">No orders match your current filters.</p>
        </div>
      )}

      {orders && orders.length > 0 && (
        <div className="mt-8 flex justify-center gap-4">
          <Button variant="outline" onClick={() => handlePageChange(page - 1)} disabled={page === 1}>
            Previous
          </Button>
          <span className="self-center text-sm">
            Page {page} of {totalPages}
          </span>
          <Button variant="outline" onClick={() => handlePageChange(page + 1)} disabled={page === totalPages}>
            Next
          </Button>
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
