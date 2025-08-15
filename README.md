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
   
   # Google AdSense (for monetization)
   NEXT_PUBLIC_ADSENSE_CLIENT_ID=ca-pub-XXXXXXXXXXXXXXXX
   NEXT_PUBLIC_ADSENSE_HEADER_SLOT=1234567890
   NEXT_PUBLIC_ADSENSE_SIDEBAR_SLOT=1234567891
   NEXT_PUBLIC_ADSENSE_CONTENT_SLOT=1234567892
   NEXT_PUBLIC_ADSENSE_FOOTER_SLOT=1234567893
   NEXT_PUBLIC_ADSENSE_PRODUCT_SLOT=1234567894
   NEXT_PUBLIC_ADSENSE_CATEGORY_SLOT=1234567895
   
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

### Amazon Affiliate Program

1. **Join Amazon Associates**
   - Sign up at [Amazon Associates](https://affiliate-program.amazon.com/)
   - Complete account setup
   - Get your affiliate tag

2. **Configure Affiliate Links**
   - Add your affiliate tag to environment variables
   - Links will automatically include your tag for commission tracking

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

The site supports three languages with full ad system translation:

- **English** (`en`): Default language
- **Hebrew** (`he`): Right-to-left support
- **Spanish** (`es`): Latin American market

Ad-related translations are included in all language files under the `ads` namespace.

## 🔧 Configuration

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
- [ ] Performance monitoring enabled
- [ ] Analytics tracking configured
- [ ] Mobile responsiveness tested
- [ ] Accessibility compliance verified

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

### Recommended Tools
- Google Analytics 4
- Google Search Console
- Vercel Analytics
- Custom performance monitoring

---

**Last Code Review**: 2024-12-19

Built with ❤️ using Next.js, TypeScript, and modern web technologies.
