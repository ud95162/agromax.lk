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
    <div className="mt-[103px] px-[48px] text-center text-[18px] font-medium h-[80vh] flex items-center justify-center">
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
        <div className="flex flex-col gap-[16px]">
            <div className="flex flex-row gap-[48px] justify-center">
                {currentImages.map((image, index) => (
                    <button
                        key={`${currentIndex}-${index}`}
                        className="relative rounded-md flex justify-center cursor-pointer w-[100px] h-[100px] bg-white hover:opacity-80 transition-opacity"
                        onClick={() => onImageChange(image)}
                        aria-label={`View image ${currentIndex + index + 1} of ${galleryImages.length}`}
                    >
                        <Image
                            src={image}
                            alt={`${productName} - Image ${currentIndex + index + 1}`}
                            fill
                            className="object-contain"
                            sizes="100px"
                        />
                    </button>
                ))}
            </div>

            {galleryImages.length > IMAGES_PER_VIEW && (
                <div className="flex flex-row justify-center items-center gap-[16px] mb-10">
                    <button
                        onClick={handlePrevious}
                        disabled={!canGoPrevious}
                        className={`p-2 rounded-full transition-colors ${
                            canGoPrevious
                                ? 'bg-[#049047] text-white hover:bg-[#037a3d]'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                        aria-label="Previous images"
                    >
                        <BiChevronLeft className="w-[18px] h-[18px]" />
                    </button>

                    <div className="flex gap-[8px]">
                        {Array.from({ length: maxStartIndex + 1 }, (_, index) => (
                            <button
                                key={index}
                                onClick={() => onIndexChange(index)}
                                className={`w-[8px] h-[8px] rounded-full transition-colors ${
                                    index === currentIndex ? 'bg-[#049047]' : 'bg-gray-300'
                                }`}
                                aria-label={`Go to image set ${index + 1}`}
                            />
                        ))}
                    </div>

                    <button
                        onClick={handleNext}
                        disabled={!canGoNext}
                        className={`p-2 rounded-full transition-colors ${
                            canGoNext
                                ? 'bg-[#049047] text-white hover:bg-[#037a3d]'
                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                        }`}
                        aria-label="Next images"
                    >
                        <BiChevronRight className="w-[18px] h-[18px]" />
                    </button>
                </div>
            )}
        </div>
    );
});

ImageGallery.displayName = 'ImageGallery';

// Quantity Selector Component
const QuantitySelector = React.memo(({ quantity, onIncrement, onDecrement }) => (
    <div className="flex items-right justify-end mt-[24px] mb-[32px] gap-[24px]">
        <div className="flex items-center overflow-hidden">
            <button
                onClick={onDecrement}
                className={`w-[40px] h-[40px] flex items-center justify-center text-[24px] transition-colors duration-200 ${
                    quantity === 1
                        ? "text-gray-400 cursor-not-allowed"
                        : "text-gray-600 hover:text-gray-800 cursor-pointer"
                }`}
                disabled={quantity <= 1}
                aria-label="Decrease quantity"
            >
                <FontAwesomeIcon icon={faSquareMinus} />
            </button>
            <div className="w-[60px] h-[40px] flex items-center justify-center text-[24px] border-none outline-none text-center poppins-text">
                {quantity}
            </div>
            <button
                onClick={onIncrement}
                className="w-[40px] h-[40px] flex items-center justify-center text-[24px] text-gray-600 hover:text-gray-800 transition-colors duration-200 cursor-pointer"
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
        toast.success('Order placed successfully!');
    }, []);

    // Effects
    useEffect(() => {
        fetchData();
    }, [fetchData]);

    // Error state
    if (error) {
        return (
            <div className="mt-[103px] px-[48px] text-center">
                <div className="text-red-500 text-lg mb-4">Error: {error}</div>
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
            <div className="mt-[103px] px-[48px] text-center text-[18px] font-medium h-[80vh] flex items-center justify-center">
                Product not found
            </div>
        );
    }

    return (
        <div className="mt-[103px] px-[48px]">
            {/* Navigation */}
            <div className="mt-[16px]">
                {category && (
                    <button
                        className="flex flex-row items-center gap-[4px] text-[14px] font-medium roboto-text text-[#049047] cursor-pointer hover:text-[#065a34] transition-colors"
                        onClick={handleGoBack}
                        aria-label="Go back to category"
                    >
                        <BiChevronLeft className="w-[18px] h-[22px]" />
                        Go Back
                    </button>
                )}
            </div>

            {/* Product Details */}
            <div className="flex flex-row justify-center gap-[24px] mt-[20px]">
                {/* Left Column - Images and Actions */}
                <div className="w-[30%]">
                    {/* Main Product Image */}
                    <div className="relative w-[320px] h-[320px] mx-auto mb-[48px]">
                        {!imageError && displayImage ? (
                            <Image
                                src={displayImage}
                                alt={product.name}
                                fill
                                sizes="320px"
                                className="object-cover rounded-xl"
                                onError={() => setImageError(true)}
                                priority
                            />
                        ) : (
                            <div className="w-full h-full bg-gray-200 rounded-xl flex items-center justify-center">
                                <span className="text-gray-500">Image not available</span>
                            </div>
                        )}
                    </div>

                    {/* Image Gallery */}
                    <ImageGallery
                        galleryImages={galleryImages}
                        displayImage={displayImage}
                        onImageChange={handleImageChange}
                        productName={product.name}
                        currentIndex={currentGalleryIndex}
                        onIndexChange={handleGalleryIndexChange}
                    />

                    {/* Price */}
                    <div className="poppins-text font-semibold text-[32px] tracking-widest">
                        Rs. {formattedPrice}
                    </div>

                    {/* Quantity Selector */}
                    <QuantitySelector
                        quantity={quantity}
                        onIncrement={handleQuantityIncrement}
                        onDecrement={handleQuantityDecrement}
                    />

                    {/* Action Buttons */}
                    <div className="flex flex-row justify-between gap-2 mt-[32px]">
                        <button
                            className={`cursor-pointer flex-1 py-4 text-center font-medium text-[16px] text-white roboto-text rounded-lg transition-colors duration-300 ${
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
                            className="cursor-pointer flex-1 bg-[#097E41] py-4 text-center font-medium text-[16px] text-white roboto-text rounded-lg hover:bg-[#049047] transition-colors duration-300"
                            onClick={handleBuyNow}
                        >
                            Buy Now
                        </button>
                    </div>

                    {/* Compare Button */}
                    <button className="w-full mt-[48px] py-4 text-center font-medium text-[16px] text-[#049047] roboto-text rounded-lg border border-[#049047] hover:bg-white transition-colors duration-200">
                        Compare
                    </button>
                </div>

                {/* Right Column - Product Information */}
                <div className="w-fit ml-10">
                    <div className="font-semibold text-[32px] poppins-text tracking-wide mb-[24px]">
                        {product.name} <br /> {product.shortDescription}
                    </div>
                    <div className="uppercase font-semibold text-[24px] tracking-wide poppins-text text-[#606060]">
                        Product code: {product.code}
                    </div>
                    <SpecificationTable specifications={product.specification} />
                    <div className="mt-[42px] poppins-text font-semibold text-[18px] tracking-wider uppercase">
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

            {/* Checkout Modal */}
            {toggleCheckout && (
                <div
                    ref={checkoutRef}
                    className="relative p-10 mt-13 mx-10 rounded-lg bg-white shadow overflow-hidden"
                >
                    <button
                        className="absolute top-4 right-4 text-gray-500 hover:text-black text-2xl font-bold cursor-pointer"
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
            <div className="mt-[100px] mb-[78px]">
                <div className="uppercase font-semibold text-[24px] tracking-wide mb-[42px] poppins-text text-[#606060]">
                    related products
                </div>
                {relatedLoading ? (
                    <div className="text-center text-[16px] font-medium text-gray-500">
                        Loading related products...
                    </div>
                ) : relatedProducts.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-[48px]">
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