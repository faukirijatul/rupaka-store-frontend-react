import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';

import { Title } from '@/components/ui/Title';
import { CartTotal } from '@/components/cart/CartTotal';
import { CURRENCY } from '@/lib/shopConstants';
import { getErrorMessage } from '@/lib/apiError';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { createOrder, createOrderStripe } from '@/redux/slices/orderSlice';
import { getCart, selectCartAmount } from '@/redux/slices/cartSlice';
import { calculateShippingRates, searchDestinations } from '@/services/http/shipping';
import { deliverySchema } from '@/schemas';
import type {
  CartItem,
  CreateOrderPayload,
  DeliveryData,
  PaymentMethod,
  ShippingDestination,
  ShippingRate,
} from '@/types';

const CHECKOUT_DRAFT_KEY = 'rupaka_checkout_draft';

interface CheckoutDraft {
  form: DeliveryData;
  method: PaymentMethod;
  destinationQuery: string;
  selectedDestination: ShippingDestination | null;
  selectedRate: ShippingRate | null;
}

const loadCheckoutDraft = (): CheckoutDraft | null => {
  try {
    const raw = sessionStorage.getItem(CHECKOUT_DRAFT_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as CheckoutDraft;
  } catch {
    return null;
  }
};

const saveCheckoutDraft = (draft: CheckoutDraft) => {
  try {
    sessionStorage.setItem(CHECKOUT_DRAFT_KEY, JSON.stringify(draft));
  } catch {
    // Ignore storage quota or disabled storage errors.
  }
};

const clearCheckoutDraft = () => {
  try {
    sessionStorage.removeItem(CHECKOUT_DRAFT_KEY);
  } catch {
    // Ignore storage errors.
  }
};

export function PlaceOrder() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { user } = useAppSelector((state) => state.user);
  const { createOrderLoading } = useAppSelector((state) => state.order);
  const cartData = useAppSelector((state) => state.cart.items);
  const amount = useAppSelector(selectCartAmount);

  const initialDraft = loadCheckoutDraft();
  const [method, setMethod] = useState<PaymentMethod>(initialDraft?.method ?? 'online');
  const [isGettingCart, setIsGettingCart] = useState(false);

  const [destinationQuery, setDestinationQuery] = useState(initialDraft?.destinationQuery ?? '');
  const [destinationOptions, setDestinationOptions] = useState<ShippingDestination[]>([]);
  const [destinationLoading, setDestinationLoading] = useState(false);
  const [showDestinationDropdown, setShowDestinationDropdown] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState<ShippingDestination | null>(
    initialDraft?.selectedDestination ?? null
  );

  const [shippingRates, setShippingRates] = useState<ShippingRate[]>([]);
  const [shippingWeight, setShippingWeight] = useState<number>(0);
  const [ratesLoading, setRatesLoading] = useState(false);
  const [selectedRate, setSelectedRate] = useState<ShippingRate | null>(initialDraft?.selectedRate ?? null);

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<DeliveryData>({
    resolver: zodResolver(deliverySchema),
    defaultValues: initialDraft?.form ?? {
      fullName: '',
      email: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: 'Indonesia',
      phone: '',
    },
  });

  const watchedForm = watch();

  useEffect(() => {
    saveCheckoutDraft({
      form: watchedForm,
      method,
      destinationQuery,
      selectedDestination,
      selectedRate,
    });
  }, [watchedForm, method, destinationQuery, selectedDestination, selectedRate]);

  useEffect(() => {
    const trimmed = destinationQuery.trim();
    if (trimmed.length < 2 || (selectedDestination && trimmed === selectedDestination.label)) {
      setDestinationOptions([]);
      return;
    }

    const timer = setTimeout(async () => {
      setDestinationLoading(true);
      try {
        const res = await searchDestinations(trimmed, 10, 0);
        setDestinationOptions(res.destinations || []);
        setShowDestinationDropdown(true);
      } catch (error) {
        setDestinationOptions([]);
        toast.error(getErrorMessage(error, 'Failed to search destinations'));
      } finally {
        setDestinationLoading(false);
      }
    }, 350);

    return () => clearTimeout(timer);
  }, [destinationQuery, selectedDestination]);

  useEffect(() => {
    if (!selectedDestination || cartData.length === 0) {
      setShippingRates([]);
      setSelectedRate(null);
      setShippingWeight(0);
      return;
    }

    let cancelled = false;
    const fetchRates = async () => {
      setRatesLoading(true);
      try {
        const res = await calculateShippingRates({
          destinationId: String(selectedDestination.id),
          products: cartData.map((item) => ({
            product: item.product._id,
            quantity: item.quantity,
          })),
        });
        if (cancelled) return;
        const rates = res.rates || [];
        setShippingRates(rates);
        setShippingWeight(res.weight || 0);
        setSelectedRate((prev) => {
          if (prev) {
            const existing = rates.find((r) => r.code === prev.code && r.service === prev.service);
            if (existing) return existing;
          }
          return rates[0] ?? null;
        });
      } catch (error) {
        if (cancelled) return;
        setShippingRates([]);
        setSelectedRate(null);
        toast.error(getErrorMessage(error, 'Failed to calculate shipping rates'));
      } finally {
        if (!cancelled) setRatesLoading(false);
      }
    };

    fetchRates();
    return () => {
      cancelled = true;
    };
  }, [selectedDestination, cartData]);

  const handleSelectDestination = (dest: ShippingDestination) => {
    setSelectedDestination(dest);
    setDestinationQuery(dest.label);
    setShowDestinationDropdown(false);
    setValue('city', dest.city_name, { shouldValidate: true });
    setValue('state', dest.province_name, { shouldValidate: true });
    setValue('zipCode', dest.zip_code || '', { shouldValidate: true });
    setValue('country', 'Indonesia', { shouldValidate: true });
  };

  const onSubmit = async (data: DeliveryData) => {
    if (!selectedDestination || !selectedRate) {
      toast.error('Please select a shipping destination and courier');
      return;
    }

    if (!user) {
      saveCheckoutDraft({
        form: data,
        method,
        destinationQuery,
        selectedDestination,
        selectedRate,
      });
      toast.info('Please log in to place your order');
      navigate('/login?redirect=/place-order');
      return;
    }

    setIsGettingCart(true);
    const cartResult = await dispatch(getCart());
    setIsGettingCart(false);

    let freshCartItems: CartItem[] = cartData;
    let freshAmountValue = amount;

    if (getCart.fulfilled.match(cartResult)) {
      freshCartItems = cartResult.payload.cart.products || [];
      freshAmountValue = freshCartItems.reduce((total, item) => {
        const price = item.product.price;
        return total + price * item.quantity;
      }, 0);
    }

    const updatedData: CreateOrderPayload = {
      products: freshCartItems.map((item) => ({
        product: item.product._id,
        quantity: item.quantity,
        size: item.size,
      })),
      amount: freshAmountValue,
      deliveryFee: selectedRate.cost,
      totalAmount: freshAmountValue + selectedRate.cost,
      deliveryData: data,
      shipping: {
        destinationId: String(selectedDestination.id),
        destinationLabel: selectedDestination.label,
        courier: selectedRate.code,
        service: selectedRate.service,
      },
      paymentMethod: method,
    };

    if (method === 'cod') {
      const result = await dispatch(createOrder(updatedData));
      if (createOrder.fulfilled.match(result)) {
        clearCheckoutDraft();
        navigate('/orders');
      }
    } else if (method === 'online') {
      const result = await dispatch(createOrderStripe(updatedData));
      if (createOrderStripe.fulfilled.match(result)) {
        clearCheckoutDraft();
      }
    }
  };

  const shippingLabel = selectedRate ? `${selectedRate.code.toUpperCase()} ${selectedRate.service}` : undefined;

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t"
    >
      <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
        <div className="text-xl sm:text-2xl my-3">
          <Title text1="DELIVERY" text2="INFORMATION" />
        </div>

        <div>
          <label htmlFor="fullName" className="block text-xs font-medium text-gray-700 mb-1">
            Full Name <span className="text-red-500">*</span>
          </label>
          <input
            id="fullName"
            type="text"
            placeholder="e.g. Budi Santoso"
            {...register('fullName')}
            className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.fullName ? 'border-red-500' : ''}`}
            required
          />
          {errors.fullName && <p className="w-full text-left text-xs text-red-600 mt-1">{errors.fullName.message}</p>}
        </div>

        <div>
          <label htmlFor="email" className="block text-xs font-medium text-gray-700 mb-1">
            Email Address <span className="text-red-500">*</span>
          </label>
          <input
            id="email"
            type="email"
            placeholder="e.g. budi@example.com"
            {...register('email')}
            className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.email ? 'border-red-500' : ''}`}
            required
          />
          {errors.email && <p className="w-full text-left text-xs text-red-600 mt-1">{errors.email.message}</p>}
        </div>

        <div className="relative">
          <label htmlFor="destination" className="block text-xs font-medium text-gray-700 mb-1">
            Destination (Subdistrict / District / City) <span className="text-red-500">*</span>
          </label>
          <input
            id="destination"
            type="text"
            placeholder="Type e.g. Bandung, Tebet, or Klapanunggal"
            value={destinationQuery}
            onChange={(e) => {
              setDestinationQuery(e.target.value);
              if (selectedDestination) {
                setSelectedDestination(null);
                setSelectedRate(null);
              }
            }}
            onFocus={() => {
              if (destinationOptions.length > 0) setShowDestinationDropdown(true);
            }}
            className="border border-gray-300 rounded py-1.5 px-3.5 w-full"
            required
          />
          {!selectedDestination && (
            <p className="text-[11px] text-gray-500 mt-1">
              Select a location from the dropdown to calculate shipping rates.
            </p>
          )}
          {destinationLoading && <p className="text-xs text-gray-500 mt-1">Searching locations...</p>}
          {showDestinationDropdown && destinationOptions.length > 0 && (
            <ul className="absolute z-20 left-0 right-0 mt-1 max-h-56 overflow-y-auto bg-white border border-gray-300 rounded shadow-lg">
              {destinationOptions.map((dest) => (
                <li key={dest.id}>
                  <button
                    type="button"
                    onClick={() => handleSelectDestination(dest)}
                    className="w-full text-left px-3 py-2 text-xs hover:bg-gray-100 border-b last:border-b-0"
                  >
                    {dest.label}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <div>
          <label htmlFor="street" className="block text-xs font-medium text-gray-700 mb-1">
            Street Address <span className="text-red-500">*</span>
          </label>
          <input
            id="street"
            type="text"
            placeholder="Street name, house number, RT/RW"
            {...register('street')}
            className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.street ? 'border-red-500' : ''}`}
            required
          />
          {errors.street && <p className="w-full text-left text-xs text-red-600 mt-1">{errors.street.message}</p>}
        </div>

        <div className="flex gap-3">
          <div className="w-full">
            <label htmlFor="city" className="block text-xs font-medium text-gray-700 mb-1">
              City <span className="text-red-500">*</span>
            </label>
            <input
              id="city"
              type="text"
              placeholder="City"
              {...register('city')}
              className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.city ? 'border-red-500' : ''}`}
              required
            />
            {errors.city && <p className="w-full text-xs text-red-600 mt-1">{errors.city.message}</p>}
          </div>
          <div className="w-full">
            <label htmlFor="state" className="block text-xs font-medium text-gray-700 mb-1">
              Province / State <span className="text-red-500">*</span>
            </label>
            <input
              id="state"
              type="text"
              placeholder="Province / State"
              {...register('state')}
              className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.state ? 'border-red-500' : ''}`}
              required
            />
            {errors.state && <p className="w-full text-xs text-red-600 mt-1">{errors.state.message}</p>}
          </div>
        </div>

        <div className="flex gap-3">
          <div className="w-full">
            <label htmlFor="zipCode" className="block text-xs font-medium text-gray-700 mb-1">
              Zip Code <span className="text-red-500">*</span>
            </label>
            <input
              id="zipCode"
              type="number"
              placeholder="e.g. 16710"
              {...register('zipCode')}
              className={`border border-gray-300 rounded py-1.5 px-3.5 w-full no-spinner ${errors.zipCode ? 'border-red-500' : ''}`}
            />
            {errors.zipCode && <p className="w-full text-xs text-red-600 mt-1">{errors.zipCode.message}</p>}
          </div>
          <div className="w-full">
            <label htmlFor="country" className="block text-xs font-medium text-gray-700 mb-1">
              Country <span className="text-red-500">*</span>
            </label>
            <input
              id="country"
              type="text"
              placeholder="Country"
              {...register('country')}
              className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.country ? 'border-red-500' : ''}`}
              required
            />
            {errors.country && <p className="w-full text-xs text-red-600 mt-1">{errors.country.message}</p>}
          </div>
        </div>

        <div>
          <label htmlFor="phone" className="block text-xs font-medium text-gray-700 mb-1">
            Phone Number <span className="text-red-500">*</span>
          </label>
          <input
            id="phone"
            type="text"
            placeholder="e.g. +6281234567890"
            {...register('phone')}
            className={`border border-gray-300 rounded py-1.5 px-3.5 w-full no-spinner ${errors.phone ? 'border-red-500' : ''}`}
            required
          />
          {errors.phone && <p className="w-full text-xs text-red-600 mt-1">{errors.phone.message}</p>}
        </div>

        {selectedDestination && (
          <div className="mt-2">
            <div className="flex items-center justify-between mb-2">
              <p className="text-sm font-semibold text-gray-700">Shipping Courier</p>
              {shippingWeight > 0 && <p className="text-xs text-gray-500">Total weight: {shippingWeight} g</p>}
            </div>

            {ratesLoading ? (
              <p className="text-xs text-gray-500">Calculating shipping rates...</p>
            ) : shippingRates.length === 0 ? (
              <p className="text-xs text-red-600">No shipping services available for this destination.</p>
            ) : (
              <div className="flex flex-col gap-2 max-h-56 overflow-y-auto pr-1">
                {shippingRates.map((rate) => {
                  const isSelected = selectedRate?.code === rate.code && selectedRate?.service === rate.service;
                  return (
                    <button
                      type="button"
                      key={`${rate.code}-${rate.service}`}
                      onClick={() => setSelectedRate(rate)}
                      className={`flex items-center justify-between border rounded px-3 py-2 text-left text-xs transition ${
                        isSelected ? 'border-gray-900 bg-gray-50' : 'border-gray-200 hover:border-gray-400'
                      }`}
                    >
                      <div>
                        <p className="font-semibold text-gray-800">
                          {rate.code.toUpperCase()} — {rate.service}
                        </p>
                        <p className="text-gray-500">
                          {rate.description}
                          {rate.etd ? ` (${rate.etd})` : ''}
                        </p>
                      </div>
                      <p className="font-semibold text-gray-800 ml-3 whitespace-nowrap">
                        {CURRENCY} {rate.cost.toLocaleString('id')}
                      </p>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      <div className="mt-4">
        <div className="min-w-80">
          <CartTotal shippingFee={selectedRate ? selectedRate.cost : null} shippingLabel={shippingLabel} />
        </div>

        <div className="mt-12">
          <Title text1={'PAYMENT'} text2={'METHOD'} />
          <div className="flex gap-3 flex-col lg:flex-row">
            <div className="flex items-center gap-3 border p-2 px-3 cursor-pointer" onClick={() => setMethod('online')}>
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'online' ? 'bg-green-400' : ''}`}></p>
              <p className="text-sm text-gray-500 font-medium mx-4">Online Payment</p>
            </div>
            <div className="flex items-center gap-3 border p-2 px-3 cursor-pointer" onClick={() => setMethod('cod')}>
              <p className={`min-w-3.5 h-3.5 border rounded-full ${method === 'cod' ? 'bg-green-400' : ''}`}></p>
              <p className="text-sm text-gray-500 font-medium mx-4">Cash on Delivery</p>
            </div>
          </div>

          <div className="mt-10 flex justify-end">
            <button
              type="submit"
              className="bg-gray-700 active:bg-gray-900 text-white py-2 px-4 disabled:opacity-50"
              disabled={createOrderLoading || isGettingCart || ratesLoading || !selectedRate}
            >
              {isGettingCart ? 'Refreshing Cart...' : createOrderLoading ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
