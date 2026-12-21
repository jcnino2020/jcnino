import { SOURCES, cite, sourcesFooter } from './sources-data.mjs';

export const PAGES_B = [
  /* ===================== 9. CONNECTIVITY (/17/connectivity) ===================== */
  {
    slug: 'connectivity',
    title: 'Connectivity',
    navTitle: 'Connectivity',
    description: 'Apple N1 wireless chip, Wi-Fi 7, Bluetooth 6, Thread, USB 3, NFC, dual SIM/eSIM, and verified Philippine carrier bands for Globe, Smart, and DITO.',
    ogImage: '/17/assets/img/hero-cosmic-orange.webp',
    badges: '<span class="badge badge-accent">Apple N1 Chip</span><span class="badge">Wi-Fi 7 + BT 6</span><span class="badge badge-blue">PH 5G Verified</span>',
    toc: [
      { id: 'n1', label: 'Apple N1, Wi-Fi 7 & Bluetooth 6' },
      { id: 'sim', label: 'PH physical SIM vs US eSIM-only' },
      { id: 'carriers', label: 'Globe, Smart & DITO bands' },
      { id: 'ports', label: 'NFC, GPS & USB-C 10 Gb/s' }
    ],
    body: `
      <h2 id="n1">Apple N1 wireless chip: Wi-Fi 7, Bluetooth 6 &amp; Thread</h2>
      <p>The iPhone 17 Pro Max debuts Apple’s custom <strong>N1 single-die wireless chip</strong> integrating <strong>Wi-Fi 7 (802.11be, up to 160 MHz, 2×2 MIMO)</strong>, <strong>Bluetooth 6</strong>, and <strong>Thread</strong> mesh networking directly into Apple silicon.${cite(2, 12)} Tighter power gating improves standby efficiency, AirDrop stability, and Personal Hotspot reliability compared to older third-party wireless combos.</p>

      <h2 id="sim">Regional SIM tray: Philippine/Global vs US imports</h2>
      <ul>
        <li><strong>Official Philippine / Global models:</strong> Include <strong>one physical nano-SIM slot plus eSIM support</strong> (dual active SIMs: nano-SIM + eSIM or dual eSIM).${cite(2, 18)} Easiest choice for Philippine travelers and DITO prepaid users.</li>
        <li><strong>US grey-market imports:</strong> Strictly <strong>eSIM-only</strong> with no physical SIM tray. Globe and Smart provision eSIM QR profiles smoothly; check current conversion steps before relying on a DITO physical prepaid SIM.${cite(17, 18, 19)}</li>
      </ul>

      <h2 id="carriers">Philippine 5G &amp; 4G/LTE band compatibility</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Carrier</th><th>5G Bands Used in PH</th><th>4G/LTE Bands Used</th><th>eSIM &amp; Notes</th></tr></thead>
          <tbody>
            <tr><td><strong>Globe Telecom</strong></td><td class="td-mono">n78 (3500 MHz)</td><td class="td-mono">B3, B8, B28a, B38, B40, B41</td><td>Prepaid &amp; Postpaid eSIM supported via GlobeOne app.${cite(17)}</td></tr>
            <tr><td><strong>Smart Communications</strong></td><td class="td-mono">n78 (3500), n41 (2500)</td><td class="td-mono">B1, B3, B5, B8, B28</td><td>Prepaid &amp; Postpaid eSIM available online &amp; in-store.${cite(18)}</td></tr>
            <tr><td><strong>DITO Telecommunity</strong></td><td class="td-mono">n41 (2500), n78 (3500)</td><td class="td-mono">B1, B28, B41</td><td>5G SA architecture; keep iOS updated for latest carrier bundle. eSIM conversion steps differ from Globe/Smart.${cite(19)}</td></tr>
          </tbody>
        </table>
      </div>

      <h2 id="ports">NFC, dual-frequency GPS &amp; USB-C</h2>
      <p>Rounding out connectivity: <strong>precision dual-frequency GPS</strong> (L1+L5) for dense BGC/Makati urban canyons, <strong>NFC with reader mode</strong> (tap-to-pay &amp; passport/ID chips), Ultra Wideband (2nd-gen) for Precision Finding with AirTags, and a bottom <strong>USB-C port rated for USB 3 (10 Gb/s)</strong> with DisplayPort output.</p>
      ${sourcesFooter([2, 12, 17, 18, 19])}
    `
  },

  /* ===================== 10. STORAGE (/17/storage) ===================== */
  {
    slug: 'storage',
    title: 'Storage Guide',
    navTitle: 'Storage',
    description: 'Compare iPhone 17 Pro Max 256GB, 512GB, 1TB, and 2TB capacities with Philippine prices and an interactive storage recommendation calculator.',
    ogImage: '/17/assets/img/hero-cosmic-orange.webp',
    badges: '<span class="badge badge-accent">256GB Base Tier</span><span class="badge">Up to 2TB Flash</span><span class="badge badge-blue">Interactive Calculator</span>',
    toc: [
      { id: 'tiers', label: '256GB vs 512GB vs 1TB vs 2TB' },
      { id: 'calculator', label: 'Interactive storage calculator' },
      { id: 'finance-rec', label: 'Best tier for finance-heavy daily users' }
    ],
    body: `
      <h2 id="tiers">Comparing all four storage tiers</h2>
      <p>The iPhone 17 Pro Max starts at <strong>256GB</strong> and introduces a massive <strong>2TB</strong> ceiling for mobile cinema shooters.${cite(1, 2, 8)} Expect roughly <strong>30–40 GB</strong> to be reserved for iOS, Apple Intelligence local models, and system data after a year of updates.</p>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Capacity</th><th>Usable After OS</th><th>PH Cash Range (PMC/BTB)</th><th>Best For</th></tr></thead>
          <tbody>
            <tr><td class="td-mono"><strong>256GB</strong></td><td class="td-mono">~215–220 GB</td><td class="td-mono">₱83,990 – ₱86,990</td><td>Banking, messaging, cloud-backed photos, casual 4K video${cite(14, 15)}</td></tr>
            <tr><td class="td-mono"><strong>512GB</strong></td><td class="td-mono">~470–475 GB</td><td class="td-mono">₱98,990 – ₱101,990</td><td>4–5 year ownership, travel 4K video, local photo libraries${cite(14, 15)}</td></tr>
            <tr><td class="td-mono"><strong>1TB</strong></td><td class="td-mono">~975 GB</td><td class="td-mono">₱113,990 – ₱116,990</td><td>Heavy 48MP ProRAW, frequent 4K60/120, large games${cite(14, 15)}</td></tr>
            <tr><td class="td-mono"><strong>2TB</strong></td><td class="td-mono">~1.95 TB</td><td class="td-mono">₱144,490 – ₱146,990</td><td>On-device ProRes RAW / Log 2 video archives${cite(14, 15)}</td></tr>
          </tbody>
        </table>
      </div>

      <h2 id="calculator">Interactive storage recommendation calculator</h2>
      <div class="panel">
        <div class="panel-head">
          <h3>Estimate your realistic multi-year footprint</h3>
          <p>Adjust your usage below to see which tier comfortably fits without paying the steep Apple flash premium unnecessarily.</p>
        </div>
        <form id="storage-calc">
          <div class="calc-grid">
            <div class="calc-field">
              <label for="calc-photos">Photos taken per year</label>
              <select id="calc-photos" name="photos">
                <option value="8">Light (~2,000 HEIF photos · ~8 GB/yr)</option>
                <option value="22" selected>Moderate (~5,000 photos · ~22 GB/yr)</option>
                <option value="60">Heavy / 48MP ProRAW (~60 GB/yr)</option>
                <option value="120">Enthusiast Photographer (~120 GB/yr)</option>
              </select>
            </div>
            <div class="calc-field">
              <label for="calc-video">Video recorded per year</label>
              <select id="calc-video" name="video">
                <option value="10">Light (occasional clips · ~10 GB/yr)</option>
                <option value="35" selected>Moderate (4K30 travel/family · ~35 GB/yr)</option>
                <option value="100">Heavy (4K60/120 clips · ~100 GB/yr)</option>
                <option value="220">ProRes / Log 2 internal (~220 GB/yr)</option>
              </select>
            </div>
            <div class="calc-field">
              <label for="calc-apps">Apps, banking, chats &amp; offline media</label>
              <select id="calc-apps" name="apps">
                <option value="35">Lean (banking + chat + Spotify · ~35 GB)</option>
                <option value="70" selected>Standard (apps + Viber/TG + docs · ~70 GB)</option>
                <option value="140">Heavy (Genshin/3D games + offline video · ~140 GB)</option>
              </select>
            </div>
            <div class="calc-field">
              <label for="calc-cloud">iCloud / external SSD offload</label>
              <select id="calc-cloud" name="cloud">
                <option value="0">None (keep everything on phone)</option>
                <option value="80" selected>Optimize iPhone Storage / yearly backup (−80 GB)</option>
                <option value="220">Aggressive cloud + SSD workflow (−220 GB)</option>
              </select>
            </div>
            <div class="calc-field">
              <label for="calc-years">Planned ownership duration</label>
              <select id="calc-years" name="years">
                <option value="2">2 years</option>
                <option value="3">3 years</option>
                <option value="4" selected>4 years</option>
                <option value="5">5+ years</option>
              </select>
            </div>
          </div>
          <div class="calc-result" aria-live="polite">
            <div style="font-size:0.78rem;text-transform:uppercase;letter-spacing:0.06em;color:var(--ink-muted)">Recommended Configuration</div>
            <div id="calc-tier" class="calc-result-tier">512GB</div>
            <div id="calc-gb" class="mono" style="font-size:0.86rem;color:var(--ink-secondary)">Estimated 4-year footprint</div>
            <div id="calc-price" style="font-weight:600;color:var(--accent-text)"></div>
            <p id="calc-reason" style="margin:6px 0 0;font-size:0.9rem"></p>
          </div>
        </form>
      </div>

      <h2 id="finance-rec">Recommendation for a finance-heavy everyday user</h2>
      <div class="callout accent">
        <p class="callout-title">256GB is genuinely enough — 512GB buys peace of mind</p>
        <p>Banking apps, e-wallets, brokers, PDFs, and statements take remarkably little space (typically under 15–20 GB combined). Paying ₱15,000 extra for <strong>512GB</strong> makes sense only if you expect to keep the phone 4–5 years without managing iCloud Photos or if you shoot frequent 4K travel clips. Skip 1TB and 2TB unless you shoot ProRAW/ProRes professionally.</p>
      </div>
      ${sourcesFooter([1, 2, 8, 14, 15])}
    `
  },

  /* ===================== 11. COMPARISON (/17/comparison) ===================== */
  {
    slug: 'comparison',
    title: 'iPhone 17 vs 18 Pro Max',
    navTitle: '17 vs 18 Pro Max',
    description: 'Interactive side-by-side comparison of the iPhone 17 Pro Max (2025) and iPhone 18 Pro Max (2026) covering display, A19 Pro vs A20 Pro, variable aperture camera, battery, weight, and Philippine pricing.',
    ogImage: '/17/assets/img/color-lineup.webp',
    badges: '<span class="badge badge-accent">Interactive Tool</span><span class="badge">2025 vs 2026 Flagships</span><span class="badge badge-blue">Verified Prices</span>',
    toc: [
      { id: 'compare-tool', label: 'Interactive comparison table' },
      { id: 'real-diffs', label: 'What actually changed on 18 Pro Max' },
      { id: 'value', label: 'Value verdict: PHP savings' }
    ],
    body: `
      <h2 id="compare-tool">Interactive specification comparison</h2>
      <p>Filter by category or toggle <strong>Differences only</strong> to highlight meaningful changes between the iPhone 17 Pro Max (Sept 2025) and iPhone 18 Pro Max (Sept 2026).${cite(2, 7, 16)}</p>

      <div class="panel">
        <div class="pill-bar" role="group" aria-label="Filter comparison by category">
          <button class="pill-btn" type="button" data-comp-cat="All" aria-pressed="true">All</button>
          <button class="pill-btn" type="button" data-comp-cat="Display" aria-pressed="false">Display</button>
          <button class="pill-btn" type="button" data-comp-cat="Performance" aria-pressed="false">Performance</button>
          <button class="pill-btn" type="button" data-comp-cat="Camera" aria-pressed="false">Camera</button>
          <button class="pill-btn" type="button" data-comp-cat="Battery" aria-pressed="false">Battery</button>
          <button class="pill-btn" type="button" data-comp-cat="Design" aria-pressed="false">Design</button>
          <button class="pill-btn" type="button" data-comp-cat="Price" aria-pressed="false">Price</button>
        </div>
        <label style="display:inline-flex;align-items:center;gap:8px;font-size:0.86rem;cursor:pointer;margin-bottom:14px">
          <input id="comp-diff-only" type="checkbox" style="accent-color:var(--accent);width:16px;height:16px" />
          <span>Show differences only</span>
        </label>
        <div class="table-wrap" style="margin:0">
          <table>
            <thead><tr><th>Feature</th><th>iPhone 17 Pro Max (2025)</th><th>iPhone 18 Pro Max (2026)</th><th>Delta</th></tr></thead>
            <tbody id="comp-tbody"></tbody>
          </table>
        </div>
      </div>

      <h2 id="real-diffs">The three genuine upgrades on the 18 Pro Max</h2>
      <ol>
        <li><strong>Variable aperture main camera (ƒ/1.48 – ƒ/4.0):</strong> Lets enthusiasts physically stop down the lens for deeper depth-of-field on close subjects and cleaner daylight shutter control — something fixed ƒ/1.78 optics cannot replicate optically.${cite(7, 16)}</li>
        <li><strong>A20 Pro chip (7-core GPU + sub-node architecture):</strong> Higher peak GPU and neural compute headroom, though both flagships share 12GB RAM and feel nearly indistinguishable in everyday banking, messaging, and web browsing.${cite(7, 16)}</li>
        <li><strong>~300 mAh larger battery (~5,391 vs ~5,088 mAh):</strong> Modest endurance bump at the cost of <strong>16 grams of extra weight</strong> (249 g vs 233 g).${cite(8, 16)}</li>
      </ol>

      <h2 id="value">The Philippine price gap changes everything</h2>
      <p>The iPhone 18 Pro Max launched with a steep global price hike ($1,299–$2,499 US; <strong>₱99,990–₱194,990 SRP in the Philippines</strong>).${cite(16)} At cash retail prices in December 2026, choosing the <strong>iPhone 17 Pro Max</strong> saves roughly:</p>
      <ul>
        <li><strong>256GB:</strong> ~₱7,000–₱16,000 saved (vs 18 Pro Max cash/SRP)</li>
        <li><strong>1TB:</strong> ~₱31,000–₱34,000 saved</li>
        <li><strong>2TB:</strong> ~₱48,000–₱50,500 saved</li>
      </ul>
      ${sourcesFooter([2, 7, 8, 14, 15, 16])}
    `
  },

  /* ===================== 12. PHILIPPINES (/17/philippines) ===================== */
  {
    slug: 'philippines',
    title: 'Philippine Pricing and Availability',
    navTitle: 'Philippines',
    description: 'Verified December 2026 Philippine pricing for the iPhone 17 Pro Max at Power Mac Center and Beyond the Box: SRP vs cash prices, 0% installments, Home Credit, GGives, and warranty.',
    ogImage: '/17/assets/img/color-lineup.webp',
    badges: '<span class="badge badge-accent">Prices Checked Dec 21, 2026</span><span class="badge badge-ok">Official PH Warranty</span>',
    toc: [
      { id: 'price-table', label: 'Authorized retailer price comparison' },
      { id: 'installments', label: 'Cash discounts vs installments' },
      { id: 'stock', label: 'Online listings vs branch inventory' },
      { id: 'warranty', label: 'Warranty & buying safety' }
    ],
    body: `
      <h2 id="price-table">Authorized reseller price comparison (Philippines)</h2>
      <p>Prices below reflect researched official listings from <strong>Power Mac Center</strong> and <strong>Beyond the Box</strong> as of <strong>December 21, 2026</strong>. Always confirm exact branch promo pricing before purchase — seasonal holiday markdowns shift frequently.${cite(14, 15)}</p>

      <div class="panel">
        <div class="pill-bar" role="group" aria-label="Filter prices by storage">
          <button class="pill-btn" type="button" data-ph-storage="All" aria-pressed="true">All tiers</button>
          <button class="pill-btn" type="button" data-ph-storage="256GB" aria-pressed="false">256GB</button>
          <button class="pill-btn" type="button" data-ph-storage="512GB" aria-pressed="false">512GB</button>
          <button class="pill-btn" type="button" data-ph-storage="1TB" aria-pressed="false">1TB</button>
          <button class="pill-btn" type="button" data-ph-storage="2TB" aria-pressed="false">2TB</button>
        </div>
        <div class="table-wrap" style="margin:0">
          <table>
            <thead><tr><th>Retailer</th><th>Storage</th><th>SRP</th><th>Cash / Straight</th><th>Installment Options</th><th>Link</th></tr></thead>
            <tbody id="ph-price-tbody"></tbody>
          </table>
        </div>
      </div>

      <h2 id="installments">Understanding SRP vs Cash / Straight discounts</h2>
      <p>Philippine Apple Premium Resellers typically quote two distinct numbers: <strong>SRP</strong> (used for 12–24 month 0% credit card installments) and a discounted <strong>Cash / Straight Payment</strong> price — often <strong>₱5,000 to ₱13,500 lower</strong> depending on storage tier.${cite(14, 15)}</p>
      <ul>
        <li><strong>Power Mac Center:</strong> Known for 0% installment promos (12–24 months) via BPI, Metrobank, EastWest, and UnionBank, plus deep cash/straight promos on 17 Pro Max inventory.${cite(14)}</li>
        <li><strong>Beyond the Box:</strong> Offers card installments up to 24 months plus fintech financing via <strong>Home Credit</strong> and <strong>GGives</strong>, alongside BoxTrade trade-in credits.${cite(15)}</li>
      </ul>

      <h2 id="stock">Online listings vs physical branch availability</h2>
      <div class="callout warn">
        <p class="callout-title">Inventory note (December 2026)</p>
        <p>Because the iPhone 18 Pro Max has been on shelves since September 2026, remaining <strong>iPhone 17 Pro Max</strong> stock varies sharply by branch. High-demand combinations — especially <strong>Cosmic Orange 256GB/512GB</strong> — sell out fastest online, while 1TB and 2TB units are often branch-limited. Always call or message the specific mall branch to verify physical color/storage stock before commuting.</p>
      </div>

      <h2 id="warranty">Warranty &amp; NTC safety checklist</h2>
      <ul>
        <li><strong>Official 1-year Apple Limited Warranty</strong> is honored at all AASPs nationwide (Power Mac Center Mobile Care, iStore, Switch, etc.) regardless of which authorized reseller issued your receipt.</li>
        <li><strong>Verify seal &amp; serial:</strong> Check the serial number on Apple’s official Coverage Check page at the counter before leaving the store, and keep the printed sales invoice.</li>
      </ul>
      ${sourcesFooter([6, 14, 15])}
    `
  },

  /* ===================== 13. ACCESSORIES (/17/accessories) ===================== */
  {
    slug: 'accessories',
    title: 'Cases and Accessories',
    navTitle: 'Accessories',
    description: 'Best cases, screen protectors, chargers, and MagSafe accessories for the iPhone 17 Pro Max — featuring an interactive Cosmic Orange + Matte Black case explorer.',
    ogImage: '/17/assets/img/case-techwoven.webp',
    badges: '<span class="badge badge-accent">Cosmic Orange + Matte Black</span><span class="badge">MagSafe / Qi2 25W</span>',
    toc: [
      { id: 'explorer', label: 'Interactive case pairing explorer' },
      { id: 'orange-black', label: 'Cosmic Orange + Matte Black spotlight' },
      { id: 'essentials', label: 'Chargers, power banks & glass' }
    ],
    body: `
      <h2 id="explorer">Interactive case combination explorer</h2>
      <p>Switch pairings below to see how Apple’s official cases and third-party favorites change the look, grip, and bulk of the 233 g aluminum unibody.${cite(1, 20, 21)}</p>
      <div class="panel">
        <div class="pill-bar" role="group" aria-label="Select case style">
          <button class="pill-btn" type="button" data-case-btn="matte" aria-pressed="true">Matte Black</button>
          <button class="pill-btn" type="button" data-case-btn="clear" aria-pressed="false">Clear</button>
          <button class="pill-btn" type="button" data-case-btn="silicone" aria-pressed="false">Silicone</button>
          <button class="pill-btn" type="button" data-case-btn="strap" aria-pressed="false">Crossbody Strap</button>
        </div>
        <div class="two-col" style="align-items:start;margin:0">
          <figure class="figure studio-light" style="margin:0">
            <img id="case-preview-img" src="/17/assets/img/case-techwoven.webp" alt="iPhone 17 Pro Max inside an official Apple TechWoven protective case" data-lightbox />
            <figcaption id="case-preview-title"><strong>Cosmic Orange + Matte Black</strong></figcaption>
          </figure>
          <div>
            <p id="case-preview-summary" style="margin-bottom:12px">High-contrast industrial pairing: matte dark perimeter frames the warm orange camera plateau without turning the phone into a neon brick.</p>
            <ul id="case-preview-list" style="font-size:0.9rem;margin-bottom:14px">
              <li>Caudabe Sheath (Black) — slim micro-etched matte grip, tactile anodized buttons, minimal bulk.</li>
              <li>Apple TechWoven Case (Dark/Black colorway) — woven texture with crisp Camera Control cover.</li>
              <li>Spigen Rugged Armor / Tough Armor (Matte Black) — budget-friendly corner air cushions around ₱1,200–₱2,200.</li>
              <li>Nomad Rugged Case (Black) — polycarbonate frame with raised camera lip for desk-flat stability.</li>
            </ul>
            <p id="case-preview-tradeoff" style="font-size:0.84rem;color:var(--ink-muted);margin:0">Hides the orange back glass, leaving only the camera plateau and button cutouts exposed — which is precisely why many buyers find it more office-friendly.</p>
          </div>
        </div>
      </div>

      <h2 id="orange-black">Why Cosmic Orange + Matte Black works so well</h2>
      <p>The wide anodized camera plateau turns a matte black case into a deliberate frame: 90% of the silhouette reads quiet, understated graphite-black during bank meetings or commutes, while the exposed warm copper-orange lens shelf delivers an unmistakable industrial accent. It hides fingerprints, protects soft aluminum corners from concrete chips, and keeps strong MagSafe magnet retention.</p>

      <div class="gallery-grid cols-3">
        <figure class="figure studio-light">
          <img src="/17/assets/img/case-clear.webp" alt="Apple Clear Case with MagSafe for iPhone 17 Pro Max" loading="lazy" data-lightbox />
          <figcaption><strong>Official Clear Case.</strong> Hard polycarbonate back preserves Cosmic Orange visibility.</figcaption>
        </figure>
        <figure class="figure studio-light">
          <img src="/17/assets/img/case-silicone.webp" alt="Apple Silicone Case with MagSafe for iPhone 17 Pro Max" loading="lazy" data-lightbox />
          <figcaption><strong>Official Silicone Case.</strong> High pocket grip with microfiber interior lining.</figcaption>
        </figure>
        <figure class="figure studio-light">
          <img src="/17/assets/img/crossbody-strap.webp" alt="Apple Crossbody Strap accessory" loading="lazy" data-lightbox />
          <figcaption><strong>Crossbody Strap.</strong> Hands-free security for crowded commutes and travel shoots.</figcaption>
        </figure>
      </div>

      <h2 id="essentials">Chargers, power banks &amp; screen protectors</h2>
      <ul>
        <li><strong>Wall charger (45W–65W GaN PD):</strong> Unlocks full fast-charge speed (50% in ~20 min) from Anker, UGREEN, or Apple’s 40W/60W adapter without buying Apple’s bulky single-port brick.</li>
        <li><strong>Screen protector:</strong> Look for <strong>AR-coated tempered glass</strong> if you want to preserve Ceramic Shield 2’s low-glare outdoor advantage.</li>
        <li><strong>MagSafe / Qi2 power bank:</strong> Choose a slim <strong>5,000 mAh Qi2</strong> magnetic pack for evening top-ups or a <strong>10,000 mAh USB-C PD</strong> bank for full-day travel.</li>
        <li><strong>USB 3.2 Gen 2 (10 Gb/s) cable:</strong> Required only if recording ProRes directly to an external SSD.</li>
      </ul>
      ${sourcesFooter([1, 2, 20, 21])}
    `
  },

  /* ===================== 14. OWNERSHIP (/17/ownership) ===================== */
  {
    slug: 'ownership',
    title: 'Long-Term Ownership',
    navTitle: 'Ownership',
    description: 'Expected iOS software support window, battery degradation, official US/PH repair pricing, AppleCare+, and 5-year ownership cost analysis.',
    ogImage: '/17/assets/img/hero-cosmic-orange.webp',
    badges: '<span class="badge badge-blue">5–7 yr Support Window</span><span class="badge">Repair &amp; Resale Analysis</span>',
    toc: [
      { id: 'support', label: 'Software & security update horizon' },
      { id: 'repairs', label: 'Official repair pricing' },
      { id: 'resale', label: 'Resale value & total cost' }
    ],
    body: `
      <h2 id="support">Expected software support horizon</h2>
      <p>Apple does not publish a fixed end-of-life date, but historically supports flagship Pro iPhones with major iOS releases for <strong>6 to 7 years</strong> plus additional security patches. Shipped on iOS 26 (Sept 2025) with <strong>12GB RAM and the A19 Pro</strong>, the iPhone 17 Pro Max is well-positioned for feature updates through roughly <strong>2031–2032</strong>.</p>

      <h2 id="repairs">Official Apple repair pricing (out-of-warranty vs AppleCare+)</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Service Type</th><th>Official US Price</th><th>AppleCare+ (US)</th><th>PH AASP Est. Note</th></tr></thead>
          <tbody>
            <tr><td><strong>Battery Replacement</strong></td><td class="td-mono">$119</td><td class="td-mono">$0 (&lt;80% health)</td><td>~₱7,000–₱7,500 est. out-of-warranty${cite(3, 13)}</td></tr>
            <tr><td><strong>Front Screen Only</strong></td><td class="td-mono">$379</td><td class="td-mono">$29</td><td>~₱23,000–₱24,000+ est. out-of-warranty${cite(3, 13)}</td></tr>
            <tr><td><strong>Back Glass Panel</strong></td><td class="td-mono">$159</td><td class="td-mono">$29</td><td>Modular rear panel replacement${cite(3, 13)}</td></tr>
            <tr><td><strong>Screen + Back Glass</strong></td><td class="td-mono">$469</td><td class="td-mono">$58</td><td>Combined incident rate${cite(13)}</td></tr>
            <tr><td><strong>Rear Camera Module</strong></td><td class="td-mono">$249</td><td class="td-mono">$99</td><td>Requires physical AASP diagnostic${cite(3, 13)}</td></tr>
          </tbody>
        </table>
      </div>
      <p style="font-size:0.84rem;color:var(--ink-muted)">Apple Philippines does not publish fixed national PHP repair prices online; local AASPs (Power Mac Center Mobile Care, iStore) provide exact quotations after physical inspection.${cite(3)}</p>

      <h2 id="resale">5-year ownership cost math</h2>
      <p>Buying the <strong>256GB at ₱83,990 cash</strong> and holding it for 5 years — factoring in one battery swap (~₱7,500) and a quality case + AR glass (~₱3,500) — totals roughly <strong>₱95,000</strong>, or <strong>~₱1,583 per month</strong> before resale value (typically 30–40% for clean units after 3 years in the PH secondary market). That compares favorably against upgrading every two years.</p>
      ${sourcesFooter([3, 13, 14])}
    `
  },

  /* ===================== 15. VERDICT (/17/verdict) ===================== */
  {
    slug: 'verdict',
    title: 'Final Buying Recommendation',
    navTitle: 'Final Verdict',
    description: 'Decisive, evidence-supported buying recommendation for the iPhone 17 Pro Max in December 2026: exact config, color, case, and when to pick the 18 Pro Max instead.',
    ogImage: '/17/assets/img/hero-cosmic-orange.webp',
    badges: '<span class="badge badge-accent">Decisive Verdict</span><span class="badge badge-ok">Strong Buy at Cash Pricing</span>',
    toc: [
      { id: 'summary', label: 'The bottom line' },
      { id: 'config', label: 'Recommended configuration' },
      { id: 'who', label: 'Who should buy 17 vs 18 Pro Max' }
    ],
    body: `
      <div class="callout accent">
        <p class="callout-title" style="font-size:1.05rem">Bottom Line — December 21, 2026</p>
        <p><strong>Buy the iPhone 17 Pro Max</strong> if you can find a verified authorized-reseller cash price near <strong>₱83,990–₱86,990 (256GB)</strong> or <strong>₱98,990–₱101,990 (512GB)</strong>. Because the iPhone 18 Pro Max jumped to ₱99,990–₱194,990 SRP, the 17 Pro Max is the clear value flagship of late 2026 — giving you the same 6.9-inch 120Hz OLED, 12GB RAM, triple 48MP cameras, vapor-chamber cooling, lighter 233 g body, and a unique Cosmic Orange finish for significantly less money.</p>
      </div>

      <h2 id="config">Our recommended everyday &amp; finance-heavy build</h2>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Choice</th><th>Pick</th><th>Why</th></tr></thead>
          <tbody>
            <tr><td><strong>Storage</strong></td><td><strong>256GB</strong> (or <strong>512GB</strong>)</td><td>256GB covers banking + cloud photos effortlessly; 512GB is ideal for 4–5 years with 4K video.</td></tr>
            <tr><td><strong>Finish</strong></td><td><strong>Cosmic Orange</strong> (or Silver)</td><td>Exclusive to 17 Pro; Silver wins for caseless wear resistance.</td></tr>
            <tr><td><strong>Case</strong></td><td><strong>Matte Black (Caudabe Sheath / TechWoven)</strong></td><td>Protects softer anodized aluminum corners and creates the clean Orange + Black contrast.</td></tr>
            <tr><td><strong>Charging</strong></td><td><strong>45W–65W GaN PD adapter</strong></td><td>Unlocks 50% in ~20 min fast charging.</td></tr>
            <tr><td><strong>Security</strong></td><td><strong>Stolen Device Protection + eSIM</strong></td><td>Essential for GCash, Maya, BPI, BDO, UnionBank, and brokerage apps.</td></tr>
          </tbody>
        </table>
      </div>

      <h2 id="who">Who should buy which phone?</h2>
      <div class="two-col">
        <div class="panel" style="margin:0">
          <h3 style="margin-top:0;color:var(--accent-text)">Buy iPhone 17 Pro Max if…</h3>
          <ul style="margin-bottom:0">
            <li>You want maximum flagship longevity per peso in the Philippines.</li>
            <li>You prioritize lighter weight (233 g vs 249 g) and Cosmic Orange styling.</li>
            <li>Your daily use mixes banking, productivity, travel photography, and casual 4K video.</li>
            <li>You prefer paying straight cash for ₱5k–₱13.5k authorized-reseller savings.</li>
          </ul>
        </div>
        <div class="panel" style="margin:0">
          <h3 style="margin-top:0;color:var(--blue)">Skip &amp; buy 18 Pro Max if…</h3>
          <ul style="margin-bottom:0">
            <li>You specifically want the <strong>variable-aperture (ƒ/1.48–ƒ/4.0)</strong> main camera.</li>
            <li>You want maximum battery capacity (~5,391 mAh) regardless of price or weight.</li>
            <li>You must have Black or Burgundy finishes rather than Orange/Blue/Silver.</li>
            <li>The ₱10,000–₱50,000 price premium does not matter to your budget.</li>
          </ul>
        </div>
      </div>
      ${sourcesFooter([1, 2, 8, 9, 14, 15, 16])}
    `
  },

  /* ===================== 16. SOURCES (/17/sources) ===================== */
  {
    slug: 'sources',
    title: 'Sources and References',
    navTitle: 'Sources',
    description: 'Complete categorized bibliography of all 21 official Apple, independent lab, Philippine retailer, carrier, and accessory sources cited in this buying guide.',
    ogImage: '/17/assets/img/hero-cosmic-orange.webp',
    badges: `<span class="badge badge-accent">${SOURCES.length} Verified Sources</span><span class="badge">Zero Wikipedia</span><span class="badge badge-blue">Accessed Dec 21, 2026</span>`,
    toc: [
      { id: 'cat-apple', label: 'Official Apple documentation' },
      { id: 'cat-lab', label: 'Independent testing & benchmarks' },
      { id: 'cat-ph', label: 'Philippine retailers & carriers' },
      { id: 'cat-acc', label: 'Accessory makers' }
    ],
    body: `
      <p>Every specification, benchmark, repair price, Philippine peso listing, and carrier compatibility note in this guide distinguishes between <strong>Apple-confirmed specifications</strong>, <strong>independent lab testing</strong>, <strong>retailer listings</strong>, and <strong>editorial conclusions</strong>. No Wikipedia citations and no fabricated URLs are used.</p>

      ${renderSourceGroup('cat-apple', 'Official Apple documentation', ['Official Apple'])}
      ${renderSourceGroup('cat-lab', 'Independent testing & benchmarks', ['Independent Testing'])}
      ${renderSourceGroup('cat-ph', 'Philippine retailers, publications & carriers', ['Philippine Retailer', 'Philippine Publication', 'Philippine Carrier'])}
      ${renderSourceGroup('cat-acc', 'Accessory manufacturers', ['Accessory Maker'])}
    `
  }
];

function renderSourceGroup(id, heading, categories) {
  const rows = SOURCES.filter(s => categories.includes(s.category)).map(s => `
    <tr id="src-${s.id}">
      <td class="td-mono"><strong>[${s.id}]</strong></td>
      <td>
        <strong>${s.publisher}</strong><br />
        <a href="${s.url}" target="_blank" rel="noopener noreferrer">${s.title} ↗</a>
      </td>
      <td><span class="badge">${s.category}</span></td>
      <td class="td-mono">${s.published}</td>
      <td class="td-mono">${s.accessed}</td>
    </tr>
  `).join('');
  return `
    <h2 id="${id}">${heading}</h2>
    <div class="table-wrap">
      <table>
        <thead><tr><th>ID</th><th>Source &amp; Document Title</th><th>Category</th><th>Published</th><th>Accessed</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>
    </div>`;
}
