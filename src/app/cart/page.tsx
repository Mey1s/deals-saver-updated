'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';

interface CartItem {
  id: string;
  slug: string;
  title: string;
  price: number;
  originalPrice: number;
  discountPercentage: number;
  image: string;
  quantity: number;
}

export default function CartPage() {
  const { t } = useTranslation('common');
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Simulate loading cart items from localStorage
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

  // Save cart to localStorage whenever it changes
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem('cart', JSON.stringify(cartItems));
    }
  }, [cartItems, isLoading]);

  const updateQuantity = (id: string, newQuantity: number) => {
    if (newQuantity < 1) return;
    
    setCartItems(prevItems => 
      prevItems.map(item => 
        item.id === id ? { ...item, quantity: newQuantity } : item
      )
    );
  };

  const removeItem = (id: string) => {
    setCartItems(prevItems => prevItems.filter(item => item.id !== id));
  };

  const calculateSubtotal = () => {
    return cartItems.reduce((total, item) => total + (item.price * item.quantity), 0);
  };

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
          {t('cart.loading')}
        </h1>
        <div className="animate-pulse">
          <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
          <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
          <div className="h-24 bg-gray-200 dark:bg-gray-700 rounded mb-4"></div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className="container mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
          {t('cart.title')}
        </h1>
        <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 text-center">
          <p className="text-gray-700 dark:text-white mb-6">
            {t('cart.empty')}
          </p>
          <Link href="/products" className="bg-primary text-white px-4 py-2 rounded hover:bg-primary-dark transition-colors">
            {t('cart.continueShopping')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8">
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
        {t('cart.title')}
      </h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Cart Items */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className="text-lg font-semibold text-gray-800 dark:text-white">
                {t('cart.items', { count: cartItems.length })}
              </h2>
            </div>
            
            <div className="divide-y divide-gray-200 dark:divide-gray-700">
              {cartItems.map((item) => (
                <div key={item.id} className="p-4 flex flex-col sm:flex-row items-center">
                  <div className="w-24 h-24 relative mb-4 sm:mb-0 sm:mr-4 flex-shrink-0">
                    <Image 
                      src={item.image} 
                      alt={item.title}
                      fill
                      className="object-cover rounded"
                    />
                  </div>
                  
                  <div className="flex-grow sm:ml-4">
                    <Link href={`/product/${item.slug}`} className="text-lg font-medium text-gray-800 dark:text-white hover:text-primary dark:hover:text-primary-light transition-colors">
                      {item.title}
                    </Link>
                    
                    <div className="flex items-center mt-2">
                      <span className="text-primary dark:text-primary-light font-semibold">${item.price.toFixed(2)}</span>
                      {item.discountPercentage > 0 && (
                        <span className="text-gray-500 dark:text-gray-400 line-through ml-2">${item.originalPrice.toFixed(2)}</span>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between mt-4">
                      <div className="flex items-center border border-gray-300 dark:border-gray-600 rounded">
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className="px-3 py-1 text-gray-600 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          -
                        </button>
                        <span className="px-3 py-1 text-gray-800 dark:text-white">
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className="px-3 py-1 text-gray-600 dark:text-white hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                        >
                          +
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => removeItem(item.id)}
                        className="text-gray-500 dark:text-gray-400 hover:text-red-500 dark:hover:text-red-400 transition-colors"
                      >
                        {t('cart.remove')}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
        
        {/* Order Summary */}
        <div className="lg:col-span-1">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 sticky top-4">
            <h2 className="text-lg font-semibold text-gray-800 dark:text-white mb-4">
              {t('cart.orderSummary')}
            </h2>
            
            <div className="space-y-4">
              <div className="flex justify-between text-gray-600 dark:text-white">
                <span>{t('cart.subtotal')}</span>
                <span>${calculateSubtotal().toFixed(2)}</span>
              </div>
              
              <div className="border-t border-gray-200 dark:border-gray-700 pt-4">
                <div className="flex justify-between font-semibold text-gray-800 dark:text-white">
                  <span>{t('cart.total')}</span>
                  <span>${calculateSubtotal().toFixed(2)}</span>
                </div>
              </div>
              
              <button className="w-full bg-primary text-white py-3 rounded-md hover:bg-primary-dark transition-colors mt-4">
                {t('cart.checkout')}
              </button>
              
              <Link href="/products" className="block text-center text-primary dark:text-primary-light hover:underline mt-4">
                {t('cart.continueShopping')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 