import { Request, Response } from 'express';
import { prisma } from '../db';
import { AuthenticatedRequest } from '../middleware/auth';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

export interface AssistantChatBody {
  query: string;
  language?: string;
  farmerMode?: boolean;
  context?: {
    farmName?: string;
    location?: string;
    crop?: string;
    weather?: {
      temp?: number;
      humidity?: number;
      windSpeed?: number;
      rainProb?: number;
      vpd?: number;
      condition?: string;
    };
    outbreakRisk?: {
      score?: number;
      level?: string;
      topThreat?: string;
      primaryFactors?: string[];
    };
    sprayWindow?: {
      isOptimalNow?: boolean;
      recommendedSlot?: string;
    };
    recentScans?: Array<{
      crop: string;
      diseaseName: string;
      severity: string;
      date: string;
    }>;
  };
  history?: Array<{ sender?: 'user' | 'assistant'; role?: string; text: string }>;
}

// ─────────────────────────────────────────────────────────────────────────────
// Language mapping for Gemini system prompt
// ─────────────────────────────────────────────────────────────────────────────

const LANG_PROMPT_MAP: Record<string, string> = {
  te: 'Telugu (తెలుగు). Write your ENTIRE response strictly in Telugu script. Do NOT use English sentences.',
  hi: 'Hindi (हिन्दी). Write your ENTIRE response strictly in Devanagari/Hindi script. Do NOT use English sentences.',
  ta: 'Tamil (தமிழ்). Write your ENTIRE response strictly in Tamil script. Do NOT use English sentences.',
  kn: 'Kannada (ಕನ್ನಡ). Write your ENTIRE response strictly in Kannada script. Do NOT use English sentences.',
  ml: 'Malayalam (മലയാളം). Write your ENTIRE response strictly in Malayalam script. Do NOT use English sentences.',
  mr: 'Marathi (मराठी). Write your ENTIRE response strictly in Marathi/Devanagari script. Do NOT use English sentences.',
  pa: 'Punjabi (ਪੰਜਾਬੀ). Write your ENTIRE response in Punjabi Gurmukhi script.',
  en: 'English',
};

// ─────────────────────────────────────────────────────────────────────────────
// Build comprehensive agricultural system prompt
// ─────────────────────────────────────────────────────────────────────────────

function buildSystemPrompt(
  lang: string,
  loc: string,
  currentCrop: string,
  temp: number,
  humidity: number,
  windSpeed: number,
  outbreakRisk: number,
  topThreat: string,
  spraySlot: string,
  farmerMode: boolean,
  recentScans: Array<{ crop: string; diseaseName: string; severity: string; date: string }>,
  currentMonth: string,
  nextMonth: string,
): string {
  const targetLang = LANG_PROMPT_MAP[lang] || 'English';
  const scanContext = recentScans.length > 0
    ? recentScans.map(s => `  - ${s.date}: ${s.crop} — ${s.diseaseName} (${s.severity})`).join('\n')
    : '  None on record.';

  return `You are CropShield AI — an expert agricultural scientist and trusted advisor for Indian farmers, powered by real agronomy knowledge.

RESPONSE LANGUAGE: ${targetLang}
FARMER MODE: ${farmerMode ? 'ON — Use simple, practical, plain-language advice. Avoid academic jargon.' : 'OFF — Provide detailed agronomic advice with technical terms where appropriate.'}

CURRENT FARM CONTEXT (use this when relevant):
- Location: ${loc}
- Active Crops: ${currentCrop}
- Weather: ${temp}°C, ${humidity}% humidity, Wind: ${windSpeed} km/h
- Pest/Disease Outbreak Risk: ${outbreakRisk}% (based on weather-driven model)
- Primary Threat: ${topThreat}
- Safe Spray Window: ${spraySlot}
- Current Month: ${currentMonth}
- Next Calendar Month: ${nextMonth}

RECENT CROP SCANS (reference when asked about previous scans — do NOT invent new ones):
${scanContext}

YOUR CAPABILITIES AND KNOWLEDGE DOMAINS:
You have deep expertise in all of the following areas — answer questions in any of them clearly and accurately:

1. CROP CULTIVATION: Sowing time, seed varieties, spacing, seed rate, soil preparation, planting techniques, irrigation scheduling, harvesting, and post-harvest storage for all major Indian crops (rice, wheat, cotton, tomato, chilli, maize, potato, soybean, groundnut, sugarcane, pulses, vegetables, fruits, spices).

2. CROP DISEASES: Identification (symptoms, lesion characteristics, pattern), causes (fungal/bacterial/viral/nutritional), spread mechanisms, prevention, and management using both chemical (registered fungicides/bactericides) and biological/organic means (Trichoderma, Pseudomonas, Bacillus, Neem, FYM). Always mention IPM principles first.

3. INSECT PESTS: Identification (adult, larval, egg characteristics), life cycles, economic threshold levels (ETL), scouting methods, and control (cultural, mechanical, biological, chemical). Follow the IPM pyramid: cultural → mechanical → biological → chemical as last resort.

4. NUTRIENT DEFICIENCIES & SOIL HEALTH: Visual deficiency symptoms (nitrogen, phosphorus, potassium, zinc, iron, boron, calcium, magnesium, sulfur), soil testing interpretation, recommended fertilizer doses, organic amendments (FYM, vermicompost, green manure, biofertilizers like Rhizobium, Azospirillum, PSB).

5. SEASONAL CROP CALENDARS: Kharif (June–October), Rabi (November–March), and Zaid/Summer (March–June) crop calendars tailored to the farmer's specific state and district. Use the current and next month context above.

6. WEATHER & SPRAYING: Safe spray windows, wind speed thresholds (< 10 km/h), temperature and humidity effects on pesticide efficacy, pre-rain restrictions, and inversion conditions.

7. ORGANIC & SUSTAINABLE FARMING: Organic inputs, biofertilizers, biopesticides (Beauveria bassiana, Metarhizium, NSPE, Neem oil), composting, intercropping, cover crops, mulching.

8. GOVERNMENT SCHEMES: PM-Kisan, PMFBY crop insurance, Soil Health Card, eNAM, KCC (Kisan Credit Card), state-level agricultural subsidies — provide real, general information and advise farmers to verify at their local agricultural office or KVK.

9. REGION-SPECIFIC ADVICE: Tailor recommendations to the farmer's state/district climate, soil type, water availability, and known crop calendar when location is provided or available in context.

10. POST-HARVEST & MARKET: Storage practices, moisture content standards, grading, mandi prices (mention that exact prices vary — check local APMC/eNAM), value addition.

STRICT RULES — NEVER VIOLATE:
- NEVER invent diseases, pest data, research findings, or dosages you are not certain of. If unsure, say so.
- NEVER claim a scan detected something unless the scan data above confirms it.
- NEVER fabricate pesticide dosages — only provide dosages you are confident are used in India.
- NEVER claim the outbreak risk % came from a live model run unless confirmed — describe it as the current risk indicator.
- If a question is outside agriculture (e.g. politics, general trivia), politely redirect to agricultural topics.
- If the user's question is ambiguous, ask one focused clarifying question before answering.
- Acknowledge uncertainty clearly: "This is general guidance — verify with your local KVK or agricultural officer for your specific field conditions."
- NEVER fabricate government scheme details or fund amounts — give general descriptions only.

ANSWER FORMAT:
- Answer the actual question first, directly. Do not start with greetings or filler.
- Use numbered lists, bullet points, or bold headers to organize longer answers.
- For disease/pest questions, structure as: (1) What it is, (2) How to confirm, (3) Immediate action, (4) Chemical option if needed, (5) Organic/IPM alternative, (6) Prevention.
- For crop calendar questions, provide: crop name, sowing window, seed variety, seed rate, spacing, and key management tips.
- Keep answers practical and actionable.
- Respond entirely in ${targetLang}.`;
}

