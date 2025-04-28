'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';

interface CartItem {
  id: string;
  title: string;
  price: number;
  quantity: number;
}

interface ShippingInfo {
  fullName: string;
  address: string;
  city: string;
  state: string;
  zipCode: string;
  country: string;
  phone: string;
}

interface PaymentInfo {
  cardNumber: string;
  cardHolder: string;
  expiryDate: string;
  cvv: string;
}

export default function CheckoutPage() {
  const { t } = useTranslation('common');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [step, setStep] = useState(1);
  
  const [shippingInfo, setShippingInfo] = useState<ShippingInfo>({
    fullName: '',
    address: '',
    city: '',
    state: '',
    zipCode: '',
    country: '',
    phone: '',
  });
  
  const [paymentInfo, setPaymentInfo] = useState<PaymentInfo>({
    cardNumber: '',
    cardHolder: '',
    expiryDate: '',
    cvv: '',
  });

  useEffect(() => {
    // Load cart items from localStorage
    const loadCart = () => {
      try {
        setIsLoading(true);
        const savedCart = localStorage.getItem('cart');
        if (savedCart) {
          setCartItems(JSON.parse(savedCart));
        }
      } catch (error) {
        console.error('Failed to load cart:', error);
      } finally {
        setIsLoading(false);
      }
    };

    loadCart();
  }, []);

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  const handleShippingChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setShippingInfo(prev => ({ ...prev, [name]: value }));
  };

  const handlePaymentChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setPaymentInfo(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmitShipping = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(2);
  };

  const handleSubmitPayment = (e: React.FormEvent) => {
    e.preventDefault();
    setStep(3);
  };

  const placeOrder = () => {
    // Here you would send the order to your backend
    alert(t('checkout.orderPlaced'));
    // Clear cart
    localStorage.removeItem('cart');
    setCartItems([]);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
          {t('checkout.loading')}
        </h1>
        <div className="animate-pulse">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-4 w-2/3"></div>
          <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded mb-4 w-1/2"></div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0 && step === 1) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
          {t('checkout.title')}
        </h1>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 text-center">
          <p className="text-gray-700 dark:text-white mb-6">
            {t('checkout.emptyCart')}
          </p>
          <Link href="/products" className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark transition-colors">
            {t('checkout.browseProducts')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
        {t('checkout.title')}
      </h1>
      
      {/* Checkout Progress */}
      <div className="flex mb-8">
        <div className={`flex-1 text-center pb-2 ${step >= 1 ? 'border-b-2 border-primary' : 'border-b-2 border-gray-200 dark:border-gray-700'}`}>
          <span className={`text-sm ${step >= 1 ? 'text-primary dark:text-primary-light' : 'text-gray-500 dark:text-gray-400'}`}>
            {t('checkout.step1')}
          </span>
        </div>
        <div className={`flex-1 text-center pb-2 ${step >= 2 ? 'border-b-2 border-primary' : 'border-b-2 border-gray-200 dark:border-gray-700'}`}>
          <span className={`text-sm ${step >= 2 ? 'text-primary dark:text-primary-light' : 'text-gray-500 dark:text-gray-400'}`}>
            {t('checkout.step2')}
          </span>
        </div>
        <div className={`flex-1 text-center pb-2 ${step >= 3 ? 'border-b-2 border-primary' : 'border-b-2 border-gray-200 dark:border-gray-700'}`}>
          <span className={`text-sm ${step >= 3 ? 'text-primary dark:text-primary-light' : 'text-gray-500 dark:text-gray-400'}`}>
            {t('checkout.step3')}
          </span>
        </div>
      </div>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Checkout Form */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6">
            {step === 1 && (
              <form onSubmit={handleSubmitShipping}>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  {t('checkout.shippingInfo')}
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="fullName" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t('checkout.fullName')}
                    </label>
                    <input 
                      type="text"
                      id="fullName"
                      name="fullName"
                      value={shippingInfo.fullName}
                      onChange={handleShippingChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="address" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t('checkout.address')}
                    </label>
                    <input 
                      type="text"
                      id="address"
                      name="address"
                      value={shippingInfo.address}
                      onChange={handleShippingChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="city" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {t('checkout.city')}
                      </label>
                      <input 
                        type="text"
                        id="city"
                        name="city"
                        value={shippingInfo.city}
                        onChange={handleShippingChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="state" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {t('checkout.state')}
                      </label>
                      <input 
                        type="text"
                        id="state"
                        name="state"
                        value={shippingInfo.state}
                        onChange={handleShippingChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="zipCode" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {t('checkout.zipCode')}
                      </label>
                      <input 
                        type="text"
                        id="zipCode"
                        name="zipCode"
                        value={shippingInfo.zipCode}
                        onChange={handleShippingChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="country" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {t('checkout.country')}
                      </label>
                      <input 
                        type="text"
                        id="country"
                        name="country"
                        value={shippingInfo.country}
                        onChange={handleShippingChange}
                        required
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                  
                  <div>
                    <label htmlFor="phone" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t('checkout.phone')}
                    </label>
                    <input 
                      type="tel"
                      id="phone"
                      name="phone"
                      value={shippingInfo.phone}
                      onChange={handleShippingChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
                
                <div className="mt-6 flex justify-end">
                  <button type="submit" className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-dark transition-colors">
                    {t('checkout.continue')}
                  </button>
                </div>
              </form>
            )}
            
            {step === 2 && (
              <form onSubmit={handleSubmitPayment}>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  {t('checkout.paymentInfo')}
                </h2>
                
                <div className="space-y-4">
                  <div>
                    <label htmlFor="cardNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t('checkout.cardNumber')}
                    </label>
                    <input 
                      type="text"
                      id="cardNumber"
                      name="cardNumber"
                      value={paymentInfo.cardNumber}
                      onChange={handlePaymentChange}
                      required
                      placeholder="1234 5678 9012 3456"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  
                  <div>
                    <label htmlFor="cardHolder" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                      {t('checkout.cardHolder')}
                    </label>
                    <input 
                      type="text"
                      id="cardHolder"
                      name="cardHolder"
                      value={paymentInfo.cardHolder}
                      onChange={handlePaymentChange}
                      required
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                    />
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label htmlFor="expiryDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {t('checkout.expiryDate')}
                      </label>
                      <input 
                        type="text"
                        id="expiryDate"
                        name="expiryDate"
                        value={paymentInfo.expiryDate}
                        onChange={handlePaymentChange}
                        required
                        placeholder="MM/YY"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                    
                    <div>
                      <label htmlFor="cvv" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        {t('checkout.cvv')}
                      </label>
                      <input 
                        type="text"
                        id="cvv"
                        name="cvv"
                        value={paymentInfo.cvv}
                        onChange={handlePaymentChange}
                        required
                        placeholder="123"
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-700 rounded-md focus:outline-none focus:ring-2 focus:ring-primary bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                      />
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 flex justify-between">
                  <button 
                    type="button" 
                    onClick={() => setStep(1)}
                    className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary-light transition-colors"
                  >
                    {t('checkout.back')}
                  </button>
                  
                  <button 
                    type="submit" 
                    className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-dark transition-colors"
                  >
                    {t('checkout.reviewOrder')}
                  </button>
                </div>
              </form>
            )}
            
            {step === 3 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
                  {t('checkout.reviewOrder')}
                </h2>
                
                <div className="space-y-6">
                  <div>
                    <h3 className="text-md font-medium text-gray-800 dark:text-white mb-2">
                      {t('checkout.shippingInfo')}
                    </h3>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <p className="text-gray-700 dark:text-white">{shippingInfo.fullName}</p>
                      <p className="text-gray-700 dark:text-white">{shippingInfo.address}</p>
                      <p className="text-gray-700 dark:text-white">
                        {shippingInfo.city}, {shippingInfo.state} {shippingInfo.zipCode}
                      </p>
                      <p className="text-gray-700 dark:text-white">{shippingInfo.country}</p>
                      <p className="text-gray-700 dark:text-white">{shippingInfo.phone}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-md font-medium text-gray-800 dark:text-white mb-2">
                      {t('checkout.paymentInfo')}
                    </h3>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <p className="text-gray-700 dark:text-white">
                        {t('checkout.cardEnding')} {paymentInfo.cardNumber.slice(-4)}
                      </p>
                      <p className="text-gray-700 dark:text-white">{paymentInfo.cardHolder}</p>
                      <p className="text-gray-700 dark:text-white">{t('checkout.expires')} {paymentInfo.expiryDate}</p>
                    </div>
                  </div>
                  
                  <div>
                    <h3 className="text-md font-medium text-gray-800 dark:text-white mb-2">
                      {t('checkout.orderItems')}
                    </h3>
                    <div className="bg-gray-50 dark:bg-gray-700 p-3 rounded">
                      <ul className="divide-y divide-gray-200 dark:divide-gray-600">
                        {cartItems.map((item) => (
                          <li key={item.id} className="py-2 flex justify-between">
                            <div className="flex-1">
                              <p className="text-gray-800 dark:text-white">
                                {item.title} x {item.quantity}
                              </p>
                            </div>
                            <p className="text-gray-600 dark:text-gray-300">
                              ${(item.price * item.quantity).toFixed(2)}
                            </p>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                </div>
                
                <div className="mt-6 flex justify-between">
                  <button 
                    type="button" 
                    onClick={() => setStep(2)}
                    className="text-gray-600 dark:text-gray-300 hover:text-primary dark:hover:text-primary-light transition-colors"
                  >
                    {t('checkout.back')}
                  </button>
                  
                  <button 
                    type="button" 
                    onClick={placeOrder}
                    className="bg-primary text-white px-6 py-2 rounded-md hover:bg-primary-dark transition-colors"
                  >
                    {t('checkout.placeOrder')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 sticky top-4">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              {t('checkout.orderSummary')}
            </h2>
            
            <div className="space-y-4">
              <div>
                <h3 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  {t('checkout.items', { count: cartItems.length })}
                </h3>
                <ul className="text-sm divide-y divide-gray-200 dark:divide-gray-700">
                  {cartItems.map((item) => (
                    <li key={item.id} className="py-2 flex justify-between">
                      <div>
                        <p className="text-gray-800 dark:text-white">
                          {item.title} <span className="text-gray-500 dark:text-gray-400">x{item.quantity}</span>
                        </p>
                      </div>
                      <p className="text-gray-600 dark:text-gray-300">
                        ${(item.price * item.quantity).toFixed(2)}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
              
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4 space-y-2">
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>{t('checkout.subtotal')}</span>
                  <span>${calculateSubtotal().toFixed(2)}</span>
                </div>
                
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>{t('checkout.shipping')}</span>
                  <span>{t('checkout.free')}</span>
                </div>
                
                <div className="flex justify-between text-gray-600 dark:text-gray-300">
                  <span>{t('checkout.tax')}</span>
                  <span>${(calculateSubtotal() * 0.1).toFixed(2)}</span>
                </div>
              </div>
              
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <div className="flex justify-between font-semibold text-gray-800 dark:text-white">
                  <span>{t('checkout.total')}</span>
                  <span>${(calculateSubtotal() * 1.1).toFixed(2)}</span>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                  {t('checkout.includingTax')}
                </p>
              </div>
              
              {step === 3 && (
                <div className="mt-4">
                  <p className="text-xs text-gray-500 dark:text-gray-400">
                    {t('checkout.termsAgree')}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 