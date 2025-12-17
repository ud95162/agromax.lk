import React, {useEffect, useState} from 'react';
import {toast} from "react-hot-toast";
import {useRouter} from "next/navigation"; // Add this import

function Checkout({isCart, product, quantity, total = 0, onOrderSuccess, cartItems}) {
    const router = useRouter(); // Add router hook
    const [orderItems, setOrderItems] = useState([]);
    const [isProcessing, setIsProcessing] = useState(false); // Add processing state
    const [formData, setFormData] = useState({
        userId: -1,
        paymentMethod: 'cod',
        billingName: '',
        billingAddress: '',
        billingPhone: '',
        shippingName: '',
        shippingAddress: '',
        shippingPhone: '',
        sameAsBilling: false,
        totalPrice: 0,
        paymentStatus: "pending",
        orderStatus: 'pending',
        orderItems: [],
        isCart: false,
        email: "",
        qty: 0,
    });
    const [errors, setErrors] = useState({});

    useEffect(() => {
        const items = isCart
            ? cartItems
            : product ? [product] : [];

        setOrderItems(items);

        // Update formData with current order items and total
        setFormData(prev => ({
            ...prev,
            orderItems: items,
            totalPrice: total,
            isCart: isCart
        }));

        console.log("quantity : ", quantity)
    }, [isCart, product, total, quantity]);

    const validateForm = () => {
        const newErrors = {};

        if (!formData.paymentMethod) {
            newErrors.paymentMethod = 'Please select a payment method';
        }

        if (!formData.billingName.trim()) {
            newErrors.billingName = 'Billing name is required';
        }

        if (!formData.billingAddress.trim()) {
            newErrors.billingAddress = 'Billing address is required';
        }

        if (!formData.billingPhone.trim()) {
            newErrors.billingPhone = 'Billing phone is required';
        }

        if (!formData.email.trim()) {
            newErrors.email = 'Email address is required';
        } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
            newErrors.email = 'Please enter a valid email address';
        }

        if (!formData.sameAsBilling) {
            if (!formData.shippingName.trim()) {
                newErrors.shippingName = 'Shipping name is required';
            }
            if (!formData.shippingAddress.trim()) {
                newErrors.shippingAddress = 'Shipping address is required';
            }
            if (!formData.shippingPhone.trim()) {
                newErrors.shippingPhone = 'Shipping phone is required';
            }
        }

        if (orderItems.length === 0) {
            newErrors.orderItems = 'No items in order';
        }

        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleInputChange = (e) => {
        const {name, value, type, checked} = e.target;

        // Clear error when user starts typing
        if (errors[name]) {
            setErrors(prev => ({...prev, [name]: ''}));
        }

        if (type === 'checkbox') {
            setFormData(prev => {
                const newData = {...prev, [name]: checked};

                if (name === 'sameAsBilling' && checked) {
                    newData.shippingName = prev.billingName;
                    newData.shippingAddress = prev.billingAddress;
                    newData.shippingPhone = prev.billingPhone;
                }

                return newData;
            });
        } else {
            setFormData(prev => {
                const newData = {...prev, [name]: value};

                if (prev.sameAsBilling) {
                    if (name === 'billingName') newData.shippingName = value;
                    if (name === 'billingAddress') newData.shippingAddress = value;
                    if (name === 'billingPhone') newData.shippingPhone = value;
                }

                return newData;
            });
        }
    };

    const calculateTotal = () => {
        if (isCart) {
            return orderItems.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        } else if (product) {
            const price = product.discountPrice || product.regularPrice || 0;
            return price * (quantity || 1);
        }
        return 0;
    };

    const handleSubmit = async () => {
        console.log('🔄 Submit button clicked'); // Debug log

        if (!validateForm()) {
            console.log('❌ Form validation failed', errors);
            return;
        }

        console.log('✅ Form validation passed, starting order submission');

        // Start processing
        setIsProcessing(true);

        const finalTotal = calculateTotal();

        let finalFormData = {
            ...formData,
            totalPrice: finalTotal,
            orderItems: orderItems,
            isCart: isCart,
            qty: quantity,
        };

        const token = localStorage.getItem('authToken');
        if (token) {
            try {
                const user = JSON.parse(localStorage.getItem('user'));
                finalFormData = {...finalFormData, userId: user.id};
            } catch (e) {
                console.warn('Could not parse user from localStorage:', e);
            }
        }

        console.log('📝 Checkout data:', finalFormData);
        console.log('📦 Order items:', orderItems);
        console.log('💰 Total:', finalTotal);

        try {
            console.log('🚀 Making API call to /api/orders');

            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(finalFormData),
            });

            console.log('📡 API Response status:', response.status);
            console.log('📡 API Response ok:', response.ok);

            if (response.ok) {
                const result = await response.json();
                console.log("✅ Order placed successfully:", result);

                // Show success message with order number
                toast.success(`Order ${result.orderNumber || result.orderId || 'placed'} successfully!`);

                // Call the success callback - parent will handle cart clearing
                if (onOrderSuccess) {
                    onOrderSuccess();
                }

                // Navigate to home page after a short delay
                setTimeout(() => {
                    router.push('/');
                }, 1500);

            } else {
                const error = await response.json();
                console.error("❌ Order failed:", error);
                toast.error(error.message || "Failed to place order");
                setIsProcessing(false); // Re-enable button on error
            }
        } catch (err) {
            console.error("💥 Network/API Error:", err);
            toast.error("Something went wrong. Please try again.");
            setIsProcessing(false); // Re-enable button on error
        }
    };

    const calculatedTotal = calculateTotal();

    // Check if form has required fields filled
    const isFormValid = () => {
        const hasRequiredBilling = formData.billingName.trim() &&
            formData.billingAddress.trim() &&
            formData.billingPhone.trim() &&
            formData.email.trim();

        const hasRequiredShipping = formData.sameAsBilling ||
            (formData.shippingName.trim() &&
                formData.shippingAddress.trim() &&
                formData.shippingPhone.trim());

        const hasPaymentMethod = formData.paymentMethod !== '';
        const hasItems = orderItems.length > 0;

        return hasRequiredBilling && hasRequiredShipping && hasPaymentMethod && hasItems;
    };

    return (
        <div className="mx-auto max-w-7xl px-4">
            <div className="font-semibold text-[32px] poppins-text tracking-wide mb-[24px]">
                Checkout
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Form Fields */}
                <div className="lg:col-span-2 space-y-8">

                    {/* Billing and Shipping in 2 columns */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Billing Details */}
                        <div className="p-6 rounded-lg border-2 border-green-700">
                            <h3 className="text-lg font-semibold mb-4">Billing Details</h3>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="billingName"
                                        value={formData.billingName}
                                        onChange={handleInputChange}
                                        disabled={isProcessing}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            isProcessing ? 'bg-gray-100 cursor-not-allowed' : ''
                                        } ${errors.billingName ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="Enter full name"
                                    />
                                    {errors.billingName && (
                                        <p className="text-red-500 text-sm mt-1">{errors.billingName}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Address *
                                    </label>
                                    <textarea
                                        name="billingAddress"
                                        value={formData.billingAddress}
                                        onChange={handleInputChange}
                                        disabled={isProcessing}
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            isProcessing ? 'bg-gray-100 cursor-not-allowed' : ''
                                        } ${errors.billingAddress ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="Enter billing address"
                                    />
                                    {errors.billingAddress && (
                                        <p className="text-red-500 text-sm mt-1">{errors.billingAddress}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Phone Number *
                                    </label>
                                    <input
                                        type="tel"
                                        name="billingPhone"
                                        value={formData.billingPhone}
                                        onChange={handleInputChange}
                                        disabled={isProcessing}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            isProcessing ? 'bg-gray-100 cursor-not-allowed' : ''
                                        } ${errors.billingPhone ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="Enter phone number"
                                    />
                                    {errors.billingPhone && (
                                        <p className="text-red-500 text-sm mt-1">{errors.billingPhone}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Email Address *</label>
                                    <input
                                        type="email"
                                        name="email"
                                        value={formData.email}
                                        onChange={handleInputChange}
                                        disabled={isProcessing}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            isProcessing ? 'bg-gray-100 cursor-not-allowed' : ''
                                        } ${errors.email ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="Enter email address"
                                    />
                                    {errors.email && (
                                        <p className="text-red-500 text-sm mt-1">{errors.email}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Shipping Details */}
                        <div className="p-6 rounded-lg border-2 border-red-700">
                            <h3 className="text-lg font-semibold mb-4">Shipping Details</h3>

                            {/* Same as Billing Checkbox */}
                            <div className="flex items-center space-x-2 mb-4">
                                <input
                                    type="checkbox"
                                    id="sameAsBilling"
                                    name="sameAsBilling"
                                    checked={formData.sameAsBilling}
                                    onChange={handleInputChange}
                                    disabled={isProcessing}
                                    className="h-4 w-4 text-green-600 focus:ring-[#049047] border-gray-300 rounded"
                                />
                                <label htmlFor="sameAsBilling"
                                       className="text-sm font-medium text-gray-700">
                                    Same as billing
                                </label>
                            </div>

                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Full Name *
                                    </label>
                                    <input
                                        type="text"
                                        name="shippingName"
                                        value={formData.shippingName}
                                        onChange={handleInputChange}
                                        disabled={formData.sameAsBilling || isProcessing}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            formData.sameAsBilling || isProcessing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                                        } ${errors.shippingName ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="Enter full name"
                                    />
                                    {errors.shippingName && (
                                        <p className="text-red-500 text-sm mt-1">{errors.shippingName}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Address *
                                    </label>
                                    <textarea
                                        name="shippingAddress"
                                        value={formData.shippingAddress}
                                        onChange={handleInputChange}
                                        disabled={formData.sameAsBilling || isProcessing}
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            formData.sameAsBilling || isProcessing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                                        } ${errors.shippingAddress ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="Enter shipping address"
                                    />
                                    {errors.shippingAddress && (
                                        <p className="text-red-500 text-sm mt-1">{errors.shippingAddress}</p>
                                    )}
                                </div>

                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">
                                        Phone Number *
                                    </label>
                                    <input
                                        type="tel"
                                        name="shippingPhone"
                                        value={formData.shippingPhone}
                                        onChange={handleInputChange}
                                        disabled={formData.sameAsBilling || isProcessing}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            formData.sameAsBilling || isProcessing ? 'bg-gray-100 text-gray-500 cursor-not-allowed' : ''
                                        } ${errors.shippingPhone ? 'border-red-500' : 'border-gray-300'}`}
                                        placeholder="Enter phone number"
                                    />
                                    {errors.shippingPhone && (
                                        <p className="text-red-500 text-sm mt-1">{errors.shippingPhone}</p>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Right Column - Order Summary */}
                <div className="lg:col-span-1">
                    <div className="bg-white border border-gray-200 rounded-lg p-6 sticky top-6">
                        <h3 className="text-xl font-semibold mb-6">Order Summary</h3>

                        {/* Order Items */}
                        {orderItems.length > 0 ? (
                            <div className="space-y-4 mb-6">
                                {orderItems.map((item, index) => (
                                    <div key={item.id || index}
                                         className="flex items-center space-x-3 pb-4 border-b border-gray-100">
                                        <img
                                            src={item.imageUrl || '/placeholder-image.jpg'}
                                            alt={item.name || 'Product'}
                                            className="w-12 h-12 object-cover rounded-md bg-gray-100"
                                            onError={(e) => {
                                                e.target.src = '/placeholder-image.jpg';
                                            }}
                                        />
                                        <div className="flex-1 min-w-0">
                                            <p className="text-sm font-medium text-gray-900 truncate">
                                                {item.name || 'Unnamed Product'}
                                            </p>
                                            <p className="text-sm text-gray-500">
                                                Qty: {isCart ? item.quantity || 1 : quantity || 1}
                                            </p>
                                        </div>
                                        <div className="text-sm font-medium text-gray-900">
                                            Rs.{isCart
                                            ? ((item.price || 0) * (item.quantity || 1)).toFixed(2)
                                            : Number(product?.discountPrice || product?.regularPrice || 0).toFixed(2)
                                        }
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="text-center py-8 text-gray-500">
                                No items in your order
                            </div>
                        )}

                        {/* Price Breakdown */}
                        <div className="space-y-3 mb-6">
                            <div className="flex justify-between text-sm text-gray-600">
                                <span>Subtotal</span>
                                <span>Rs.{calculatedTotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-sm text-green-600">
                                <span>Delivery (Island-wide)</span>
                                <span className="font-semibold">FREE</span>
                            </div>
                            <div className="border-t border-gray-200 pt-3">
                                <div className="flex justify-between">
                                    <span className="text-lg font-semibold">Total</span>
                                    <span className="text-lg font-semibold text-[#097E41]">
                                            Rs.{calculatedTotal.toFixed(2)}
                                        </span>
                                </div>
                            </div>
                        </div>

                        {/* Free Delivery Notice */}
                        <div className="mb-6 p-3 bg-green-50 border border-green-200 rounded-lg">
                            <div className="flex items-center space-x-2">
                                <span className="text-green-600">🚚</span>
                                <span className="text-sm font-medium text-green-800">
                                    Free Island-wide Delivery
                                </span>
                            </div>
                            <p className="text-xs text-green-700 mt-1 ml-6">
                                We deliver to all areas across Sri Lanka at no extra cost!
                            </p>
                        </div>

                        {/* Payment Methods */}
                        {errors.paymentMethod && (
                            <p className="text-red-500 text-sm mb-3">{errors.paymentMethod}</p>
                        )}
                        <div className="flex flex-col gap-3 mb-10">
                            <label className="flex items-center space-x-3 pl-3 cursor-pointer">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="cod"
                                    checked={formData.paymentMethod === 'cod'}
                                    onChange={handleInputChange}
                                    disabled={isProcessing}
                                    className="text-blue-600"
                                />
                                <span className={isProcessing ? 'text-gray-400' : ''}>Cash on Delivery</span>
                            </label>
                        </div>

                        {/* Complete Order Button */}
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={!isFormValid() || isProcessing}
                            className={`w-full text-white py-3 px-6 rounded-lg font-semibold transition duration-200 flex items-center justify-center ${
                                !isFormValid() || isProcessing
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-[#097E41] hover:bg-[#049047] focus:outline-none focus:ring-2 focus:ring-[#049047] focus:ring-offset-2 cursor-pointer'
                            }`}
                        >
                            {isProcessing ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Processing...
                                </>
                            ) : orderItems.length === 0 ? (
                                'No Items to Order'
                            ) : !isFormValid() ? (
                                'Complete All Required Fields'
                            ) : (
                                'Complete Order'
                            )}
                        </button>

                        {/* Security Notice */}
                        <div className="mt-4 text-xs text-gray-500 text-center">
                            🔒 Your payment information is secure and encrypted
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default Checkout;