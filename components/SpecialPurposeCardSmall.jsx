import React from 'react';
import Image from "next/image";
import {useRouter} from "next/navigation";

function SpecialPurposeCardSmall({product}) {
    const router = useRouter();
    return(
        <div className={"w-[300px] h-[320px] bg-white rounded-[10px] p-[18px] flex flex-col justify-between"}>
            <div className={"flex flex-col items-center"}>
                <div className={"poppins-text font-semibold text-[18px] tracking-wide"}>
                    {product.name}
                </div>

                <div className="flex mt-2 relative w-[260px] h-[190px]">
                    <Image
                        src={product.image || '/place-holder.jpeg'}
                        alt={product.name}
                        fill
                        className="object-contain"
                    />
                </div>

            </div>
            <div className={"flex flex-row justify-end bottom-0 px-1"}>

                <div
                    onClick={() => {router.push(product.path)}}
                    className={"flex justify-end roboto-text font-medium text-[12px] bg-[#097E41]" +
                        " text-white px-[20px] py-[8px] rounded-[6px] cursor-pointer"}
                >
                    Inquire Now
                </div>
            </div>
        </div>

    );
}

export default SpecialPurposeCardSmall;