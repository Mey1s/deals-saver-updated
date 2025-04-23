'use client';

import { useTranslation } from 'react-i18next';
import AmazonProductForm from '@/components/AmazonProductForm';

export default function AddProductPage() {
  const { t } = useTranslation('common');
  
  return (
    <div className="container mx-auto px-4 py-8 text-gray-900 dark:text-white">
      <h1 className="text-2xl font-bold mb-6 text-gray-900 dark:text-white">
        {t('form.addAmazonProduct')}
      </h1>
      
      <div className="max-w-2xl mx-auto">
        <AmazonProductForm />
      </div>
      
      <div className="mt-8 max-w-2xl mx-auto bg-white dark:bg-gray-800 p-6 rounded-lg shadow-md">
        <h2 className="text-xl font-bold mb-4 text-gray-900 dark:text-white">
          {t('form.siteStripeInstructions')}
        </h2>
        
        <div className="text-gray-800 dark:text-white">
          <p className="mb-4">
            {t('form.siteStripeIntro')}
          </p>
          
          <ol className="list-decimal list-inside space-y-4 ml-4">
            <li className="text-gray-800 dark:text-white">
              <strong className="text-gray-900 dark:text-white font-medium">{t('form.step1Title')}</strong>{' '}
              <span className="text-gray-700 dark:text-gray-300">{t('form.step1Description')}</span>
            </li>
            <li className="text-gray-800 dark:text-white">
              <strong className="text-gray-900 dark:text-white font-medium">{t('form.step2Title')}</strong>{' '}
              <span className="text-gray-700 dark:text-gray-300">{t('form.step2Description')}</span>
            </li>
            <li className="text-gray-800 dark:text-white">
              <strong className="text-gray-900 dark:text-white font-medium">{t('form.step3Title')}</strong>{' '}
              <span className="text-gray-700 dark:text-gray-300">{t('form.step3Description')}</span>
            </li>
            <li className="text-gray-800 dark:text-white">
              <strong className="text-gray-900 dark:text-white font-medium">{t('form.step4Title')}</strong>{' '}
              <span className="text-gray-700 dark:text-gray-300">{t('form.step4Description')}</span>
            </li>
            <li className="text-gray-800 dark:text-white">
              <strong className="text-gray-900 dark:text-white font-medium">{t('form.step5Title')}</strong>{' '}
              <span className="text-gray-700 dark:text-gray-300">{t('form.step5Description')}</span>
            </li>
            <li className="text-gray-800 dark:text-white">
              <strong className="text-gray-900 dark:text-white font-medium">{t('form.step6Title')}</strong>{' '}
              <span className="text-gray-700 dark:text-gray-300">{t('form.step6Description')}</span>
            </li>
          </ol>
          
          <div className="mt-6 p-4 bg-blue-100 dark:bg-blue-800 rounded-md">
            <p className="text-sm text-blue-800 dark:text-blue-100">
              <strong className="font-medium text-blue-900 dark:text-white">{t('form.noteLabel')}</strong> {t('form.siteStripeNote')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
} 