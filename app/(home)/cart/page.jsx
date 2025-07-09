"use client"
import React, {useEffect, useRef, useState} from 'react';
import {ArrowLeft, CreditCard, Minus, Plus, ShoppingBag, Trash2} from 'lucide-react';
import {useRouter} from "next/navigation";
import Checkout from "@/components/Checkout";
import {toast} from "react-hot-toast";

function Cart() {
    const [cartItems, setCartItems] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isInitialized, setIsInitialized] = useState(false);
    const [toggleCheckout, setToggleCheckout] = useState(false);
    const router = useRouter();
    const checkoutRef = useRef(null);

    useEffect(() => {
        const fetchCart = async () => {
            const token = localStorage.getItem('authToken');
            const user = JSON.parse(localStorage.getItem('user'));

            if (!token || !user) {
                const savedCart = JSON.parse(localStorage.getItem('carts')) || [];
                console.log('Loading carts from localStorage:', savedCart);
                setCartItems(savedCart);
            } else {
                try {
                    const response = await fetch(`/api/carts?userId=${user.id}`);
                    const data = await response.json();

                    if (response.ok) {
                        data.cartItems.forEach(item => {
                            item.price = item.discountprice ? item.discountprice : item.regularprice;
                        });
                        setCartItems(data.cartItems);
                    } else {
                        console.error("Failed to fetch from server:", data.error);
                    }
                } catch (error) {
                    console.error("Fetch error:", error);
                }
            }
            setIsInitialized(true);
        };

        fetchCart();
    }, []);

    // Save carts to localStorage whenever cartItems changes (but not on initial load)
    useEffect(() => {
        const token = localStorage.getItem('authToken');
        if (isInitialized && !token) {
            console.log('Saving carts to localStorage:', cartItems);
            localStorage.setItem('carts', JSON.stringify(cartItems));
        }
    }, [cartItems, isInitialized]);

    // Update quantity of a specific item
    const updateQuantity = async (id, newQuantity, productId) => {
        if (newQuantity < 1) return;
        const token = localStorage.getItem('authToken');

        if (!token) {
            setCartItems(items =>
                items.map(item =>
                    item.id === id ? {...item, quantity: newQuantity} : item
                )
            );
        } else {
            const user = JSON.parse(localStorage.getItem('user'));

            try {
                const response = await fetch(`/api/carts`, {
                    method: "PUT",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        userId: user.id,
                        productId: productId,
                        newQuantity: newQuantity,
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    // Update local state immediately after successful server update
                    setCartItems(items =>
                        items.map(item =>
                            item.id === id ? {...item, quantity: newQuantity} : item
                        )
                    );
                    toast.success(data.message);
                } else {
                    toast.error(data.error);
                }
            } catch (error) {
                console.error("Update quantity error:", error);
                toast.error("Failed to update quantity");
            }
        }
    };

    // Remove item from carts
    const removeItem = async (id, productId) => {
        const token = localStorage.getItem('authToken');

        if (!token) {
            setCartItems(items => items.filter(item => item.id !== id));
        } else {
            const user = JSON.parse(localStorage.getItem('user'));

            try {
                const response = await fetch('/api/carts', {
                    method: "DELETE",
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        userId: user.id,
                        productId: productId,
                    })
                });

                const data = await response.json();

                if (response.ok) {
                    // Update local state immediately after successful server removal
                    setCartItems(items => items.filter(item => item.id !== id));
                    toast.success(data.message);
                } else {
                    toast.error(data.error);
                }
            } catch (error) {
                console.error("Remove item error:", error);
                toast.error("Failed to remove item");
            }
        }
    };

    // Clear entire carts
    const clearCart = async () => {
        const token = localStorage.getItem('authToken');

        if (!token) {
            setCartItems([]);
        } else {
            const user = JSON.parse(localStorage.getItem('user'));

            try {
                const response = await fetch(`/api/carts/${user.id}`, {
                    method: "DELETE"
                });
                const data = await response.json();

                if (response.ok) {
                    setCartItems([]);
                } else {
                    toast.error(data.error);
                }
            } catch (error) {
                console.error("Clear cart error:", error);
                toast.error("Failed to clear cart");
            }
        }
    };

    // Calculate totals
    const subtotal = cartItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal;

    if (cartItems.length === 0) {
        return (
            <div className="min-h-screen py-8 sm:py-12">
                <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 mb-6 sm:mb-8">Shopping Cart</h1>
                    <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-8 sm:p-12 text-center">
                        <ShoppingBag className="w-16 h-16 sm:w-24 sm:h-24 text-gray-300 mx-auto mb-4 sm:mb-6"/>
                        <h2 className="text-xl sm:text-2xl font-semibold text-gray-900 mb-3 sm:mb-4">Your cart is empty</h2>
                        <p className="text-gray-600 mb-6 sm:mb-8 text-sm sm:text-base">Looks like you haven't added any items to your cart yet.</p>
                        <button
                            className="bg-[#097E41] hover:bg-[#049047] text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-lg font-medium transition-colors flex items-center gap-2 mx-auto text-sm sm:text-base cursor-pointer"
                            onClick={() => {
                                router.push('/products')
                            }}
                        >
                            <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5"/>
                            Continue Shopping
                        </button>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen py-4 sm:py-8 mt-16 sm:mt-20 lg:mt-[103px]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-6 sm:mb-8 gap-4">
                    <h1 className="text-2xl sm:text-3xl font-bold text-gray-900">Shopping Cart</h1>
                    <button
                        className="text-[#097E41] hover:text-[#049047] font-medium flex items-center gap-2 cursor-pointer text-sm sm:text-base self-start sm:self-auto"
                        onClick={() => {
                            router.push('/products')
                        }}
                    >
                        <ArrowLeft className="w-4 h-4 sm:w-5 sm:h-5"/>
                        Continue Shopping
                    </button>
                </div>

                <div className="grid lg:grid-cols-3 gap-6 lg:gap-8">
                    {/* Cart Items */}
                    <div className="lg:col-span-2 order-2 lg:order-1">
                        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg overflow-hidden">
                            <div className="p-4 sm:p-6 border-b border-gray-200">
                                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                                    <h2 className="text-lg sm:text-xl font-semibold text-gray-900">
                                        Cart Items ({cartItems.reduce((sum, item) => sum + item.quantity, 0)})
                                    </h2>
                                    <button
                                        onClick={clearCart}
                                        className="text-red-600 hover:text-red-700 font-medium text-sm cursor-pointer self-start sm:self-auto"
                                    >
                                        Clear Cart
                                    </button>
                                </div>
                            </div>

                            <div className="divide-y divide-gray-200">
                                {cartItems.map((item) => (
                                    <div key={item.id} className="p-4 sm:p-6 hover:bg-gray-50 transition-colors">
                                        <div className="flex items-start gap-3 sm:gap-4">
                                            {/* Product Image */}
                                            <div className="w-16 h-16 sm:w-20 sm:h-20 bg-gray-200 rounded-lg overflow-hidden flex-shrink-0">
                                                {item.imageUrl ? (
                                                    <img
                                                        src={item.imageUrl}
                                                        alt={item.name}
                                                        className="w-full h-full object-cover"
                                                    />
                                                ) : (
                                                    <div className="w-full h-full bg-[#097E41] flex items-center justify-center">
                                                        <span className="text-white font-bold text-sm sm:text-lg">
                                                            {item.name.charAt(0)}
                                                        </span>
                                                    </div>
                                                )}
                                            </div>

                                            {/* Product Details */}
                                            <div className="flex-1 min-w-0">
                                                <h3 className="text-base sm:text-lg font-semibold text-gray-900 mb-1 line-clamp-2">
                                                    {item.name}
                                                </h3>
                                                <p className="text-gray-600 text-xs sm:text-sm mb-2 sm:mb-3">
                                                    Added on {new Date(item.addedAt).toLocaleDateString()}
                                                </p>

                                                {/* Mobile: Stack price and controls */}
                                                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                                                    <div className="flex items-center justify-between sm:flex-col sm:items-start">
                                                        <div className="text-lg sm:text-2xl font-bold text-gray-900">
                                                            Rs.{(item.price * item.quantity).toFixed(2)}
                                                        </div>
                                                        <div className="text-xs sm:text-sm text-gray-500">
                                                            Rs.{item.price} each
                                                        </div>
                                                    </div>

                                                    {/* Quantity Controls - Mobile */}
                                                    <div className="flex items-center justify-between sm:hidden">
                                                        <div className="flex items-center bg-gray-100 rounded-lg">
                                                            <button
                                                                onClick={() => updateQuantity(item.id, item.quantity - 1, item.productId)}
                                                                className="p-2 hover:bg-gray-200 rounded-l-lg transition-colors"
                                                                disabled={item.quantity <= 1}
                                                            >
                                                                <Minus className="w-3 h-3 text-gray-600"/>
                                                            </button>
                                                            <span className="px-3 py-2 font-semibold text-gray-900 min-w-[2.5rem] text-center text-sm">
                                                                {item.quantity}
                                                            </span>
                                                            <button
                                                                onClick={() => updateQuantity(item.id, item.quantity + 1, item.productId)}
                                                                className="p-2 hover:bg-gray-200 rounded-r-lg transition-colors"
                                                            >
                                                                <Plus className="w-3 h-3 text-gray-600"/>
                                                            </button>
                                                        </div>

                                                        <button
                                                            onClick={() => removeItem(item.id, item.productId)}
                                                            className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors ml-2"
                                                            title="Remove item"
                                                        >
                                                            <Trash2 className="w-4 h-4"/>
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* Quantity Controls - Desktop */}
                                            <div className="hidden sm:flex items-center gap-3">
                                                <div className="flex items-center bg-gray-100 rounded-lg">
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity - 1, item.productId)}
                                                        className="p-2 hover:bg-gray-200 rounded-l-lg transition-colors"
                                                        disabled={item.quantity <= 1}
                                                    >
                                                        <Minus className="w-4 h-4 text-gray-600"/>
                                                    </button>
                                                    <span className="px-4 py-2 font-semibold text-gray-900 min-w-[3rem] text-center">
                                                        {item.quantity}
                                                    </span>
                                                    <button
                                                        onClick={() => updateQuantity(item.id, item.quantity + 1, item.productId)}
                                                        className="p-2 hover:bg-gray-200 rounded-r-lg transition-colors"
                                                    >
                                                        <Plus className="w-4 h-4 text-gray-600"/>
                                                    </button>
                                                </div>

                                                <button
                                                    onClick={() => removeItem(item.id, item.productId)}
                                                    className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Remove item"
                                                >
                                                    <Trash2 className="w-5 h-5"/>
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1 order-1 lg:order-2">
                        <div className="bg-white rounded-xl sm:rounded-2xl shadow-lg p-4 sm:p-6 lg:sticky lg:top-[103px]">
                            <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4 sm:mb-6">Order Summary</h2>

                            <div className="space-y-3 sm:space-y-4 mb-4 sm:mb-6">
                                <div className="flex justify-between text-gray-600 text-sm sm:text-base">
                                    <span>Subtotal</span>
                                    <span>Rs.{subtotal.toFixed(2)}</span>
                                </div>

                                <div className="border-t border-gray-200 pt-3 sm:pt-4">
                                    <div className="flex justify-between font-bold text-base sm:text-lg text-gray-900">
                                        <span>Total</span>
                                        <span>Rs.{total.toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Checkout Button */}
                            <button
                                onClick={() => {
                                    setToggleCheckout(true);
                                    setTimeout(() => {
                                        checkoutRef.current?.scrollIntoView({behavior: "smooth"});
                                    }, 100);
                                }}
                                disabled={loading}
                                className="w-full bg-[#097E41] hover:bg-[#049047] text-white py-3 sm:py-4 rounded-xl font-semibold text-base sm:text-lg transition-all transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2 cursor-pointer"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-4 h-4 sm:w-5 sm:h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                                        Processing...
                                    </>
                                ) : (
                                    <>
                                        <CreditCard className="w-4 h-4 sm:w-5 sm:h-5"/>
                                        Proceed to Checkout
                                    </>
                                )}
                            </button>

                            {/* Security Badges */}
                            <div className="mt-4 sm:mt-6 pt-4 sm:pt-6 border-t border-gray-200">
                                <div className="flex items-center justify-center gap-2 sm:gap-4 text-xs sm:text-sm text-gray-500">
                                    <div className="flex items-center gap-1">
                                        🔒 SSL Secured
                                    </div>
                                    <div className="flex items-center gap-1">
                                        💳 Safe Payment
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Checkout Modal */}
            {toggleCheckout && (
                <div className="fixed inset-0 bg-black/50 z-50 flex items-start justify-center p-4 overflow-y-auto">
                    <div
                        ref={checkoutRef}
                        className="relative w-full max-w-4xl bg-white rounded-lg shadow-xl my-4 min-h-0"
                    >
                        {/* Close button */}
                        <button
                            className="absolute top-4 right-4 z-10 text-gray-500 hover:text-black text-2xl font-bold cursor-pointer bg-white rounded-full w-8 h-8 flex items-center justify-center shadow-md"
                            onClick={() => setToggleCheckout(false)}
                        >
                            &times;
                        </button>

                        <div className="p-4 sm:p-6 lg:p-8">
                            <Checkout
                                isCart={true}
                                total={total}
                                onOrderSuccess={async () => {
                                    setToggleCheckout(false);
                                    await clearCart();
                                }}
                                cartItems={cartItems}
                            />
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}

export default Cart;