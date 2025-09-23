## 📈 Google Analytics 4 (GA4)

The app includes built-in GA4 instrumentation that respects user consent and tracks page views and key interactions.

### Setup

1. Create a GA4 property at Google Analytics and obtain your Measurement ID (format: `G-XXXXXXXXXX`).
2. Add the ID to your environment:

   ```env
   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   ```

3. Redeploy/restart the app. GA will only load when the variable is present.

### Privacy & Consent

- Default consent is set to denied for analytics and marketing until the user consents (GDPR-friendly).
- Our Consent Manager updates GA consent via `gtag('consent','update', ...)` when users change preferences.

### What is tracked

- Page views on route changes.
- Header interactions: navigation clicks, search submissions, and autocomplete suggestion clicks.
- Product grid: product card clicks (select item), affiliate link clicks.
- Product detail page: `view_item`, related product clicks, affiliate clicks.
- Filters: category/discount/sort selections, mobile filters open/close, section toggles.
- Product gallery: fullscreen open/close, next/prev, thumbnail clicks, zoom toggle.
- Theme changes: light/dark.

You can extend tracking via `src/lib/analytics.ts` helpers (`trackEvent`, `trackPageview`, etc.).

# Deal Whisperer - Amazon Deals & Discounts

A modern, accessible, and monetized Amazon deals website built with Next.js, TypeScript, and AWS services.

## 🌟 Features

### Core Features
- **Amazon Deal Discovery**: Curated selection of Amazon deals and discounts
- **Advanced Filtering**: Filter by category, discount percentage, price range
- **Search Functionality**: Full-text search across all products
- **Responsive Design**: Optimized for desktop, tablet, and mobile devices
- **Multi-language Support**: English, Hebrew, and Spanish
- **Dark/Light Mode**: Theme switching with system preference detection
- **Accessibility**: WCAG 2.1 AA compliant with screen reader support

### Monetization Features
- **Google AdSense Integration**: Multiple ad placements throughout the site
- **Affiliate Marketing**: Amazon affiliate links with tracking
- **Sponsored Content**: Dedicated sponsored deals section
- **Ad Performance Tracking**: Analytics and revenue monitoring
- **Responsive Ad Units**: Optimized for all device sizes

### Privacy & Compliance Features
- **Google-Certified CMP**: Consent Management Platform for GDPR compliance
- **Cookie Consent**: Granular consent options for analytics and marketing
- **EEA Detection**: Automatic detection of European Economic Area users
- **Consent Tracking**: Persistent user consent preferences
- **Google Analytics Integration**: Privacy-compliant analytics tracking

## 🚀 Quick Start

