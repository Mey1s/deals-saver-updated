'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useTranslation } from 'next-i18next';
import styles from './checkout.module.css';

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
      <div className={`${styles.container} ${styles.pageContainer}`}>
        <h1 className={styles.pageTitle}>
          {t('checkout.loading')}
        </h1>
        <div className={styles.pulseSkeleton}>
          <div className={`${styles.skeletonLine} ${styles.skeletonLineSmall}`}></div>
          <div className={`${styles.skeletonLine} ${styles.skeletonLineBlock}`}></div>
          <div className={`${styles.skeletonLine} ${styles.skeletonLineMedium}`}></div>
        </div>
      </div>
    );
  }

  if (cartItems.length === 0 && step === 1) {
    return (
      <div className={`${styles.container} ${styles.pageContainer}`}>
        <h1 className={styles.pageTitle}>
          {t('checkout.title')}
        </h1>
        <div className={styles.emptyCartContainer}>
          <p className={styles.emptyCartText}>
            {t('checkout.emptyCart')}
          </p>
          <Link href="/products" className={styles.linkButton}>
            {t('checkout.browseProducts')}
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className={`${styles.container} ${styles.pageContainer}`}>
      <h1 className={styles.pageTitle}>
        {t('checkout.title')}
      </h1>
      
      {/* Checkout Progress */}
      <div className={styles.progressContainer}>
        <div className={`${styles.progressStep} ${step >= 1 ? styles.progressStepActive : ''}`}>
          <span className={`${styles.progressStepText} ${step >= 1 ? styles.progressStepTextActive : ''}`}>
            {t('checkout.step1')}
          </span>
        </div>
        <div className={`${styles.progressStep} ${step >= 2 ? styles.progressStepActive : ''}`}>
          <span className={`${styles.progressStepText} ${step >= 2 ? styles.progressStepTextActive : ''}`}>
            {t('checkout.step2')}
          </span>
        </div>
        <div className={`${styles.progressStep} ${step >= 3 ? styles.progressStepActive : ''}`}>
          <span className={`${styles.progressStepText} ${step >= 3 ? styles.progressStepTextActive : ''}`}>
            {t('checkout.step3')}
          </span>
        </div>
      </div>
      
      <div className={styles.gridContainer}>
        {/* Main Checkout Form */}
        <div className={styles.mainColumn}>
          <div className={styles.card}>
            {step === 1 && (
              <form onSubmit={handleSubmitShipping}>
                <h2 className={styles.cardTitle}>
                  {t('checkout.shippingInfo')}
                </h2>
                
                <div className={styles.formGroup}>
                  <label htmlFor="fullName" className={styles.formLabel}>
                    {t('checkout.fullName')}
                  </label>
                  <input 
                    type="text"
                    id="fullName"
                    name="fullName"
                    value={shippingInfo.fullName}
                    onChange={handleShippingChange}
                    required
                    className={styles.formInput}
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="address" className={styles.formLabel}>
                    {t('checkout.address')}
                  </label>
                  <input 
                    type="text"
                    id="address"
                    name="address"
                    value={shippingInfo.address}
                    onChange={handleShippingChange}
                    required
                    className={styles.formInput}
                  />
                </div>
                
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="city" className={styles.formLabel}>
                      {t('checkout.city')}
                    </label>
                    <input 
                      type="text"
                      id="city"
                      name="city"
                      value={shippingInfo.city}
                      onChange={handleShippingChange}
                      required
                      className={styles.formInput}
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label htmlFor="state" className={styles.formLabel}>
                      {t('checkout.state')}
                    </label>
                    <input 
                      type="text"
                      id="state"
                      name="state"
                      value={shippingInfo.state}
                      onChange={handleShippingChange}
                      required
                      className={styles.formInput}
                    />
                  </div>
                </div>
                
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="zipCode" className={styles.formLabel}>
                      {t('checkout.zipCode')}
                    </label>
                    <input 
                      type="text"
                      id="zipCode"
                      name="zipCode"
                      value={shippingInfo.zipCode}
                      onChange={handleShippingChange}
                      required
                      className={styles.formInput}
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label htmlFor="country" className={styles.formLabel}>
                      {t('checkout.country')}
                    </label>
                    <input 
                      type="text"
                      id="country"
                      name="country"
                      value={shippingInfo.country}
                      onChange={handleShippingChange}
                      required
                      className={styles.formInput}
                    />
                  </div>
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="phone" className={styles.formLabel}>
                    {t('checkout.phone')}
                  </label>
                  <input 
                    type="tel"
                    id="phone"
                    name="phone"
                    value={shippingInfo.phone}
                    onChange={handleShippingChange}
                    required
                    className={styles.formInput}
                  />
                </div>
                
                <div className={styles.buttonsContainer}>
                  <button type="submit" className={`${styles.button} ${styles.buttonPrimary}`}>
                    {t('checkout.continue')}
                  </button>
                </div>
              </form>
            )}
            
            {step === 2 && (
              <form onSubmit={handleSubmitPayment}>
                <h2 className={styles.cardTitle}>
                  {t('checkout.paymentInfo')}
                </h2>
                
                <div className={styles.formGroup}>
                  <label htmlFor="cardNumber" className={styles.formLabel}>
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
                    className={styles.formInput}
                  />
                </div>
                
                <div className={styles.formGroup}>
                  <label htmlFor="cardHolder" className={styles.formLabel}>
                    {t('checkout.cardHolder')}
                  </label>
                  <input 
                    type="text"
                    id="cardHolder"
                    name="cardHolder"
                    value={paymentInfo.cardHolder}
                    onChange={handlePaymentChange}
                    required
                    className={styles.formInput}
                  />
                </div>
                
                <div className={styles.formRow}>
                  <div className={styles.formGroup}>
                    <label htmlFor="expiryDate" className={styles.formLabel}>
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
                      className={styles.formInput}
                    />
                  </div>
                  
                  <div className={styles.formGroup}>
                    <label htmlFor="cvv" className={styles.formLabel}>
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
                      className={styles.formInput}
                    />
                  </div>
                </div>
                
                <div className={`${styles.buttonsContainer} ${styles.buttonsBetween}`}>
                  <button 
                    type="button" 
                    onClick={() => setStep(1)}
                    className={styles.buttonLink}
                  >
                    {t('checkout.back')}
                  </button>
                  
                  <button 
                    type="submit" 
                    className={`${styles.button} ${styles.buttonPrimary}`}
                  >
                    {t('checkout.reviewOrder')}
                  </button>
                </div>
              </form>
            )}
            
            {step === 3 && (
              <div>
                <h2 className={styles.cardTitle}>
                  {t('checkout.reviewOrder')}
                </h2>
                
                <div className={styles.cardSection}>
                  <h3 className={styles.cardSectionTitle}>
                    {t('checkout.shippingInfo')}
                  </h3>
                  <div className={styles.sectionBackground}>
                    <p>{shippingInfo.fullName}</p>
                    <p>{shippingInfo.address}</p>
                    <p>
                      {shippingInfo.city}, {shippingInfo.state} {shippingInfo.zipCode}
                    </p>
                    <p>{shippingInfo.country}</p>
                    <p>{shippingInfo.phone}</p>
                  </div>
                </div>
                
                <div className={styles.cardSection}>
                  <h3 className={styles.cardSectionTitle}>
                    {t('checkout.paymentInfo')}
                  </h3>
                  <div className={styles.sectionBackground}>
                    <p>
                      {t('checkout.cardEnding')} {paymentInfo.cardNumber.slice(-4)}
                    </p>
                    <p>{paymentInfo.cardHolder}</p>
                    <p>{t('checkout.expires')} {paymentInfo.expiryDate}</p>
                  </div>
                </div>
                
                <div className={styles.cardSection}>
                  <h3 className={styles.cardSectionTitle}>
                    {t('checkout.orderItems')}
                  </h3>
                  <div className={styles.sectionBackground}>
                    <ul className={styles.orderList}>
                      {cartItems.map((item) => (
                        <li key={item.id} className={styles.orderItem}>
                          <div>
                            <p>
                              {item.title} x {item.quantity}
                            </p>
                          </div>
                          <p>
                            ${(item.price * item.quantity).toFixed(2)}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
                
                <div className={`${styles.buttonsContainer} ${styles.buttonsBetween}`}>
                  <button 
                    type="button" 
                    onClick={() => setStep(2)}
                    className={styles.buttonLink}
                  >
                    {t('checkout.back')}
                  </button>
                  
                  <button 
                    type="button" 
                    onClick={placeOrder}
                    className={`${styles.button} ${styles.buttonPrimary}`}
                  >
                    {t('checkout.placeOrder')}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
        
        {/* Order Summary */}
        <div>
          <div className={`${styles.card} ${styles.orderSummary}`}>
            <h2 className={styles.cardTitle}>
              {t('checkout.orderSummary')}
            </h2>
            
            <div>
              <h3 className={styles.cardSectionTitle}>
                {t('checkout.items', { count: cartItems.length })}
              </h3>
              <ul className={styles.orderList}>
                {cartItems.map((item) => (
                  <li key={item.id} className={styles.orderItem}>
                    <div>
                      <p>
                        {item.title} <span className={styles.orderItemQuantity}>x{item.quantity}</span>
                      </p>
                    </div>
                    <p>
                      ${(item.price * item.quantity).toFixed(2)}
                    </p>
                  </li>
                ))}
              </ul>
            </div>
            
            <div className={styles.orderList}>
              <div className={styles.summaryRow}>
                <span>{t('checkout.subtotal')}</span>
                <span>${calculateSubtotal().toFixed(2)}</span>
              </div>
              
              <div className={styles.summaryRow}>
                <span>{t('checkout.shipping')}</span>
                <span>{t('checkout.free')}</span>
              </div>
              
              <div className={styles.summaryRow}>
                <span>{t('checkout.tax')}</span>
                <span>${(calculateSubtotal() * 0.1).toFixed(2)}</span>
              </div>
            </div>
            
            <div className={styles.summaryTotal}>
              <div className={styles.summaryRow}>
                <span>{t('checkout.total')}</span>
                <span>${(calculateSubtotal() * 1.1).toFixed(2)}</span>
              </div>
              <p className={styles.legalText}>
                {t('checkout.includingTax')}
              </p>
            </div>
            
            {step === 3 && (
              <div>
                <p className={styles.legalText}>
                  {t('checkout.termsAgree')}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
} 