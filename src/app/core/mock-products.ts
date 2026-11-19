export interface ProductItem {
  _id: string;
  productName: string;
  brand: string;
  category: string;
  sku?: string;
  basePrice: number;
  discount: number;
  finalPrice?: number;
  costPrice?: number;
  profit?: number;
  margin?: number;
  rating: number;
  numReviews: number;
  stock: number;
  stockStatus?: string;
  images: string[];
  FullDesc: string;
  freeShipping: boolean;
  Returanable: boolean;
  Retrundays: number;
  isAssured?: boolean;
  isBestSeller?: boolean;
  mobileSpecs?: any[];
  laptopSpecs?: any[];
  clothesSpecs?: any[];
  shoesSpecs?: any[];
}

export const MOCK_PRODUCTS: ProductItem[] = [
  {
    _id: 'prod-101',
    productName: 'Apple iPhone 16 Pro Max (256 GB) - Desert Titanium',
    brand: 'Apple',
    category: 'Mobiles',
    basePrice: 144900,
    discount: 12,
    rating: 4.8,
    numReviews: 4892,
    stock: 24,
    freeShipping: true,
    Returanable: true,
    Retrundays: 7,
    isAssured: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1510557880182-3d4d3cba35a5?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'Super Retina XDR OLED display with ProMotion technology, A18 Pro Bionic chip, 48MP Fusion Camera System with 5x Telephoto, Action Button, and Titanium aerospace-grade design.',
    mobileSpecs: [
      {
        display: '6.9-inch Super Retina XDR OLED 120Hz',
        processor: 'Apple A18 Pro (3nm)',
        camera: '48MP Main + 48MP Ultra-Wide + 12MP 5x Telephoto',
        battery: '4685 mAh with 25W MagSafe Fast Charging',
        os: 'iOS 18 with Apple Intelligence',
        thumbnails: 'https://images.unsplash.com/photo-1695048133142-1a20484d2569?auto=format&fit=crop&w=800&q=80,https://images.unsplash.com/photo-1592750475338-74b7b21085ab?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-102',
    productName: 'Sony WH-1000XM5 Wireless Active Noise-Cancelling Headphones',
    brand: 'Sony',
    category: 'Audio',
    basePrice: 34990,
    discount: 26,
    rating: 4.7,
    numReviews: 8320,
    stock: 45,
    freeShipping: true,
    Returanable: true,
    Retrundays: 7,
    isAssured: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'Industry-leading noise cancellation with two processors and 8 microphones. Magnificent Sound, engineered to perfection with the new Integrated Processor V1, 30-hour battery life with quick charge.',
    mobileSpecs: [
      {
        batteryLife: '30 Hours with ANC On (40h ANC Off)',
        driverUnit: '30mm Carbon Fiber composite',
        connectivity: 'Bluetooth 5.3, LDAC, Multipoint Pairing',
        weight: '250 grams ultra-lightweight',
        voiceAssistant: 'Google Assistant & Alexa built-in',
        thumbnails: 'https://images.unsplash.com/photo-1546435770-a3e426bf472b?auto=format&fit=crop&w=800&q=80,https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-103',
    productName: 'Samsung Galaxy S24 Ultra 5G AI Smartphone (Titanium Black, 12GB+512GB)',
    brand: 'Samsung',
    category: 'Mobiles',
    basePrice: 139999,
    discount: 18,
    rating: 4.6,
    numReviews: 3120,
    stock: 19,
    freeShipping: true,
    Returanable: true,
    Retrundays: 7,
    isAssured: true,
    isBestSeller: false,
    images: [
      'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1565849904461-04a58ad377e0?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'Meet Galaxy S24 Ultra with Galaxy AI. 200MP camera with Quad Telephoto system, built-in S Pen, Titanium exterior, and Snapdragon 8 Gen 3 for Galaxy.',
    mobileSpecs: [
      {
        screen: '6.8-inch Dynamic AMOLED 2X 2600 nits',
        chipset: 'Snapdragon 8 Gen 3 for Galaxy',
        camera: '200MP + 50MP 5x + 10MP 3x + 12MP Ultra-Wide',
        battery: '5000 mAh, 45W Fast Charging',
        spen: 'Built-in Bluetooth S Pen stylus',
        thumbnails: 'https://images.unsplash.com/photo-1610945265064-0e34e5519bbf?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-104',
    productName: 'MacBook Air 15-inch M3 Chip (16GB Unified Memory, 512GB SSD) - Starlight',
    brand: 'Apple',
    category: 'Electronics',
    basePrice: 154900,
    discount: 10,
    rating: 4.9,
    numReviews: 2410,
    stock: 15,
    freeShipping: true,
    Returanable: true,
    Retrundays: 7,
    isAssured: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1611186871348-b1ce696e52c9?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'Strikingly thin and fast MacBook Air with M3 chip. Liquid Retina display, 18 hours of battery life, MagSafe charging, 1080p FaceTime HD camera, and Spatial Audio.',
    laptopSpecs: [
      {
        processor: 'Apple M3 chip (8-core CPU, 10-core GPU)',
        ram: '16GB Unified Memory',
        storage: '512GB High-Speed NVMe SSD',
        display: '15.3-inch Liquid Retina Display 500 nits',
        weight: '1.51 kg Ultra-portable',
        thumbnails: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-105',
    productName: 'Nike Air Zoom Pegasus 41 Road Running Shoes for Men',
    brand: 'Nike',
    category: 'Fashion',
    basePrice: 11895,
    discount: 30,
    rating: 4.5,
    numReviews: 6140,
    stock: 62,
    freeShipping: true,
    Returanable: true,
    Retrundays: 14,
    isAssured: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'Responsive cushioning in the Pegasus delivers an energized ride for everyday road running. Experience lighter-weight energy return with dual Air Zoom units and a ReactX foam midsole.',
    shoesSpecs: [
      {
        soleMaterial: 'Engineered Waffle Rubber Sole',
        upperMaterial: 'Breathable Engineered Mesh',
        cushioning: 'Dual Air Zoom Units + ReactX Foam',
        closure: 'Lace-Up with Midfoot Band',
        idealFor: 'Marathon & Daily Road Running',
        thumbnails: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-106',
    productName: 'LG 55-inch OLED evo C4 4K Smart TV with Dolby Vision & Atmos',
    brand: 'LG',
    category: 'Electronics',
    basePrice: 169990,
    discount: 35,
    rating: 4.8,
    numReviews: 1420,
    stock: 12,
    freeShipping: true,
    Returanable: true,
    Retrundays: 7,
    isAssured: true,
    isBestSeller: false,
    images: [
      'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1593784991095-a205069470b6?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'LG OLED evo C4 series with Alpha 9 Gen 7 AI Processor 4K. Self-lit pixels offer infinite contrast, 144Hz VRR gaming, webOS 24, and hands-free voice control.',
    laptopSpecs: [
      {
        displayType: 'OLED evo 4K Ultra HD (3840 x 2160)',
        refreshRate: '144Hz Native Refresh Rate with G-Sync / FreeSync',
        sound: '40W 2.2 Channel Dolby Atmos Audio',
        smartFeatures: 'webOS 24, Apple AirPlay 2, Alexa Built-in',
        ports: '4x HDMI 2.1, 3x USB 2.0, eARC',
        thumbnails: 'https://images.unsplash.com/photo-1593359677879-a4bb92f829d1?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-107',
    productName: 'Dyson V12s Detect Slim Submarine Wet & Dry Cordless Vacuum',
    brand: 'Dyson',
    category: 'Home & Kitchen',
    basePrice: 62900,
    discount: 15,
    rating: 4.6,
    numReviews: 890,
    stock: 18,
    freeShipping: true,
    Returanable: true,
    Retrundays: 7,
    isAssured: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1527515637462-cff94eecc1ac?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'Dyson all-in-one wet and dry cordless vacuum cleaner. Fluffy Optic cleaner head reveals invisible dust. Submarine wet roller head washes hard floors with clean water.',
    clothesSpecs: [
      {
        suctionPower: '150 Air Watts Dyson Hyperdymium Motor',
        runTime: 'Up to 60 minutes fade-free power',
        filtration: 'Whole-machine HEPA filtration traps 99.99% particles',
        weight: '2.2 kg ultra-light',
        accessories: '6 interchangeable attachments included',
        thumbnails: 'https://images.unsplash.com/photo-1558317374-067fb5f30001?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-108',
    productName: 'Fossil Gen 6 Smartwatch with WearOS & AMOLED Display',
    brand: 'Fossil',
    category: 'Audio',
    basePrice: 24995,
    discount: 48,
    rating: 4.3,
    numReviews: 2950,
    stock: 35,
    freeShipping: true,
    Returanable: true,
    Retrundays: 7,
    isAssured: true,
    isBestSeller: false,
    images: [
      'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1508685096489-7aacd43bd3b1?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'Snapdragon Wear 4100+ platform, SpO2 sensor, heart rate tracking, rapid charging (80% in 30 minutes), and customizable watch faces with always-on AMOLED display.',
    mobileSpecs: [
      {
        screen: '1.28-inch Color AMOLED Touchscreen 416x416',
        sensors: 'SpO2, PPG Heart Rate, Accelerometer, Compass',
        battery: '24+ hour multi-day extended battery modes',
        waterResistance: '3 ATM Swimproof',
        connectivity: 'Bluetooth 5.0 LE, GPS, NFC SE',
        thumbnails: 'https://images.unsplash.com/photo-1523275335684-37898b6baf30?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-109',
    productName: 'Levi\'s Men\'s 511 Slim Fit Stretchable Denim Jeans',
    brand: 'Levi\'s',
    category: 'Fashion',
    basePrice: 3999,
    discount: 40,
    rating: 4.4,
    numReviews: 7810,
    stock: 80,
    freeShipping: true,
    Returanable: true,
    Retrundays: 14,
    isAssured: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1542272604-780c96856592?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'A modern slim with room to move, the 511 Slim Fit Jeans are a classic since right now. These jeans are made with Levi\'s Flex: advanced stretch technology engineered for maximum comfort.',
    clothesSpecs: [
      {
        material: '99% Cotton, 1% Elastane Denim',
        fit: 'Slim through seat and thigh, slim leg',
        rise: 'Sits below waist',
        closure: 'Zip fly with signature metal shank button',
        washCare: 'Machine wash cold inside out',
        thumbnails: 'https://images.unsplash.com/photo-1541099649105-f69ad21f3246?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-110',
    productName: 'Sony PlayStation 5 Slim Console (1TB SSD, DualSense Wireless Controller)',
    brand: 'Sony',
    category: 'Electronics',
    basePrice: 54990,
    discount: 10,
    rating: 4.9,
    numReviews: 9540,
    stock: 22,
    freeShipping: true,
    Returanable: true,
    Retrundays: 7,
    isAssured: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1607604276583-eef5d076aa5f?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'Play Has No Limits. Experience lightning fast loading with an ultra-high speed 1TB SSD, deeper immersion with haptic feedback, adaptive triggers, and 3D Audio.',
    laptopSpecs: [
      {
        cpu: 'x86-64-AMD Ryzen Zen 2, 8 Cores / 16 Threads',
        gpu: 'AMD Radeon RDNA 2-based graphics engine with Ray Tracing',
        storage: '1TB Custom Ultra-Fast NVMe SSD',
        videoOutput: 'Support of 4K 120Hz TVs, 8K TVs, VRR',
        audio: 'Tempest 3D AudioTech',
        thumbnails: 'https://images.unsplash.com/photo-1606813907291-d86efa9b94db?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-111',
    productName: 'Ray-Ban Aviator Classic Polarized Sunglasses (Gold Frame / Green Lens)',
    brand: 'Ray-Ban',
    category: 'Fashion',
    basePrice: 10490,
    discount: 22,
    rating: 4.7,
    numReviews: 3410,
    stock: 40,
    freeShipping: true,
    Returanable: true,
    Retrundays: 14,
    isAssured: true,
    isBestSeller: false,
    images: [
      'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1572635196237-14b3f281503f?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: 'Currently one of the most iconic sunglass models in the world, Ray-Ban Aviator Classic was originally designed for U.S. aviators in 1937. Polarized lenses eliminate glare and provide 100% UV protection.',
    clothesSpecs: [
      {
        frameMaterial: 'Corrosion-resistant Polished Metal',
        lensType: 'Polarized G-15 Crystal Green Lens',
        uvProtection: '100% UV400 Protection',
        gender: 'Unisex',
        warranty: '2 Years Manufacturer Warranty',
        thumbnails: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80'
      }
    ]
  },
  {
    _id: 'prod-112',
    productName: 'Instant Pot Duo 7-in-1 Electric Pressure Cooker & Air Fryer (6 Quart)',
    brand: 'Instant Pot',
    category: 'Home & Kitchen',
    basePrice: 13999,
    discount: 38,
    rating: 4.7,
    numReviews: 12890,
    stock: 55,
    freeShipping: true,
    Returanable: true,
    Retrundays: 10,
    isAssured: true,
    isBestSeller: true,
    images: [
      'https://images.unsplash.com/photo-1584990347449-399587445763?auto=format&fit=crop&w=800&q=80',
      'https://images.unsplash.com/photo-1556911220-e15b29be8c8f?auto=format&fit=crop&w=800&q=80'
    ],
    FullDesc: '7-in-1 functionality: pressure cook, slow cook, rice cooker, yogurt maker, steamer, sauté pan, and food warmer. Up to 70% faster than traditional cooking methods.',
    clothesSpecs: [
      {
        capacity: '5.7 Liters (Serves up to 6 people)',
        programs: '13 Smart One-Touch Customizable Programs',
        safetyFeatures: 'Overheat Protection, Safe-Locking Lid',
        potMaterial: 'Food-grade Stainless Steel (18/8)',
        power: '1000 Watts Rapid Heating',
        thumbnails: 'https://images.unsplash.com/photo-1584990347449-399587445763?auto=format&fit=crop&w=800&q=80'
      }
    ]
  }
];
