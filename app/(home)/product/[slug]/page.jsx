"use client"
import React, { useEffect, useRef, useState, useCallback, useMemo } from 'react';
import { useParams, useRouter } from "next/navigation";
import { BiChevronLeft, BiChevronRight } from "react-icons/bi";
import Image from "next/image";
import SpecificationTable from "@/components/SpecificationTable";
import ProductCard from "@/components/ProductCard";
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faSquareMinus, faSquarePlus } from '@fortawesome/free-regular-svg-icons';
import { toast } from "react-hot-toast";
import Checkout from "@/components/Checkout";

// Constants
const IMAGES_PER_VIEW = 3;
const INITIAL_QUANTITY = 1;

// Utility functions
const formatPrice = (price) => {
    return price?.toLocaleString('en-LK', {
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    });
};

const getCartFromStorage = () => {
    try {
        return JSON.parse(localStorage.getItem('carts')) || [];
    } catch (error) {
        console.error('Error parsing cart from localStorage:', error);
        return [];
    }
};

const getUserFromStorage = () => {
    try {
        const userString = localStorage.getItem('user');
        return userString ? JSON.parse(userString) : null;
    } catch (error) {
        console.error('Error parsing user from localStorage:', error);
        return null;
    }
};

// Loading Component
const LoadingSpinner = React.memo(({ message = "Loading..." }) => (
    <div className="mt-[103px] px-4 sm:px-6 xl:px-[48px] text-center text-base sm:text-lg font-medium h-[60vh] sm:h-[80vh] flex items-center justify-center">
        {message}
    </div>
));

LoadingSpinner.displayName = 'LoadingSpinner';