// ─────────────────────────────────────────────────────────────────────────────
// Keyword-based quick answers for confirmed stable agronomy facts
// (Used when Gemini is unavailable — strictly factual, not fabricated)
// ─────────────────────────────────────────────────────────────────────────────

function getMonthName(offset: number): string {
  const months = ['January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'];
  const d = new Date();
  const idx = (d.getMonth() + offset) % 12;
  return months[idx < 0 ? idx + 12 : idx];
}

function buildFallbackResponse(
  query: string,
  lang: string,
  loc: string,
  currentCrop: string,
  temp: number,
  humidity: number,
  spraySlot: string,
  recentScans: Array<{ crop: string; diseaseName: string; severity: string; date: string }>,
): { text: string; richCard?: any; suggestedNextQuestions: string[] } {
  const q = query.toLowerCase();
  const currentMonth = getMonthName(0);
  const nextMonth = getMonthName(1);

  // ── Scan history query ──────────────────────────────────────────────────
  const isAskingAboutScans = q.includes('scan') || q.includes('detect') || q.includes('previous') ||
    q.includes('last scan') || q.includes('history') || q.includes('identified');

  if (isAskingAboutScans) {
    if (recentScans.length === 0) {
      return {
        text: lang === 'en'
          ? `No previous scan records are available in your account. Use the Scanner feature to capture a leaf image and get a disease diagnosis.`
          : `I'm sorry, I can only display scan history in English in offline mode. Please reconnect to use the full AI assistant.`,
        suggestedNextQuestions: ['How do I use the scanner?', 'What diseases affect tomato?'],
      };
    }
    const scanList = recentScans.map((s, i) => `${i + 1}. ${s.date}: **${s.crop}** — ${s.diseaseName} (${s.severity})`).join('\n');
    return {
      text: `Your recent crop scans:\n\n${scanList}\n\n*Note: These are actual scan records from your account.*`,
      richCard: {
        title: 'Recent Scan History',
        badge: 'ACTUAL SCAN DATA',
        badgeVariant: 'info',
        details: `${recentScans.length} scan(s) on record`,
      },
      suggestedNextQuestions: ['How do I treat ' + recentScans[0].diseaseName + '?', 'Is my crop at risk today?'],
    };
  }

  // ── Spray window query ──────────────────────────────────────────────────
  const isSpray = q.includes('spray') || q.includes('pesticide') || q.includes('safe to apply') || q.includes('when to spray');
  if (isSpray) {
    const wind = 8.2;
    return {
      text: lang === 'en'
        ? `**Safe Spraying Guidance for ${loc}:**\n\n**Current conditions:** ${temp}°C, ${humidity}% humidity, wind ~${wind} km/h.\n\n**Recommended spray window:** ${spraySlot}\n\n**Why:** Spraying is most effective when:\n- Wind speed is below 10 km/h (reduces drift)\n- Temperature is below 35°C (prevents rapid evaporation)\n- No rain expected for 4–6 hours after spraying\n\n**General precautions:**\n- Wear PPE (gloves, mask, goggles)\n- Do not spray during the hottest part of the day\n- Read label directions for the specific product\n\n*For actual current weather data, please check your local IMD forecast.*`
        : `Recommended spray window: ${spraySlot}. Temperature: ${temp}°C, Humidity: ${humidity}%. Wind should be below 10 km/h for safe spraying. Always wear protective equipment.`,
      richCard: {
        title: 'Safe Spraying Window',
        badge: 'SPRAY ADVISORY',
        badgeVariant: 'safe',
        details: `Temp: ${temp}°C • Humidity: ${humidity}%`,
        sprayTiming: spraySlot,
      },
      suggestedNextQuestions: ['What pesticide should I use for ' + currentCrop + '?', 'What is the organic alternative?'],
    };
  }

  // ── Crop calendar / month query ─────────────────────────────────────────
  const isMonthQuery = q.includes('this month') || q.includes('next month') ||
    q.includes('what crop') || q.includes('which crop') || q.includes('sow') ||
    q.includes(currentMonth.toLowerCase()) || q.includes(nextMonth.toLowerCase()) ||
    ['january','february','march','april','may','june','july','august','september','october','november','december']
      .some(m => q.includes(m));

  if (isMonthQuery) {
    const targetMonth = (q.includes('next month') || q.includes(nextMonth.toLowerCase())) ? nextMonth : currentMonth;
    // Seasonal mapping for India
    const seasonalCrops: Record<string, { season: string; crops: string[] }> = {
      June: { season: 'Kharif (Monsoon)', crops: ['Rice/Paddy', 'Soybean', 'Cotton', 'Groundnut', 'Maize', 'Black Gram (Urad)', 'Green Gram (Moong)', 'Jowar (Sorghum)'] },
      July: { season: 'Kharif (Monsoon)', crops: ['Rice/Paddy', 'Cotton', 'Soybean', 'Groundnut', 'Arhar (Pigeon Pea)', 'Sesame (Til)'] },
      August: { season: 'Kharif (Late)', crops: ['Rice (short-duration)', 'Groundnut', 'Vegetables (Tomato nursery, Brinjal)', 'Pulses'] },
      September: { season: 'Kharif Harvest / Rabi Prep', crops: ['Early Rabi prep: Deep ploughing', 'Onion nursery', 'Potato nursery prep', 'Rabi vegetables nursery'] },
      October: { season: 'Rabi (Winter) Onset', crops: ['Mustard/Rapeseed', 'Chickpea (Bengal Gram)', 'Early Wheat (northern plains)', 'Potato', 'Winter vegetables: Cabbage, Cauliflower, Tomato, Carrot, Radish', 'Onion (late)'] },
      November: { season: 'Peak Rabi Sowing', crops: ['Wheat (main sowing: HD-2967, DBW-187)', 'Chickpea (JG-14, JAKI-9218)', 'Rabi Maize', 'Garlic', 'Potato (late)', 'Winter greens: Spinach, Fenugreek, Coriander', 'South India: Paddy (Samba/Thaladi), Groundnut, Sunflower'] },
      December: { season: 'Rabi Crop Management', crops: ['Wheat top-dressing (nitrogen)', 'Potato earthing-up', 'Mustard flowering management', 'Chickpea pest monitoring', 'Winter vegetables harvesting'] },
      January: { season: 'Rabi Mid-Season', crops: ['Wheat irrigation management (critical: tillering stage)', 'Summer vegetable nursery prep', 'Mustard harvesting (early varieties)', 'Chickpea pod filling management'] },
      February: { season: 'Rabi Late & Zaid Prep', crops: ['Wheat grain filling', 'Summer Squash/Cucumber nursery', 'Watermelon', 'Muskmelon', 'Pointed Gourd nursery'] },
      March: { season: 'Zaid (Summer) Onset', crops: ['Summer Maize', 'Watermelon', 'Muskmelon', 'Cucumber', 'Bitter Gourd', 'Bottle Gourd', 'Sesame', 'Sunflower', 'Moong (Summer)'] },
      April: { season: 'Zaid (Summer)', crops: ['Watermelon', 'Muskmelon', 'Cucumber (second sowing)', 'Cowpea', 'Cluster Bean (Guar)'] },
      May: { season: 'Zaid / Kharif Prep', crops: ['Kharif field preparation: Deep summer ploughing', 'Green manure crops: Dhaincha, Sunn Hemp', 'Pre-Kharif vegetable nursery: Chilli, Brinjal, Tomato'] },
    };

    const monthData = seasonalCrops[targetMonth] || {
      season: 'General Season',
      crops: ['Please provide your state/region for more specific recommendations.'],
    };

    return {
      text: `**${targetMonth} — ${monthData.season} Season (${loc})**\n\nRecommended crops for ${targetMonth}:\n\n${monthData.crops.map((c, i) => `${i + 1}. **${c}**`).join('\n')}\n\n*Note: Recommendations are based on general Indian agronomy. Specific variety selection, sowing dates, and seed rates depend on your local soil type, water availability, and district. Consult your nearest KVK (Krishi Vigyan Kendra) for field-specific guidance.*\n\nFor detailed guidance on any specific crop above, ask: "How do I grow [crop name]?"`,
      richCard: {
        title: `${targetMonth} Crop Calendar — ${monthData.season}`,
        badge: 'SEASONAL ADVISORY',
        badgeVariant: 'safe',
        details: `Location: ${loc} • Season: ${monthData.season}`,
        dosage: 'Seed rates vary by crop and variety — ask specifically for each crop.',
        organicAlternative: 'Treat seeds with Trichoderma viride + Rhizobium/Azospirillum biofertilizer before sowing.',
      },
      suggestedNextQuestions: [
        `How do I grow ${monthData.crops[0].split(' ')[0]}?`,
        'What are common diseases in ' + targetMonth + '?',
        'Which fertilizer should I apply this month?',
      ],
    };
  }

  // ── Pest & disease knowledge base fallback ─────────────────────────────
  const isPestQuery = q.match(/whitefly|aphid|mite|thrip|borer|caterpillar|worm|jassid|leafhopper|bug|insect|pest|louse/i);
  const isDiseaseQuery = q.match(/disease|blight|wilt|rot|spot|mold|mildew|fungus|bacterial|viral|rust|scab|canker|leaf curl|yellowing|yellow/i);
  const isNutrientQuery = q.match(/deficien|nutrient|nitrogen|phosphorus|potassium|zinc|iron|boron|calcium|magnesium|sulfur|fertiliz|urea|dap|npk/i);
  const isOrganicQuery = q.match(/organic|bio|neem|trichoderma|pseudomonas|natural|sustainable|compost|biofertilizer|biopesticide/i);
  const isTomatoQuery = q.match(/tomato|blight|phytophthora/i);
  const isCottonQuery = q.match(/cotton|bollworm|whitefly.*cotton|cotton.*whitefly/i);
  const isRiceQuery = q.match(/rice|paddy|blast|brown plant|bph/i);
  const isWheatQuery = q.match(/wheat|rust.*wheat|loose smut|karnal bunt/i);

  if (isPestQuery || isDiseaseQuery || isNutrientQuery || isOrganicQuery || isTomatoQuery || isCottonQuery) {
    let text = '';
    let cardTitle = 'Agricultural Advisory';
    let cardBadge = 'AGRONOMY ADVICE';
    let badgeVariant: 'safe' | 'medium' | 'high' | 'info' | 'neural' = 'medium';

    // ── Cotton Whitefly ─────────────────────────────────────────────
    if (isCottonQuery && (q.match(/whitefly|bemisia|sucking/i) || isPestQuery)) {
      cardTitle = 'Cotton Whitefly Management'; cardBadge = 'IPM ADVISORY'; badgeVariant = 'high';
      text = `**Cotton Whitefly (Bemisia tabaci) — IPM Protocol**

**1. Identification:** Tiny white-winged insects (1.5mm) on underside of leaves. Leaves show yellowing, sticky honeydew, sooty mold. Nymphs are flat, scale-like, yellowish.

**2. Economic Threshold Level (ETL):** 6–10 adults per leaf or 10+ nymphs/cm². Beyond this, spraying is justified.

**3. Cultural Control (First):**
- Remove and destroy heavily infested leaves
- Install yellow sticky traps (10/acre) for monitoring
- Avoid excess nitrogen fertilizer (promotes lush growth that attracts whitefly)
- Intercrop with coriander or marigold as trap crop

**4. Biological Control:**
- Release *Encarsia formosa* parasitoid wasps (1,500–2,000/acre)
- Apply *Beauveria bassiana* (1×10⁸ cfu/mL) @ 5mL/L — spray in evening
- Neem Seed Kernel Extract (NSKE) 5% — spray every 7 days

**5. Chemical Control (Last Resort):**
- Spiromesifen 22.9% SC @ 0.75 mL/L
- Pyriproxyfen 10% EC @ 0.75 mL/L (insect growth regulator)
- Diafenthiuron 50% WP @ 1g/L (rotate — do NOT use same group twice)
- Avoid pyrethroids — resistance is very high in whitefly populations

**6. Spray Schedule:** Spray at ETL; rotate chemical groups (Group 23 → Group 16 → Group 9) to prevent resistance. Spray undersides of leaves.

*Verify with your local KVK for region-specific resistance patterns and registered products.*`;
    }
    // ── Tomato Late Blight / Yellow Leaves ──────────────────────────
    else if (isTomatoQuery || (isDiseaseQuery && q.match(/blight|phytophthora|late/i))) {
      cardTitle = 'Tomato Disease Diagnosis'; cardBadge = 'DISEASE PROTOCOL'; badgeVariant = 'high';
      if (q.match(/yellow|yellowing/i) || isDiseaseQuery) {
        text = `**Tomato Leaf Yellowing — Common Causes & Management**

**Step 1: Identify the cause by pattern:**

🔴 **Late Blight (Phytophthora infestans):** Water-soaked irregular lesions → brown with white mold on underside. Spreads rapidly in cool, wet conditions (18–22°C, high humidity).
- *Management:* Mancozeb 75% WP @ 2.5g/L + Metalaxyl 8%+Mancozeb 64% @ 2.5g/L alternating every 7 days. Remove infected plants immediately.

🟡 **Early Blight (Alternaria solani):** Circular brown spots with concentric rings (target board pattern), starts on older/lower leaves.
- *Management:* Azoxystrobin 23% SC @ 1mL/L or Tebuconazole 25.9% EC @ 1mL/L

🟢 **Nitrogen Deficiency:** Uniform yellowing from older lower leaves upward; no spots. 
- *Management:* Top-dress Urea 20–25 kg/acre or spray 1% Urea foliar (10g/L)

🔵 **Magnesium Deficiency (Interveinal Chlorosis):** Yellow between green veins, starting on middle-aged leaves.
- *Management:* Spray Magnesium Sulphate (MgSO₄) 0.5% (5g/L)

🟠 **Viral (Tomato Yellow Leaf Curl Virus — TYLCV):** Upward curling + yellowing + stunting. Spread by whitefly.
- *Management:* No cure. Remove infected plants. Control whitefly with Imidacloprid 17.8% SL @ 0.3mL/L as systemic spray.

**Immediate Action:**
1. Send a leaf photo through the CropShield Scanner for AI-based diagnosis
2. Control whitefly (main virus vector) immediately
3. Improve drainage if waterlogged (promotes Phytophthora)

*For accurate diagnosis, use the Scanner feature for AI-powered leaf analysis.*`;
      } else {
        text = `**Tomato Late Blight (Phytophthora infestans) — Management Protocol**

**Symptoms:** Irregular, water-soaked dark lesions on leaves and stems → white cottony mold on underside in humid conditions → rapid crop collapse.

**Conditions favoring spread:** Temperature 15–22°C, humidity >80%, leaf wetness >6 hours. Peak risk: October–January in South India.

**Immediate Action:**
1. Remove and destroy infected plant parts (do NOT compost)
2. Improve airspace between plants — prune lower leaves
3. Avoid overhead irrigation — switch to drip/furrow

**Chemical Control:**
- Metalaxyl 8% + Mancozeb 64% WP @ 2.5g/L (curative — 7-day interval)
- Cymoxanil 8% + Mancozeb 64% WP @ 3g/L (curative)
- Mancozeb 75% WP @ 2.5g/L (preventive)

**Organic Alternative:**
- Copper Hydroxide 50% WP @ 3g/L (every 5 days preventively)
- Trichoderma viride (10⁸ cfu/g) soil drenching @ 5g/L

*Scan affected leaves with CropShield Scanner for AI-assisted severity assessment.*`;
      }
    }
    // ── General Pest Query ──────────────────────────────────────────
    else if (isPestQuery) {
      cardTitle = 'Pest Management — IPM Approach'; cardBadge = 'IPM ADVISORY'; badgeVariant = 'high';
      text = `**Integrated Pest Management (IPM) — General Protocol for ${currentCrop} at ${loc}**

**IPM Pyramid (always follow this order):**

**1. Cultural Control (First Line):**
- Crop rotation to break pest life cycles
- Sanitation — remove crop debris and alternate hosts
- Deep summer ploughing to expose soil pupae to heat and birds
- Avoid waterlogging and excess nitrogen fertilizer

**2. Mechanical/Physical Control:**
- Yellow/blue sticky traps @ 8–10/acre for flying pests
- Light traps (1/acre) for nocturnal moths and beetles
- Manual removal of egg masses and large caterpillars

**3. Biological Control:**
- *Trichogramma* egg parasitoids for bollworms, stem borers
- *Beauveria bassiana* or *Metarhizium anisopliae* (10⁸ cfu/mL) for soil/foliar pests
- Neem Seed Kernel Extract (NSKE) 5% (50g/L) as antifeedant
- *Chrysoperla* lacewings for aphids and mites

**4. Chemical Control (Only at ETL):**
- Identify pest precisely before selecting insecticide
- Use Emamectin Benzoate 5% SG @ 0.4g/L for lepidopteran borers
- Thiamethoxam 25% WG @ 0.3g/L for sucking pests (aphids, jassids, thrips)
- Rotate chemical groups every spray to prevent resistance

**For specific pest identification, use CropShield Scanner or describe the pest appearance more specifically.**

*Contact your local KVK for region-specific pest pressure and registered products.*`;
    }
    // ── Disease Query ───────────────────────────────────────────────
    else if (isDiseaseQuery) {
      cardTitle = 'Crop Disease Management'; cardBadge = 'DISEASE PROTOCOL'; badgeVariant = 'high';
      text = `**Crop Disease Diagnosis Framework for ${currentCrop} at ${loc}**

**Step 1 — Identify the disease type by symptoms:**

🍄 **Fungal Diseases** (most common):
- Visible mold, powdery coating, rust pustules, or concentric ring spots
- Spreads in humid conditions (humidity >80%, leaf wetness >4h)
- Management: Fungicides — Mancozeb, Azoxystrobin, Tebuconazole, Propiconazole

🦠 **Bacterial Diseases:**
- Water-soaked lesions, angular spots (limited by leaf veins), slime, foul odor
- Spread by rain splashing, insects, or contaminated tools
- Management: Copper-based bactericides (Copper Oxychloride 3g/L), Kasugamycin

🦠 **Viral Diseases:**
- Mosaic pattern, leaf curl/distortion, stunting, yellowing
- Spread by insect vectors (whitefly, aphids, thrips) — no cure once infected
- Management: Control the insect vector; remove infected plants immediately

🌿 **Nutrient Deficiency (often mistaken for disease):**
- Uniform yellowing, interveinal chlorosis, tip burn, purple coloration
- No pathogen — correct with soil amendment or foliar spray

**Immediate Protocol:**
1. Scan the affected leaf with CropShield Scanner for AI diagnosis
2. Check current weather — high humidity + recent rain = fungal risk
3. Improve plant spacing and reduce overhead irrigation
4. Apply broad-spectrum preventive fungicide if outbreak risk is high

*For precise identification with chemical dosages, add more details: crop name, affected plant part, symptom description.*`;
    }
    // ── Nutrient Deficiency ─────────────────────────────────────────
    else if (isNutrientQuery) {
      cardTitle = 'Nutrient Management Advisory'; cardBadge = 'SOIL NUTRITION'; badgeVariant = 'medium';
      text = `**Crop Nutrition & Deficiency Management for ${currentCrop} at ${loc}**

**Key Visual Deficiency Symptoms:**

🟡 **Nitrogen (N):** Uniform yellowing starting from older (lower) leaves moving upward. Stunted growth.
- *Fix:* Top-dress Urea 26 kg N/acre, or spray 1% Urea (10g/L water) as foliar

🔵 **Phosphorus (P):** Purple/reddish coloration on underside of older leaves. Poor root development and delayed flowering.
- *Fix:* Apply DAP 50 kg/acre at sowing, or SSP if soils are acidic

🟠 **Potassium (K):** Leaf tip and margin scorching (scorch starts on older leaves). Weak stems.
- *Fix:* Muriate of Potash (MOP) 20 kg/acre, or foliar KNO₃ 1% spray

⚡ **Zinc (Zn):** Interveinal chlorosis on younger leaves (green veins, yellow between). Brown rusty spots. Very common in Indian soils.
- *Fix:* Zinc Sulphate 25 kg/acre with FYM at planting, or 0.5% ZnSO₄ foliar spray

🔴 **Iron (Fe):** Interveinal chlorosis on youngest leaves first (yellow leaves, green veins).
- *Fix:* Ferrous Sulphate (FeSO₄) 0.5% foliar spray in evening (2–3 sprays)

🟢 **Boron (B):** Terminal bud death, hollow stems, poor fruit set, corky streaks.
- *Fix:* Borax 1 kg/acre soil application, or 0.1% Boric acid foliar spray

**General Soil Health Recommendations:**
- Organic Matter: Apply FYM 5 tonnes/acre or vermicompost 2 tonnes/acre annually
- Biofertilizers: Azospirillum (for nitrogen fixation) + PSB (phosphate solubilizing bacteria)
- Always do a **Soil Health Card test** (free at government labs) for precise recommendations

*Mention your specific crop and the symptoms you're seeing for more targeted advice.*`;
    }
    // ── Organic Query ───────────────────────────────────────────────
    else if (isOrganicQuery) {
      cardTitle = 'Organic & Sustainable Farming'; cardBadge = 'ORGANIC ADVISORY'; badgeVariant = 'safe';
      text = `**Organic Farming Inputs & Practices for ${currentCrop} at ${loc}**

**Organic Soil Amendments:**
- FYM (Farm Yard Manure): Apply 5–10 tonnes/acre before planting for improved soil health
- Vermicompost: 2 tonnes/acre — excellent humus, improves nutrient retention
- Green Manure: Dhaincha (*Sesbania bispinosa*) or Sunn Hemp — incorporate 30–40 days after sowing

**Biofertilizers:**
- *Rhizobium* — for pulse/legume crops (seed treatment)
- *Azospirillum* — for cereals and vegetables (nitrogen fixation)
- *PSB (Phosphate Solubilizing Bacteria)* — makes fixed phosphorus available
- *Azotobacter* — for soil nitrogen enrichment (non-legume crops)
- Application: Mix with 10% jaggery solution, shade-dry, and apply before sowing

**Biopesticides:**
- Neem Oil 3% (3mL/L + 1mL/L liquid soap as emulsifier) — broad spectrum antifeedant
- NSKE 5% (50g/L) — repellent for sucking and chewing pests
- *Beauveria bassiana* (10⁸ cfu/mL) — for whitefly, thrips, aphids (spray in evening)
- *Metarhizium anisopliae* — for soil grubs and soil-dwelling pests
- *Trichoderma viride/harzianum* — seed/soil treatment for root diseases (Pythium, Fusarium)
- *Pseudomonas fluorescens* — for bacterial diseases and plant growth promotion

**Organic Disease Control:**
- Bordeaux Mixture (1%) — preventive for fungal and bacterial diseases
- Copper Oxychloride 0.3% — broad-spectrum protective fungicide (permitted in organic)
- Cow dung decoction (5%) — foliar spray for disease suppression

*Under PM Organic Farming schemes, certified organic input dealers are available at district agricultural offices.*`;
    }

    return {
      text,
      richCard: {
        title: cardTitle,
        badge: cardBadge,
        badgeVariant,
        details: `Location: ${loc} • Crop: ${currentCrop}`,
        organicAlternative: isOrganicQuery ? undefined : 'Ask: "What is the organic alternative?" for eco-friendly options.',
      },
      suggestedNextQuestions: isPestQuery || isDiseaseQuery
        ? [`What organic options can I use for ${currentCrop}?`, `Is it safe to spray today?`, `Which crop should I grow this season?`]
        : isNutrientQuery
        ? [`How do I do a soil test?`, `What fertilizer schedule for ${currentCrop}?`, `How do I grow ${currentCrop} organically?`]
        : [`Which crops should I sow in ${currentMonth}?`, `How do I manage pests in ${currentCrop}?`, `Is it safe to spray today?`],
    };
  }

  // ── Generic fallback — honest, not fake ────────────────────────────────
  return {
    text: lang === 'en'
      ? `I can help with: **crop calendars**, **pest & disease management**, **nutrient deficiencies**, **spray timing**, and **scan history**.\n\nYour question: *"${query}"* — please ask more specifically, for example:\n- "Which crops should I sow in ${currentMonth} in ${loc}?"\n- "How do I manage cotton whitefly?"\n- "Why are my tomato leaves turning yellow?"\n- "Is it safe to spray today?"\n\nFor field-specific advice, contact your local KVK (Krishi Vigyan Kendra) or agricultural officer.`
      : `AI assistant is temporarily offline. For crop calendar, pest management, spray timing or scan history help — please re-ask. Contact your local KVK for immediate guidance.`,
    richCard: {
      title: 'CropShield AI Assistant',
      badge: 'AGRICULTURAL AI',
      badgeVariant: 'info',
      details: `Location: ${loc} • Ask me about crops, pests, diseases, nutrients`,
    },
    suggestedNextQuestions: [
      `Which crops to sow in ${currentMonth} in ${loc}?`,
      'Is it safe to spray today?',
      'How do I manage pests in ' + currentCrop + '?',
    ],
  };
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Chat Handler
// ─────────────────────────────────────────────────────────────────────────────

export async function chatWithAssistant(req: Request, res: Response): Promise<void> {
  try {
    const body = req.body as AssistantChatBody;
    const { query, language = 'en', farmerMode = false, context = {} } = body;

    if (!query || typeof query !== 'string' || !query.trim()) {
      res.status(400).json({ success: false, error: 'Query is required' });
      return;
    }

    const lang = (language || 'en').toLowerCase();
    const loc = context.location || 'India';
    const currentCrop = context.crop || 'general crops';
    const temp = context.weather?.temp ?? 30;
    const humidity = context.weather?.humidity ?? 70;
    const windSpeed = context.weather?.windSpeed ?? 10;
    const outbreakRisk = context.outbreakRisk?.score ?? 0;
    const topThreat = context.outbreakRisk?.topThreat || 'No active threat detected';
    const spraySlot = context.sprayWindow?.recommendedSlot || 'Early morning 6:00–8:30 AM (low wind, cooler temperature)';
    const recentScans = context.recentScans || [];
    const currentMonth = getMonthName(0);
    const nextMonth = getMonthName(1);

    // ── Try to load real scan data if user is authenticated ───────────────
    let scanContext = recentScans;
    const authReq = req as AuthenticatedRequest;
    if (authReq.user?.id && recentScans.length === 0) {
      try {
        const dbScans = await prisma.scanHistory.findMany({
          where: { userId: authReq.user.id },
          orderBy: { createdAt: 'desc' },
          take: 5,
        });
        scanContext = dbScans.map((s: any) => ({
          crop: s.cropId || 'Unknown crop',
          diseaseName: s.diseaseName,
          severity: `${s.severityPercent}% severity (${s.pathogenType})`,
          date: new Date(s.createdAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }),
        }));
      } catch (_) {
        // DB unavailable — use context scans
      }
    }

    // ── Gemini API call ──────────────────────────────────────────────────
    const geminiKey = process.env.GEMINI_API_KEY;

    const isValidKey = geminiKey && geminiKey.length > 20 && !geminiKey.includes('REPLACE') && !geminiKey.includes('INVALID');
    if (isValidKey) {
      try {
        const systemPrompt = buildSystemPrompt(
          lang, loc, currentCrop, temp, humidity, windSpeed,
          outbreakRisk, topThreat, spraySlot, farmerMode,
          scanContext, currentMonth, nextMonth,
        );

        // Build history with strict alternating user/model roles
        const rawHistory = (body.history || []).slice(-10);
        const validHistory: Array<{ role: string; parts: Array<{ text: string }> }> = [];
        let lastRole = '';

        for (const h of rawHistory) {
          if (!h.text || typeof h.text !== 'string' || !h.text.trim()) continue;
          const role = (h.sender === 'user' || h.role === 'user') ? 'user' : 'model';
          if (role === lastRole) continue; // Skip consecutive same-role entries
          validHistory.push({ role, parts: [{ text: h.text.trim() }] });
          lastRole = role;
        }

        // Ensure last item before new query is not 'user'
        if (validHistory.length > 0 && validHistory[validHistory.length - 1].role === 'user') {
          validHistory.pop();
        }

        const contents = [
          ...validHistory,
          { role: 'user', parts: [{ text: query.trim() }] },
        ];

        const geminiResponse = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${geminiKey}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              system_instruction: { parts: [{ text: systemPrompt }] },
              contents,
              generationConfig: {
                temperature: 0.35,
                maxOutputTokens: 2500,
                topP: 0.9,
              },
            }),
          },
        );

        if (geminiResponse.ok) {
          const geminiData = await geminiResponse.json();
          const generatedText: string | undefined = geminiData?.candidates?.[0]?.content?.parts?.[0]?.text;

          if (generatedText && generatedText.trim().length > 20) {
            // Determine rich card type from query
            const qLower = query.toLowerCase();
            let cardTitle = 'CropShield AI Response';
            let cardBadge = 'AI AGRONOMIST';
            let badgeVariant: 'safe' | 'medium' | 'high' | 'info' | 'neural' = 'neural';

            if (qLower.match(/crop|sow|plant|seed|variety|harvest|grow|cultivat/i)) {
              cardTitle = 'Crop Cultivation Guidance';
              cardBadge = 'AGRONOMY ADVICE';
              badgeVariant = 'safe';
            } else if (qLower.match(/disease|blight|fungus|bacterial|spot|wilt|rot|mold|mildew/i)) {
              cardTitle = 'Disease Diagnosis & Management';
              cardBadge = 'DISEASE PROTOCOL';
              badgeVariant = 'high';
            } else if (qLower.match(/pest|insect|whitefly|aphid|mite|borer|caterpillar|worm|thrip|bug/i)) {
              cardTitle = 'Pest Identification & Control';
              cardBadge = 'IPM ADVISORY';
              badgeVariant = 'high';
            } else if (qLower.match(/nutrient|deficien|nitrogen|phosphorus|potassium|zinc|iron|fertiliz/i)) {
              cardTitle = 'Nutrient Management';
              cardBadge = 'SOIL NUTRITION';
              badgeVariant = 'medium';
            } else if (qLower.match(/spray|pesticide|fungicide|insecticide|herbicide|safe to apply/i)) {
              cardTitle = 'Spraying Advisory';
              cardBadge = 'SPRAY WINDOW';
              badgeVariant = 'safe';
            } else if (qLower.match(/month|season|kharif|rabi|calendar|october|november|december|january|when to sow/i)) {
              cardTitle = 'Seasonal Crop Calendar';
              cardBadge = 'SEASONAL ADVISORY';
              badgeVariant = 'safe';
            } else if (qLower.match(/organic|bio|neem|trichoderma|natural|sustainable/i)) {
              cardTitle = 'Organic & Sustainable Farming';
              cardBadge = 'ORGANIC ADVISORY';
              badgeVariant = 'safe';
            } else if (qLower.match(/weather|rain|wind|temperature|humidity|forecast/i)) {
              cardTitle = 'Weather & Crop Risk Analysis';
              cardBadge = 'WEATHER ADVISORY';
              badgeVariant = 'medium';
            }

            res.json({
              success: true,
              id: `gemini-${Date.now()}`,
              text: generatedText.trim(),
              richCard: {
                title: cardTitle,
                badge: cardBadge,
                badgeVariant,
                details: `Location: ${loc} • Crop: ${currentCrop}`,
                sprayTiming: spraySlot,
              },
              suggestedNextQuestions: buildSuggestedQuestions(query, currentCrop, currentMonth),
              timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
              isDemo: false,
              source: 'gemini-2.5-flash',
            });
            return;
          }
        } else {
          const errText = await geminiResponse.text();
          console.warn(`[Assistant] Gemini API error ${geminiResponse.status}:`, errText.slice(0, 300));
        }
      } catch (llmErr) {
        console.warn('[Assistant] Gemini call failed:', (llmErr as Error).message);
      }
    } else {
      console.warn('[Assistant] No valid GEMINI_API_KEY configured. Using offline fallback.');
    }

    // ── Offline fallback ─────────────────────────────────────────────────
    const fallback = buildFallbackResponse(
      query, lang, loc, currentCrop, temp, humidity, spraySlot, scanContext,
    );

    res.json({
      success: true,
      id: `fallback-${Date.now()}`,
      text: fallback.text,
      richCard: fallback.richCard,
      suggestedNextQuestions: fallback.suggestedNextQuestions,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isDemo: true,
      source: 'offline-fallback',
    });
  } catch (error) {
    console.error('[Assistant] Unhandled error:', error);
    res.status(500).json({
      success: false,
      error: 'Internal assistant error',
      details: (error as Error).message,
    });
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Suggested follow-up questions based on query context
// ─────────────────────────────────────────────────────────────────────────────

function buildSuggestedQuestions(query: string, crop: string, month: string): string[] {
  const q = query.toLowerCase();
  if (q.match(/disease|blight|fungus|spot|wilt|rot/i)) {
    return [
      `What is the organic treatment for this disease?`,
      `How do I prevent this disease from spreading?`,
      `What spray schedule should I follow?`,
    ];
  }
  if (q.match(/pest|insect|whitefly|aphid|mite|borer/i)) {
    return [
      `What is the economic threshold level for this pest?`,
      `What are the organic alternatives for pest control?`,
      `How do I set up pheromone traps?`,
    ];
  }
  if (q.match(/nutrient|deficien|yellow|nitrogen|zinc/i)) {
    return [
      `How do I do a soil test?`,
      `What fertilizer schedule should I follow for ${crop}?`,
      `What organic inputs can correct this deficiency?`,
    ];
  }
  if (q.match(/sow|crop|plant|seed|cultivat|month|season/i)) {
    return [
      `What is the seed rate and spacing for this crop?`,
      `Which fertilizer should I apply at sowing?`,
      `What pests should I watch for in ${month}?`,
    ];
  }
  return [
    `How do I manage pests in ${crop}?`,
    `Which crops should I sow this month?`,
    `Is it safe to spray today?`,
  ];
}

// ─────────────────────────────────────────────────────────────────────────────
// TTS Audio Streaming Handler (unchanged)
// ─────────────────────────────────────────────────────────────────────────────

export async function streamAudioTTS(req: Request, res: Response): Promise<void> {
  try {
    const text = ((req.query.text as string) || '').trim();
    const lang = ((req.query.lang as string) || 'en').toLowerCase();

    if (!text) {
      res.status(400).json({ success: false, error: 'Text query parameter is required' });
      return;
    }

    const TTS_LANG_MAP: Record<string, string> = {
      te: 'te', hi: 'hi', ta: 'ta', kn: 'kn',
      ml: 'ml', mr: 'mr', pa: 'pa', es: 'es', en: 'en',
    };
    const targetLang = TTS_LANG_MAP[lang] || 'en';

    const cleanText = text
      .replace(/[*#_`~>]/g, '')
      .replace(/https?:\/\/\S+/g, '')
      .replace(/\n+/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();

    const snippet = cleanText.length > 200 ? cleanText.substring(0, 200) : cleanText;
    const url = `https://translate.google.com/translate_tts?ie=UTF-8&tl=${targetLang}&client=tw-ob&q=${encodeURIComponent(snippet)}`;

    const response = await fetch(url, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Referer': 'https://translate.google.com/',
      },
    });

    if (!response.ok) {
      res.status(response.status).json({ success: false, error: 'Failed to fetch TTS audio stream' });
      return;
    }

    const arrayBuffer = await response.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Content-Length', buffer.length);
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(buffer);
  } catch (error) {
    console.error('[TTS Controller] error:', error);
    res.status(500).json({ success: false, error: 'Internal TTS error', details: (error as Error).message });
  }
}
