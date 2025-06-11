import React from 'react';
import Image from "next/image";
import {useRouter} from "next/navigation";

function ProductCard({product}) {
    const router = useRouter();

    return (
        <div className={"w-[300px] h-[320px] bg-white rounded-[10px] p-[18px] flex flex-col justify-between"}>
            <div className={"flex flex-col"}>
                <div className={"poppins-text font-semibold text-[18px] tracking-wide"}>
                    {product.name}
                </div>
                <div className={"poppins-text text-[12px] tracking-wider mt-2"}>
                    {product.shortDescription}
                </div>
                <div className={"flex justify-center mt-2"}>
                    <Image
                        src={product.imageUrl || '/place-holder.jpeg'}
                        alt={product.name}
                        width={150}
                        height={150}
                    />
                </div>
            </div>
            <div className={"flex flex-row justify-between bottom-0 px-1"}>
                <div className={"poppins-text font-semibold text-[14px] tracking-widest mt-2"}>
                    Rs.{ product.discountPrice? product.discountPrice.toLocaleString() : product.regularPrice.toLocaleString()}
                </div>
                <div
                    onClick={() => {router.push(`/product/${product.slug}/`)}}
                    className={"flex justify-center roboto-text font-medium text-[12px] bg-[#097E41] text-white px-[20px] py-[8px] rounded-[6px] cursor-pointer"}
                >
                    Buy Now
                </div>
            </div>
        </div>
    )
}

export default ProductCard;