// Image Gallery Component
const ImageGallery = React.memo(({
                                     galleryImages,
                                     displayImage,
                                     onImageChange,
                                     productName,
                                     currentIndex,
                                     onIndexChange
                                 }) => {
    const maxStartIndex = Math.max(0, galleryImages.length - IMAGES_PER_VIEW);
    const canGoNext = currentIndex < maxStartIndex;
    const canGoPrevious = currentIndex > 0;

    const handleNext = useCallback(() => {
        if (canGoNext) {
            onIndexChange(currentIndex + 1);
        }
    }, [canGoNext, currentIndex, onIndexChange]);

    const handlePrevious = useCallback(() => {
        if (canGoPrevious) {
            onIndexChange(currentIndex - 1);
        }
    }, [canGoPrevious, currentIndex, onIndexChange]);

    const currentImages = useMemo(() => {
        return galleryImages.slice(currentIndex, currentIndex + IMAGES_PER_VIEW);
    }, [galleryImages, currentIndex]);

    if (galleryImages.length === 0) return null;

    return (
        <div className="flex flex-col gap-3 sm:gap-4">
            <div className="flex flex-row gap-3 sm:gap-6 xl:gap-[48px] justify-center">
                {currentImages.map((image, index) => (
                    <button
                        key={`${currentIndex}-${index}`}
                        className="relative rounded-md flex justify-center cursor-pointer w-16 h-16 sm:w-20 sm:h-20 xl:w-[100px] xl:h-[100px] bg-white hover:opacity-80 transition-opacity"
                        onClick={() => onImageChange(image)}
                        aria-label={`View image ${currentIndex + index + 1} of ${galleryImages.length}`}
                    >
                        <Image
                            src={image}
                            alt={`${productName} - Image ${currentIndex + index + 1}`}
                            fill
                            className="object-contain"
                            sizes="(max-width: 768px) 64px, (max-width: 1024px) 80px, 100px"
                        />
                    </button>
                ))}
            </div>

            {galleryImages.length > IMAGES_PER_VIEW && (
                <div className="flex flex-row justify-center items-center gap-3 sm:gap-4 mb-6 sm:mb-10">
                    <button
                        onClick={handlePrevious}
                        disabled={!canGoPrevious}
                        className={`p-1.5 sm:p-2 rounded-full transition-colors ${
                            canGoPrevious
                                ? 'bg-[#049047] text-white hover:bg-[#037a3d]'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                        aria-label="Previous images"
                    >
                        <BiChevronLeft className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </button>

                    <div className="flex gap-2">
                        {Array.from({ length: maxStartIndex + 1 }, (_, index) => (
                            <button
                                key={index}
                                onClick={() => onIndexChange(index)}
                                className={`w-2 h-2 rounded-full transition-colors ${
                                    index === currentIndex ? 'bg-[#049047]' : 'bg-gray-300'
                                }`}
                                aria-label={`Go to image set ${index + 1}`}
                            />
                        ))}
                    </div>

                    <button
                        onClick={handleNext}
                        disabled={!canGoNext}
                        className={`p-1.5 sm:p-2 rounded-full transition-colors ${
                            canGoNext
                                ? 'bg-[#049047] text-white hover:bg-[#037a3d]'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                        aria-label="Next images"
                    >
                        <BiChevronRight className="w-4 h-4 sm:w-[18px] sm:h-[18px]" />
                    </button>
                </div>
            )}
        </div>
    );
});

ImageGallery.displayName = 'ImageGallery';

// Quantity Selector Component
const QuantitySelector = React.memo(({ quantity, onIncrement, onDecrement }) => (
    <div className="flex items-center justify-center sm:justify-end mt-4 sm:mt-6 mb-6 sm:mb-8 gap-4 sm:gap-6">
        <div className="flex items-center overflow-hidden">
            <button
                onClick={onDecrement}
                className={`w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-lg sm:text-xl xl:text-2xl transition-colors duration-200 ${
                    quantity === 1
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-gray-600 hover:text-gray-800 cursor-pointer"
                }`}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
            >
                <FontAwesomeIcon icon={faSquareMinus} />
            </button>
            <div className="w-12 h-8 sm:w-15 sm:h-10 flex items-center justify-center text-lg sm:text-xl xl:text-2xl border-none outline-none text-center poppins-text">
                {quantity}
            </div>
            <button
                onClick={onIncrement}
                className="w-8 h-8 sm:w-10 sm:h-10 flex items-center justify-center text-lg sm:text-xl xl:text-2xl text-gray-600 hover:text-gray-800 transition-colors duration-200 cursor-pointer"
                aria-label="Increase quantity"
            >
                <FontAwesomeIcon icon={faSquarePlus} />
            </button>
        </div>
    </div>
));

QuantitySelector.displayName = 'QuantitySelector';

const Product = React.memo(() => {
    const { slug } = useParams();
    const router = useRouter();
    const checkoutRef = useRef(null);

    // State management
    const [product, setProduct] = useState(null);
    const [category, setCategory] = useState(null);
    const [subcategory, setSubcategory] = useState(null);
    const [sub2category, setSub2category] = useState(null);
    const [imageError, setImageError] = useState(false);
    const [relatedProducts, setRelatedProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [relatedLoading, setRelatedLoading] = useState(true);
    const [quantity, setQuantity] = useState(INITIAL_QUANTITY);
    const [toggleCheckout, setToggleCheckout] = useState(false);
    const [galleryImages, setGalleryImages] = useState([]);
    const [currentGalleryIndex, setCurrentGalleryIndex] = useState(0);
    const [displayImage, setDisplayImage] = useState('');
    const [error, setError] = useState(null);
    const [isAddingToCart, setIsAddingToCart] = useState(false);

    // Memoized values
    const displayPrice = useMemo(() => {
        if (!product) return '';
        return product.discountPrice || product.regularPrice;
    }, [product]);

    const formattedPrice = useMemo(() => {
        return displayPrice ? formatPrice(displayPrice) : '';
    }, [displayPrice]);

    // Fetch functions
    const fetchGalleryImages = useCallback(async (productId, productImageUrl) => {
        try {
            const response = await fetch(`/api/products/${productId}/gallery`);
            if (!response.ok) {
                throw new Error(`Failed to fetch gallery: ${response.status}`);
            }

            const json = await response.json();
            const data = json.data || [];
            const gallery = data.map((item) => item.imageUrl);

            const finalGallery = productImageUrl && !gallery.includes(productImageUrl) && gallery.length > 0
                ? [productImageUrl, ...gallery]
                : gallery;

            setGalleryImages(finalGallery);
        } catch (error) {
            console.error("Error fetching gallery images:", error);
            toast.error("Failed to load product gallery images");
        }
    }, []);

    const fetchData = useCallback(async () => {
        if (!slug) return;

        try {
            setLoading(true);
            setError(null);

            const res = await fetch(`/api/products/slug/${slug}`);
            if (!res.ok) {
                throw new Error(`Failed to fetch product: ${res.status}`);
            }

            const data = await res.json();

            setProduct(data.product);
            setCategory(data.category);
            setSubcategory(data.subcategory);
            setSub2category(data.sub2category);
            setRelatedProducts(data.relatedProducts || []);
            setDisplayImage(data.product?.imageUrl || '');

            // Fetch gallery images
            if (data.product?.id) {
                await fetchGalleryImages(data.product.id, data.product.imageUrl);
            }
        } catch (error) {
            console.error('Error fetching product data:', error);
            setError(error.message);
            toast.error('Failed to load product details');
        } finally {
            setLoading(false);
            setRelatedLoading(false);
        }
    }, [slug, fetchGalleryImages]);

    // Event handlers
    const handleQuantityIncrement = useCallback(() => {
        setQuantity(prev => prev + 1);
    }, []);

    const handleQuantityDecrement = useCallback(() => {
        setQuantity(prev => prev > 1 ? prev - 1 : 1);
    }, []);

    const handleGoBack = useCallback(() => {
        if (category?.slug) {
            router.push(`/${category.slug}`);
        } else {
            router.back();
        }
    }, [router, category?.slug]);

    const handleImageChange = useCallback((imageUrl) => {
        setDisplayImage(imageUrl);
    }, []);

    const handleGalleryIndexChange = useCallback((index) => {
        setCurrentGalleryIndex(index);
    }, []);

    const addToCart = useCallback(async () => {
        if (!product || isAddingToCart) return;

        try {
            setIsAddingToCart(true);
            const token = localStorage.getItem("authToken");

            if (!token) {
                // Handle guest cart
                const cartItem = {
                    id: product.id,
                    name: product.name,
                    price: displayPrice,
                    imageUrl: product.imageUrl,
                    quantity: quantity,
                    addedAt: new Date().toISOString(),
                };

                const existingCart = getCartFromStorage();
                const existingItemIndex = existingCart.findIndex(item => item.id === product.id);

                if (existingItemIndex !== -1) {
                    existingCart[existingItemIndex].quantity += quantity;
                } else {
                    existingCart.push(cartItem);
                }

                localStorage.setItem('carts', JSON.stringify(existingCart));
                toast.success(`${quantity} ${product.name} added to cart!`);
            } else {
                // Handle authenticated user cart
                localStorage.removeItem("carts");
                const user = getUserFromStorage();

                if (!user?.id) {
                    throw new Error('User not found');
                }

                const request = {
                    userId: user.id,
                    productId: product.id,
                    quantity: quantity
                };

                const response = await fetch(`/api/carts`, {
                    method: "POST",
                    body: JSON.stringify(request),
                    headers: {
                        "Content-Type": "application/json",
                        "Authorization": `Bearer ${token}`,
                    },
                });

                if (!response.ok) {
                    throw new Error(`Failed to add to cart: ${response.status}`);
                }

                const data = await response.json();
                toast.success(data.message || 'Added to cart successfully!');
            }
        } catch (error) {
            console.error('Error adding to cart:', error);
            toast.error('Failed to add to cart. Please try again.');
        } finally {
            setIsAddingToCart(false);
        }
    }, [product, quantity, displayPrice, isAddingToCart]);

    const handleBuyNow = useCallback(() => {
        setToggleCheckout(true);
        setTimeout(() => {
            checkoutRef.current?.scrollIntoView({ behavior: "smooth" });
        }, 100);
    }, []);

    const handleCloseCheckout = useCallback(() => {
        setToggleCheckout(false);
    }, []);

    const handleOrderSuccess = useCallback(() => {
        setToggleCheckout(false);
    }, []);

    // Effects
    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Error state
    if (error) {
        return (
            <div className="mt-[103px] px-4 sm:px-6 xl:px-[48px] text-center">
                <div className="text-red-500 text-base sm:text-lg mb-4">Error: {error}</div>
                <button
                    onClick={fetchData}
                    className="px-4 py-2 bg-[#049047] text-white rounded hover:bg-[#065a34] transition-colors"
                >
                    Retry
                </button>
            </div>
        );
    }

    // Loading state
    if (loading) {
        return <LoadingSpinner message="Loading product details..." />;
    }

    // No product found
    if (!product) {
        return (
            <div className="mt-[103px] px-4 sm:px-6 xl:px-[48px] text-center text-base sm:text-lg font-medium h-[60vh] sm:h-[80vh] flex items-center justify-center">
                Product not found
            </div>
        );
    }

    return (
        <div className="mt-[103px] px-4 sm:px-6 xl:px-[48px]">
            {/* Navigation */}
            <div className="mt-4">
                {category && (
                    <button
                        className="flex flex-row items-center gap-1 text-sm font-medium roboto-text text-[#049047] cursor-pointer hover:text-[#065a34] transition-colors"
                        onClick={handleGoBack}
                        aria-label="Go back to category"
                    >
                        <BiChevronLeft className="w-4 h-5 sm:w-[18px] sm:h-[22px]" />
                        Go Back
                    </button>
                )}
            </div>

            {/* Product Details */}
            <div className="flex flex-col xl:flex-row justify-center gap-6 xl:gap-[24px] mt-5 xl:mt-[20px]">
                {/* Left Column - Images and Actions */}
                <div className="w-full xl:w-[30%] flex flex-col items-center xl:items-start">
                    {/* Main Product Image */}
                    <div className="relative w-64 h-64 sm:w-80 sm:h-80 xl:w-[300px] xl:h-[300px] 2xl:w-[320px] 2xl:h-[320px] mx-auto mb-8 sm:mb-10 xl:mb-[48px] p-[20px]">
                        {!imageError && displayImage ? (
                            <Image
                                src={displayImage}
                                alt={product.name}
                                fill
                                sizes="(max-width: 768px) 256px, (max-width: 1024px) 320px, 320px"
                                className="object-cover rounded-xl"
                                onError={() => setImageError(true)}
                                priority
                            />
                        ) : (
                            <div className="w-full h-full bg-gray-200 rounded-xl flex items-center justify-center">
                                <span className="text-gray-500 text-sm sm:text-base">Image not available</span>
                            </div>
                        )}
                    </div>

                    {/* Image Gallery */}
                    <div className="w-full max-w-sm xl:max-w-none">
                        <ImageGallery
                            galleryImages={galleryImages}
                            displayImage={displayImage}
                            onImageChange={handleImageChange}
                            productName={product.name}
                            currentIndex={currentGalleryIndex}
                            onIndexChange={handleGalleryIndexChange}
                        />
                    </div>

                    {/* Price */}
                    <div className="poppins-text font-semibold text-2xl sm:text-3xl xl:text-[30px] 2xl:text-[32px] tracking-widest text-center xl:text-left mt-4 xl:mt-0">
                        Rs. {formattedPrice}
                    </div>

                    {/* Quantity Selector */}
                    <QuantitySelector
                        quantity={quantity}
                        onIncrement={handleQuantityIncrement}
                        onDecrement={handleQuantityDecrement}
                    />

                    {/* Action Buttons */}
                    <div className="flex flex-col sm:flex-row justify-between gap-3 sm:gap-2 mt-6 sm:mt-8 w-full max-w-sm xl:max-w-none">
                        <button
                            className={`cursor-pointer flex-1 py-3 sm:py-4 text-center font-medium text-sm sm:text-base text-white roboto-text rounded-lg transition-colors duration-300 ${
                                isAddingToCart
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-[#097E41] hover:bg-[#049047]'
                            }`}
                            onClick={addToCart}
                            disabled={isAddingToCart}
                        >
                            {isAddingToCart ? 'Adding...' : 'Add to Cart'}
                        </button>
                        <button
                            className="cursor-pointer flex-1 bg-[#097E41] py-3 sm:py-4 text-center font-medium text-sm sm:text-base text-white roboto-text rounded-lg hover:bg-[#049047] transition-colors duration-300"
                            onClick={handleBuyNow}
                        >
                            Buy Now
                        </button>
                    </div>

                    {/* Compare Button */}
                    <button className="w-full max-w-sm xl:max-w-none mt-8 sm:mt-12 py-3 sm:py-4 text-center font-medium text-sm sm:text-base text-[#049047] roboto-text rounded-lg border border-[#049047] hover:bg-white transition-colors duration-200">
                        Compare
                    </button>
                </div>

                {/* Right Column - Product Information */}
                <div className="w-full xl:w-[60%] xl:ml-10 mt-8 xl:mt-0">
                    <div className="font-semibold text-xl sm:text-2xl xl:text-[28px] 2xl:text-[32px] poppins-text tracking-wide mb-4 sm:mb-6 text-center xl:text-left">
                        {product.name} <br className="hidden sm:block" />
                        <span className="block sm:inline">{product.shortDescription}</span>
                    </div>

                    {product.code && (
                        <div className="uppercase font-semibold text-lg sm:text-xl xl:text-[20px] 2xl:text-[24px] tracking-wide poppins-text text-[#606060] text-center xl:text-left mb-4 sm:mb-6">
                            Product code: {product.code}
                        </div>
                    )}

                    {(() => {
                        try {
                            const specObj = JSON.parse(product.specification || "{}");
                            return Object.keys(specObj).length > 0 ? (
                                <div className="overflow-x-auto">
                                    <SpecificationTable specifications={product.specification} />
                                </div>
                            ) : null;
                        } catch (e) {
                            return null;
                        }
                    })()}


                    <div className="mt-6 sm:mt-8 xl:mt-[42px] poppins-text font-semibold text-base sm:text-lg tracking-wider uppercase text-center xl:text-left">
                        {product.warranty}
                    </div>
                    <div className="mt-4 sm:mt-6 xl:mt-[28px] text-sm sm:text-base tracking-widest text-center xl:text-left">
                        {product.sku && (
                            <p className="uppercase leading-loose">sku: {product.sku}</p>
                        )}
                        {category && subcategory && (
                            <p className="break-words">
                                Categories: {category.name}, {subcategory.name}
                                {sub2category && `, ${sub2category.name}`}
                            </p>
                        )}
                    </div>
                </div>
            </div>

            {/* Checkout Modal */}
            {toggleCheckout && (
                <div
                    ref={checkoutRef}
                    className="relative p-4 sm:p-6 xl:p-10 mt-8 sm:mt-10 xl:mt-13 mx-2 sm:mx-4 xl:mx-10 rounded-lg bg-white shadow overflow-hidden"
                >
                    <button
                        className="absolute top-2 right-2 sm:top-4 sm:right-4 text-gray-500 hover:text-black text-xl sm:text-2xl font-bold cursor-pointer z-10"
                        onClick={handleCloseCheckout}
                        aria-label="Close checkout"
                    >
                        &times;
                    </button>
                    <Checkout
                        product={product}
                        quantity={quantity}
                        isCart={false}
                        onOrderSuccess={handleOrderSuccess}
                    />
                </div>
            )}

            {/* Related Products */}
            <div className="mt-16 sm:mt-20 xl:mt-[100px] mb-12 sm:mb-16 xl:mb-[78px]">
                <div className="uppercase font-semibold text-lg sm:text-xl xl:text-[24px] tracking-wide mb-6 sm:mb-8 xl:mb-[42px] poppins-text text-[#606060] text-center xl:text-left">
                    related products
                </div>
                {relatedLoading ? (
                    <div className="text-center text-sm sm:text-base font-medium text-gray-500">
                        Loading related products...
                    </div>
                ) : relatedProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 xl:grid-cols-4 gap-6 sm:gap-8 xl:gap-[48px]">
                        {relatedProducts
                            .filter(item => item.id !== product.id)
                            .map(item => (
                                <div key={item.id} className="flex justify-center">
                                    <ProductCard product={item} />
                                </div>
                            ))}
                    </div>
                ) : (
                    <div className="text-center text-gray-500">
                        No related products found
                    </div>
                )}
            </div>
        </div>
    );
});

Product.displayName = 'Product';

export default Product;