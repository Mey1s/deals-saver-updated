# Deal Whisperer

Deal Whisperer is a responsive e-commerce platform designed to display affiliate products from Amazon, with plans to expand support to additional platforms in the future.

## Features

- 🛍️ Display Amazon product deals with discounts
- 🔍 Search, filter, and sort products
- 🌙 Enhanced light/dark mode with themed logos
- 🌐 Internationalization (English, Hebrew and Spanish)
- 📱 Fully responsive design
- 🔗 URL shortener for affiliate links
- 📊 Track affiliate link clicks

## Technology Stack

- **Frontend**: NextJS with TypeScript
- **Database**: MongoDB
- **Styling**: Pure CSS with CSS Modules
- **Internationalization**: next-i18next
- **Additional Libraries**:
  - nanoid for generating unique short codes
  - Mongoose for MongoDB schema management
  - Axios for API requests
  - next-themes for light/dark mode management
  - class-variance-authority and clsx for type-safe UI components

## Getting Started

### Prerequisites

- Node.js 18.x or higher
- MongoDB (local instance or MongoDB Atlas)
- Amazon Associates account

### Environment Setup

1. Clone the repository:
   ```
   git clone https://github.com/yourusername/deal-whisperer.git
   cd deal-whisperer
   ```

2. Install dependencies:
   ```
   npm install
   ```

3. Create a `.env.local` file in the root directory with the following variables:
   ```
   # MongoDB
   MONGODB_URI=mongodb://localhost:27017/deals
   
   # Amazon Associates
   NEXT_PUBLIC_AMAZON_ASSOCIATE_TAG=your-associate-tag-20
   
   # Next.js
   NODE_ENV=development
   ```

### Running the Application

1. Start the development server:
   ```
   npm run dev
   ```

2. Open [http://localhost:3000](http://localhost:3000) in your browser.

## Adding Amazon Products

There are two ways to add Amazon products to Deal Whisperer:

### 1. Using Amazon SiteStripe (Recommended)

If you don't meet the requirements for the Product Advertising API (3 qualified sales in 180 days), you can use Amazon SiteStripe:

1. Sign in to your Amazon Associates account
2. Visit Amazon.com and browse to the product you want to add
3. Use the SiteStripe toolbar at the top of the page to generate an affiliate link:
   - Click "Text" in the SiteStripe bar
   - Copy the generated affiliate link
4. In the Deal Whisperer app:
   - Navigate to the Admin page
   - Fill out the product details form, including the affiliate link you copied
   - Submit the form to add the product

**Note**: To enable SiteStripe, make sure you're logged into your Amazon Associates account and have SiteStripe enabled in your account settings.

### 2. Using the Product Advertising API (For established affiliates)

If you have an established Amazon Associates account with at least 3 qualifying sales:

1. Set up additional environment variables for the Amazon API credentials:
   ```
   # Amazon API (for Product Advertising API only)
   AWS_ID=your_aws_id
   AWS_SECRET=your_aws_secret
   ASSOCIATE_TAG=your_associate_tag
   ```

2. Run the product fetching script:
   ```
   ts-node src/scripts/fetchAmazonProducts.ts
   ```

## Database Schema

### Products Collection

- `_id`: ObjectId - Unique identifier
- `asin`: String - Amazon Standard Identification Number
- `title`: String - Product title
- `description`: String - Product description
- `price`: Number - Current price
- `originalPrice`: Number - Original price before discount
- `discount`: Number - Discount percentage
- `category`: String - Product category
- `imageUrls`: [String] - Array of image URLs
- `videoUrls`: [String] - Array of video URLs
- `affiliateLinks`: [String] - Array of Amazon affiliate URLs for different sellers
- `createdAt`: Date - Creation timestamp
- `updatedAt`: Date - Last update timestamp

## Light/Dark Mode Theming

Deal Whisperer features a comprehensive dark/light mode theming system:

- Uses `next-themes` with CSS variables for seamless theme transitions
- Automatically detects and applies system preference on first visit
- Theme persistence across sessions
- Dedicated themed logo variants for each mode
- Consistent styling across all UI components including:
  - Text and background colors
  - Form inputs and buttons
  - Cards and other UI elements

Users can toggle between modes using the theme switcher in the header.

## UI Component System

The app features a reusable component system for consistent styling:

- `Button` component with multiple variants, sizes, and states
- Responsive header with themed logo and navigation
- Dark mode optimized product cards
- Form elements with proper focus states and dark mode support

## Styling System

The app uses a centralized styling system that leverages CSS variables for theming:

- **Global styles**: `/src/styles/global.css` contains base styles and CSS variables
- **CSS Modules**: Each component has its own modular CSS file (e.g., `ComponentName.module.css`)
- **Theme configuration**: CSS variables define colors and styles for light and dark modes
- **Dark mode support**: All styles automatically support both light and dark modes

This approach ensures consistency across the app while maintaining flexibility and clean separation of concerns.

## Project Structure

```
deal-whisperer/
├── public/           # Static assets and locale files
│   └── logos/        # App logos for light and dark modes
├── src/
│   ├── app/          # Next.js app router
│   │   └── admin/    # Admin pages for product management
│   ├── components/   # Reusable UI components
│   │   └── Button.tsx # Reusable button component with variants
│   ├── lib/
│   │   ├── db/       # Database connection and models
│   │   └── utils.ts  # Utility functions
│   └── scripts/      # Product fetching script
├── .env.local        # Environment variables (not in repo)
├── next.config.mjs   # Next.js configuration
├── package.json      # Project dependencies
└── tsconfig.json     # TypeScript configuration
```

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- [Next.js](https://nextjs.org/)
- [MongoDB](https://www.mongodb.com/)
- [Mongoose](https://mongoosejs.com/)
- [nanoid](https://github.com/ai/nanoid)

## Last Code Review
Date: 2024-11-08
