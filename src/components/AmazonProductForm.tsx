'use client';

import { useState } from 'react';
import { useTranslation } from 'next-i18next';
import { nanoid } from 'nanoid';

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
    <div className="bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md text-gray-900 dark:text-white">
      <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
        {t('form.addAmazonProduct')}
      </h2>
      
      {message.text && (
        <div className={`p-4 mb-4 rounded font-medium ${
          message.type === 'success' ? 'bg-green-100 text-green-800 dark:bg-green-600 dark:text-white' : 
          'bg-red-100 text-red-800 dark:bg-red-600 dark:text-white'
        }`}>
          {message.text}
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="text-gray-900 dark:text-white">
        <div className="grid grid-cols-1 gap-6 mt-4">
          <div>
            <label className="block text-sm font-medium text-gray-800 dark:text-white">
              {t('form.productTitle')}
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-800 dark:text-white">
              {t('form.productDescription')}
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={3}
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-white"
            />
          </div>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-gray-800 dark:text-white">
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
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-white"
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-gray-800 dark:text-white">
                {t('form.originalPrice')}
              </label>
              <input
                type="number"
                name="originalPrice"
                value={formData.originalPrice || ''}
                onChange={handleChange}
                min="0"
                step="0.01"
                className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-white"
              />
            </div>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-800 dark:text-white">
              {t('form.category')}
            </label>
            <select
              name="category"
              value={formData.category}
              onChange={handleChange}
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary text-gray-900 dark:text-white"
            >
              <option value="Electronics" className="text-gray-900 dark:text-white bg-white dark:bg-gray-700">{t('common.electronics')}</option>
              <option value="Clothing" className="text-gray-900 dark:text-white bg-white dark:bg-gray-700">{t('common.clothing')}</option>
              <option value="Home" className="text-gray-900 dark:text-white bg-white dark:bg-gray-700">{t('common.home')}</option>
              <option value="Books" className="text-gray-900 dark:text-white bg-white dark:bg-gray-700">{t('common.books')}</option>
              <option value="Toys" className="text-gray-900 dark:text-white bg-white dark:bg-gray-700">{t('common.toys')}</option>
              <option value="Beauty" className="text-gray-900 dark:text-white bg-white dark:bg-gray-700">{t('common.beauty')}</option>
              <option value="Other" className="text-gray-900 dark:text-white bg-white dark:bg-gray-700">{t('common.other')}</option>
            </select>
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-800 dark:text-white">
              {t('form.imageUrl')}
            </label>
            <input
              type="url"
              name="imageUrl"
              value={formData.imageUrl}
              onChange={handleChange}
              required
              placeholder={t('common.placeholderImageUrl')}
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-white"
            />
          </div>
          
          <div>
            <label className="block text-sm font-medium text-gray-800 dark:text-white">
              {t('form.amazonAffiliateLink')}
            </label>
            <input
              type="url"
              name="affiliateLink"
              value={formData.affiliateLink}
              onChange={handleChange}
              required
              placeholder={t('common.placeholderAffiliateLink')}
              className="mt-1 block w-full px-3 py-2 bg-white dark:bg-gray-700 border border-gray-300 dark:border-gray-600 rounded-md shadow-sm focus:outline-none focus:ring-primary focus:border-primary text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-white"
            />
            <p className="mt-1 text-xs text-gray-700 dark:text-white">
              {t('form.affiliateLinkHelp')}
            </p>
          </div>
          
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className="w-full inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-primary hover:bg-primary-dark focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? t('form.adding') : t('form.addProduct')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
} 