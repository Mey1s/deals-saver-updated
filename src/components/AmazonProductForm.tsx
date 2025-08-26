'use client';

import { useState, useEffect, useId } from 'react';
import { useTranslation } from 'react-i18next';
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

interface AmazonProductFormProps {
  onFormChange?: () => void;
  onFormSubmitSuccess?: () => void;
}

export default function AmazonProductForm({ onFormChange, onFormSubmitSuccess }: AmazonProductFormProps) {
  const { t } = useTranslation('common');
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState({ type: '', text: '' });
  const reactId = useId();
  const titleId = `product-title-${reactId}`;
  const descriptionId = `product-description-${reactId}`;
  const priceId = `product-price-${reactId}`;
  const originalPriceId = `product-original-price-${reactId}`;
  const categoryId = `product-category-${reactId}`;
  const categoryLabelId = `product-category-label-${reactId}`;
  const imageHelpId = `product-image-help-${reactId}`;
  const videoHelpId = `product-video-help-${reactId}`;
  const affiliateId = `product-affiliate-${reactId}`;
  const affiliateHelpId = `product-affiliate-help-${reactId}`;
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
    onFormChange?.();
  };

  // Handle change to affiliate link
  const handleAffiliateLinkChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      affiliateLink: value
    }));
    onFormChange?.();
  };

  // Handle changes to image URLs
  const handleImageUrlChange = (index: number, value: string) => {
    const updatedImages = [...formData.imageUrls];
    updatedImages[index] = value;
    setFormData(prev => ({
      ...prev,
      imageUrls: updatedImages
    }));
    onFormChange?.();
  };

  // Add new image URL field
  const addImageUrl = () => {
    setFormData(prev => ({
      ...prev,
      imageUrls: [...prev.imageUrls, '']
    }));
    onFormChange?.();
  };

  // Remove image URL field
  const removeImageUrl = (index: number) => {
    const updatedImages = [...formData.imageUrls];
    updatedImages.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      imageUrls: updatedImages.length ? updatedImages : ['']
    }));
    onFormChange?.();
  };

  // Handle changes to video URLs
  const handleVideoUrlChange = (index: number, value: string) => {
    const updatedVideos = [...formData.videoUrls];
    updatedVideos[index] = value;
    setFormData(prev => ({
      ...prev,
      videoUrls: updatedVideos
    }));
    onFormChange?.();
  };

  // Add new video URL field
  const addVideoUrl = () => {
    setFormData(prev => ({
      ...prev,
      videoUrls: [...prev.videoUrls, '']
    }));
    onFormChange?.();
  };

  // Remove video URL field
  const removeVideoUrl = (index: number) => {
    const updatedVideos = [...formData.videoUrls];
    updatedVideos.splice(index, 1);
    setFormData(prev => ({
      ...prev,
      videoUrls: updatedVideos.length ? updatedVideos : ['']
    }));
    onFormChange?.();
  };

  const extractAsin = (url: string): string | null => {
    const upperUrl = url.toUpperCase();
    // Common Amazon URL patterns
    const patterns = [
      /\/DP\/([A-Z0-9]{10})(?:[\/?#]|$)/, // /dp/ASIN
      /\/GP\/PRODUCT\/([A-Z0-9]{10})(?:[\/?#]|$)/, // /gp/product/ASIN
      /\/PRODUCT\/([A-Z0-9]{10})(?:[\/?#]|$)/, // /product/ASIN
      /[?&#]ASIN=([A-Z0-9]{10})(?:[&#]|$)/, // ?asin=ASIN
      /\b([A-Z0-9]{10})\b/, // last resort: any standalone 10-char token
    ];
    for (const pattern of patterns) {
      const m = upperUrl.match(pattern);
      if (m && m[1]) return m[1];
    }
    return null;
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
        throw new Error(t('common.form.validAffiliateLink') || 'Please provide a valid affiliate link');
      }
      
      // Filter out empty video URLs
      const videoUrls = formData.videoUrls.filter(url => url.trim() !== '');
      
      // Filter out empty image URLs
      const imageUrls = formData.imageUrls.filter(url => url.trim() !== '');
      
      // Make sure we have at least one image
      if (imageUrls.length === 0) {
        throw new Error(t('common.form.validImageUrl') || 'Please provide at least one image URL');
      }
      
      // Extract ASIN from the link and calculate discount
      const asin = extractAsin(formattedLink);
      if (!asin) {
        throw new Error(t('common.form.validAffiliateLink') || 'Please provide a valid affiliate link');
      }
      const discount = calculateDiscount(formData.price, formData.originalPrice);
      
      const productData = {
        asin, // optional; server will derive from affiliateLink if missing/invalid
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
        setMessage({ type: 'success', text: t('common.form.productAddedSuccess') || 'Product added successfully!' });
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
        // Notify parent that form was successfully submitted
        onFormSubmitSuccess?.();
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

  // Remove hydration prevention that was causing empty page
  // if (!mounted) {
  //   return null;
  // }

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
        {t('common.form.addAmazonProduct')}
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
              htmlFor={titleId}
            >
              {t('common.form.productTitle')}
            </label>
            <input
              id={titleId}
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
              htmlFor={descriptionId}
            >
              {t('common.form.productDescription')}
            </label>
            <textarea
              id={descriptionId}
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
                htmlFor={priceId}
              >
                {t('common.form.currentPrice')}
              </label>
              <input
                id={priceId}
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
                htmlFor={originalPriceId}
              >
                {t('common.form.originalPrice')}
              </label>
              <input
                id={originalPriceId}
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
              id={categoryLabelId}
              htmlFor={categoryId}
            >
              {t('common.form.category')}
            </label>
            <CustomSelect
              options={CATEGORIES.map(cat => ({
                value: cat.name,
                label: t(`common.${cat.name.toLowerCase()}`, cat.name),
                iconComponent: <CategoryIcon iconName={cat.icon || 'TagIcon'} className={styles.categoryIcon} />
              }))}
              value={formData.category}
              onChange={(value) => {
                setFormData(prev => ({ ...prev, category: value }));
                onFormChange?.();
              }}
              isDark={isDark}
              className={`${styles.select} ${isDark ? styles.darkSelect : styles.lightSelect}`}
              style={inputStyle}
              id={categoryId}
              ariaLabelledBy={categoryLabelId}
            />
          </div>
          
          <div>
            <label 
              className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
              style={labelStyle}
              id={`image-urls-label-${reactId}`}
            >
              {t('common.form.imageUrls')}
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
                  aria-label={`${t('common.form.imageUrl')} ${index + 1}`}
                  aria-describedby={imageHelpId}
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
              id={imageHelpId}
            >
              {t('common.form.imageUrlHelp') || "Add image URLs for the product (at least one is required)"}
            </p>
          </div>
          
          <div>
            <label 
              className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
              style={labelStyle}
              id={`video-urls-label-${reactId}`}
            >
              {t('common.form.videoUrls')}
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
                  aria-label={`${t('common.form.videoUrls')} ${index + 1}`}
                  aria-describedby={videoHelpId}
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
              id={videoHelpId}
            >
              {t('common.form.videoUrlHelp') || "Optional: Add video URLs for product demonstrations"}
            </p>
          </div>
          
          <div>
            <label 
              className={`${styles.label} ${isDark ? styles.darkLabel : styles.lightLabel}`}
              style={labelStyle}
              htmlFor={affiliateId}
            >
              {t('common.form.amazonAffiliateLink')}
            </label>
            
            <input
              id={affiliateId}
              type="url"
              value={formData.affiliateLink}
              onChange={(e) => handleAffiliateLinkChange(e.target.value)}
              required
              placeholder={t('common.placeholderAffiliateLink')}
              className={`${styles.input} ${isDark ? styles.darkInput : styles.lightInput}`}
              style={inputStyle}
              aria-describedby={affiliateHelpId}
            />
            
            <p 
              className={`${styles.helpText} ${isDark ? styles.darkHelpText : styles.lightHelpText}`}
              style={helpTextStyle}
              id={affiliateHelpId}
            >
              {t('common.form.affiliateLinkHelp')}
            </p>
          </div>
          
          <div>
            <button
              type="submit"
              disabled={isLoading}
              className={styles.submitButton}
            >
              {isLoading ? t('common.form.adding') : t('common.form.addProduct')}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}