'use client';

import { useState, useEffect } from 'react';
import { useTranslation } from 'next-i18next';
import { nanoid } from 'nanoid';
import { useTheme } from '@/components/ThemeProvider';
import styles from './AmazonProductForm.module.css';
import { CATEGORIES, CATEGORY_NAMES } from '@/constants/categories';
import { formatAffiliateLink } from '@/lib/utils';
import CategoryIcon from '@/components/icons/CategoryIcon';
import CustomSelect from '@/components/ui/CustomSelect';

interface ProductFormData {
  title: string;
  description: string;
  price: number;
  originalPrice: number;
  category: string;
  imageUrls: string[];
  videoUrls: string[];
  affiliateLink: string;
}

export default function AmazonProductForm() {
  const { t } = useTranslation('common');
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const [formData, setFormData] = useState<ProductFormData>({
    title: '',
    description: '',
    price: 0,
    originalPrice: 0,
    category: CATEGORIES[0].name,
    imageUrls: [''],
    videoUrls: [''],
    affiliateLink: '',
  });

  // Set mounted state after component mounts to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: name === 'price' || name === 'originalPrice' ? parseFloat(value) || 0 : value
    }));
  };

  // Handle change to affiliate link
  const handleAffiliateLinkChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      affiliateLink: value
    }));
  };

  // Handle changes to image URLs
  const handleImageUrlChange = (index: number, value: string) => {
    const updatedImages = [...formData.imageUrls];
    updatedImages[index] = value;
    setFormData(prev => ({
      ...prev,
      imageUrls: updatedImages
    }));
  };

  // Add new image URL field
  const addImageUrl = () => {
    setFormData(prev => ({
      ...prev,
      imageUrls: [...prev.imageUrls, '']
    }));
  };

  // Remove image URL field
  const removeImageUrl = (index: number) => {
    const updatedImages = [...formData.imageUrls];
    updatedImages.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      imageUrls: updatedImages.length ? updatedImages : ['']
    }));
  };

  // Handle changes to video URLs
  const handleVideoUrlChange = (index: number, value: string) => {
    const updatedVideos = [...formData.videoUrls];
    updatedVideos[index] = value;
    setFormData(prev => ({
      ...prev,
      videoUrls: updatedVideos
    }));
  };

  // Add new video URL field
  const addVideoUrl = () => {
    setFormData(prev => ({
      ...prev,
      videoUrls: [...prev.videoUrls, '']
    }));
  };

  // Remove video URL field
  const removeVideoUrl = (index: number) => {
    const updatedVideos = [...formData.videoUrls];
    updatedVideos.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      videoUrls: updatedVideos.length ? updatedVideos : ['']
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
      // Format the affiliate link to ensure it's valid
      const formattedLink = formatAffiliateLink(formData.affiliateLink.trim());
      
      // Make sure we have a valid link
      if (!formattedLink) {
        throw new Error(t('form.validAffiliateLink') || 'Please provide a valid affiliate link');
      }
      
      // Filter out empty video URLs
      const videoUrls = formData.videoUrls.filter(url => url.trim() !== '');
      
      // Filter out empty image URLs
      const imageUrls = formData.imageUrls.filter(url => url.trim() !== '');
      
      // Make sure we have at least one image
      if (imageUrls.length === 0) {
        throw new Error(t('form.validImageUrl') || 'Please provide at least one image URL');
      }
      
      // Extract ASIN from the link and calculate discount
      const asin = extractAsin(formattedLink);
      const discount = calculateDiscount(formData.price, formData.originalPrice);
      
      const productData = {
        asin,
        title: formData.title,
        description: formData.description,
        price: formData.price,
        originalPrice: formData.originalPrice,
        discount,
        category: formData.category,
        imageUrls,
        videoUrls,
        affiliateLink: formattedLink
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
          category: CATEGORIES[0].name,
          imageUrls: [''],
          videoUrls: [''],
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

  // Prevent hydration mismatch
  if (!mounted) {
    return null;
  }

  // Check if dark mode is active
  const isDark = theme === 'dark';

  // Theme-specific inline styles with !important for higher specificity
  const formContainerStyle = {
    backgroundColor: isDark ? '#2d3748' : '#ffffff',
    color: isDark ? '#ffffff' : '#1a202c'
  };
  
  const formTitleStyle = {
    color: isDark ? '#ffffff' : '#1a202c'
  };
  
  const labelStyle = {
    color: isDark ? '#ffffff' : '#2d3748'
  };
  
  const inputStyle = {
    backgroundColor: isDark ? '#4a5568' : '#ffffff',
    borderColor: isDark ? '#4a5568' : '#e2e8f0',
    color: isDark ? '#ffffff' : '#1a202c'
  };
  
  const helpTextStyle = {
    color: isDark ? '#cbd5e0' : '#4a5568'
  };

  return (
    <div 
      className={`${styles.formContainer} ${isDark ? styles.darkFormContainer : styles.lightFormContainer}`}
      style={formContainerStyle}
      data-theme={theme}
    >
      <h2 
        className={`${styles.formTitle} ${isDark ? styles.darkFormTitle : styles.lightFormTitle}`}
        style={formTitleStyle}
      >
        {t('form.addAmazonProduct')}
      </h2>
      
      {message.text && (
        <div className={`${styles.message} ${
          message.type === 'success' 
            ? `${styles.successMessage} ${isDark ? styles.darkSuccessMessage : styles.lightSuccessMessage}` 
            : `${styles.errorMessage} ${isDark ? styles.darkErrorMessage : styles.lightErrorMessage}`
        }`}
        style={{
          backgroundColor: message.type === 'success' 
            ? (isDark ? '#38a169' : '#f0fff4')
            : (isDark ? '#e53e3e' : '#fff5f5'),
          color: message.type === 'success'
            ? (isDark ? '#ffffff' : '#22543d')
            : (isDark ? '#ffffff' : '#c53030')
        }}
        >
          {message.text}
        </div>
      )}
      
      <form 
        onSubmit={handleSubmit} 
        className={`${styles.form} ${isDark ? styles.darkForm : styles.lightForm}`}
        style={{ color: isDark ? '#ffffff' : '#1a202c' }}
      >
        <div className={styles.formGrid}>
          <div>
            <label 
              className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
              style={labelStyle}
            >
              {t('form.productTitle')}
            </label>
            <input
              type="text"
              name="title"
              value={formData.title}
              onChange={handleChange}
              required
              className={`${styles.input} ${isDark ? styles.darkInput : styles.lightInput}`}
              style={inputStyle}
            />
          </div>
          
          <div>
            <label 
              className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
              style={labelStyle}
            >
              {t('form.productDescription')}
            </label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              required
              rows={3}
              className={`${styles.textarea} ${isDark ? styles.darkTextarea : styles.lightTextarea}`}
              style={inputStyle}
            />
          </div>
          
          <div className={styles.priceGrid}>
            <div>
              <label 
                className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
                style={labelStyle}
              >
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
                className={`${styles.input} ${isDark ? styles.darkInput : styles.lightInput}`}
                style={inputStyle}
              />
            </div>
            
            <div>
              <label 
                className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
                style={labelStyle}
              >
                {t('form.originalPrice')}
              </label>
              <input
                type="number"
                name="originalPrice"
                value={formData.originalPrice || ''}
                onChange={handleChange}
                min="0"
                step="0.01"
                className={`${styles.input} ${isDark ? styles.darkInput : styles.lightInput}`}
                style={inputStyle}
              />
            </div>
          </div>
          
          <div>
            <label 
              className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
              style={labelStyle}
            >
              {t('form.category')}
            </label>
            <CustomSelect
              options={CATEGORIES.map(cat => ({
                value: cat.name,
                label: t(`common.${cat.name.toLowerCase()}`, cat.name),
                iconComponent: <CategoryIcon iconName={cat.icon || 'TagIcon'} className={styles.categoryIcon} />
              }))}
              value={formData.category}
              onChange={(value) => setFormData(prev => ({ ...prev, category: value }))}
              isDark={isDark}
              className={`${styles.select} ${isDark ? styles.darkSelect : styles.lightSelect}`}
              style={inputStyle}
            />
          </div>
          
          <div>
            <label 
              className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
              style={labelStyle}
            >
              {t('form.imageUrls')}
            </label>
            
            {formData.imageUrls.map((url, index) => (
              <div key={index} className={styles.affiliateLinkContainer}>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => handleImageUrlChange(index, e.target.value)}
                  required={index === 0}
                  placeholder={t('common.placeholderImageUrl') || "https://example.com/image.jpg"}
                  className={`${styles.input} ${isDark ? styles.darkInput : styles.lightInput}`}
                  style={inputStyle}
                />
                <div className={styles.affiliateLinkButtons}>
                  {index === formData.imageUrls.length - 1 && (
                    <button 
                      type="button" 
                      onClick={addImageUrl}
                      className={styles.addLinkButton}
                    >
                      +
                    </button>
                  )}
                  {formData.imageUrls.length > 1 && (
                    <button 
                      type="button" 
                      onClick={() => removeImageUrl(index)}
                      className={styles.removeLinkButton}
                    >
                      -
                    </button>
                  )}
                </div>
              </div>
            ))}
            
            <p 
              className={`${styles.helpText} ${isDark ? styles.darkHelpText : styles.lightHelpText}`}
              style={helpTextStyle}
            >
              {t('form.imageUrlHelp') || "Add image URLs for the product (at least one is required)"}
            </p>
          </div>
          
          <div>
            <label 
              className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
              style={labelStyle}
            >
              {t('form.videoUrls')}
            </label>
            
            {formData.videoUrls.map((url, index) => (
              <div key={index} className={styles.affiliateLinkContainer}>
                <input
                  type="url"
                  value={url}
                  onChange={(e) => handleVideoUrlChange(index, e.target.value)}
                  placeholder={t('common.placeholderVideoUrl') || "https://example.com/video.mp4"}
                  className={`${styles.input} ${isDark ? styles.darkInput : styles.lightInput}`}
                  style={inputStyle}
                />
                <div className={styles.affiliateLinkButtons}>
                  {index === formData.videoUrls.length - 1 && (
                    <button 
                      type="button" 
                      onClick={addVideoUrl}
                      className={styles.addLinkButton}
                    >
                      +
                    </button>
                  )}
                  {formData.videoUrls.length > 1 && (
                    <button 
                      type="button" 
                      onClick={() => removeVideoUrl(index)}
                      className={styles.removeLinkButton}
                    >
                      -
                    </button>
                  )}
                </div>
              </div>
            ))}
            
            <p 
              className={`${styles.helpText} ${isDark ? styles.darkHelpText : styles.lightHelpText}`}
              style={helpTextStyle}
            >
              {t('form.videoUrlHelp') || "Optional: Add video URLs for product demonstrations"}
            </p>
          </div>
          
          <div>
            <label 
              className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
              style={labelStyle}
            >
              {t('form.amazonAffiliateLink')}
            </label>
            
            <input
              type="url"
              value={formData.affiliateLink}
              onChange={(e) => handleAffiliateLinkChange(e.target.value)}
              required
              placeholder={t('common.placeholderAffiliateLink')}
              className={`${styles.input} ${isDark ? styles.darkInput : styles.lightInput}`}
              style={inputStyle}
            />
            
            <p 
              className={`${styles.helpText} ${isDark ? styles.darkHelpText : styles.lightHelpText}`}
              style={helpTextStyle}
            >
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