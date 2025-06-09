"use client"
import React, {useEffect, useState} from 'react';
import {useRouter} from "next/navigation";
import toast from "react-hot-toast";

function OrderList() {
    const [orders, setOrders] = useState([])
    const [searchTerm, setSearchTerm] = useState("")
    const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
    const [orderToDelete, setOrderToDelete] = useState(null)
    const [page, setPage] = useState(1)
    const [size, setSize] = useState(10)
    const [totalOrders, setTotalOrders] = useState(0)
    const [totalPages, setTotalPages] = useState(0)
    const [isLoading, setIsLoading] = useState(false)
    const [productNames, setProductNames] = useState({})
    const [statusDropdownOpen, setStatusDropdownOpen] = useState(null)
    const [paymentStatusDropdownOpen, setPaymentStatusDropdownOpen] = useState(null) // Track which order's dropdown is open

    const router = useRouter();

    const orderStatusOptions = ['pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];
    const paymentStatusOptions = ['pending', 'paid', 'failed', 'refund'];


    // Add click outside handler
    useEffect(() => {
        const handleClickOutside = (event) => {
            setStatusDropdownOpen(null);
        };

        if (statusDropdownOpen) {
            document.addEventListener('click', handleClickOutside);
        }

        return () => {
            document.removeEventListener('click', handleClickOutside);
        };
    }, [statusDropdownOpen]);

    useEffect(() => {
        fetchOrders()
    }, [size, page])

    // Fetch product names for all orders
    const fetchProductNames = async (ordersList) => {
        const productIds = [...new Set(ordersList.map(order => order.productId))];
        const names = {};

        await Promise.all(
            productIds.map(async (productId) => {
                if (productId && !productNames[productId]) {
                    try {
                        const response = await fetch(`/api/products/${productId}`);
                        if (response.ok) {
                            const result = await response.json();
                            names[productId] = result.data.name;
                        } else {
                            names[productId] = 'Unknown Product';
                        }
                    } catch (error) {
                        console.error(`Error fetching product ${productId}:`, error);
                        names[productId] = 'Unknown Product';
                    }
                }
            })
        );

        setProductNames(prev => ({...prev, ...names}));
    };

    const fetchOrders = async () => {
        setIsLoading(true)
        try {
            const response = await fetch(`/api/orders?page=${page}&size=${size}`, {
                method: "GET",
            })

            if (!response.ok) {
                throw new Error(`Failed to fetch orders: ${response.status}`)
            }

            const json = await response.json();
            const data = json.data;
            const ordersArray = Array.isArray(data) ? data : [];

            setOrders(ordersArray)
            setTotalOrders(json.total)
            setTotalPages(json.totalPages)

            // Fetch product names for the orders
            if (ordersArray.length > 0) {
                await fetchProductNames(ordersArray);
            }

        } catch (error) {
            console.error("Error fetching orders:", error)
            setOrders([])
            toast.error("Failed to load orders. Please try again.")
        } finally {
            setIsLoading(false)
        }
    }

    const handleDeleteClick = (order) => {
        setOrderToDelete(order)
        setDeleteConfirmOpen(true)
    }

    const handleConfirmDelete = async () => {
        if (!orderToDelete) return

        const authToken = localStorage.getItem("adminToken");

        if (!authToken) {
            toast.error("Authentication token not found. Please login again.")
            return
        }

        // Show loading toast
        const loadingToast = toast.loading(`Deleting order #${orderToDelete.id}...`)

        try {
            const response = await fetch(`/api/orders/${orderToDelete.id}`, {
                method: "DELETE",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
            })

            if (!response.ok) {
                throw new Error(`Failed to delete order: ${response.status}`)
            }

            // Dismiss loading toast and show success
            toast.dismiss(loadingToast)
            toast.success(`Order #${orderToDelete.id} has been deleted successfully`)

            fetchOrders()
            setDeleteConfirmOpen(false)
            setOrderToDelete(null)
        } catch (error) {
            console.error("Error deleting order:", error)

            // Dismiss loading toast and show error
            toast.dismiss(loadingToast)
            toast.error(`Failed to delete order #${orderToDelete.id}. Please try again.`)
        }
    }

    const handleCancelDelete = () => {
        setDeleteConfirmOpen(false)
        setOrderToDelete(null)
        toast.success("Delete operation cancelled")
    }

    const handleChange = (e) => {
        const newSize = Number(e.target.value)
        setSize(newSize)
        setPage(1) // Reset to first page when changing size
        toast.success(`Page size changed to ${newSize} items`)
    };

    const handlePageChange = (newPage) => {
        setPage(newPage)
        toast.success(`Navigated to page ${newPage}`)
    }

    const filteredOrders = Array.isArray(orders)
        ? orders.filter((order) => {
            const term = searchTerm.toLowerCase();

            return (
                (String(order.id).includes(term)) ||
                (order.paymentMethod && order.paymentMethod.toLowerCase().includes(term)) ||
                (order.paymentStatus && order.paymentStatus.toLowerCase().includes(term)) ||
                (order.orderStatus && order.orderStatus.toLowerCase().includes(term)) ||
                (productNames[order.productId] && productNames[order.productId].toLowerCase().includes(term))
            );
        })
        : [];

    const handleSearch = (e) => {
        const value = e.target.value;
        setSearchTerm(value);

        if (value.trim()) {
            const term = value.toLowerCase();

            const filteredCount = orders.filter((order) => {
                return (
                    (String(order.id).includes(term)) ||
                    (order.paymentMethod && order.paymentMethod.toLowerCase().includes(term)) ||
                    (order.paymentStatus && order.paymentStatus.toLowerCase().includes(term)) ||
                    (order.orderStatus && order.orderStatus.toLowerCase().includes(term)) ||
                    (productNames[order.productId] && productNames[order.productId].toLowerCase().includes(term))
                );
            }).length;

            if (filteredCount === 0) {
                toast.error(`No orders found matching "${value}"`);
            }
        }
    };

    const handleEditOrder = (order) => {
        toast.success(`Opening editor for order #${order.id}`)
        router.push(`/admin/view-order/${order.id}`)
    }

    const handleStatusChange = async (orderId, newStatus) => {
        const authToken = localStorage.getItem("adminToken");

        if (!authToken) {
            toast.error("Authentication token not found. Please login again.")
            return
        }

        const loadingToast = toast.loading(`Updating order status to ${newStatus}...`)

        try {
            const response = await fetch(`/api/orders/${orderId}`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
                body: JSON.stringify({orderStatus: newStatus})
            })

            if (!response.ok) {
                throw new Error(`Failed to update order status: ${response.status}`)
            }

            toast.dismiss(loadingToast)
            toast.success(`Order status updated to ${newStatus}`)

            // Update the order in the local state
            setOrders(prevOrders =>
                prevOrders.map(order =>
                    order.id === orderId
                        ? {...order, orderStatus: newStatus}
                        : order
                )
            )

            setStatusDropdownOpen(null) // Close dropdown
        } catch (error) {
            console.error("Error updating order status:", error)
            toast.dismiss(loadingToast)
            toast.error("Failed to update order status. Please try again.")
        }
    }

    const handlePaymentStatusChange = async (orderId, newStatus) => {
        const authToken = localStorage.getItem("adminToken");

        if (!authToken) {
            toast.error("Authentication token not found. Please login again.")
            return
        }

        const loadingToast = toast.loading(`Updating payment status to ${newStatus}...`)

        try {
            const response = await fetch(`/api/orders/${orderId}/paymentStatus`, {
                method: "PUT",
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${authToken}`,
                },
                body: JSON.stringify({paymentStatus: newStatus})
            })

            if (!response.ok) {
                throw new Error(`Failed to update payment status: ${response.status}`)
            }

            toast.dismiss(loadingToast)
            toast.success(`Order status updated to ${newStatus}`)

            // Update the order in the local state
            setOrders(prevOrders =>
                prevOrders.map(order =>
                    order.id === orderId
                        ? {...order, paymentStatus: newStatus}
                        : order
                )
            )

            setPaymentStatusDropdownOpen(null) // Close dropdown
        } catch (error) {
            console.error("Error updating payment status:", error)
            toast.dismiss(loadingToast)
            toast.error("Failed to update payment status. Please try again.")
        }
    }


    const toggleStatusDropdown = (orderId) => {
        setStatusDropdownOpen(statusDropdownOpen === orderId ? null : orderId)
    }

    const togglePaymentStatusDropdown = (orderId) => {
        setPaymentStatusDropdownOpen(paymentStatusDropdownOpen === orderId ? null : orderId)
    }

    const getStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800'
            case 'confirmed':
                return 'bg-blue-100 text-blue-800'
            case 'shipped':
                return 'bg-purple-100 text-purple-800'
            case 'delivered':
                return 'bg-green-100 text-green-800'
            case 'cancelled':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    const getPaymentStatusColor = (status) => {
        switch (status) {
            case 'pending':
                return 'bg-yellow-100 text-yellow-800'
            case 'paid':
                return 'bg-blue-100 text-blue-800'
            case 'refund':
                return 'bg-purple-100 text-purple-800'
            case 'failed':
                return 'bg-red-100 text-red-800'
            default:
                return 'bg-gray-100 text-gray-800'
        }
    }

    // Function to determine if dropdown should open upward
    const shouldDropdownOpenUpward = (index) => {
        const totalItems = filteredOrders.length;
        const lastThreeItems = Math.max(0, totalItems - 3);
        return index >= lastThreeItems;
    }

    return (
        <div className="p-6">
            <div className="flex items-center justify-between mb-6">
                <div>
                    <h1 className="text-3xl font-bold">Orders</h1>
                    <p className="text-muted-foreground">Organize your orders</p>
                </div>
            </div>
            <div className="flex items-center justify-between mb-6">
                <div className="relative flex-1 max-w-sm">
                    <input
                        type="text"
                        placeholder="Search orders..."
                        value={searchTerm}
                        onChange={handleSearch}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                    />
                </div>

                <div className={"flex flex-row gap-2"}>
                    <div className="flex items-center gap-2">
                        <span>Size:</span>
                        <select
                            className="border border-gray-300 rounded px-2 py-1 text-sm"
                            value={size}
                            onChange={handleChange}
                        >
                            <option value="5">5</option>
                            <option value="10">10</option>
                            <option value="20">20</option>
                            <option value="50">50</option>
                        </select>
                    </div>
                </div>

            </div>

            <div className="mt-6 overflow-x-auto">
                {isLoading ? (
                    <div className="text-center py-8 text-muted-foreground">
                        Loading orders...
                    </div>
                ) : filteredOrders.length > 0 ? (
                    <table
                        className="min-w-full bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200/50">
                        <thead className="bg-gradient-to-r from-slate-50 to-gray-50">
                        <tr>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Product
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Total Price
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Payment Method
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Payment Status
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Order Status
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Shipping Name
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Shipping Address
                            </th>
                            <th className="px-6 py-4 text-center text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Shipping Contact No
                            </th>
                            <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200">
                                Actions
                            </th>
                        </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-100">
                        {filteredOrders.map((order, index) => (
                            <tr key={order.id}
                                className="group hover:bg-gradient-to-r hover:from-blue-50/30 hover:to-indigo-50/30 transition-all duration-200 ease-in-out">
                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {productNames[order.productId] || 'Loading...'}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {order.totalPrice}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {order.paymentMethod}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center relative">
                                    <div className="relative inline-block">
                                        <button
                                            onClick={(e) => {
                                                if (order.paymentMethod !== 'cod') return; // prevent click if cod
                                                e.stopPropagation();
                                                togglePaymentStatusDropdown(order.id);
                                            }}
                                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium transition-colors duration-200 ${getPaymentStatusColor(order.paymentStatus)} ${
                                                order.paymentMethod === 'cod' ? 'cursor-pointer hover:opacity-80' : 'cursor-default'
                                            }`}
                                        >
                                            {order.paymentStatus}

                                            {order.paymentMethod === 'cod' && (
                                                <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                                </svg>
                                            )}
                                        </button>

                                        {paymentStatusDropdownOpen === order.id && order.paymentMethod === 'cod' && (
                                            <div
                                                className={`absolute left-1/2 transform -translate-x-1/2 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-[1000] min-w-[120px] ${
                                                    shouldDropdownOpenUpward(index) ? 'bottom-full mb-1' : 'top-full mt-1'
                                                }`}
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {paymentStatusOptions.map((status) => (
                                                    <button
                                                        key={status}
                                                        onClick={() => handlePaymentStatusChange(order.id, status)}
                                                        className={`block w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors duration-200 first:rounded-t-md last:rounded-b-md ${
                                                            status === order.orderStatus ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'
                                                        }`}
                                                    >
                                                        {status}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center relative">
                                    <div className="relative inline-block">
                                        <button
                                            onClick={(e) => {
                                                e.stopPropagation();
                                                toggleStatusDropdown(order.id);
                                            }}
                                            className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-medium cursor-pointer transition-colors duration-200 ${getStatusColor(order.orderStatus)} hover:opacity-80`}
                                        >
                                            {order.orderStatus}
                                            <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor"
                                                 viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                      d="M19 9l-7 7-7-7"/>
                                            </svg>
                                        </button>

                                        {statusDropdownOpen === order.id && (
                                            <div
                                                className={`absolute left-1/2 transform -translate-x-1/2 mt-1 bg-white border border-gray-200 rounded-md shadow-lg z-[1000] min-w-[120px] ${
                                                    shouldDropdownOpenUpward(index)
                                                        ? 'bottom-full mb-1'
                                                        : 'top-full mt-1'
                                                }`}
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                {orderStatusOptions.map((status) => (
                                                    <button
                                                        key={status}
                                                        onClick={() => handleStatusChange(order.id, status)}
                                                        className={`block w-full text-left px-3 py-2 text-sm hover:bg-gray-50 transition-colors duration-200 first:rounded-t-md last:rounded-b-md ${
                                                            status === order.orderStatus ? 'bg-blue-50 text-blue-700 font-medium' : 'text-gray-700'
                                                        }`}
                                                    >
                                                        {status}
                                                    </button>
                                                ))}
                                            </div>
                                        )}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {order.shippingName}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {order.shippingAddress}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-center">
                                    <div
                                        className="text-sm font-medium text-gray-900 group-hover:text-gray-700 transition-colors duration-200">
                                        {order.shippingPhone}
                                    </div>
                                </td>

                                <td className="px-6 py-4 text-right">
                                    <div className="inline-flex items-center gap-4 justify-end">
                                        {/* Edit icon */}
                                        <svg
                                            className="w-5 h-5 text-blue-600 hover:text-blue-800 cursor-pointer transition-colors duration-200"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            onClick={() => handleEditOrder(order)}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"
                                            />
                                        </svg>

                                        {/* Delete icon */}
                                        <svg
                                            className="w-5 h-5 text-red-600 hover:text-red-800 cursor-pointer transition-colors duration-200"
                                            fill="none"
                                            stroke="currentColor"
                                            viewBox="0 0 24 24"
                                            onClick={() => handleDeleteClick(order)}
                                        >
                                            <path
                                                strokeLinecap="round"
                                                strokeLinejoin="round"
                                                strokeWidth={2}
                                                d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"
                                            />
                                        </svg>
                                    </div>

                                </td>
                            </tr>

                        ))}
                        </tbody>
                    </table>
                ) : (
                    <div className="text-center py-8 text-muted-foreground">
                        {searchTerm ? "No orders found matching your search." : "No orders found."}
                    </div>
                )}
            </div>

            {totalOrders === 0 ? (
                    <div></div>
                )
                :
                (
                    <div className="flex flex-row justify-between items-center mt-5">
                        <p className={"text-sm text-gray-700"}>
                            Display {(page * size) - size + 1} to {page * size > totalOrders ? totalOrders : page * size} from {totalOrders} orders
                        </p>

                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => page > 1 && handlePageChange(page - 1)}
                                disabled={page === 1}
                                className="px-2 py-1 rounded border text-sm disabled:opacity-50"
                            >
                                &lt;
                            </button>

                            {Array.from({length: totalPages}, (_, i) => i + 1)
                                .filter(p => {
                                    if (totalPages <= 3) return true;
                                    if (page === 1) return p <= 3;
                                    if (page === totalPages) return p >= totalPages - 2;
                                    return Math.abs(p - page) <= 1;
                                })
                                .map(p => (
                                    <button
                                        key={p}
                                        onClick={() => handlePageChange(p)}
                                        className={`px-3 py-1 rounded border text-sm ${
                                            p === page ? 'bg-[#097E41] text-white' : 'hover:bg-gray-100'
                                        }`}
                                    >
                                        {p}
                                    </button>
                                ))}

                            <button
                                onClick={() => page < totalPages && handlePageChange(page + 1)}
                                disabled={page === totalPages}
                                className="px-2 py-1 rounded border text-sm disabled:opacity-50"
                            >
                                &gt;
                            </button>
                        </div>
                    </div>

                )}


            {/* Delete Confirmation Dialog */}
            {deleteConfirmOpen && orderToDelete && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg shadow-xl p-6 max-w-md w-full mx-4">
                        <div className="flex items-center mb-4">
                            <div className="flex-shrink-0">
                                <svg
                                    className="h-6 w-6 text-red-600"
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        strokeWidth={2}
                                        d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-2.5L13.732 4c-.77-.833-1.964-.833-2.732 0L3.732 16.5c-.77.833.192 2.5 1.732 2.5z"
                                    />
                                </svg>
                            </div>
                            <div className="ml-3">
                                <h3 className="text-lg font-medium text-gray-900">
                                    Delete Order
                                </h3>
                            </div>
                        </div>
                        <div className="mb-6">
                            <p className="text-sm text-gray-500">
                                Are you sure you want to delete order #{orderToDelete.id}?
                                This action cannot be undone.
                            </p>
                        </div>
                        <div className="flex justify-end gap-3">
                            <button
                                onClick={handleCancelDelete}
                                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors duration-200"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleConfirmDelete}
                                className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors duration-200"
                            >
                                Delete
                            </button>
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}

export default OrderList;