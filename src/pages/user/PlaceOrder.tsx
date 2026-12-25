import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useNavigate } from 'react-router-dom';

import { Title } from '@/components/ui/Title';
import { CartTotal } from '@/components/cart/CartTotal';
import { DELIVERY_FEE } from '@/lib/shopConstants';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { createOrder, createOrderStripe } from '@/redux/slices/orderSlice';
import { getCart, selectCartAmount } from '@/redux/slices/cartSlice';
import { deliverySchema } from '@/schemas';
import type { CreateOrderPayload, DeliveryData, PaymentMethod, CartItem } from '@/types';

export function PlaceOrder() {
  const navigate = useNavigate();
  const dispatch = useAppDispatch();

  const { createOrderLoading } = useAppSelector((state) => state.order);
  const cartData = useAppSelector((state) => state.cart.items);
  const amount = useAppSelector(selectCartAmount);
  const deliveryFee = DELIVERY_FEE;
  const [method, setMethod] = useState<PaymentMethod>('online');
  const [isGettingCart, setIsGettingCart] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<DeliveryData>({
    resolver: zodResolver(deliverySchema),
    defaultValues: {
      fullName: '',
      email: '',
      street: '',
      city: '',
      state: '',
      zipCode: '',
      country: '',
      phone: '',
    },
  });

  const onSubmit = async (data: DeliveryData) => {
    // Fetch the latest cart from the server before creating the order so
    // that the total (and product data) reflect the most recent prices.
    setIsGettingCart(true);
    const cartResult = await dispatch(getCart());
    setIsGettingCart(false);

    // If getCart succeeded, recalculate amount from fresh cart data.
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
      deliveryFee,
      totalAmount: freshAmountValue + deliveryFee,
      deliveryData: data,
      paymentMethod: method,
    };

    if (method === 'cod') {
      const result = await dispatch(createOrder(updatedData));
      if (createOrder.fulfilled.match(result)) {
        navigate('/orders');
      }
    } else if (method === 'online') {
      dispatch(createOrderStripe(updatedData));
    }
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex flex-col sm:flex-row justify-between gap-4 pt-5 sm:pt-14 min-h-[80vh] border-t">
      {/* Left */}
      <div className="flex flex-col gap-4 w-full sm:max-w-[480px]">
        <div className="text-xl sm:text-2xl my-3">
          <Title text1="DELIVERY" text2="INFORMATION" />
        </div>

        <input
          type="text"
          placeholder="Full Name"
          {...register('fullName')}
          className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.fullName ? 'border-red-500' : ''}`}
          required
        />
        {errors.fullName && <p className="w-full text-left text-xs text-red-600">{errors.fullName.message}</p>}
        <input
          type="email"
          placeholder="Email Address"
          {...register('email')}
          className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.email ? 'border-red-500' : ''}`}
          required
        />
        {errors.email && <p className="w-full text-left text-xs text-red-600">{errors.email.message}</p>}
        <input
          type="text"
          placeholder="Street"
          {...register('street')}
          className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.street ? 'border-red-500' : ''}`}
          required
        />
        {errors.street && <p className="w-full text-left text-xs text-red-600">{errors.street.message}</p>}
        <div className="flex gap-3">
          <input
            type="text"
            placeholder="City"
            {...register('city')}
            className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.city ? 'border-red-500' : ''}`}
            required
          />
          {errors.city && <p className="w-full text-xs text-red-600">{errors.city.message}</p>}
          <input
            type="text"
            placeholder="State"
            {...register('state')}
            className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.state ? 'border-red-500' : ''}`}
            required
          />
          {errors.state && <p className="w-full text-xs text-red-600">{errors.state.message}</p>}
        </div>
        <div className="flex gap-3">
          <input
            type="number"
            placeholder="Zip Code"
            {...register('zipCode')}
            className={`border border-gray-300 rounded py-1.5 px-3.5 w-full no-spinner ${errors.zipCode ? 'border-red-500' : ''}`}
          />
          {errors.zipCode && <p className="w-full text-xs text-red-600">{errors.zipCode.message}</p>}
          <input
            type="text"
            placeholder="Country"
            {...register('country')}
            className={`border border-gray-300 rounded py-1.5 px-3.5 w-full ${errors.country ? 'border-red-500' : ''}`}
            required
          />
          {errors.country && <p className="w-full text-xs text-red-600">{errors.country.message}</p>}
        </div>
        <input
          type="text"
          placeholder="Phone Number: +62..."
          {...register('phone')}
          className={`border border-gray-300 rounded py-1.5 px-3.5 w-full no-spinner ${errors.phone ? 'border-red-500' : ''}`}
          required
        />
        {errors.phone && <p className="w-full text-xs text-red-600">{errors.phone.message}</p>}
      </div>

      {/* Right */}
      <div className="mt-4">
        <div className="min-w-80">
          <CartTotal />
        </div>

        <div className="mt-12">
          <Title text1={'PAYMENT'} text2={'METHOD'} />
          {/* Payment Selection */}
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
              className={`bg-gray-700 active:bg-gray-900 text-white py-2 px-4`}
              disabled={createOrderLoading || isGettingCart}
            >
              {isGettingCart ? 'Refreshing Cart...' : createOrderLoading ? 'Placing Order...' : 'Place Order'}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}
