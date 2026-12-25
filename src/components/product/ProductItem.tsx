import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { FaEdit, FaTrash } from 'react-icons/fa';

import { CURRENCY } from '@/lib/shopConstants';
import { optimizeImage, buildImageSrcSet } from '@/lib/cloudinary';
import { moveToTop } from '@/lib/moveToTop';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { deleteProduct } from '@/redux/slices/productSlice';
import { DeleteConfirmation } from '@/components/admin/DeleteConfirmation';

export interface ProductItemProps {
  productId: string;
  image: string;
  name: string;
  price: number;
  sold: number;
}

export function ProductItem({ productId, image, name, price, sold }: ProductItemProps) {
  const [modalOpen, setModalOpen] = useState(false);
  const { user } = useAppSelector((state) => state.user);
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const { deleteProductLoading } = useAppSelector((state) => state.product);

  const handleDelete = () => {
    dispatch(deleteProduct(productId));
  };

  return (
    <>
      <div className="text-gray-700 border bg-white">
        <Link to={`/product/${productId}`} onClick={moveToTop} className="block">
          <div className="overflow-hidden">
            {image ? (
              <img
                src={optimizeImage(image, 400)}
                srcSet={buildImageSrcSet(image, [200, 320, 400, 500])}
                sizes="(max-width: 640px) 45vw, (max-width: 768px) 30vw, (max-width: 1024px) 22vw, 194px"
                alt={name}
                width={500}
                height={500}
                loading="lazy"
                decoding="async"
                className="w-full aspect-square object-cover hover:scale-110 transition ease-in-out"
              />
            ) : (
              <div className="w-full aspect-square bg-gray-100 flex items-center justify-center text-xs text-gray-500">
                Image coming soon
              </div>
            )}
          </div>
          <div className="p-2 min-h-[90px] flex flex-col justify-between">
            <p className="line-clamp-2 text-base leading-5 font-medium">{name}</p>
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">
                {CURRENCY} {price.toLocaleString('id')}
              </p>
              <p className="text-gray-500 text-xs">Sold: {sold}x</p>
            </div>
          </div>
        </Link>
        {user && user.role === 'admin' && (
          <div className="flex">
            <div
              className="flex items-center justify-center gap-1 w-full border-t border-r py-1 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/admin/create/${productId}`);
              }}
            >
              <FaEdit className="text-blue-500" /> Edit
            </div>
            <div
              className="flex items-center justify-center gap-1 w-full border-t py-1 cursor-pointer"
              onClick={(e) => {
                e.stopPropagation();
                setModalOpen(true);
              }}
            >
              <FaTrash className="text-red-500" /> Delete
            </div>
          </div>
        )}
      </div>

      {modalOpen && (
        <DeleteConfirmation
          productId={productId}
          productName={name}
          onConfirm={handleDelete}
          onCancel={() => setModalOpen(false)}
          isLoading={deleteProductLoading}
        />
      )}
    </>
  );
}
