'use client';

import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { nanoid } from 'nanoid';
import styles from './AmazonProductForm.module.css';

interface ProductFormData {
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  imageUrl: string;
  affiliateLink: string;
}

export default function AmazonProductForm() {
  const { t } = useTranslation('common');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState<ProductFormData>({
    title: '',
    description: '',
    price: 0,
    originalPrice: 0,
    category: 'Electronics',
    imageUrl: '',
    affiliateLink: '',
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'originalPrice' ? parseFloat(value) || 0 : value
    }));
  };

  const extractAsin = (url: string): string => {
    // Try to extract ASIN from Amazon URL
    const asinMatch = url.match(/\/([A-Z0-9]{10})(?:\/|\?|$)/);
    return asinMatch ? asinMatch[1] : nanoid(10);
  };

  const calculateDiscount = (price: number, originalPrice: number): number => {
    if (!originalPrice || originalPrice <= 0 || originalPrice <= price) return 0;
    return Math.round(((originalPrice - price) / originalPrice) * 100);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setMessage({ type: '', text: '' });

    try {
      // Extract ASIN and calculate discount
      const asin = extractAsin(formData.affiliateLink);
      const discount = calculateDiscount(formData.price, formData.originalPrice);
      
      const productData = {
        asin,
        title: formData.title,
        description: formData.description,
        price: formData.price,
        originalPrice: formData.originalPrice,
        discount,
        category: formData.category,
        images: [formData.imageUrl],
        affiliateLink: formData.affiliateLink
      };

      const response = await fetch('/api/products/create', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(productData),
      });

      if (response.ok) {
        setMessage({ type: 'success', text: t('form.productAddedSuccess') || 'Product added successfully!' });
        // Reset form
        setFormData({
          title: '',
          description: '',
          price: 0,
          originalPrice: 0,
          category: 'Electronics',
          imageUrl: '',
          affiliateLink: '',
        });
      } else {
        const error = await response.json();
        throw new Error(error.message || 'Failed to add product');
      }
    } catch (error) {
      console.error('Error adding product:', error);
      setMessage({ 
        type: 'error', 
        text: error instanceof Error ? error.message : 'An unknown error occurred'
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.formContainer}>
      <h2 className={styles.formTitle}>
        {t('form.addAmazonProduct')}
      </h2>
      
      {message.text && (
        <div className={`${styles.message} ${
          message.type === 'success' ? styles.successMessage : styles.errorMessage
        }`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className={styles.form}>
        <div className={styles.formGrid}>
          <div>
            <label className={styles.label}>
              {t('form.productTitle')}
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className={styles.input}
            />
          </div>
          
          <div>
            <label className={styles.label}>
              {t('form.productDescription')}
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={3}
              className={styles.textarea}
            />
          </div>
          
          <div className={styles.priceGrid}>
            <div>
              <label className={styles.label}>
                {t('form.currentPrice')}
              </label>
              <input
                type="number"
                name="price"
                value={formData.price || ''}
                onChange={handleChange}
                required
                min="0"
                step="0.01"
                className={styles.input}
              />
            </div>
            
            <div>
              <label className={styles.label}>
                {t('form.originalPrice')}
              </label>
              <input
                type="number"
                name="originalPrice"
                value={formData.originalPrice || ''}
                onChange={handleChange}
                min="0"
                step="0.01"
                className={styles.input}
              />
            </div>
          </div>
          
          <div>
            <label className={styles.label}>
              {t('form.category')}
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className={styles.select}
            >
              <option value="Electronics" className={styles.option}>{t('common.electronics')}</option>
              <option value="Clothing" className={styles.option}>{t('common.clothing')}</option>
              <option value="Home" className={styles.option}>{t('common.home')}</option>
              <option value="Books" className={styles.option}>{t('common.books')}</option>
              <option value="Toys" className={styles.option}>{t('common.toys')}</option>
              <option value="Beauty" className={styles.option}>{t('common.beauty')}</option>
              <option value="Other" className={styles.option}>{t('common.other')}</option>
            </select>
          </div>
          
          <div>
            <label className={styles.label}>
              {t('form.imageUrl')}
            </label>
            <input
              type="url"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              required
              placeholder={t('common.placeholderImageUrl')}
              className={styles.input}
            />
          </div>
          
          <div>
            <label className={styles.label}>
              {t('form.amazonAffiliateLink')}
            </label>
            <input
              type="url"
              name="affiliateLink"
              value={formData.affiliateLink}
              onChange={handleChange}
              required
              placeholder={t('common.placeholderAffiliateLink')}
              className={styles.input}
            />
            <p className={styles.helpText}>
              {t('form.affiliateLinkHelp')}
            </p>
          </div>
          
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className={styles.submitButton}
            >
              {isLoading ? t('form.adding') : t('form.addProduct')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
} 