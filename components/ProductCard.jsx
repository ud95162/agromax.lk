import React from 'react';
import Image from "next/image";
import { useRouter } from "next/navigation";

const ProductCard = React.memo(({ product }) => {
    const router = useRouter();

    const handleBuyNow = React.useCallback(() => {
        router.push(`/product/${product.slug}/`);
    }, [router, product.slug]);

    const displayPrice = product.discountPrice || product.regularPrice;

    return (
        <div className="w-[300px] h-[320px] bg-white rounded-[10px] p-[18px] flex flex-col justify-between">
            <div className="flex flex-col">
                <div className="poppins-text font-semibold text-[18px] tracking-wide">
                    {product.name}
                </div>
                <div className="poppins-text text-[12px] tracking-wider mt-2">
                    {product.shortDescription}
                </div>
                <div className="flex justify-center mt-2">
                    <Image
                        src={product.imageUrl || '/place-holder.jpeg'}
                        alt={product.name}
                        width={150}
                        height={150}
                        loading="lazy"
                        placeholder="blur"
                        blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAABAAEDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAUEAEAAAAAAAAAAAAAAAAAAAAA/8QAFQEBAQAAAAAAAAAAAAAAAAAAAAX/xAAUEQEAAAAAAAAAAAAAAAAAAAAA/9oADAMBAAIRAxEAPwCdABmX/9k="
                    />
                </div>
            </div>
            <div className="flex flex-row justify-between bottom-0 px-1">
                <div className="poppins-text font-semibold text-[14px] tracking-widest mt-2">
                    Rs.{displayPrice.toLocaleString()}
                </div>
                <button
                    onClick={handleBuyNow}
                    className="flex justify-center roboto-text font-medium text-[12px] bg-[#097E41] text-white px-[20px] py-[8px] rounded-[6px] cursor-pointer hover:bg-[#0a8f4a] transition-colors"
                >
                    Buy Now
                </button>
            </div>
        </div>
    );
});

ProductCard.displayName = 'ProductCard';

export default ProductCard;
