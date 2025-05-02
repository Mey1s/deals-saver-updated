'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useTranslation } from 'next-i18next';
import styles from './page.module.css';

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
      <div className={styles.container}>
        <h1 className={styles.title}>
          {t('cart.loading')}
        </h1>
        <div className={styles.pulsing}>
          <div className={styles.loadingPlaceholder}></div>
          <div className={styles.loadingPlaceholder}></div>
          <div className={styles.loadingPlaceholder}></div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0) {
    return (
      <div className={styles.container}>
        <h1 className={styles.title}>
          {t('cart.title')}
        </h1>
        <div className={styles.emptyCart}>
          <p className={styles.emptyCartMessage}>
            {t('cart.empty')}
          </p>
          <Link href="/products" className={styles.checkoutButton}>
            {t('cart.continueShopping')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={styles.container}>
      <h1 className={styles.title}>
        {t('cart.title')}
      </h1>
      
      <div className={styles.grid}>
        {/* Cart Items */}
        <div>
          <div className={styles.itemsContainer}>
            <div className={styles.itemsHeader}>
              <h2 className={styles.itemsTitle}>
                {t('cart.items', { count: cartItems.length })}
              </h2>
            </div>
            
            <div className={styles.itemsList}>
              {cartItems.map((item) => (
                <div key={item.id} className={styles.item}>
                  <div className={styles.imageContainer}>
                    <Image 
                      src={item.image} 
                      alt={item.title}
                      fill
                      className={styles.image}
                    />
                  </div>
                  
                  <div className={styles.itemContent}>
                    <Link href={`/product/${item.slug}`} className={styles.itemTitle}>
                      {item.title}
                    </Link>
                    
                    <div className={styles.priceContainer}>
                      <span className={styles.price}>${item.price.toFixed(2)}</span>
                      {item.discountPercentage > 0 && (
                        <span className={styles.originalPrice}>${item.originalPrice.toFixed(2)}</span>
                      )}
                    </div>
                    
                    <div className={styles.itemControls}>
                      <div className={styles.quantityControl}>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity - 1)}
                          className={styles.quantityButton}
                        >
                          -
                        </button>
                        <span className={styles.quantityNumber}>
                          {item.quantity}
                        </span>
                        <button 
                          onClick={() => updateQuantity(item.id, item.quantity + 1)}
                          className={styles.quantityButton}
                        >
                          +
                        </button>
                      </div>
                      
                      <button 
                        onClick={() => removeItem(item.id)}
                        className={styles.removeButton}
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
        <div>
          <div className={styles.summary}>
            <h2 className={styles.summaryTitle}>
              {t('cart.orderSummary')}
            </h2>
            
            <div className={styles.summaryItems}>
              <div className={styles.summaryItem}>
                <span>{t('cart.subtotal')}</span>
                <span>${calculateSubtotal().toFixed(2)}</span>
              </div>
              
              <div className={styles.summaryDivider}>
                <div className={styles.total}>
                  <span>{t('cart.total')}</span>
                  <span>${calculateSubtotal().toFixed(2)}</span>
                </div>
              </div>
              
              <button className={styles.checkoutButton}>
                {t('cart.checkout')}
              </button>
              
              <Link href="/products" className={styles.continueShopping}>
                {t('cart.continueShopping')}
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
} 