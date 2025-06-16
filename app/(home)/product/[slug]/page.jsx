"use client"
import React, {useEffect, useRef, useState} from 'react';
import {useParams, useRouter} from "next/navigation";
import {BiChevronLeft, BiChevronRight} from "react-icons/bi";
import Image from "next/image";
import SpecificationTable from "@/components/SpecificationTable";
import ProductCard from "@/components/ProductCard";
import {FontAwesomeIcon} from '@fortawesome/react-fontawesome';
import {faSquareMinus, faSquarePlus} from '@fortawesome/free-regular-svg-icons';
import {toast} from "react-hot-toast";
import Checkout from "@/components/Checkout";


function Product() {
    const {slug} = useParams();
    const [product, setProduct] = useState(null);
    const [category, setCategory] = useState(null);
    const [subcategory, setSubcategory] = useState(null);
    const [sub2category, setSub2category] = useState(null);
    const [imageError, setImageError] = useState(false);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [relatedLoading, setRelatedLoading] = useState(true);
    const [quantity, setQuantity] = useState(1);
    const [toggleCheckout, setToggleCheckout] = useState(false);
    const router = useRouter();
    const [galleryImages, setGalleryImages] = useState([])
    const [currentGalleryIndex, setCurrentGalleryIndex] = useState(0);
    const [displayImage, setDisplayImage] = useState('');
    const checkoutRef = useRef(null);

    const incrementQuantity = () => {
        setQuantity(prev => prev + 1);
    };

    const decrementQuantity = () => {
        if (quantity > 1) {
            setQuantity(prev => prev - 1);
        }
    };

    useEffect(() => {
        const fetchData = async () => {
            try {
                setLoading(true);
                const res = await fetch(`/api/products/slug/${slug}`);
                const data = await res.json();

                setProduct(data.product);
                setCategory(data.category);
                setSubcategory(data.subcategory);
                setSub2category(data.sub2category);
                setRelatedProducts(data.relatedProducts);
                setRelatedLoading(false);
                setLoading(false);
                setDisplayImage(data.product.imageUrl);

                // ✅ Fetch gallery images after product is set
                fetchGalleryImages(data.product.id, data.product.imageUrl);
            } catch (e) {
                console.error(e);
                setLoading(false);
                setRelatedLoading(false);
            }
        };

        fetchData();
    }, [slug]);

// ⬇️ Pass productId to this function
    const fetchGalleryImages = async (productId, productImage) => {
        try {
            const response = await fetch(`/api/products/${productId}/gallery`);
            const json = await response.json();
            const data = json.data;

            const gallery = data.map((item) => item.imageUrl);

            const finalGallery =
                productImage && !gallery.includes(productImage) && gallery.length > 0
                    ? [productImage, ...gallery]
                    : gallery;

            setGalleryImages(finalGallery);

            console.log("Gallery images:", finalGallery);
        } catch (error) {
            console.error("Error fetching gallery images:", error);
            toast.error("Failed to load product gallery images");
        }
    };


    const imagesPerView = 3;
    const maxStartIndex = Math.max(0, galleryImages.length - imagesPerView);
    const canGoNext = currentGalleryIndex < maxStartIndex;
    const canGoPrevious = currentGalleryIndex > 0;

    const handleNextGallery = () => {
        if (canGoNext) {
            setCurrentGalleryIndex(currentGalleryIndex + 1);
        }
    };

    const handlePreviousGallery = () => {
        if (canGoPrevious) {
            setCurrentGalleryIndex(currentGalleryIndex - 1);
        }
    };

    const getCurrentImages = () => {
        return galleryImages.slice(currentGalleryIndex, currentGalleryIndex + imagesPerView);
    };

    const addToCart = async () => {
        const token = localStorage.getItem("authToken");
        if (!token) {
            console.log("Adding to carts...");
            const cartItem = {
                id: product.id,         // Unique product identifier
                name: product.name,
                price: product.discountPrice ? product.discountPrice : product.regularPrice,
                imageUrl: product.imageUrl,
                quantity: quantity,    // From your quantity state
                addedAt: new Date().toISOString(),
            };

            const existingCart = JSON.parse(localStorage.getItem('carts')) || [];
            const existingItemIndex = existingCart.findIndex(item => item.id === product.id);

            if (existingItemIndex !== -1) {
                existingCart[existingItemIndex].quantity += quantity;
            } else {
                existingCart.push(cartItem);
            }

            localStorage.setItem('carts', JSON.stringify(existingCart));

            toast.success(`${quantity} ${product.name} added to cart!`);
        } else {
            localStorage.removeItem("carts");
            const userString = localStorage.getItem('user');
            const user = userString ? JSON.parse(userString) : null;
            const request = {
                userId: user.id,
                productId: product.id,
                quantity: quantity
            }

            const response = await fetch(`/api/carts`, {
                method: "POST",
                body: JSON.stringify(request),
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`,
                },
            })

            if (response.ok) {
                const data = await response.json();
                toast.success(data.message);
            } else {
                toast.error("Failed to add to cart!");
            }
        }
    }

    if (loading) {
        return (
            <div
                className="mt-[103px] px-[48px] text-center text-[18px] font-medium h-[80vh] flex items-center justify-center">
                Loading product details...
            </div>
        );
    }

    return (
        <div className={"mt-[103px] px-[48px]"}>
            <div className={"mt-[16px] "}>
                {category && (
                    <div
                        className="flex flex-row items-center gap-[4px] text-[14px] font-medium roboto-text text-[#049047] cursor-pointer"
                        onClick={() => {
                            router.push(`/${category.slug}`)
                        }}
                    >
                        <BiChevronLeft className="w-[18px] h-[22px]"/>
                        Go Back
                    </div>
                )}
            </div>
            {product && (
                <div className="flex flex-row justify-center gap-[24px] mt-[20px]">
                    {/*left*/}
                    <div className="w-[30%]">
                        <div className="relative w-[320px] h-[320px] mx-auto mb-[48px]">
                            {!imageError ? (
                                <Image
                                    src={displayImage}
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
                                <div
                                    className="w-full h-full bg-gray-200 rounded-xl flex items-center justify-center">
                                    <span className="text-gray-500">Image not available</span>
                                </div>
                            )}
                        </div>
                        {galleryImages.length > 0 && (
                            <div className="flex flex-col gap-[16px]">
                                <div className="flex flex-row gap-[48px] justify-center">
                                    {getCurrentImages().map((image, index) => (
                                        <div key={index}
                                             className="relative rounded-md flex justify-center cursor-pointer w-[100px] h-[100px] bg-white">
                                            <Image
                                                src={image}
                                                alt={product.name}
                                                fill
                                                onClick={() => setDisplayImage(image)}
                                                className="absolute object-contain"
                                            />
                                        </div>
                                    ))}
                                </div>

                                {/* Navigation Controls */}
                                {galleryImages.length > imagesPerView && (
                                    <div
                                        className="flex flex-row justify-center items-center gap-[16px] mb-10">
                                        <button
                                            onClick={handlePreviousGallery}
                                            disabled={!canGoPrevious}
                                            className={`p-2 rounded-full ${
                                                canGoPrevious
                                                    ? 'bg-[#049047] text-white hover:bg-[#037a3d] cursor-pointer'
                                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            } transition-colors`}
                                        >
                                            <BiChevronLeft className="w-[18px] h-[18px]"/>
                                        </button>

                                        <div className="flex gap-[8px]">
                                            {Array.from({length: maxStartIndex + 1}, (_, index) => (
                                                <button
                                                    key={index}
                                                    onClick={() => setCurrentGalleryIndex(index)}
                                                    className={`w-[8px] h-[8px] rounded-full ${
                                                        index === currentGalleryIndex
                                                            ? 'bg-[#049047]'
                                                            : 'bg-gray-300'
                                                    } transition-colors cursor-pointer`}
                                                />
                                            ))}
                                        </div>

                                        <button
                                            onClick={handleNextGallery}
                                            disabled={!canGoNext}
                                            className={`p-2 rounded-full ${
                                                canGoNext
                                                    ? 'bg-[#049047] text-white hover:bg-[#037a3d] cursor-pointer'
                                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            } transition-colors`}
                                        >
                                            <BiChevronRight className="w-[18px] h-[18px]"/>
                                        </button>
                                    </div>
                                )}
                            </div>
                        )}
                        <div className="poppins-text font-semibold text-[32px] tracking-widest">
                            Rs. {product.discountPrice
                            ? product.discountPrice.toLocaleString('en-LK', {
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 0
                            })
                            : product.regularPrice.toLocaleString('en-LK', {
                                minimumFractionDigits: 0,
                                maximumFractionDigits: 0
                            })}
                        </div>

                        {/* Quantity Selector */}
                        <div
                            className="flex items-right justify-end mt-[24px] mb-[32px] gap-[24px]">
                            <div className="flex items-center overflow-hidden ">
                                <button
                                    onClick={decrementQuantity}
                                    className={`w-[40px] h-[40px] flex items-center justify-center text-[24px] transition-colors duration-200 cursor-pointer ${quantity === 1 ? "text-gray-400" : "text-gray-600"}`}
                                    disabled={quantity <= 1}
                                >
                                    <FontAwesomeIcon icon={faSquareMinus}/>
                                </button>
                                <div
                                    className="w-[60px] h-[40px] flex items-center justify-center text-[24px]  border-none outline-none text-center poppins-text">
                                    {quantity}
                                </div>
                                <button
                                    onClick={incrementQuantity}
                                    className="w-[40px] h-[40px] flex items-center justify-center text-[24px] text-gray-600 transition-colors duration-200 cursor-pointer"
                                >
                                    <FontAwesomeIcon icon={faSquarePlus}/>
                                </button>
                            </div>
                        </div>

                        <div className="flex flex-row justify-between gap-2 mt-[32px]">
                            <div
                                className="flex-1 bg-[#097E41] py-4 text-center font-medium text-[16px] text-white roboto-text rounded-lg hover:text-black hover:bg-[#049047] transition-colors duration-300 cursor-pointer"
                                onClick={addToCart}
                            >
                                Add to Cart
                            </div>
                            <div
                                className="flex-1 bg-[#097E41] py-4 text-center font-medium text-[16px] text-white roboto-text rounded-lg hover:text-black hover:bg-[#049047] transition-colors duration-300 cursor-pointer"
                                onClick={() => {
                                    setToggleCheckout(true);
                                    setTimeout(() => {
                                        checkoutRef.current?.scrollIntoView({behavior: "smooth"});
                                    }, 100);
                                }}
                            >
                                Buy Now
                            </div>
                        </div>

                        <div
                            className="mt-[48px] py-4 text-center font-medium text-[16px] text-[#049047] roboto-text rounded-lg mt-[32px] border border-[#049047] cursor-pointer hover:bg-white transition-colors duration-200">
                            Compare
                        </div>
                    </div>

                    {/*right*/}
                    <div className="w-fit ml-10">
                        <div
                            className="font-semibold text-[32px] poppins-text tracking-wide mb-[24px]">
                            {product.name} <br/> {product.shortDescription}
                        </div>
                        <div
                            className="uppercase font-semibold text-[24px] tracking-wide poppins-text text-[#606060]">
                            Product code: {product.code}
                        </div>
                        <SpecificationTable specifications={product.specification}/>
                        <div
                            className="mt-[42px] poppins-text font-semibold text-[18px] tracking-wider uppercase">
                            {product.warranty}
                        </div>
                        <div className="mt-[28px] text-[16px] tracking-widest">
                            <p className="uppercase leading-loose">sku: {product.sku}</p>
                            {category && subcategory && (
                                <p>
                                    Categories: {category.name}, {subcategory.name}
                                    {sub2category && `, ${sub2category.name}`}
                                </p>
                            )}
                        </div>
                    </div>
                </div>
            )}

            {toggleCheckout && (
                <div
                    ref={checkoutRef}
                    className="relative p-10 mt-13 mx-10 rounded-lg bg-white shadow overflow-hidden">
                    {/* Close button */}
                    <button
                        className="absolute top-4 right-4 text-gray-500 hover:text-black text-2xl font-bold cursor-pointer"
                        onClick={() => setToggleCheckout(false)}
                    >
                        &times;
                    </button>

                    <Checkout
                        product={product}
                        quantity={quantity}
                        isCart={false}
                        onOrderSuccess={() => setToggleCheckout(false)}
                    />
                </div>
            )}

            <div className="mt-[100px] mb-[78px]">
                <div
                    className="uppercase font-semibold text-[24px] tracking-wide mb-[42px] poppins-text text-[#606060]">
                    related products
                </div>
                {relatedLoading ? (
                    <div className="text-center text-[16px] font-medium text-gray-500">
                        Loading related products...
                    </div>
                ) : (
                    <div className="grid grid-cols-4 gap-[48px]">
                        {relatedProducts.map(item => (
                            item.id !== product.id && (
                                <div key={item.id} className="flex justify-center">
                                    <ProductCard product={item}/>
                                </div>
                            )
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}

export default Product;