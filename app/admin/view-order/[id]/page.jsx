"use client"
import React, { use, useEffect, useState } from 'react';
import { Package, CreditCard, Truck, User, Phone, MapPin, Calendar, Clock, ChevronDown, ShoppingCart, ImageIcon } from 'lucide-react';
import toast from 'react-hot-toast';
import {useRouter} from "next/navigation";

function ViewOrder({ params }) {
    const { id } = use(params);
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [orderStatusDropdown, setOrderStatusDropdown] = useState(false);
    const [paymentStatusDropdown, setPaymentStatusDropdown] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [orderItems, setOrderItems] = useState([])
    const router = useRouter();

    const orderStatuses = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    const paymentStatuses = ['pending', 'paid', 'failed', 'refund'];

    useEffect(() => {
        const fetchOrder = async () => {
            try {
                setLoading(true);
                const response = await fetch(`/api/orders/${id}`);
                if (!response.ok) throw new Error("Failed to fetch order");

                const data = await response.json();
                setOrder(data.data);
            } catch (error) {
                console.error("Error fetching order:", error);
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };
        const fetchOrderItems = async () => {
            try {
                const response = await fetch(`/api/orders/${id}/orderItems`);
                if (!response.ok) throw new Error("Failed to fetch order items");
                const data = await response.json();
                setOrderItems(data);
            }catch (error) {
                console.error("Error fetching order items:", error);
                setError(error.message);
                toast.error("Failed to fetch order items");
            }
        }
        fetchOrder();
        fetchOrderItems();
    }, [id]);

    const getStatusColor = (status, type = 'order') => {
        const orderColors = {
            pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
            confirmed: 'bg-blue-50 text-blue-700 border-blue-200',
            shipped: 'bg-purple-50 text-purple-700 border-purple-200',
            delivered: 'bg-green-50 text-green-700 border-green-200',
            cancelled: 'bg-red-50 text-red-700 border-red-200'
        };

        const paymentColors = {
            pending: 'bg-yellow-50 text-yellow-700 border-yellow-200',
            paid: 'bg-green-50 text-green-700 border-green-200',
            failed: 'bg-red-50 text-red-700 border-red-200',
            refund: 'bg-orange-50 text-orange-700 border-orange-200'
        };

        if (type === 'payment') {
            return paymentColors[status] || 'bg-gray-50 text-gray-700 border-gray-200';
        }
        return orderColors[status] || 'bg-gray-50 text-gray-700 border-gray-200';
    };

    const updateOrderStatus = async (newStatus) => {
        if (!order || updating) return;

        setUpdating(true);
        const loadingToast = toast.loading('Updating order status...');

        try {
            const authToken = localStorage.getItem("adminToken");
            if (!authToken) {
                toast.error("Authentication token not found. Please login again.");
                return;
            }

            const response = await fetch(`/api/orders/${order.id}`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`,
                },
                body: JSON.stringify({ orderStatus: newStatus }),
            });

            if (!response.ok) {
                throw new Error(`Failed to update order status: ${response.status}`);
            }

            const updatedOrder = await response.json();
            setOrder(prev => ({ ...prev, orderStatus: newStatus }));

            toast.dismiss(loadingToast);
            toast.success(`Order status updated to ${newStatus}`);
            setOrderStatusDropdown(false);
        } catch (error) {
            console.error('Error updating order status:', error);
            toast.dismiss(loadingToast);
            toast.error('Failed to update order status');
        } finally {
            setUpdating(false);
        }
    };

    const updatePaymentStatus = async (newStatus) => {
        if (!order || updating || order.paymentMethod === 'card') return;

        setUpdating(true);
        const loadingToast = toast.loading('Updating payment status...');

        try {
            const authToken = localStorage.getItem("adminToken");
            if (!authToken) {
                toast.error("Authentication token not found. Please login again.");
                return;
            }

            const response = await fetch(`/api/orders/${order.id}/paymentStatus`, {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': `Bearer ${authToken}`,
                },
                body: JSON.stringify({ paymentStatus: newStatus }),
            });

            if (!response.ok) {
                throw new Error(`Failed to update payment status: ${response.status}`);
            }

            const updatedOrder = await response.json();
            setOrder(prev => ({ ...prev, paymentStatus: newStatus }));

            toast.dismiss(loadingToast);
            toast.success(`Payment status updated to ${newStatus}`);
            setPaymentStatusDropdown(false);
        } catch (error) {
            console.error('Error updating payment status:', error);
            toast.dismiss(loadingToast);
            toast.error('Failed to update payment status');
        } finally {
            setUpdating(false);
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    const formatPrice = (price) => {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'LKR'
        }).format(price);
    };

    // Close dropdowns when clicking outside
    useEffect(() => {
        const handleClickOutside = (event) => {
            // Only close if click is not on dropdown buttons or dropdown content
            if (!event.target.closest('.status-dropdown')) {
                setOrderStatusDropdown(false);
                setPaymentStatusDropdown(false);
            }
        };

        if (orderStatusDropdown || paymentStatusDropdown) {
            document.addEventListener('click', handleClickOutside);
            return () => document.removeEventListener('click', handleClickOutside);
        }
    }, [orderStatusDropdown, paymentStatusDropdown]);

    if (loading) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
                    <p className="mt-4 text-gray-600">Loading order details...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
                        <p className="font-bold">Error loading order</p>
                        <p>{error}</p>
                    </div>
                </div>
            </div>
        );
    }

    if (!order) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <Package className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                    <p className="text-xl text-gray-600">Order not found</p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50 py-8">
            <button
                onClick={() => {router.push("/admin/orders")}}
                className="adminButton ml-5"
            >
                ← Back to Orders
            </button>
            <div className=" mx-auto flex flex-row gap-5 mt-5 px-5">

                <div className="w-[55%]">
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-2xl font-bold text-gray-900">Order #{order.id}</h1>
                                <p className="text-gray-600 mt-1">
                                    Placed on {formatDate(order.createdAt)}
                                </p>
                            </div>
                            <div className="text-right">
                                <div className="text-2xl font-bold text-gray-900">
                                    {formatPrice(order.totalPrice)}
                                </div>
                                <div className="flex gap-2 mt-2 relative">
                                    {/* Order Status Dropdown */}
                                    <div className="relative z-20 status-dropdown">
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                console.log('Order status clicked, current state:', orderStatusDropdown);
                                                setOrderStatusDropdown(!orderStatusDropdown);
                                                setPaymentStatusDropdown(false);
                                            }}
                                            disabled={updating}
                                            className={`px-3 py-1 text-xs font-medium rounded-full border flex items-center gap-1 hover:opacity-80 transition-opacity ${getStatusColor(order.orderStatus, 'order')} ${updating ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
                                        >
                                            {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                                            <ChevronDown className="h-3 w-3" />
                                        </button>

                                        {orderStatusDropdown && (
                                            <div className="absolute right-0 top-full mt-1 bg-white border border-gray-300 rounded-md shadow-xl z-50 min-w-[120px] max-h-48 overflow-y-auto">
                                                {orderStatuses.map((status) => (
                                                    <button
                                                        key={status}
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            console.log('Status selected:', status);
                                                            updateOrderStatus(status);
                                                        }}
                                                        className={`w-full px-3 py-2 text-left text-xs hover:bg-gray-100 transition-colors border-b border-gray-100 last:border-b-0 ${
                                                            status === order.orderStatus ? 'bg-blue-50 font-medium text-blue-700' : 'text-gray-700'
                                                        }`}
                                                    >
                                                        {status.charAt(0).toUpperCase() + status.slice(1)}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="relative z-20 status-dropdown">
                                        <button
                                            onClick={(e) => {
                                                e.preventDefault();
                                                e.stopPropagation();
                                                if (order.paymentMethod !== 'card') {
                                                    console.log('Payment status clicked, current state:', paymentStatusDropdown);
                                                    setPaymentStatusDropdown(!paymentStatusDropdown);
                                                    setOrderStatusDropdown(false);
                                                }
                                            }}
                                            disabled={updating || order.paymentMethod === 'card'}
                                            className={`px-3 py-1 text-xs font-medium rounded-full border flex items-center gap-1 transition-opacity ${getStatusColor(order.paymentStatus, 'payment')} ${
                                                order.paymentMethod !== 'card' && !updating ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                                            } ${updating ? 'opacity-50' : ''}`}
                                        >
                                            {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                                            {order.paymentMethod !== 'card' && <ChevronDown className="h-3 w-3" />}
                                        </button>

                                        {paymentStatusDropdown && order.paymentMethod !== 'card' && (
                                            <div className="absolute right-0 top-full mt-1 bg-white border border-gray-300 rounded-md shadow-xl z-50 min-w-[120px] max-h-48 overflow-y-auto">
                                                {paymentStatuses.map((status) => (
                                                    <button
                                                        key={status}
                                                        onClick={(e) => {
                                                            e.preventDefault();
                                                            e.stopPropagation();
                                                            console.log('Payment status selected:', status);
                                                            updatePaymentStatus(status);
                                                        }}
                                                        className={`w-full px-3 py-2 text-left text-xs hover:bg-gray-100 transition-colors border-b border-gray-100 last:border-b-0 ${
                                                            status === order.paymentStatus ? 'bg-blue-50 font-medium text-blue-700' : 'text-gray-700'
                                                        }`}
                                                    >
                                                        {status.charAt(0).toUpperCase() + status.slice(1)}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                        {/* Order Information */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <Package className="h-5 w-5 mr-2" />
                                Order Information
                            </h2>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Order ID:</span>
                                    <span className="text-gray-900 font-medium">#{order.id}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">User ID:</span>
                                    <span className="text-gray-900 font-medium">{order.userId}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Total Items:</span>
                                    <span className="text-gray-900 font-medium">{orderItems.length}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Total Price:</span>
                                    <span className="text-gray-900 font-medium">{formatPrice(order.totalPrice)}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Order Status:</span>
                                    <span className={`px-2 py-1 text-xs font-medium rounded border ${getStatusColor(order.orderStatus, 'order')}`}>
                                    {order.orderStatus.charAt(0).toUpperCase() + order.orderStatus.slice(1)}
                                </span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Information */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <CreditCard className="h-5 w-5 mr-2" />
                                Payment Information
                            </h2>
                            <div className="space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Payment Method:</span>
                                    <span className="text-gray-900 font-medium">{order.paymentMethod.toUpperCase()}</span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Payment Status:</span>
                                    <span className={`px-2 py-1 text-xs font-medium rounded border ${getStatusColor(order.paymentStatus, 'payment')}`}>
                                    {order.paymentStatus.charAt(0).toUpperCase() + order.paymentStatus.slice(1)}
                                </span>
                                </div>
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Amount:</span>
                                    <span className="text-gray-900 font-medium">{formatPrice(order.totalPrice)}</span>
                                </div>
                                {order.paymentMethod !== 'card' && (
                                    <div className="text-xs text-blue-600 bg-blue-50 p-2 rounded">
                                        💡 You can,t update payment status for card payments orders by clicking on the status above
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Shipping Information */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <Truck className="h-5 w-5 mr-2" />
                                Shipping Information
                            </h2>
                            <div className="space-y-3">
                                <div className="flex items-start">
                                    <User className="h-4 w-4 text-gray-400 mr-2 mt-1" />
                                    <div>
                                        <p className="text-gray-600 text-sm">Name</p>
                                        <p className="text-gray-900 font-medium">{order.shippingName || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <MapPin className="h-4 w-4 text-gray-400 mr-2 mt-1" />
                                    <div>
                                        <p className="text-gray-600 text-sm">Address</p>
                                        <p className="text-gray-900">{order.shippingAddress || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <Phone className="h-4 w-4 text-gray-400 mr-2 mt-1" />
                                    <div>
                                        <p className="text-gray-600 text-sm">Phone</p>
                                        <p className="text-gray-900 font-medium">{order.shippingPhone || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Billing Information */}
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <CreditCard className="h-5 w-5 mr-2" />
                                Billing Information
                            </h2>
                            <div className="space-y-3">
                                <div className="flex items-start">
                                    <User className="h-4 w-4 text-gray-400 mr-2 mt-1" />
                                    <div>
                                        <p className="text-gray-600 text-sm">Name</p>
                                        <p className="text-gray-900 font-medium">{order.billingName || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <MapPin className="h-4 w-4 text-gray-400 mr-2 mt-1" />
                                    <div>
                                        <p className="text-gray-600 text-sm">Address</p>
                                        <p className="text-gray-900">{order.billingAddress || 'N/A'}</p>
                                    </div>
                                </div>
                                <div className="flex items-start">
                                    <Phone className="h-4 w-4 text-gray-400 mr-2 mt-1" />
                                    <div>
                                        <p className="text-gray-600 text-sm">Phone</p>
                                        <p className="text-gray-900 font-medium">{order.billingPhone || 'N/A'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                </div>

                <div className="w-[45%]">
                    {/* Order Items Section */}
                    {orderItems && orderItems.length > 0 && (
                        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mb-6">
                            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                                <ShoppingCart className="h-5 w-5 mr-2" />
                                Order Items ({orderItems.length})
                            </h2>
                            <div className="space-y-4">
                                {orderItems.map((item, index) => (
                                    <div key={item.id || index} className="flex items-center justify-between p-4 bg-gray-50 rounded-lg border">
                                        <div className="flex items-center space-x-4">
                                            {/* Product Image Placeholder */}
                                            <div className="w-16 h-16 bg-gray-200 rounded-lg flex items-center justify-center">
                                                {item.productImageUrl ? (
                                                    <img
                                                        src={item.productImageUrl}
                                                        alt={item.productName || 'Product'}
                                                        className="w-full h-full object-cover rounded-lg"
                                                    />
                                                ) : (
                                                    <ImageIcon className="h-8 w-8 text-gray-400" />
                                                )}
                                            </div>

                                            {/* Product Details */}
                                            <div className="flex-1">
                                                <h3 className="font-medium text-gray-900">
                                                    {item.productName || `Product ID: ${item.productId}`}
                                                </h3>
                                                <p className="text-sm text-gray-600">
                                                    Product ID: {item.productId}
                                                </p>
                                                <div className="flex items-center space-x-4 mt-1">
                                                <span className="text-sm text-gray-600">
                                                    Quantity: <span className="font-medium">{item.quantity}</span>
                                                </span>
                                                    <span className="text-sm text-gray-600">
                                                    Unit Price: <span className="font-medium">{formatPrice(item.price)}</span>
                                                </span>
                                                </div>
                                            </div>
                                        </div>

                                        {/* Item Total */}
                                        <div className="text-right">
                                            <div className="text-lg font-semibold text-gray-900">
                                                {formatPrice(item.price * item.quantity)}
                                            </div>
                                            <div className="text-sm text-gray-500">
                                                {item.quantity} × {formatPrice(item.price)}
                                            </div>
                                        </div>
                                    </div>
                                ))}

                                {/* Order Items Summary */}
                                <div className="border-t pt-4 mt-4">
                                    <div className="flex justify-between items-center">
                                        <span className="text-gray-600">Items Subtotal:</span>
                                        <span className="font-semibold text-gray-900">
                                        {formatPrice(orderItems.reduce((total, item) => total + (item.price * item.quantity), 0))}
                                    </span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Timeline */}
                    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 mt-6">
                        <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
                            <Clock className="h-5 w-5 mr-2" />
                            Order Timeline
                        </h2>
                        <div className="space-y-3">
                            <div className="flex items-center">
                                <Calendar className="h-4 w-4 text-gray-400 mr-3" />
                                <div>
                                    <p className="text-gray-900 font-medium">Order Created</p>
                                    <p className="text-gray-600 text-sm">{formatDate(order.createdAt)}</p>
                                </div>
                            </div>
                            {order.updatedAt && order.updatedAt !== order.createdAt && (
                                <div className="flex items-center">
                                    <Calendar className="h-4 w-4 text-gray-400 mr-3" />
                                    <div>
                                        <p className="text-gray-900 font-medium">Last Updated</p>
                                        <p className="text-gray-600 text-sm">{formatDate(order.updatedAt)}</p>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Status Update Instructions */}
                    <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mt-6">
                        <div className="flex items-start">
                            <div className="flex-shrink-0">
                                <svg className="h-5 w-5 text-blue-400" fill="currentColor" viewBox="0 0 20 20">
                                    <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <h3 className="text-sm font-medium text-blue-800">Status Updates</h3>
                                <div className="mt-2 text-sm text-blue-700">
                                    <ul className="list-disc pl-5 space-y-1">
                                        <li>Click on the order status badge to change the order status</li>
                                        <li>Payment status can't be updated manually for card payments orders</li>
                                        <li>All changes are saved automatically</li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default ViewOrder;