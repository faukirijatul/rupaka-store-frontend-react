import { CURRENCY, DELIVERY_FEE } from '@/lib/shopConstants';
import { useAppSelector } from '@/redux/hooks';
import { selectCartAmount } from '@/redux/slices/cartSlice';
import { Title } from '@/components/ui/Title';

export function CartTotal() {
  const amount = useAppSelector(selectCartAmount);

  return (
    <div className="w-full">
      <div className="text-xl">
        <Title text1="CART" text2="TOTALS" />
      </div>

      <div className="flex flex-col gap-2 mt-2 text-sm">
        <div className="flex justify-between">
          <p>Subtotal:</p>
          <p>
            {CURRENCY} {amount.toLocaleString('id') || 0}
          </p>
        </div>
        <div className="flex justify-between">
          <p>Shipping Fee:</p>
          <p>
            {CURRENCY} {DELIVERY_FEE.toLocaleString('id') || 0}
          </p>
        </div>
        <hr />
        <div className="flex justify-between font-semibold text-lg">
          <p>Total:</p>
          <p>
            {CURRENCY} {((amount || 0) + DELIVERY_FEE).toLocaleString('id')}
          </p>
        </div>
      </div>
    </div>
  );
}
