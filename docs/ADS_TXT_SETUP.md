# ads.txt Setup Guide

## What is ads.txt?

The `ads.txt` file is a text file that helps prevent unauthorized inventory sales by allowing publishers to declare who is authorized to sell their digital inventory. It's required by Google AdSense and other ad networks.

## Files Created

1. **`public/ads.txt`** - Main ads.txt file for web advertising
2. **`public/app-ads.txt`** - For mobile app advertising (future use)
3. **`public/robots.txt`** - Ensures proper crawling of ads.txt files

## Setup Instructions

### Step 1: Get Your Google AdSense Publisher ID

1. Log into your [Google AdSense account](https://www.google.com/adsense)
2. Go to **Settings** → **Account information**
3. Find your **Publisher ID** (format: `pub-1234567890123456`)

### Step 2: Update ads.txt File

1. Open `public/ads.txt`
2. Replace `pub-XXXXXXXXXXXXXXXX` with your actual publisher ID:

```txt
google.com, pub-YOUR_ACTUAL_PUBLISHER_ID, DIRECT, f08c47fec0942fa0
```

**Example:**
```txt
google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0
```

### Step 3: Deploy Your Site

After updating the ads.txt file, deploy your site to make it accessible at:
- `deal-whisperer.com/ads.txt`
- `deal-whisperer.com/app-ads.txt`
- `deal-whisperer.com/robots.txt`

### Step 4: Verify Setup

1. **Check file accessibility:**
   - Visit `deal-whisperer.com/ads.txt` in your browser
   - You should see the ads.txt content

2. **Run verification script:**
   ```bash
   npm run verify:ads
   ```

3. **Wait for Google to crawl:**
   - Google will automatically crawl your ads.txt file within 24-48 hours
   - You can check in AdSense → Sites → Your site → ads.txt status

## File Format Explanation

### ads.txt Format
```
domain.com, publisher_id, relationship, certification_authority_id
```

**Components:**
- **domain.com**: The advertising system domain (google.com for AdSense)
- **publisher_id**: Your unique publisher ID (pub-XXXXXXXXXX)
- **relationship**: Type of relationship (DIRECT = direct relationship)
- **certification_authority_id**: Google's certification ID (f08c47fec0942fa0)

### Example ads.txt Content
```txt
# Google AdSense
google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0

# Additional ad networks (add as needed)
example-adnetwork.com, 12345, DIRECT, abc123def456
```

## Troubleshooting

### Common Issues

1. **"No ads.txt file found"**
   - Ensure the file is in the `public/` directory
   - Verify the file is accessible at `deal-whisperer.com/ads.txt`
   - Check that your domain is properly configured

2. **"Invalid publisher ID"**
   - Double-check your publisher ID from AdSense
   - Ensure no extra spaces or characters
   - Verify the format: `pub-` followed by 16 digits

3. **"File not accessible"**
   - Check your server configuration
   - Ensure the file is in the correct directory
   - Verify your domain DNS settings

### Verification Commands

```bash
# Check if files exist
ls -la public/ads.txt
ls -la public/app-ads.txt
ls -la public/robots.txt

# Run verification script
npm run verify:ads

# Test file accessibility (after deployment)
curl https://deal-whisperer.com/ads.txt
```

## Additional Ad Networks

When you add more ad networks, add them to your ads.txt file:

```txt
# Google AdSense
google.com, pub-1234567890123456, DIRECT, f08c47fec0942fa0

# Example: Media.net
media.net, 123456, DIRECT, abc123def456

# Example: Amazon Publisher Services
amazon-adsystem.com, 12345, DIRECT, xyz789abc123
```

## Mobile App Support

If you create a mobile app in the future, update `public/app-ads.txt`:

```txt
# iOS App Store
ios_app_store, 1234567890, DIRECT, f08c47fec0942fa0

# Android Play Store
android_play_store, com.dealwhisperer.app, DIRECT, f08c47fec0942fa0
```

## Resources

- [Google AdSense Help](https://support.google.com/adsense/answer/7679685)
- [IAB ads.txt Specification](https://iabtechlab.com/ads-txt/)
- [Google AdSense](https://www.google.com/adsense)
- [ads.txt Validator](https://adstxt.com/)

## Support

If you encounter issues:
1. Check the troubleshooting section above
2. Run the verification script: `npm run verify:ads`
3. Consult Google AdSense help documentation
4. Verify your publisher ID in AdSense settings
