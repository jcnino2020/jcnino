/* Single source of truth for navigation, search, interactive tools, and citations.
   Research cutoff: December 21, 2026 | Base path: /17 */

window.GUIDE_DATA = {
  basePath: '/17',
  siteUrl: 'https://jcnino.dev/17',
  lastUpdated: 'December 21, 2026',

  nav: [
    { slug: '', path: '/17', title: 'Overview', group: 'Core', short: 'Home', desc: 'Executive overview, quick specs, color gallery, and buying-guide directory.' },
    { slug: 'design', path: '/17/design', title: 'Design and Build', group: 'Hardware', short: 'Design', desc: 'Aluminum unibody, vapor chamber, Ceramic Shield 2, finishes, dimensions, and repairability.' },
    { slug: 'display', path: '/17/display', title: 'Display', group: 'Hardware', short: 'Display', desc: '6.9-inch LTPO OLED, ProMotion 120Hz, 3,000 nits peak, anti-reflective coating, and lab tests.' },
    { slug: 'performance', path: '/17/performance', title: 'Chip and Performance', group: 'Hardware', short: 'Performance', desc: 'A19 Pro silicon, 12GB RAM, Geekbench 6, 3DMark, and sustained thermal stability.' },
    { slug: 'camera', path: '/17/camera', title: 'Camera System', group: 'Imaging', short: 'Camera', desc: 'Triple 48MP Fusion cameras, 100mm 4x telephoto, 8x optical-quality crop, samples, and DXOMARK.' },
    { slug: 'video', path: '/17/video', title: 'Video Capabilities', group: 'Imaging', short: 'Video', desc: '4K Dolby Vision, ProRes RAW, Apple Log 2, genlock, external SSD, and Final Cut workflows.' },
    { slug: 'battery', path: '/17/battery', title: 'Battery and Charging', group: 'Hardware', short: 'Battery', desc: '5,088 mAh cell, 39-hour Apple rating, GSMArena 17:58h score, 40W wired, and 25W MagSafe/Qi2.' },
    { slug: 'security', path: '/17/security', title: 'Security and Banking', group: 'Daily Use', short: 'Security', desc: 'Secure Enclave, Stolen Device Protection, passkeys, Philippine bank/e-wallet app compatibility, and checklist.' },
    { slug: 'connectivity', path: '/17/connectivity', title: 'Connectivity', group: 'Daily Use', short: 'Connectivity', desc: 'Apple N1 chip, Wi-Fi 7, Bluetooth 6, Thread, eSIM, and Globe, Smart, and DITO band support.' },
    { slug: 'storage', path: '/17/storage', title: 'Storage Guide', group: 'Buying', short: 'Storage', desc: '256GB vs 512GB vs 1TB vs 2TB breakdown plus an interactive storage recommendation calculator.' },
    { slug: 'comparison', path: '/17/comparison', title: 'iPhone 17 vs 18 Pro Max', group: 'Buying', short: '17 vs 18', desc: 'Side-by-side comparison of iPhone 17 Pro Max (2025) and iPhone 18 Pro Max (2026).' },
    { slug: 'philippines', path: '/17/philippines', title: 'Philippine Pricing and Availability', group: 'Buying', short: 'Philippines', desc: 'Power Mac Center, Beyond the Box, Apple PH pricing, cash discounts, installments, and warranty.' },
    { slug: 'accessories', path: '/17/accessories', title: 'Cases and Accessories', group: 'Buying', short: 'Accessories', desc: 'TechWoven, Silicone, Clear, Spigen, Nomad, Caudabe, OtterBox, and the Cosmic Orange + Matte Black pairing.' },
    { slug: 'ownership', path: '/17/ownership', title: 'Long-Term Ownership', group: 'Buying', short: 'Ownership', desc: 'Software support horizon, battery degradation, repair pricing, AppleCare+, and resale value.' },
    { slug: 'verdict', path: '/17/verdict', title: 'Final Buying Recommendation', group: 'Buying', short: 'Verdict', desc: 'Decisive recommendation on who should buy the 17 Pro Max, who should pick the 18 Pro Max, and ideal config.' },
    { slug: 'sources', path: '/17/sources', title: 'Sources and References', group: 'Meta', short: 'Sources', desc: 'Complete categorized bibliography with direct URLs, publisher types, and access dates.' }
  ],

  colors: {
    orange: {
      name: 'Cosmic Orange',
      swatch: '#d95b26',
      img: '/17/assets/img/hero-cosmic-orange.webp',
      alt: 'Apple iPhone 17 Pro Max in Cosmic Orange anodized aluminum unibody finish',
      caption: 'Cosmic Orange — signature 2025 finish pairing anodized aluminum with a color-matched camera plateau.',
      note: 'Most distinctive finish in the lineup; pairs cleanly with matte black or clear MagSafe cases.'
    },
    blue: {
      name: 'Deep Blue',
      swatch: '#233857',
      img: '/17/assets/img/color-lineup.webp',
      alt: 'Apple iPhone 17 Pro lineup showing Deep Blue, Cosmic Orange, and Silver finishes',
      caption: 'Deep Blue (shown in the official 3-color lineup) — understated slate-navy finish that masks minor scuffs better than bare light metal.',
      note: 'Apple did not publish an individual Newsroom hero cutout for Deep Blue; showing the verified official lineup photograph.'
    },
    silver: {
      name: 'Silver',
      swatch: '#cfd2d7',
      img: '/17/assets/img/color-lineup.webp',
      alt: 'Apple iPhone 17 Pro lineup showing Silver, Cosmic Orange, and Deep Blue finishes',
      caption: 'Silver (shown in the official 3-color lineup) — classic raw-aluminum look that hides edge wear longest over multi-year use.',
      note: 'Best choice if you plan to keep the phone caseless or resell after 3–4 years; minor anodized scratches show least.'
    }
  },

  cases: {
    matte: {
      label: 'Cosmic Orange + Matte Black',
      img: '/17/assets/img/case-techwoven.webp',
      alt: 'iPhone 17 Pro Max inside an official Apple TechWoven protective case',
      summary: 'High-contrast industrial pairing: matte dark perimeter frames the warm orange camera plateau without turning the phone into a neon brick.',
      picks: [
        'Caudabe Sheath (Black) — slim micro-etched matte grip, tactile anodized buttons, minimal bulk.',
        'Apple TechWoven Case (Dark/Black colorway) — woven texture with crisp Camera Control cover.',
        'Spigen Rugged Armor / Tough Armor (Matte Black) — budget-friendly corner air cushions around ₱1,200–₱2,200.',
        'Nomad Rugged Case (Black) — polycarbonate frame with raised camera lip for desk-flat stability.'
      ],
      tradeoff: 'Hides the orange back glass, leaving only the camera plateau and button cutouts exposed — which is precisely why many buyers find it more office-friendly.'
    },
    clear: {
      label: 'Cosmic Orange + Clear',
      img: '/17/assets/img/case-clear.webp',
      alt: 'iPhone 17 Pro Max fitted in the official Apple Clear Case with MagSafe',
      summary: 'Lets the full anodized Cosmic Orange unibody remain visible while protecting corners and the raised plateau edge.',
      picks: [
        'Apple Clear Case with MagSafe — hard polycarbonate shell that resists yellowing better than soft TPU.',
        'Spigen Ultra Hybrid MagFit (Clear) — affordable clear back with TPU bumper; replace every 12–18 months if bumper tints.',
        'ESR HaloLock Classic Hybrid — strong magnetic ring alignment for MagSafe stands and power banks.'
      ],
      tradeoff: 'Shows fingerprints and trapped dust immediately; requires wiping every few days to stay sharp.'
    },
    silicone: {
      label: 'Silicone / Everyday Grip',
      img: '/17/assets/img/case-silicone.webp',
      alt: 'iPhone 17 Pro Max shown with official Apple Silicone Case with MagSafe',
      summary: 'Soft-touch elastomer finish with high pocket friction and microfiber interior lining to reduce frame micro-abrasions.',
      picks: [
        'Apple Silicone Case with MagSafe — soft matte texture and exact Camera Control pass-through.',
        'Spigen Silicone Fit — lower-cost alternative with similar grip profile.'
      ],
      tradeoff: 'Collects lint in jeans pockets and corners tend to peel after 12–18 months of heavy daily use.'
    },
    strap: {
      label: 'Crossbody / Field Setup',
      img: '/17/assets/img/crossbody-strap.webp',
      alt: 'iPhone 17 Pro Max paired with Apple Crossbody Strap accessory',
      summary: 'Anti-snatch and hands-free option for travel, commuting, and street photography sessions in Manila or abroad.',
      picks: [
        'Apple Crossbody Strap — integrates directly with compatible 17 Pro series cases via anchor points.',
        'Peak Design Mobile Anchor / Wrist Strap — quick-release hardware suited to heavier 233g Pro Max handling.'
      ],
      tradeoff: 'Adds swing weight while walking; best paired with a lanyard-ready case when shooting outdoors or navigating crowds.'
    }
  },

  comparison: [
    { cat: 'Release', metric: 'Release Date', v17: 'September 2025', v18: 'September 2026', diff: true, note: '1-year generational gap' },
    { cat: 'Release', metric: 'Shipping OS', v17: 'iOS 26', v18: 'iOS 27', diff: true, note: '17 Pro Max receives iOS 27 updates' },
    { cat: 'Display', metric: 'Panel & Size', v17: '6.9" LTPO Super Retina XDR OLED', v18: '6.9" LTPO Super Retina XDR OLED', diff: false, note: 'Same diagonal and aspect ratio' },
    { cat: 'Display', metric: 'Resolution / Refresh', v17: '2868 × 1320 (~460 ppi), 120Hz ProMotion', v18: '2868 × 1320 (~460 ppi), 120Hz ProMotion', diff: false, note: 'Identical sharpness and adaptive refresh' },
    { cat: 'Display', metric: 'Peak Outdoor Brightness', v17: '3,000 nits (rated)', v18: '3,000 nits (rated)', diff: false, note: 'Both use Ceramic Shield 2 front glass' },
    { cat: 'Performance', metric: 'Processor (SoC)', v17: 'Apple A19 Pro (3nm class)', v18: 'Apple A20 Pro (sub-node / ~2nm class)', diff: true, note: 'Next-gen CPU/GPU architecture' },
    { cat: 'Performance', metric: 'CPU / GPU', v17: '6-core CPU (2P+4E), 6-core GPU', v18: '6-core CPU (2 Super+4E), 7-core GPU', diff: true, note: 'Extra GPU core & Neural Accelerators' },
    { cat: 'Performance', metric: 'RAM', v17: '12 GB LPDDR5X', v18: '12 GB LPDDR5X', diff: false, note: 'Same headroom for Apple Intelligence' },
    { cat: 'Camera', metric: 'Main Camera (48MP)', v17: 'Fixed aperture (ƒ/1.78 Apple spec)', v18: 'Variable aperture (ƒ/1.48 – ƒ/4.0)', diff: true, note: 'Biggest real hardware upgrade on 18 Pro Max' },
    { cat: 'Camera', metric: 'Telephoto & Ultra Wide', v17: '48MP 4x (100mm) + 48MP Ultra Wide', v18: '48MP 4x + 48MP Ultra Wide', diff: false, note: 'Both retain triple 48MP array' },
    { cat: 'Camera', metric: 'Front Camera', v17: '18MP Center Stage (multi-aspect)', v18: '18MP square sensor w/ Autofocus', diff: true, note: 'Refined square-sensor framing' },
    { cat: 'Battery', metric: 'Battery Capacity (approx.)', v17: '~5,088 mAh', v18: '~5,391 mAh', diff: true, note: '~6% larger cell on 18 Pro Max' },
    { cat: 'Design', metric: 'Dimensions', v17: '163.4 × 78.0 × 8.75 mm', v18: '163.4 × 78.0 × 8.75 mm', diff: false, note: 'Same physical footprint' },
    { cat: 'Design', metric: 'Weight', v17: '233 g', v18: '249 g', diff: true, note: '18 Pro Max is 16 g heavier' },
    { cat: 'Design', metric: 'Finishes', v17: 'Cosmic Orange, Deep Blue, Silver', v18: 'Black, Silver, Glacier, Burgundy', diff: true, note: 'Cosmic Orange is exclusive to 17 Pro' },
    { cat: 'Price', metric: 'US Launch Price (256GB / 2TB)', v17: '$1,199 / $1,999', v18: '$1,299 / $2,499', diff: true, note: '18 Pro Max costs $100–$500 more' },
    { cat: 'Price', metric: 'PH Retail Baseline (256GB)', v17: '₱91,990–₱95,990 SRP (₱83,990–₱86,990 cash)', v18: '₱99,990 SRP (promo cash ~₱93,990)', diff: true, note: 'Save ~₱7,000–₱12,000+ on 17 Pro Max' },
    { cat: 'Price', metric: 'PH Retail Baseline (1TB)', v17: '₱121,990–₱126,990 SRP (₱113,990–₱116,990 cash)', v18: '₱147,990 SRP', diff: true, note: '₱21,000–₱34,000 price gap at 1TB' },
    { cat: 'Price', metric: 'PH Retail Baseline (2TB)', v17: '₱151,990–₱157,990 SRP (₱144,490–₱146,990 cash)', v18: '₱194,990 SRP', diff: true, note: '₱40,000–₱50,500 gap at 2TB' }
  ],

  phPrices: [
    { retailer: 'Power Mac Center', storage: '256GB', srp: 95990, cash: 83990, installment: '12–24 mo 0% (BPI, Metrobank, EastWest, UnionBank)', warranty: '1-year Apple PH official', url: 'https://powermaccenter.com/', type: 'Authorized Reseller' },
    { retailer: 'Power Mac Center', storage: '512GB', srp: 110990, cash: 98990, installment: '12–24 mo 0% partner banks', warranty: '1-year Apple PH official', url: 'https://powermaccenter.com/', type: 'Authorized Reseller' },
    { retailer: 'Power Mac Center', storage: '1TB', srp: 126990, cash: 113990, installment: '12–24 mo 0% partner banks', warranty: '1-year Apple PH official', url: 'https://powermaccenter.com/', type: 'Authorized Reseller' },
    { retailer: 'Power Mac Center', storage: '2TB', srp: 157990, cash: 144490, installment: '12–24 mo 0% partner banks', warranty: '1-year Apple PH official', url: 'https://powermaccenter.com/', type: 'Authorized Reseller' },
    { retailer: 'Beyond the Box', storage: '256GB', srp: 91990, cash: 86990, installment: 'Up to 24 mo 0% cards, Home Credit, GGives', warranty: '1-year Apple PH official', url: 'https://beyondthebox.ph/', type: 'Authorized Reseller' },
    { retailer: 'Beyond the Box', storage: '512GB', srp: 106990, cash: 101990, installment: 'Up to 24 mo 0% cards, Home Credit, GGives', warranty: '1-year Apple PH official', url: 'https://beyondthebox.ph/', type: 'Authorized Reseller' },
    { retailer: 'Beyond the Box', storage: '1TB', srp: 121990, cash: 116990, installment: 'Up to 24 mo 0% cards, Home Credit, GGives', warranty: '1-year Apple PH official', url: 'https://beyondthebox.ph/', type: 'Authorized Reseller' },
    { retailer: 'Beyond the Box', storage: '2TB', srp: 151990, cash: 146990, installment: 'Up to 24 mo 0% cards, Home Credit, GGives', warranty: '1-year Apple PH official', url: 'https://beyondthebox.ph/', type: 'Authorized Reseller' }
  ],

  securityChecklist: [
    { id: 'passcode', cat: 'Essential', title: 'Use a 6-digit+ alphanumeric passcode', detail: 'Avoid 4-digit PINs or birthdays; a longer alphanumeric passcode strengthens local encryption.' },
    { id: 'faceid', cat: 'Essential', title: 'Enable Face ID with Attention Awareness', detail: 'Ensure "Require Attention for Face ID" stays on so the phone cannot unlock while you are asleep.' },
    { id: 'stolen', cat: 'Essential', title: 'Turn on Stolen Device Protection (Always)', detail: 'Settings → Face ID & Passcode → Stolen Device Protection. Enforces biometric + 1-hour security delay for Apple Account changes.' },
    { id: 'findmy', cat: 'Essential', title: 'Enable Find My iPhone, Find My network, and Send Last Location', detail: 'Allows remote locking/wiping and offline beacon tracking even if the phone is powered down.' },
    { id: 'sim-pin', cat: 'Essential', title: 'Set a SIM PIN on physical SIMs (or migrate primary number to eSIM)', detail: 'Prevents thieves from popping a physical nano-SIM into another phone to intercept SMS OTPs.' },
    { id: 'bank-app-otp', cat: 'Essential', title: 'Switch bank OTPs from SMS to in-app mobile keys / push prompts', detail: 'BPI Mobile Key, UnionBank In-App OTP, BDO OTP generator, and GoTyme biometric prompts reduce SIM-swap exposure.' },
    { id: 'twofa', cat: 'Essential', title: 'Enable Apple Account 2FA + add a trusted recovery contact', detail: 'Avoid losing access to iCloud Keychain, backups, and device activation lock.' },
    { id: 'passkeys', cat: 'Recommended', title: 'Migrate major accounts to Passkeys (iCloud Keychain)', detail: 'Phishing-resistant hardware-bound credentials synced end-to-end via Secure Enclave and iCloud.' },
    { id: 'screen-time', cat: 'Recommended', title: 'Lock Apple Account & Passcode changes via Screen Time', detail: 'Adds a separate Screen Time passcode barrier if someone shoulder-surfs your device passcode.' },
    { id: 'auto-lock', cat: 'Recommended', title: 'Set Auto-Lock to 30 seconds or 1 minute', detail: 'Minimizes the window where an unlocked phone can be snatched in public transit or cafes.' },
    { id: 'hidden-apps', cat: 'Recommended', title: 'Use iOS "Require Face ID" on banking and brokerage apps', detail: 'Long-press GCash, Maya, BPI, BDO, DragonFi, or FirstMetroSec → Require Face ID for an extra unlock gate.' },
    { id: 'lockdown', cat: 'Optional', title: 'Review Lockdown Mode eligibility if high-risk', detail: 'Extreme protection for journalists, executives, or targeted individuals; disables some web/messaging conveniences.' }
  ]
};