### Prerequisites
- Node.js 18+ 
- MongoDB database
- Google AdSense account (for monetization)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/deal-whisperer.git
   cd deal-whisperer
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Environment Setup**
   Create a `.env.local` file:
   ```env
   # Database
   MONGODB_URI=your_mongodb_connection_string
   
   # Advertisement Configuration
   NEXT_PUBLIC_SHOW_ADS=true  # Set to 'false' to hide all advertisements
   
   # Google AdSense (for monetization)
   NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX
   NEXT_PUBLIC_ADSENSE_HEADER_SLOT=1234567890
   NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT=1234567891
   NEXT_PUBLIC_ADSENSE_CONTENT_SLOT=1234567892
   NEXT_PUBLIC_ADSENSE_FOOTER_SLOT=1234567893
   NEXT_PUBLIC_ADSENSE_PRODUCT_SLOT=1234567894
   NEXT_PUBLIC_ADSENSE_CATEGORY_SLOT=1234567895

   # Google Analytics 4 (analytics)
   # IMPORTANT: Add your GA4 Measurement ID (format: G-XXXXXXXXXX)
   NEXT_PUBLIC_GA_MEASUREMENT_ID=G-XXXXXXXXXX
   
   # Amazon Affiliate (optional)
   AMAZON_AFFILIATE_TAG=your-affiliate-tag-20
   ```

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open your browser**
   Navigate to [http://localhost:3000](http://localhost:3000)

## 📊 Monetization Setup

### Google AdSense Integration

1. **Create AdSense Account**
   - Sign up at [Google AdSense](https://www.google.com/adsense)
   - Complete account verification
   - Wait for approval (usually 1-2 weeks)

2. **Configure Ad Units**
   - Create ad units for each placement:
     - Header banner (728x90)
     - Sidebar (300x250)
     - Content (responsive)
     - Footer (728x90)
     - Product pages (300x250)
     - Category pages (responsive)

3. **Add Ad Slots to Environment**
   ```env
   NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX
   NEXT_PUBLIC_ADSENSE_HEADER_SLOT=1234567890
   NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT=1234567891
   NEXT_PUBLIC_ADSENSE_CONTENT_SLOT=1234567892
   NEXT_PUBLIC_ADSENSE_FOOTER_SLOT=1234567893
   NEXT_PUBLIC_ADSENSE_PRODUCT_SLOT=1234567894
   NEXT_PUBLIC_ADSENSE_CATEGORY_SLOT=1234567895
   ```

4. **Configure ads.txt File**
   Update `public/ads.txt` with your actual Google AdSense publisher ID:
   ```
   google.com, pub-YOUR_ACTUAL_PUBLISHER_ID, DIRECT, f08c47fec0942fa0
   ```

### Amazon Affiliate Program

1. **Join Amazon Associates**
   - Sign up at [Amazon Associates](https://affiliate-program.amazon.com/)
   - Complete account setup
   - Get your affiliate tag

2. **Configure Affiliate Links**
   - Add your affiliate tag to environment variables
   - Links will automatically include your tag for commission tracking

### ads.txt File Setup

The `ads.txt` file is required by Google AdSense and other ad networks to verify authorized sellers of your ad inventory.

1. **Get Your Publisher ID**
   - Log into your Google AdSense account
   - Find your publisher ID (format: pub-1234567890123456)

2. **Update ads.txt**
   - Replace `pub-XXXXXXXXXXXXXXXX` in `public/ads.txt` with your actual publisher ID
   - The file should be accessible at `deal-whisperer.com/ads.txt`

3. **Verify Setup**
   - Visit `deal-whisperer.com/ads.txt` to ensure it's accessible
   - Google will automatically crawl this file within 24-48 hours

**Example ads.txt content:**
```
google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
```

## 📱 Responsive Design

The website is fully responsive and optimized for all device types:

### Mobile Optimizations
- **Touch-Friendly**: 44px minimum touch targets
- **iOS Zoom Prevention**: 16px font size for inputs
- **Mobile Menu**: Slide-in navigation with proper z-index (1001)
- **Responsive Typography**: Scalable font sizes across breakpoints

### Breakpoints
- **Extra Small**: 320px - 479px (Very small phones)
- **Small**: 480px - 639px (Small phones)
- **Medium**: 640px - 767px (Large phones/Small tablets)
- **Large**: 768px - 1023px (Tablets)
- **Extra Large**: 1024px+ (Desktop)

### Key Features
- **Mobile-First Design**: Progressive enhancement approach
- **Flexible Grid System**: Responsive layouts for all components
- **Touch Optimizations**: Enhanced mobile interaction
- **Performance**: Optimized for mobile networks
- **Internationalization**: Complete translation support (English, Hebrew, Spanish)

For detailed responsive design documentation, see [RESPONSIVE_DESIGN.md](docs/RESPONSIVE_DESIGN.md).

## 🍪 Consent Management Platform (CMP)

### Google-Certified CMP Implementation

This website includes a Google-certified Consent Management Platform that ensures GDPR compliance and helps avoid ad revenue loss.

#### Features

- **Automatic EEA Detection**: Detects users from European Economic Area, UK, and Switzerland
- **Granular Consent Options**: Separate controls for necessary, analytics, and marketing cookies
- **Google Analytics Integration**: Privacy-compliant analytics tracking
- **Persistent Preferences**: Remembers user consent choices
- **Multi-language Support**: Consent messages in English, Hebrew, and Spanish

#### Consent Variants

1. **2-Choice Banner** (Accept All + Manage Options)
   ```typescript
   <GoogleCMP variant="2-choices" showManageOptions={true} />
   ```

2. **3-Choice Banner** (Accept All + Necessary Only + Manage Options)
   ```typescript
   <GoogleCMP variant="3-choices" showManageOptions={true} />
   ```

#### Consent Categories

- **Necessary Cookies**: Essential for website functionality (always enabled)
- **Analytics Cookies**: Help understand user behavior and improve the site
- **Marketing Cookies**: Used for personalized advertising and tracking

#### Implementation

The CMP is automatically integrated into the main layout and will:

1. **Detect EEA Users**: Automatically show consent banner to European users
2. **Set Default Consent**: Initialize with denied consent for analytics and marketing
3. **Update Google Services**: Automatically configure Google Analytics and AdSense
4. **Track Consent Changes**: Log consent updates for compliance reporting

#### Customization

You can customize the CMP behavior:

```typescript
// Custom consent handler
const handleConsentChange = (preferences) => {
  console.log('User consent preferences:', preferences);
  // Custom logic here
};

<GoogleCMP 
  variant="3-choices" 
  showManageOptions={true}
  onConsentChange={handleConsentChange}
/>
```

### Privacy Compliance

- **GDPR Compliant**: Meets European privacy regulations
- **CCPA Ready**: Compatible with California privacy laws
- **Cookie Transparency**: Clear information about cookie usage
- **User Control**: Easy access to change consent preferences
- **Data Minimization**: Only collects necessary data

## 🏗️ Project Structure

```
src/
├── app/                    # Next.js App Router pages
│   ├── products/          # Product listing pages
│   ├── product/[slug]/    # Individual product pages
│   └── api/              # API routes
├── components/            # React components
│   ├── ads/              # Ad components
│   │   ├── AdSense.tsx   # Google AdSense integration
│   │   ├── AdManager.tsx # Ad placement management
│   │   └── AffiliateAd.tsx # Affiliate marketing ads
│   ├── consent/          # Consent management
│   │   ├── ConsentManager.tsx # Main consent component
│   │   ├── GoogleCMP.tsx # Google-certified CMP
│   │   └── ConsentBanner.tsx # Reusable consent banners
│   ├── products/         # Product-related components
│   └── ui/               # Reusable UI components
├── lib/                   # Utility libraries
│   ├── db/               # Database models and connection
│   ├── auth/             # Authentication utilities
│   └── utils/            # Helper functions
├── locales/              # Internationalization files
│   ├── en/               # English translations
│   ├── he/               # Hebrew translations
│   └── es/               # Spanish translations
└── types/                # TypeScript type definitions
    ├── ads.d.ts          # Ad system types
    └── consent.d.ts      # Consent management types
```

## 🎨 Ad System Architecture

### Ad Components

1. **AdSense Component** (`src/components/ads/AdSense.tsx`)
   - Handles Google AdSense integration
   - Lazy loading for performance
   - Error handling and fallbacks
   - Test mode for development

2. **Ad Manager** (`src/components/ads/AdManager.tsx`)
   - Manages ad placements across the site
   - Position-specific configurations
   - Environment-based ad display

3. **Affiliate Ads** (`src/components/ads/AffiliateAd.tsx`)
   - Custom affiliate marketing content
   - Product showcase with pricing
   - Sponsored content indicators

### Ad Placements

- **Header**: Banner ads at the top of pages
- **Sidebar**: Vertical ads in sidebar areas
- **Content**: In-content ads between products
- **Footer**: Banner ads at the bottom
- **Product Pages**: Related product ads
- **Category Pages**: Category-specific ads

### Performance Optimization

- **Lazy Loading**: Ads load only when visible
- **Intersection Observer**: Efficient viewport detection
- **Error Handling**: Graceful fallbacks for failed ads
- **Responsive Design**: Ads adapt to screen size
- **Accessibility**: Screen reader friendly

## 🌐 Internationalization

The site supports three languages with full ad system and consent management translation:

- **English** (`en`): Default language
- **Hebrew** (`he`): Right-to-left support
- **Spanish** (`es`): Latin American market

Ad-related and consent-related translations are included in all language files under the `ads` and `consent` namespaces.

## 🔧 Configuration

### Advertisement Control

You can globally enable or disable all advertisements on your website using the `NEXT_PUBLIC_SHOW_ADS` environment variable:

```env
# Show all advertisements (default)
NEXT_PUBLIC_SHOW_ADS=true

# Hide all advertisements
NEXT_PUBLIC_SHOW_ADS=false
```

**How it works:**
- When set to `false`, all ad components (Google AdSense, affiliate ads) will be hidden
- The Google AdSense script will not be loaded
- No ad-related network requests will be made
- Useful for:
  - Development/testing environments
  - Temporarily disabling ads
  - Creating ad-free versions of the site
  - A/B testing with and without ads

### Ad Testing Mode

Enable test mode to see ad placeholders without real ads:

```typescript
<AdSense adSlot="test-slot" testMode={true} />
```

### Custom Ad Targeting

Configure ad targeting based on user behavior:

```typescript
const adConfig = {
  targeting: {
    category: 'electronics',
    pageType: 'product',
    deviceType: 'mobile'
  }
};
```

### Performance Monitoring

Track ad performance with built-in analytics:

```typescript
interface AdPerformance {
  impressions: number;
  clicks: number;
  revenue: number;
  ctr: number;
  rpm: number;
}
```

### Consent Management

Configure consent behavior:

```typescript
// Custom consent configuration
const consentConfig = {
  variant: '3-choices', // or '2-choices'
  showManageOptions: true,
  onConsentChange: (preferences) => {
    // Handle consent changes
  }
};
```

## 📈 Revenue Optimization

### Best Practices

1. **Strategic Placement**
   - Header ads for maximum visibility
   - Sidebar ads for engagement
   - Content ads for context relevance

2. **User Experience**
   - Non-intrusive ad placement
   - Fast loading times
   - Mobile-optimized layouts

3. **Content Quality**
   - High-quality affiliate products
   - Relevant sponsored content
   - Clear disclosure of sponsored posts

4. **Performance Monitoring**
   - Regular CTR analysis
   - Revenue tracking
   - A/B testing of placements

5. **Privacy Compliance**
   - Proper consent management
   - GDPR compliance
   - Transparent data practices

### Revenue Streams

1. **Google AdSense**: Display advertising revenue
2. **Amazon Affiliates**: Commission on product sales
3. **Sponsored Content**: Direct brand partnerships
4. **Premium Features**: Future subscription options

## 🚀 Deployment

### Vercel Deployment

1. **Connect to Vercel**
   ```bash
   npm install -g vercel
   vercel login
   vercel
   ```

2. **Environment Variables**
   - Add all environment variables in Vercel dashboard
   - Ensure AdSense variables are set for production

3. **Domain Setup**
   - Connect custom domain
   - Configure SSL certificates
   - Set up redirects if needed

### Production Checklist

- [ ] Google AdSense account approved
- [ ] All ad slots configured
- [ ] Environment variables set
- [ ] ads.txt file configured with your publisher ID
- [ ] Performance monitoring enabled
- [ ] Analytics tracking configured
- [ ] Mobile responsiveness tested
- [ ] Accessibility compliance verified
- [ ] GDPR compliance implemented
- [ ] Consent management tested
- [ ] Privacy policy updated

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🆘 Support

For support and questions:
- Create an issue on GitHub
- Check the documentation
- Review the code comments

## 📊 Analytics & Monitoring

### Built-in Analytics
- Ad impression tracking
- Click-through rates
- Revenue monitoring
- Performance metrics
- Consent tracking
- Privacy compliance reporting

### Recommended Tools
- Google Analytics 4
- Google Search Console
- Vercel Analytics
- Custom performance monitoring
- Privacy compliance tools

---

**Last Code Review**: 2024-12-19

Built with ❤️ using Next.js, TypeScript, and modern web technologies.
