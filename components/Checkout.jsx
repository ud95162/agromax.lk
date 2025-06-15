import React, {useEffect, useState} from 'react';
import {toast} from "react-hot-toast";

function Checkout({isCart, product, quantity, total = 0, onOrderSuccess}) {
    const [orderItems, setOrderItems] = useState([]);
    const [formData, setFormData] = useState({
        userId: 3,
        paymentMethod: '',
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
            ? JSON.parse(localStorage.getItem("carts") || "[]")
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
        if (!validateForm()) {
            return;
        }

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
            const user = JSON.parse(localStorage.getItem('user'));
            finalFormData = {...finalFormData, userId: user.id};
        }
        console.log('Checkout data:', finalFormData);
        console.log('Order items:', orderItems);
        console.log('Total:', finalTotal);

        try {
            const response = await fetch('/api/orders', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify(finalFormData),
            });

            if (response.ok) {
                const result = await response.json();
                console.log("Order placed successfully:", result);
                toast.success("Order placed successfully");

                if (isCart) {
                    localStorage.removeItem('carts');
                    const token = localStorage.getItem('authToken');
                    if (token) {
                        const user = JSON.parse(localStorage.getItem('user'));

                        try {
                            const response = await fetch(`/api/carts/${user.id}`, {
                                method: "DELETE"
                            });

                            const data = await response.json();

                            if (response.ok) {
                                toast.success(data.message);
                            } else {
                                toast.error(data.error);
                            }
                        } catch (error) {
                            console.error("Clear cart error:", error);
                            toast.error("Failed to clear cart");
                        }
                    }
                }

                // Call the success callback to close the modal
                if (onOrderSuccess) {
                    onOrderSuccess();
                }

                // You can add navigation or alerts here
            } else {
                const error = await response.json();
                console.error("Order failed:", error);
                toast.error(error.message || "Failed to place order");
                // Show error message to user
            }
        } catch (err) {
            console.error("Something went wrong:", err);
            toast.error("Something went wrong. Please try again.");

        }
    };

    const calculatedTotal = calculateTotal();

    return (
        <div className="mx-auto max-w-7xl px-4">
            <div className="font-semibold text-[32px] poppins-text tracking-wide mb-[24px]">
                Checkout
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                {/* Left Column - Form Fields */}
                <div className="lg:col-span-2 space-y-8">
                    {/* Payment Method Section */}
                    <div className="bg-gray-50 p-6 rounded-lg">
                        <h3 className="text-xl font-semibold mb-4">Payment Method</h3>
                        {errors.paymentMethod && (
                            <p className="text-red-500 text-sm mb-3">{errors.paymentMethod}</p>
                        )}
                        <div className="grid grid-cols-2 gap-3">
                            <label
                                className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-100 cursor-pointer">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="card"
                                    checked={formData.paymentMethod === 'card'}
                                    onChange={handleInputChange}
                                    className="text-blue-600"
                                />
                                <span>Credit Card</span>
                            </label>
                            <label
                                className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-100 cursor-pointer">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="paypal"
                                    checked={formData.paymentMethod === 'paypal'}
                                    onChange={handleInputChange}
                                    className="text-blue-600"
                                />
                                <span>PayPal</span>
                            </label>
                            <label
                                className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-100 cursor-pointer">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="bank_transfer"
                                    checked={formData.paymentMethod === 'bank_transfer'}
                                    onChange={handleInputChange}
                                    className="text-blue-600"
                                />
                                <span>Bank Transfer</span>
                            </label>
                            <label
                                className="flex items-center space-x-3 p-3 border rounded-lg hover:bg-gray-100 cursor-pointer">
                                <input
                                    type="radio"
                                    name="paymentMethod"
                                    value="cod"
                                    checked={formData.paymentMethod === 'cod'}
                                    onChange={handleInputChange}
                                    className="text-blue-600"
                                />
                                <span>Cash on Delivery</span>
                            </label>
                        </div>

                        <h3 className="text-xl font-semibold mb-4 mt-4">Email Address</h3>
                        <input
                            type="email"
                            name="email"
                            value={formData.email}
                            onChange={handleInputChange}
                            className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                errors.email ? 'border-red-500' : 'border-gray-300'
                            }`}
                            placeholder="Enter email address"
                        />
                    </div>

                    {/* Billing and Shipping in 2 columns */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Billing Details */}
                        <div className="bg-green-50 p-6 rounded-lg">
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
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            errors.billingName ? 'border-red-500' : 'border-gray-300'
                                        }`}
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
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            errors.billingAddress ? 'border-red-500' : 'border-gray-300'
                                        }`}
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
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            errors.billingPhone ? 'border-red-500' : 'border-gray-300'
                                        }`}
                                        placeholder="Enter phone number"
                                    />
                                    {errors.billingPhone && (
                                        <p className="text-red-500 text-sm mt-1">{errors.billingPhone}</p>
                                    )}
                                </div>
                            </div>
                        </div>

                        {/* Shipping Details */}
                        <div className="bg-red-50 p-6 rounded-lg">
                            <h3 className="text-lg font-semibold mb-4">Shipping Details</h3>

                            {/* Same as Billing Checkbox */}
                            <div className="flex items-center space-x-2 mb-4">
                                <input
                                    type="checkbox"
                                    id="sameAsBilling"
                                    name="sameAsBilling"
                                    checked={formData.sameAsBilling}
                                    onChange={handleInputChange}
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
                                        disabled={formData.sameAsBilling}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            formData.sameAsBilling ? 'bg-gray-100 text-gray-500' : ''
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
                                        disabled={formData.sameAsBilling}
                                        rows={3}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            formData.sameAsBilling ? 'bg-gray-100 text-gray-500' : ''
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
                                        disabled={formData.sameAsBilling}
                                        className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-[#049047] focus:border-transparent ${
                                            formData.sameAsBilling ? 'bg-gray-100 text-gray-500' : ''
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
                            <div className="border-t border-gray-200 pt-3">
                                <div className="flex justify-between">
                                    <span className="text-lg font-semibold">Total</span>
                                    <span className="text-lg font-semibold text-[#097E41]">
                                            Rs.{calculatedTotal.toFixed(2)}
                                        </span>
                                </div>
                            </div>
                        </div>

                        {/* Complete Order Button */}
                        <button
                            type="button"
                            onClick={handleSubmit}
                            disabled={orderItems.length === 0}
                            className={`w-full text-white py-3 px-6 rounded-lg font-semibold transition duration-200 ${
                                orderItems.length === 0
                                    ? 'bg-gray-400 cursor-not-allowed'
                                    : 'bg-[#097E41] hover:bg-[#049047] focus:outline-none focus:ring-2 focus:ring-[#049047] focus:ring-offset-2 cursor-pointer'
                            }`}
                        >
                            {orderItems.length === 0 ? 'No Items to Order' : 'Complete Order'}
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