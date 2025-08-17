'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { getEnrichedCart, getAddresses, createAddress, createOrder, getCartWithDiscountPreview, getProfile } from '../../../lib/api';
import { useRouter } from 'next/navigation';
import type { JSX } from 'react';

interface CartItem {
  id: string;
  productId: string;
  variantId?: string;
  quantity: number;
  productName?: string;
  productPrice?: string;
  variantPrice?: string;
  productImage?: string;
}

interface Address {
  id: string;
  street: string;
  city: string;
  state: string;
  country: string;
  zip: string;
  isDefault?: boolean;
}

interface OrderSummary {
  subtotal: number;
  tax: number;
  shipping: number;
  discount: number;
  total: number;
}

export default function CheckoutPage() {
  const [currentStep, setCurrentStep] = useState(1);
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [addresses, setAddresses] = useState<Address[]>([]);
  const [selectedAddress, setSelectedAddress] = useState<Address | null>(null);
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [discountCode, setDiscountCode] = useState('');
  const [appliedDiscount, setAppliedDiscount] = useState(0);
  const [orderSummary, setOrderSummary] = useState<OrderSummary>({
    subtotal: 0,
    tax: 0,
    shipping: 0,
    discount: 0,
    total: 0
  });
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState('');
  const [showAddressForm, setShowAddressForm] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [newAddress, setNewAddress] = useState({
    firstName: '',
    lastName: '',
    addressLine1: '',
    addressLine2: '',
    city: '',
    state: '',
    postalCode: '',
    phone: ''
  });
  const [discountInfo, setDiscountInfo] = useState<any>(null);
  const [discountMessage, setDiscountMessage] = useState<string>('');
  const router = useRouter();

  const steps = [
    { id: 1, name: 'Cart Review', icon: '🛒' },
    { id: 2, name: 'Delivery Address', icon: '📍' },
    { id: 3, name: 'Payment Method', icon: '💳' },
    { id: 4, name: 'Order Review', icon: '✅' }
  ];

  useEffect(() => {
    // Check for profile before loading checkout data
    const checkProfile = async () => {
      try {
        await getProfile();
        fetchCheckoutData();
      } catch (err: any) {
        if (err.response?.status === 404) {
          // No profile, redirect to profile creation
          router.push('/profile');
        } else {
          setError('Failed to load profile information');
        }
      }
    };
    checkProfile();
  }, []);

  useEffect(() => {
    calculateOrderSummary();
  }, [cartItems, appliedDiscount]);

  const fetchCheckoutData = async () => {
    try {
      setLoading(true);
      const [cartRes, addressRes, profileRes] = await Promise.all([
        getEnrichedCart(),
        getAddresses(),
        getProfile()
      ]);
      
      const items = (cartRes.data.items || []).map((item: any) => ({
        ...item,
        productName: item.product?.name || 'Product Name',
        productImage: item.productImage,
      }));
      setCartItems(items);
      setAddresses(addressRes.data || []);
      setProfile(profileRes.data);
      
      // Select default address if available
      const defaultAddr = addressRes.data?.find((addr: Address) => addr.isDefault);
      if (defaultAddr) {
        setSelectedAddress(defaultAddr);
      }
      
      setError('');
    } catch (err) {
      console.error('Failed to fetch checkout data:', err);
      setError('Failed to load checkout information');
    } finally {
      setLoading(false);
    }
  };

  const calculateOrderSummary = () => {
    const subtotal = cartItems.reduce((sum: number, item: CartItem) => {
      let priceNum = 0;
      if (item.variantPrice !== undefined && item.variantPrice !== null) {
        priceNum = parseFloat(item.variantPrice as string);
      } else if (item.productPrice !== undefined && item.productPrice !== null) {
        priceNum = parseFloat(item.productPrice as string);
      }
      return sum + (priceNum * item.quantity);
    }, 0);
    const shipping = subtotal > 999 ? 0 : 99;
    const discount = appliedDiscount;
    const total = subtotal + shipping - discount;
    setOrderSummary({ subtotal, tax: 0, shipping, discount, total });
  };

  const handleApplyDiscount = async () => {
    if (!discountCode.trim()) return;
    try {
      const response = await getCartWithDiscountPreview(discountCode);
      setCartItems((response.data.items || []).map((item: any) => ({
        ...item,
        productName: item.product?.name || 'Product Name',
        productImage: item.productImage,
      })));
      setDiscountInfo(response.data.summary.discount);
      setOrderSummary((prev) => ({
        ...prev,
        discount: response.data.summary.discount?.totalDiscount || 0,
        total: response.data.summary.discount?.finalAmount || prev.total
      }));
      setDiscountMessage(response.data.summary.discount?.message || '');

      // Alert with discount application details
      const discountItems = response.data.summary.discount?.items || [];
      const applied = discountItems.filter((i: any) => i.discountApplied);
      const notApplied = discountItems.filter((i: any) => !i.discountApplied);
      let alertMsg = '';
      if (applied.length > 0) {
        alertMsg += `Discount applied to: ${applied.map((i: any) => {
          const cartItem = response.data.items.find((item: any) => item.productId === i.productId);
          return cartItem?.product?.name || 'Product';
        }).join(', ')}.`;
      }
      if (notApplied.length > 0) {
        alertMsg += `\nNo discount for: ${notApplied.map((i: any) => {
          const cartItem = response.data.items.find((item: any) => item.productId === i.productId);
          return cartItem?.product?.name || 'Product';
        }).join(', ')}.`;
      }
      if (alertMsg) alert(alertMsg);
    } catch (err: any) {
      setDiscountInfo(null);
      setOrderSummary((prev) => ({ ...prev, discount: 0, total: prev.subtotal + prev.shipping }));
      setDiscountMessage(err?.response?.data?.message || 'Invalid discount code');
    }
  };

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await createAddress(newAddress);
      setAddresses([...addresses, response.data]);
      setSelectedAddress(response.data);
      setShowAddressForm(false);
      setNewAddress({
        firstName: '',
        lastName: '',
        addressLine1: '',
        addressLine2: '',
        city: '',
        state: '',
        postalCode: '',
        phone: ''
      });
    } catch (err) {
      console.error('Failed to add address:', err);
      alert('Failed to add address');
    }
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddress) {
      alert('Please select a delivery address');
      return;
    }
    
    try {
      setProcessing(true);
      const orderData = {
        shippingAddress: selectedAddress,
        paymentMethod,
        discountCode: discountCode || undefined,
        items: cartItems.map(item => ({
          productId: item.productId,
          variantId: item.variantId,
          quantity: item.quantity
        }))
      };
      
      const response = await createOrder(orderData);
      
      // Redirect to orders page
      router.push('/user/orders');
    } catch (err) {
      console.error('Failed to place order:', err);
      alert('Failed to place order. Please try again.');
    } finally {
      setProcessing(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-center">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                    currentStep >= step.id 
                      ? 'bg-pink-600 text-white' 
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  }`}>
                    <span className="text-sm">{step.icon}</span>
                  </div>
                  <div className="ml-2 mr-4">
                    <p className={`text-sm font-medium ${
                      currentStep >= step.id 
                        ? 'text-pink-600' 
                        : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {step.name}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-16 h-0.5 mr-4 ${
                      currentStep > step.id 
                        ? 'bg-pink-600' 
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="text-center py-12">
            <div className="text-6xl mb-4">🚧</div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Checkout Coming Soon!
            </h1>
            <p className="text-gray-600 dark:text-gray-300 mb-6">
              We're working on the checkout flow. For now, you can continue shopping.
            </p>
            <Link
              href="/user/cart"
              className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors inline-block mr-4"
            >
              Back to Cart
            </Link>
            <Link
              href="/"
              className="border border-gray-300 dark:border-gray-600 px-6 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors inline-block"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
        <div className="container mx-auto px-4 py-8">
          {/* Progress Steps */}
          <div className="mb-8">
            <div className="flex items-center justify-center">
              {steps.map((step, index) => (
                <div key={step.id} className="flex items-center">
                  <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                    currentStep >= step.id 
                      ? 'bg-pink-600 text-white' 
                      : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                  }`}>
                    <span className="text-sm">{step.icon}</span>
                  </div>
                  <div className="ml-2 mr-4">
                    <p className={`text-sm font-medium ${
                      currentStep >= step.id 
                        ? 'text-pink-600' 
                        : 'text-gray-500 dark:text-gray-400'
                    }`}>
                      {step.name}
                    </p>
                  </div>
                  {index < steps.length - 1 && (
                    <div className={`w-16 h-0.5 mr-4 ${
                      currentStep > step.id 
                        ? 'bg-pink-600' 
                        : 'bg-gray-200 dark:bg-gray-700'
                    }`}></div>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="text-center py-12">
            <div className="text-6xl mb-4">🛒</div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
              Your cart is empty
            </h1>
            <Link
              href="/"
              className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors inline-block"
            >
              Continue Shopping
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="container mx-auto px-4 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center">
            {steps.map((step, index) => (
              <div key={step.id} className="flex items-center">
                <div className={`flex items-center justify-center w-10 h-10 rounded-full ${
                  currentStep >= step.id 
                    ? 'bg-pink-600 text-white' 
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400'
                }`}>
                  <span className="text-sm">{step.icon}</span>
                </div>
                <div className="ml-2 mr-4">
                  <p className={`text-sm font-medium ${
                    currentStep >= step.id 
                      ? 'text-pink-600' 
                      : 'text-gray-500 dark:text-gray-400'
                  }`}>
                    {step.name}
                  </p>
                </div>
                {index < steps.length - 1 && (
                  <div className={`w-16 h-0.5 mr-4 ${
                    currentStep > step.id 
                      ? 'bg-pink-600' 
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`}></div>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2">
            {/* Step 1: Cart Review */}
            {currentStep === 1 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Review Your Items
                </h2>
                <div className="space-y-4">
                  {cartItems.map((item: CartItem) => {
                    const discountItem = discountInfo?.items?.find((d: any) => d.productId == item.productId);
                    const discountApplied = discountItem?.discountApplied;
                    let unitsWithDiscount = 0;
                    let priceNum = 0;
                    if (item.variantPrice !== undefined && item.variantPrice !== null) {
                      priceNum = parseFloat(item.variantPrice as string);
                    } else if (item.productPrice !== undefined && item.productPrice !== null) {
                      priceNum = parseFloat(item.productPrice as string);
                    }
                    if (discountApplied && discountItem) {
                      if (discountInfo?.type === 'percentage') {
                        unitsWithDiscount = priceNum > 0 && discountInfo.value > 0 ? Math.round(discountItem.discountAmount / (priceNum * (discountInfo.value / 100))) : 0;
                      } else {
                        unitsWithDiscount = discountInfo.value > 0 ? Math.round(discountItem.discountAmount / Number(discountInfo.value)) : 0;
                      }
                      unitsWithDiscount = Math.min(unitsWithDiscount, item.quantity);
                    }
                    return (
                    <div key={item.id} className="flex items-center gap-4 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                      <div className="w-16 h-16 bg-gradient-to-br from-gray-200 to-gray-300 dark:from-gray-700 dark:to-gray-600 rounded-md flex items-center justify-center overflow-hidden">
                        {item.productImage ? (
                          <img
                            src={item.productImage}
                            alt={item.productName || 'Product Image'}
                            className="w-full h-full object-cover"
                            style={{ borderRadius: '0.375rem' }}
                          />
                        ) : (
                        <span className="text-gray-500 dark:text-gray-400">📷</span>
                        )}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-medium text-gray-900 dark:text-white">
                          {item.productName}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          Qty: {item.quantity}
                        </p>
                          {discountApplied && unitsWithDiscount > 0 && (
                            <p className="text-xs text-green-500 mt-1">
                              Discount applied to {unitsWithDiscount} of {item.quantity} unit{item.quantity > 1 ? 's' : ''}.
                            </p>
                          )}
                        </div>
                        <div className="text-lg font-bold text-pink-600 flex flex-col items-end">
                          <span>₹{item.variantPrice || item.productPrice}</span>
                          {discountApplied && (
                            <>
                              <span className="text-green-600">-₹{discountItem.discountAmount.toFixed(2)} (Discount)</span>
                              <span className="font-bold text-pink-600">Now: ₹{discountItem.finalPrice.toFixed(2)}</span>
                            </>
                          )}
                      </div>
                      </div>
                    );
                  })}
                </div>
                <div className="mt-6 flex justify-between">
                  <Link
                    href="/user/cart"
                    className="text-pink-600 hover:text-pink-700 font-medium"
                  >
                    ← Edit Cart
                  </Link>
                  <button
                    onClick={() => setCurrentStep(2)}
                    className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors"
                  >
                    Continue to Address
                  </button>
                </div>
              </div>
            )}

            {/* Step 2: Delivery Address */}
            {currentStep === 2 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">
                    Delivery Address
                  </h2>
                  <button
                    onClick={() => setShowAddressForm(true)}
                    className="text-pink-600 hover:text-pink-700 font-medium"
                  >
                    + Add New Address
                  </button>
                </div>

                {showAddressForm && (
                  <form onSubmit={handleAddAddress} className="mb-6 p-4 border border-gray-200 dark:border-gray-700 rounded-lg">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <input
                        type="text"
                        placeholder="First Name"
                        value={newAddress.firstName}
                        onChange={(e) => setNewAddress({...newAddress, firstName: e.target.value})}
                        className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Last Name"
                        value={newAddress.lastName}
                        onChange={(e) => setNewAddress({...newAddress, lastName: e.target.value})}
                        className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Address Line 1"
                        value={newAddress.addressLine1}
                        onChange={(e) => setNewAddress({...newAddress, addressLine1: e.target.value})}
                        className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white md:col-span-2"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Address Line 2 (Optional)"
                        value={newAddress.addressLine2}
                        onChange={(e) => setNewAddress({...newAddress, addressLine2: e.target.value})}
                        className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white md:col-span-2"
                      />
                      <input
                        type="text"
                        placeholder="City"
                        value={newAddress.city}
                        onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                        className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                      />
                      <input
                        type="text"
                        placeholder="State"
                        value={newAddress.state}
                        onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                        className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                      />
                      <input
                        type="text"
                        placeholder="Postal Code"
                        value={newAddress.postalCode}
                        onChange={(e) => setNewAddress({...newAddress, postalCode: e.target.value})}
                        className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                      />
                      <input
                        type="tel"
                        placeholder="Phone Number"
                        value={newAddress.phone}
                        onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                        className="border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                        required
                      />
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button
                        type="submit"
                        className="bg-pink-600 text-white px-4 py-2 rounded-md hover:bg-pink-700 transition-colors"
                      >
                        Save Address
                      </button>
                      <button
                        type="button"
                        onClick={() => setShowAddressForm(false)}
                        className="border border-gray-300 dark:border-gray-600 px-4 py-2 rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                      >
                        Cancel
                      </button>
                    </div>
                  </form>
                )}

                <div className="space-y-3">
                  {addresses.map((address: Address) => (
                    <div
                      key={address.id}
                      className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                        selectedAddress?.id === address.id
                          ? 'border-pink-600 bg-pink-50 dark:bg-pink-900/20'
                          : 'border-gray-200 dark:border-gray-700 hover:border-pink-600'
                      }`}
                      onClick={() => setSelectedAddress(address)}
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <p className="font-medium text-gray-900 dark:text-white">
                            {profile?.firstName} {profile?.lastName}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {address.street}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            {address.city}, {address.state}, {address.country} {address.zip}
                          </p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">
                            Phone: {profile?.phone}
                          </p>
                        </div>
                        {address.isDefault && (
                          <span className="text-xs bg-green-100 text-green-800 px-2 py-1 rounded">
                            Default
                          </span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>

                <div className="mt-6 flex justify-between">
                  <button
                    onClick={() => setCurrentStep(1)}
                    className="text-pink-600 hover:text-pink-700 font-medium"
                  >
                    ← Back to Cart
                  </button>
                  <button
                    onClick={() => setCurrentStep(3)}
                    disabled={!selectedAddress}
                    className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Continue to Payment
                  </button>
                </div>
              </div>
            )}

            {/* Step 3: Payment Method */}
            {currentStep === 3 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Payment Method
                </h2>
                
                <div className="space-y-4">
                  <div
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      paymentMethod === 'card'
                        ? 'border-pink-600 bg-pink-50 dark:bg-pink-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-pink-600'
                    }`}
                    onClick={() => setPaymentMethod('card')}
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        checked={paymentMethod === 'card'}
                        onChange={() => setPaymentMethod('card')}
                        className="mr-3"
                      />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Credit/Debit Card</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Pay securely with your card</p>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      paymentMethod === 'upi'
                        ? 'border-pink-600 bg-pink-50 dark:bg-pink-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-pink-600'
                    }`}
                    onClick={() => setPaymentMethod('upi')}
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        checked={paymentMethod === 'upi'}
                        onChange={() => setPaymentMethod('upi')}
                        className="mr-3"
                      />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">UPI Payment</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Pay using UPI apps like GPay, PhonePe</p>
                      </div>
                    </div>
                  </div>

                  <div
                    className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                      paymentMethod === 'cod'
                        ? 'border-pink-600 bg-pink-50 dark:bg-pink-900/20'
                        : 'border-gray-200 dark:border-gray-700 hover:border-pink-600'
                    }`}
                    onClick={() => setPaymentMethod('cod')}
                  >
                    <div className="flex items-center">
                      <input
                        type="radio"
                        checked={paymentMethod === 'cod'}
                        onChange={() => setPaymentMethod('cod')}
                        className="mr-3"
                      />
                      <div>
                        <p className="font-medium text-gray-900 dark:text-white">Cash on Delivery</p>
                        <p className="text-sm text-gray-600 dark:text-gray-300">Pay when your order arrives</p>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="mt-6 flex justify-between">
                  <button
                    onClick={() => setCurrentStep(2)}
                    className="text-pink-600 hover:text-pink-700 font-medium"
                  >
                    ← Back to Address
                  </button>
                  <button
                    onClick={() => setCurrentStep(4)}
                    className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 transition-colors"
                  >
                    Review Order
                  </button>
                </div>
              </div>
            )}

            {/* Step 4: Order Review */}
            {currentStep === 4 && (
              <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                  Order Review
                </h2>

                {/* Delivery Address */}
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-2">Delivery Address</h3>
                  <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="font-medium">{profile?.firstName} {profile?.lastName}</p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {selectedAddress?.street}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">
                      {selectedAddress?.city}, {selectedAddress?.state}, {selectedAddress?.country} {selectedAddress?.zip}
                    </p>
                    <p className="text-sm text-gray-600 dark:text-gray-300">Phone: {profile?.phone}</p>
                  </div>
                </div>

                {/* Payment Method */}
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-2">Payment Method</h3>
                  <div className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <p className="capitalize">{paymentMethod === 'cod' ? 'Cash on Delivery' : paymentMethod === 'upi' ? 'UPI Payment' : 'Credit/Debit Card'}</p>
                  </div>
                </div>

                {/* Order Items */}
                <div className="mb-6">
                  <h3 className="font-medium text-gray-900 dark:text-white mb-2">Order Items</h3>
                  <div className="space-y-2">
                    {cartItems.map((item: CartItem) => (
                      <div key={item.id} className="flex justify-between items-center p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                        <div className="flex items-center gap-3">
                          {item.productImage ? (
                            <img
                              src={item.productImage}
                              alt={item.productName || 'Product Image'}
                              className="w-12 h-12 object-cover rounded-md"
                            />
                          ) : (
                            <span className="w-12 h-12 flex items-center justify-center bg-gray-200 dark:bg-gray-600 rounded-md text-gray-500 dark:text-gray-400 text-lg">📷</span>
                          )}
                        <div>
                          <p className="font-medium">{item.productName}</p>
                          <p className="text-sm text-gray-600 dark:text-gray-300">Qty: {item.quantity}</p>
                          </div>
                        </div>
                        <p className="font-medium">₹{item.variantPrice || item.productPrice}</p>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="mt-8 border-t pt-6">
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                    <span className="text-gray-900 dark:text-white">₹{orderSummary.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between mb-2">
                    <span className="text-gray-600 dark:text-gray-400">Shipping</span>
                    <span className="text-gray-900 dark:text-white">
                      {orderSummary.shipping === 0 ? 'FREE' : `₹${orderSummary.shipping.toFixed(2)}`}
                    </span>
                  </div>
                  {discountInfo?.totalDiscount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <span>Discount</span>
                      <span>-₹{discountInfo.totalDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  <hr className="border-gray-200 dark:border-gray-700" />
                  <div className="flex justify-between text-lg font-bold">
                    <span className="text-gray-900 dark:text-white">Total</span>
                    <span className="text-pink-600">₹{discountInfo?.finalAmount?.toFixed(2) || orderSummary.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="flex justify-between">
                  <button
                    onClick={() => setCurrentStep(3)}
                    className="text-pink-600 hover:text-pink-700 font-medium"
                  >
                    ← Back to Payment
                  </button>
                  <button
                    onClick={handlePlaceOrder}
                    disabled={processing}
                    className="bg-pink-600 text-white px-6 py-2 rounded-md hover:bg-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    {processing ? 'Placing Order...' : 'Place Order'}
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Order Summary Sidebar */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-6 h-fit">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
              Order Summary
            </h3>
            
            <div className="space-y-3 mb-4">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Subtotal</span>
                <span className="text-gray-900 dark:text-white">₹{orderSummary.subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Shipping</span>
                <span className="text-gray-900 dark:text-white">
                  {orderSummary.shipping === 0 ? 'FREE' : `₹${orderSummary.shipping.toFixed(2)}`}
                </span>
              </div>
              {discountInfo?.totalDiscount > 0 && (
                <div className="flex justify-between text-green-600">
                  <span>Discount</span>
                  <span>-₹{discountInfo.totalDiscount.toFixed(2)}</span>
                </div>
              )}
              <hr className="border-gray-200 dark:border-gray-700" />
              <div className="flex justify-between text-lg font-bold">
                <span className="text-gray-900 dark:text-white">Total</span>
                <span className="text-pink-600">₹{discountInfo?.finalAmount?.toFixed(2) || orderSummary.total.toFixed(2)}</span>
              </div>
            </div>

            {/* Discount Code */}
            <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
              <div className="flex gap-2">
                <input
                  type="text"
                  placeholder="Discount code"
                  value={discountCode}
                  onChange={(e) => setDiscountCode(e.target.value)}
                  className="flex-1 border border-gray-300 dark:border-gray-600 rounded-md px-3 py-2 text-sm bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
                <button
                  onClick={handleApplyDiscount}
                  className="bg-gray-600 text-white px-4 py-2 rounded-md text-sm hover:bg-gray-700 transition-colors"
                >
                  Apply
                </button>
              </div>
              {(discountInfo?.message || discountMessage) && (
                <div
                  className={`mt-2 text-sm rounded px-3 py-2 ${discountInfo?.isValid ? 'bg-green-100 text-green-800 dark:bg-green-900/30' : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30'}`}
                >
                  {discountInfo?.message || discountMessage}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 