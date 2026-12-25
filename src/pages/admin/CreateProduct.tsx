import { useRef, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { FaTrash, FaImage } from 'react-icons/fa';
import { useParams } from 'react-router-dom';

import { Title } from '@/components/ui/Title';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAppDispatch, useAppSelector } from '@/redux/hooks';
import { createProduct } from '@/redux/slices/productSlice';
import { productSchema } from '@/schemas';
import type { ProductSize } from '@/types';

type ProductFormValues = z.infer<typeof productSchema>;

// Predefined options
const CATEGORIES = ['Men', 'Women', 'Kids'];
const SUB_CATEGORIES: Record<string, string[]> = {
  Men: ['Topwear', 'Bottomwear', 'Accessories'],
  Women: ['Topwear', 'Bottomwear', 'Dresses', 'Accessories'],
  Kids: ['Topwear', 'Bottomwear', 'Accessories'],
};
const SIZES = ['S', 'M', 'L', 'XL', '2XL', '3XL', '4XL', '5XL'];

export function CreateProduct() {
  const dispatch = useAppDispatch();
  const { createProductLoading } = useAppSelector((state) => state.product);
  const { productId } = useParams();

  const [images, setImages] = useState<File[]>([]);
  const [draggedImage, setDraggedImage] = useState<number | null>(null);
  const [sizes, setSizes] = useState<ProductSize[]>([]);

  const fileInputRef = useRef<HTMLInputElement>(null);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<ProductFormValues>({
    resolver: zodResolver(productSchema) as any,
    defaultValues: {
      name: '',
      description: '',
      price: 0,
      weight: 250,
      category: '',
      subCategory: '',
    },
  });

  const category = watch('category');
  const subCategory = watch('subCategory');

  // Handle image upload
  const handleImageUpload = (e: ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;

    if (!files) return;

    const newFiles = Array.from(files);
    const updatedImages = [...images, ...newFiles].slice(0, 5);
    setImages(updatedImages);
  };

  // Remove image
  const removeImage = (index: number) => {
    const updatedImages = images.filter((_, i) => i !== index);
    setImages(updatedImages);
  };

  // Drag and drop handlers
  const handleDragStart = (e: DragEvent<HTMLDivElement>, index: number) => {
    setDraggedImage(index);
    e.dataTransfer.effectAllowed = 'move';
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.dataTransfer.dropEffect = 'move';
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>, targetIndex: number) => {
    e.preventDefault();

    if (draggedImage === null) return;

    const updatedImages = [...images];
    const [removed] = updatedImages.splice(draggedImage, 1);
    updatedImages.splice(targetIndex, 0, removed);
    setImages(updatedImages);
    setDraggedImage(null);
  };

  // Handle size selection
  const handleSizeChange = (size: string) => {
    const existingSizeIndex = sizes.findIndex((s) => s.size === size);

    if (existingSizeIndex !== -1) {
      setSizes(sizes.filter((s) => s.size !== size));
    } else {
      setSizes([...sizes, { size, quantity: 1 }]);
    }
  };

  const handleQuantityChange = (size: string, quantity: string) => {
    setSizes(
      sizes.map((s) => (s.size === size ? { ...s, quantity: parseInt(quantity) || 0 } : s))
    );
  };

  const onSubmit = async (data: ProductFormValues) => {
    const productData = {
      name: data.name,
      description: data.description,
      price: data.price,
      weight: data.weight,
      category: data.category,
      subCategory: data.subCategory,
      sizes,
      images,
    };

    // Dispatch action to create product
    const result = await dispatch(createProduct(productData));

    if (createProduct.fulfilled.match(result)) {
      setImages([]);
      setSizes([]);
    }
  };

  return (
    <div className="">
      <h2 className="text-xl font-bold mb-6 text-gray-700">
        <Title text1={productId ? 'UPDATE' : 'CREATE'} text2={'PRODUCT'} />
      </h2>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        {/* Image Upload Section */}
        <div className="border-2 border-dashed border-gray-300 p-4 bg-white">
          <div className="flex space-x-4 flex-wrap">
            {images.map((image, index) => (
              <div
                key={index}
                className="relative group"
                draggable
                onDragStart={(e) => handleDragStart(e, index)}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, index)}
              >
                <div className="w-24 h-24 relative">
                  <img
                    src={URL.createObjectURL(image)}
                    alt={`Product ${index + 1}`}
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(index)}
                    className="absolute top-0 right-0 bg-red-500 text-white p-1 rounded-full"
                  >
                    <FaTrash className="w-2 h-2" />
                  </button>
                </div>
                {/* Drag handle */}
                <div className="text-center text-gray-500 cursor-move flex justify-center items-center">. . .</div>
              </div>
            ))}

            {/* Add Image Button */}
            {images.length < 5 && (
              <div
                onClick={() => fileInputRef.current?.click()}
                className="w-24 h-24 border-2 border-dashed border-gray-300 flex items-center justify-center cursor-pointer hover:bg-gray-50"
              >
                <FaImage className="text-gray-400 text-2xl" />
                <input
                  type="file"
                  ref={fileInputRef}
                  multiple
                  accept="image/*"
                  onChange={handleImageUpload}
                  className="hidden"
                />
              </div>
            )}
          </div>
        </div>

        <input
          type="text"
          placeholder="Product Name"
          {...register('name')}
          className={`w-full border border-gray-300 p-2 ${errors.name ? 'border-red-500' : ''}`}
        />
        {errors.name && <p className="w-full text-sm text-red-600">{errors.name.message}</p>}

        <textarea
          placeholder="Product Description"
          {...register('description')}
          className={`w-full border border-gray-300 p-2 h-32 ${errors.description ? 'border-red-500' : ''}`}
        />
        {errors.description && <p className="w-full text-sm text-red-600">{errors.description.message}</p>}

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <input
            type="number"
            placeholder="Price"
            {...register('price')}
            className={`w-full border border-gray-300 p-2 ${errors.price ? 'border-red-500' : ''}`}
          />
          {errors.price && <p className="w-full text-sm text-red-600">{errors.price.message}</p>}
          <input
            type="number"
            placeholder="Weight (grams)"
            {...register('weight')}
            className={`w-full border border-gray-300 p-2 ${errors.weight ? 'border-red-500' : ''}`}
          />
          {errors.weight && <p className="w-full text-sm text-red-600">{errors.weight.message}</p>}
          <div>
            <Select
              value={category || undefined}
              onValueChange={(value) => {
                setValue('category', value, { shouldValidate: true });
                setValue('subCategory', '', { shouldValidate: true });
              }}
            >
              <SelectTrigger className={errors.category ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select Category" />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.map((cat) => (
                  <SelectItem key={cat} value={cat}>
                    {cat}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {errors.category && <p className="w-full text-sm text-red-600 mt-1">{errors.category.message}</p>}
          </div>
          <div>
            <Select
              value={subCategory || undefined}
              onValueChange={(value) => setValue('subCategory', value, { shouldValidate: true })}
              disabled={!category}
            >
              <SelectTrigger className={errors.subCategory ? 'border-red-500' : ''}>
                <SelectValue placeholder="Select Sub Category" />
              </SelectTrigger>
              <SelectContent>
                {category &&
                  SUB_CATEGORIES[category]?.map((subCat) => (
                    <SelectItem key={subCat} value={subCat}>
                      {subCat}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
            {errors.subCategory && <p className="w-full text-sm text-red-600 mt-1">{errors.subCategory.message}</p>}
          </div>
        </div>

        <div className="space-y-2">
          <h3 className="text-lg font-semibold text-gray-700">Select Sizes and Quantities</h3>
          <div className="flex flex-wrap gap-2">
            {SIZES.map((size) => (
              <div key={size} className="flex flex-col items-center">
                <button
                  type="button"
                  onClick={() => handleSizeChange(size)}
                  className={`
                    px-3 py-1 border
                    ${
                      sizes.some((s) => s.size === size)
                        ? 'bg-gray-700 text-white'
                        : 'bg-white text-gray-700 border-gray-300'
                    }
                  `}
                >
                  {size}
                </button>
                {sizes.some((s) => s.size === size) && (
                  <input
                    type="number"
                    placeholder="Qty"
                    value={sizes.find((s) => s.size === size)?.quantity || 0}
                    onChange={(e) => handleQuantityChange(size, e.target.value)}
                    className="mt-1 w-12 border border-gray-300 p-1 text-center no-spinner"
                  />
                )}
              </div>
            ))}
          </div>
        </div>

        <button
          type="submit"
          className="w-full bg-gray-700 text-white py-2 hover:bg-gray-800 transition-colors"
          disabled={
            createProductLoading ||
            images.length === 0 ||
            !watch('name') ||
            !watch('description') ||
            !watch('price') ||
            !watch('category') ||
            !watch('subCategory')
          }
        >
          {createProductLoading ? 'Creating...' : `${productId ? 'Update' : 'Create'} Product`}
      </button>
      </form>
    </div>
  );
}
