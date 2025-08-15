#!/usr/bin/env node

/**
 * ads.txt Verification Script
 * This script helps verify that your ads.txt file is properly configured
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 ads.txt Verification Script\n');

// Check if ads.txt exists
const adsTxtPath = path.join(__dirname, '../public/ads.txt');
const appAdsTxtPath = path.join(__dirname, '../public/app-ads.txt');
const robotsTxtPath = path.join(__dirname, '../public/robots.txt');

function checkFile(filePath, fileName) {
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');
    console.log(`✅ ${fileName} exists`);
    
    // Check for placeholder values
    if (content.includes('ca-pub-5890310766382734ca-pub-5890310766382734')) {
      console.log(`⚠️  ${fileName} contains placeholder publisher ID - update with your actual ID`);
    } else if (content.includes('pub-')) {
      console.log(`✅ ${fileName} contains a publisher ID`);
    }
    
    return true;
  } else {
    console.log(`❌ ${fileName} not found`);
    return false;
  }
}

// Check all required files
console.log('Checking required files:');
checkFile(adsTxtPath, 'ads.txt');
checkFile(appAdsTxtPath, 'app-ads.txt');
checkFile(robotsTxtPath, 'robots.txt');

console.log('\n📋 Next Steps:');
console.log('1. Get your Google AdSense publisher ID');
console.log('2. Update ca-pub-5890310766382734ca-pub-5890310766382734 in public/ads.txt with your actual ID');
console.log('3. Deploy your site');
console.log('4. Verify ads.txt is accessible at deal-whisperer.com/ads.txt');
console.log('5. Wait 24-48 hours for Google to crawl the file');

console.log('\n🔗 Useful Links:');
console.log('- Google AdSense: https://www.google.com/adsense');
console.log('- ads.txt Specification: https://iabtechlab.com/ads-txt/');
console.log('- Google AdSense Help: https://support.google.com/adsense/answer/7679685');

console.log('\n✅ Verification complete!');
