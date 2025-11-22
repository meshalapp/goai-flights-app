#!/usr/bin/env node

/**
 * App Store Screenshot Requirements Generator
 * Generates required screenshot sizes for App Store submission
 */

const screenshotRequirements = {
  "iPhone 6.7\"": {
    size: "1290x2796",
    devices: ["iPhone 15 Pro Max", "iPhone 14 Pro Max"],
    required: true,
    priority: 1
  },
  "iPhone 6.5\"": {
    size: "1242x2688", 
    devices: ["iPhone 11 Pro Max", "iPhone XS Max"],
    required: true,
    priority: 2
  },
  "iPhone 5.5\"": {
    size: "1242x2208",
    devices: ["iPhone 8 Plus", "iPhone 7 Plus"],
    required: false,
    priority: 3
  },
  "iPad Pro 12.9\"": {
    size: "2048x2732",
    devices: ["iPad Pro 12.9\""],
    required: true,
    priority: 4
  },
  "iPad Pro 11\"": {
    size: "1668x2388",
    devices: ["iPad Pro 11\""],
    required: false,
    priority: 5
  }
};

const screenshotContent = [
  {
    title: "الصفحة الرئيسية",
    titleEn: "Home Screen",
    description: "البحث عن الرحلات بسهولة",
    descriptionEn: "Search flights easily",
    features: ["Smart airport search", "Date picker", "Passenger selection"]
  },
  {
    title: "اختيار المطار",
    titleEn: "Airport Selection",
    description: "أكثر من 50 مطار عالمي",
    descriptionEn: "50+ international airports",
    features: ["Arabic support", "Smart search", "Popular destinations"]
  },
  {
    title: "نتائج البحث",
    titleEn: "Search Results",
    description: "مقارنة الأسعار والرحلات",
    descriptionEn: "Compare prices and flights",
    features: ["Real-time results", "Filter options", "Best deals"]
  },
  {
    title: "الوضع الداكن",
    titleEn: "Dark Mode",
    description: "تصميم أنيق للوضع الليلي",
    descriptionEn: "Elegant dark theme",
    features: ["Eye comfort", "Battery saving", "Modern design"]
  },
  {
    title: "دعم متعدد اللغات",
    titleEn: "Multi-language",
    description: "6 لغات عالمية",
    descriptionEn: "6 international languages",
    features: ["Arabic RTL", "English", "Spanish", "French", "German", "Japanese"]
  }
];

console.log("📱 App Store Screenshot Requirements:");
console.log("=====================================\n");

console.log("🎯 Required Screenshots:\n");
Object.entries(screenshotRequirements).forEach(([device, info]) => {
  if (info.required) {
    console.log(`✅ ${device}:`);
    console.log(`   Size: ${info.size} pixels`);
    console.log(`   Test on: ${info.devices.join(", ")}`);
    console.log("");
  }
});

console.log("\n📸 Screenshot Content Plan:");
console.log("===========================\n");
screenshotContent.forEach((screen, index) => {
  console.log(`${index + 1}. ${screen.titleEn} / ${screen.title}`);
  console.log(`   ${screen.descriptionEn} / ${screen.description}`);
  console.log(`   Features: ${screen.features.join(", ")}`);
  console.log("");
});

console.log("\n🛠️ How to Generate Screenshots:");
console.log("================================");
console.log("1. Run the app in Expo Go or Simulator");
console.log("2. Use these device simulators:");
console.log("   - iPhone 15 Pro Max (6.7\")");
console.log("   - iPhone 11 Pro Max (6.5\")");
console.log("   - iPad Pro 12.9\"");
console.log("3. Navigate to each screen and capture");
console.log("4. Use Xcode's 'New Screenshot Set' feature");
console.log("5. Or use tools like: https://appscreens.com");

console.log("\n✨ Pro Tips:");
console.log("============");
console.log("• Show the app in actual use (with data)");
console.log("• Include both Arabic and English versions");
console.log("• Show light and dark mode variations");
console.log("• Highlight unique features");
console.log("• Keep text minimal and readable");
