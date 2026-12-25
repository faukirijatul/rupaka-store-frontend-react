import { CURRENCY, DELIVERY_FEE } from '@/lib/shopConstants';
import { useAppSelector } from '@/redux/hooks';
import { selectCartAmount } from '@/redux/slices/cartSlice';
import { Title } from '@/components/ui/Title';

export interface CartTotalProps {
  shippingFee?: number | null;
  shippingLabel?: string;
}

export function CartTotal({ shippingFee = DELIVERY_FEE, shippingLabel }: CartTotalProps) {
  const amount = useAppSelector(selectCartAmount);
  const resolvedFee = shippingFee ?? 0;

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
          <p>Shipping Fee{shippingLabel ? ` (${shippingLabel})` : ''}:</p>
          <p>
            {shippingFee === null ? 'Select courier' : `${CURRENCY} ${resolvedFee.toLocaleString('id') || 0}`}
          </p>
        </div>
        <hr />
        <div className="flex justify-between font-semibold text-lg">
          <p>Total:</p>
          <p>
            {CURRENCY} {((amount || 0) + resolvedFee).toLocaleString('id')}
          </p>
        </div>
      </div>
    </div>
  );
}
