import { useCallback, useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';

import { useAppDispatch } from '@/redux/hooks';
import { clearLocalCart, getCart } from '@/redux/slices/cartSlice';
import { checkPaymentStatus } from '@/services/http/order';
import { getErrorMessage } from '@/lib/apiError';

type PaymentViewState = 'loading' | 'paid' | 'pending' | 'failed';

export function Success() {
  const dispatch = useAppDispatch();
  const [searchParams] = useSearchParams();
  const orderId = searchParams.get('orderId') || searchParams.get('order_id');

  const [viewState, setViewState] = useState<PaymentViewState>(orderId ? 'loading' : 'failed');
  const [errorMessage, setErrorMessage] = useState<string | null>(orderId ? null : 'Missing order ID');

  const fetchStatus = useCallback(async () => {
    if (!orderId) {
      setViewState('failed');
      setErrorMessage('Missing order ID');
      return;
    }

    setViewState('loading');
    setErrorMessage(null);
    try {
      const result = await checkPaymentStatus(orderId);
      setViewState(result.paymentState);
      if (result.paymentState === 'paid') {
        dispatch(clearLocalCart());
        dispatch(getCart());
      }
    } catch (error) {
      setViewState('failed');
      setErrorMessage(getErrorMessage(error, 'There was an issue verifying your payment.'));
    }
  }, [orderId, dispatch]);

  useEffect(() => {
    fetchStatus();
  }, [fetchStatus]);

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50 px-4">
      <div className="text-center">
        {viewState === 'loading' && (
          <div className="flex flex-col items-center gap-4">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-spin border-t-blue-600"></div>
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-12 h-12 border-4 border-blue-200 rounded-full animate-spin animate-reverse border-t-blue-400"></div>
              </div>
            </div>
            <p className="text-lg font-medium text-gray-600 animate-pulse">Checking your payment status...</p>
          </div>
        )}

        {viewState === 'paid' && (
          <div className="flex flex-col items-center gap-4 animate-fadeIn">
            <div className="relative">
              <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-12 h-12 text-green-500 animate-check"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path>
                </svg>
              </div>
              <div className="absolute inset-0 animate-pulse-ring w-20 h-20 rounded-full border-4 border-green-300"></div>
            </div>
            <h1 className="text-2xl font-semibold text-green-600">Payment Successful!</h1>
            <p className="text-gray-600 max-w-md">
              Your order (ID: {orderId}) has been successfully paid and confirmed. Thank you for your purchase!
            </p>
            <Link
              to="/orders"
              className="mt-4 inline-block border border-gray-400 py-2 px-4 hover:bg-gray-100 rounded transition duration-300"
            >
              View Orders
            </Link>
          </div>
        )}

        {viewState === 'pending' && (
          <div className="flex flex-col items-center gap-4 animate-fadeIn">
            <div className="w-20 h-20 bg-yellow-100 rounded-full flex items-center justify-center">
              <svg
                className="w-10 h-10 text-yellow-600"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                ></path>
              </svg>
            </div>
            <h1 className="text-2xl font-semibold text-yellow-600">Waiting for Payment</h1>
            <p className="text-gray-600 max-w-md">
              Your order (ID: {orderId}) is still awaiting payment confirmation. Complete your payment via Virtual
              Account / QRIS / e-wallet, then check again.
            </p>
            <div className="flex gap-3 mt-4">
              <button
                type="button"
                onClick={fetchStatus}
                className="bg-gray-700 text-white py-2 px-4 hover:bg-gray-900 rounded transition duration-300"
              >
                Refresh Status
              </button>
              <Link
                to="/orders"
                className="inline-block border border-gray-400 py-2 px-4 hover:bg-gray-100 rounded transition duration-300"
              >
                View Orders
              </Link>
            </div>
          </div>
        )}

        {viewState === 'failed' && (
          <div className="flex flex-col items-center gap-4 animate-fadeIn">
            <div className="relative">
              <div className="w-20 h-20 bg-red-100 rounded-full flex items-center justify-center">
                <svg
                  className="w-12 h-12 text-red-500 animate-xmark"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"></path>
                </svg>
              </div>
              <div className="absolute inset-0 animate-pulse-ring w-20 h-20 rounded-full border-4 border-red-300"></div>
            </div>
            <h1 className="text-2xl font-semibold text-red-600">Payment Failed or Expired</h1>
            <p className="text-gray-600 max-w-md">
              {errorMessage || 'There was an issue verifying your payment.'}
              {orderId ? ` (Order ID: ${orderId})` : ''}
            </p>
            <Link
              to="/cart"
              className="mt-4 inline-block border border-gray-400 py-2 px-4 hover:bg-gray-100 rounded transition duration-300"
            >
              Back to Cart
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
