"use client"
import React, { useEffect, useState } from 'react';
import { useParams, useRouter } from "next/navigation";
import { BiChevronLeft } from "react-icons/bi";
import Image from "next/image";

function Product() {
    const { slug } = useParams();
    const [product, setProduct] = useState(null);
    const [category, setCategory] = useState(null);
    const [imageError, setImageError] = useState(false);
    const router = useRouter();

    useEffect(() => {
        const fetchData = async () => {
            try {
                const productRes = await fetch(`/api/products/slug/${slug}`);
                const productData = await productRes.json();
                setProduct(productData.data);

                const categoryRes = await fetch(`/api/subCategories/${productData.data.subCategoryId}/getCategory`);
                const categoryData = await categoryRes.json();
                setCategory(categoryData.data);
            } catch (e) {
                console.error(e);
            }
        };

        fetchData();
    }, [slug]);

    useEffect(() => {
        if (product) {
            console.log("product : ", product);
        }
    }, [product]);

    return (
        <div className={"mt-[103px] px-[16px]"}>
            <div className={"mt-[16px] px-[16px]"}>
                {category && (
                    <div
                        className="flex flex-row items-center gap-[4px] text-[14px] font-medium roboto-text text-[#049047] cursor-pointer"
                        onClick={() => {
                            router.push(`/products/${category.slug}`)
                        }}
                    >
                        <BiChevronLeft className="w-[18px] h-[22px]" />
                        Go Back
                    </div>
                )}
            </div>
            {product && (
                <div className="flex flex-row gap-[24px] mt-[20px] mx-[64px]">
                    {/*left*/}
                    <div className="w-[30%]">
                        <div className="relative w-[320px] h-[320px] mx-auto mb-[48px]">
                            {!imageError ? (
                                <Image
                                    src={product.imageUrl}
                                    alt={product.name}
                                    fill
                                    sizes="320px"
                                    className="object-cover rounded-xl"
                                    onError={() => {
                                        console.error('Image failed to load:', product.imageUrl);
                                        setImageError(true);
                                    }}
                                    onLoad={() => {
                                        console.log('Image loaded successfully:', product.imageUrl);
                                    }}
                                    priority
                                />
                            ) : (
                                <div className="w-full h-full bg-gray-200 rounded-xl flex items-center justify-center">
                                    <span className="text-gray-500">Image not available</span>
                                </div>
                            )}
                        </div>
                        <div className="poppins-text font-semibold text-[32px] tracking-widest">
                            Rs. {product.discountPrice
                            ? product.discountPrice.toLocaleString('en-LK', { minimumFractionDigits: 0, maximumFractionDigits: 0 })
                            : product.regularPrice.toLocaleString('en-LK', { minimumFractionDigits: 0, maximumFractionDigits: 0 })}
                        </div>
                        <div className="bg-[#097E41] py-4 text-center font-medium text-[16px] text-[white] roboto-text rounded-lg mt-[32px] hover:text-black hover:bg-[#049047] transition-colors duration-300 cursor-pointer">
                            Buy Now
                        </div>
                        <div className="mt-[48px] py-4 text-center font-medium text-[16px] text-[#049047] roboto-text rounded-lg mt-[32px] border border-[#049047] cursor-pointer">
                            Compare
                        </div>
                    </div>

                    {/*right*/}
                    <div>
                        <div className="font-semibold text-[32px] poppins-text tracking-wide mb-[24px]">
                            {product.name} <br/> {product.shortDescription}
                        </div>
                        <div className="uppercase font-semibold text-[24px] tracking-wide poppins-text text-[#606060]">
                            Product code: {product.code}
                        </div>
                        <div className="uppercase font-semibold text-[18px] tracking-wider ml-[64px] mt-[64px]">
                            Specifications
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Product;