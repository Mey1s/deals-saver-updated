'use client';

import { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import Image from 'next/image';
import { FiChevronLeft, FiChevronRight, FiX, FiZoomIn } from 'react-icons/fi';
import styles from './ProductGallery.module.css';
import { trackEvent } from '@/lib/analytics';

interface ProductGalleryProps {
  images: string[];
  productTitle: string;
  discount?: number;
}

export default function ProductGallery({ images, productTitle, discount }: ProductGalleryProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomPosition, setZoomPosition] = useState({ x: 0, y: 0 });
  const [isMounted, setIsMounted] = useState(false);
  
  // Set isMounted to true when component mounts
  useEffect(() => {
    setIsMounted(true);
    return () => setIsMounted(false);
  }, []);
  
  // Fallback for empty images array
  const displayImages = images.length > 0 ? images : ['/placeholder-product.jpg'];
  
  // Handle keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (isFullscreen) {
        if (e.key === 'ArrowLeft') {
          navigatePrev();
        } else if (e.key === 'ArrowRight') {
          navigateNext();
        } else if (e.key === 'Escape') {
          setIsFullscreen(false);
          setIsZoomed(false);
        }
      }
    };
    
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isFullscreen, currentIndex]);
  
  // Prevent body scroll when in fullscreen
  useEffect(() => {
    if (isFullscreen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.body.style.overflow = '';
    };
  }, [isFullscreen]);
  
  const navigateNext = () => {
    setCurrentIndex((prev) => {
      const next = prev === displayImages.length - 1 ? 0 : prev + 1;
      try { trackEvent('gallery_navigate', { direction: 'next', index: next }); } catch {}
      return next;
    });
    setIsZoomed(false);
  };
  
  const navigatePrev = () => {
    setCurrentIndex((prev) => {
      const next = prev === 0 ? displayImages.length - 1 : prev - 1;
      try { trackEvent('gallery_navigate', { direction: 'prev', index: next }); } catch {}
      return next;
    });
    setIsZoomed(false);
  };
  
  const handleThumbnailClick = (index: number) => {
    setCurrentIndex(index);
    setIsZoomed(false);
    try { trackEvent('gallery_thumbnail_click', { index }); } catch {}
  };
  
  const toggleFullscreen = () => {
    setIsFullscreen((prev) => {
      const next = !prev;
      try { trackEvent('gallery_fullscreen', { action: next ? 'open' : 'close', index: currentIndex }); } catch {}
      return next;
    });
    setIsZoomed(false);
  };
  
  const handleZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    if (isFullscreen) {
      if (!isZoomed) {
        setIsZoomed(true);
      } else {
        // Update zoom position based on mouse location
        const rect = e.currentTarget.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setZoomPosition({ x, y });
      }
    }
  };
  
  const toggleZoom = () => {
    if (isFullscreen) {
      setIsZoomed((prev) => {
        const next = !prev;
        try { trackEvent('gallery_zoom', { state: next ? 'on' : 'off', index: currentIndex }); } catch {}
        return next;
      });
    } else {
      setIsFullscreen(true);
      setIsZoomed(true);
      try { trackEvent('gallery_fullscreen', { action: 'open', index: currentIndex }); } catch {}
      try { trackEvent('gallery_zoom', { state: 'on', index: currentIndex }); } catch {}
    }
  };
  
  // Render fullscreen modal with createPortal to avoid z-index issues
  const renderFullscreenModal = () => {
    if (!isFullscreen || !isMounted) return null;
    
    return createPortal(
      <div className={styles.fullscreenOverlay}>
        <button 
          className={styles.closeButton}
          onClick={() => {
            setIsFullscreen(false);
            setIsZoomed(false);
            try { trackEvent('gallery_fullscreen', { action: 'close', index: currentIndex }); } catch {}
          }}
          aria-label="Close fullscreen"
        >
          <FiX />
        </button>
        
        <div 
          className={`${styles.fullscreenImageContainer} ${isZoomed ? styles.zoomed : ''}`}
          onClick={toggleZoom}
          onMouseMove={isZoomed ? handleZoom : undefined}
        >
          <div 
            className={styles.fullscreenImageWrapper}
            style={
              isZoomed 
                ? { 
                    transform: 'scale(2.5)', 
                    transformOrigin: `${zoomPosition.x}% ${zoomPosition.y}%` 
                  } 
                : undefined
            }
          >
            <Image
              src={displayImages[currentIndex]}
              alt={`${productTitle} - fullscreen image ${currentIndex + 1}`}
              width={1200}
              height={1200}
              className={styles.fullscreenImage}
              priority={true}
            />
          </div>
        </div>
        
        {displayImages.length > 1 && (
          <>
            <button 
              className={`${styles.fullscreenNavButton} ${styles.fullscreenPrevButton}`}
              onClick={navigatePrev}
              aria-label="Previous image"
            >
              <FiChevronLeft />
            </button>
            <button 
              className={`${styles.fullscreenNavButton} ${styles.fullscreenNextButton}`}
              onClick={navigateNext}
              aria-label="Next image"
            >
              <FiChevronRight />
            </button>
            
            {/* Fullscreen thumbnails */}
            <div className={styles.fullscreenThumbnails}>
              {displayImages.map((image, index) => (
                <div 
                  key={index} 
                  className={`${styles.fullscreenThumbnailWrapper} ${index === currentIndex ? styles.activeThumbnail : ''}`}
                  onClick={() => handleThumbnailClick(index)}
                >
                  <Image
                    src={image}
                    alt={`${productTitle} - thumbnail ${index + 1}`}
                    width={80}
                    height={80}
                    className={styles.fullscreenThumbnailImage}
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </>
        )}
      </div>,
      document.body
    );
  };
  
  return (
    <div className={styles.galleryContainer}>
      {/* Main Image Container */}
      <div 
        className={styles.mainImageContainer}
        onClick={toggleFullscreen}
      >
        <div className={styles.imageWrapper}>
          <Image
            src={displayImages[currentIndex]}
            alt={`${productTitle} - image ${currentIndex + 1}`}
            width={600}
            height={600}
            className={styles.mainImage}
            priority={true}
          />
          
          {/* Zoom button */}
          <button 
            className={styles.zoomButton}
            onClick={(e) => {
              e.stopPropagation();
              toggleZoom();
            }}
            aria-label="Zoom image"
          >
            <FiZoomIn />
          </button>
          
          {/* Navigation buttons */}
          {displayImages.length > 1 && (
            <>
              <button 
                className={`${styles.navButton} ${styles.prevButton}`}
                onClick={(e) => {
                  e.stopPropagation();
                  navigatePrev();
                }}
                aria-label="Previous image"
              >
                <FiChevronLeft />
              </button>
              <button 
                className={`${styles.navButton} ${styles.nextButton}`}
                onClick={(e) => {
                  e.stopPropagation();
                  navigateNext();
                }}
                aria-label="Next image"
              >
                <FiChevronRight />
              </button>
            </>
          )}
          
          {/* Discount tag */}
          {discount && discount > 0 && (
            <div className={styles.discountTag}>
              -{discount}%
            </div>
          )}
        </div>
        
        {/* Image counter badge */}
        {displayImages.length > 1 && (
          <div className={styles.imageCounter}>
            {currentIndex + 1} / {displayImages.length}
          </div>
        )}
      </div>
      
      {/* Thumbnails */}
      {displayImages.length > 1 && (
        <div className={styles.thumbnailContainer}>
          {displayImages.map((image, index) => (
            <div 
              key={index} 
              className={`${styles.thumbnailWrapper} ${index === currentIndex ? styles.activeThumbnail : ''}`}
              onClick={() => handleThumbnailClick(index)}
            >
              <Image
                src={image}
                alt={`${productTitle} - thumbnail ${index + 1}`}
                width={64}
                height={64}
                className={styles.thumbnailImage}
                loading="lazy"
              />
            </div>
          ))}
        </div>
      )}
      
      {/* Render fullscreen modal using portal */}
      {renderFullscreenModal()}
    </div>
  );
} 