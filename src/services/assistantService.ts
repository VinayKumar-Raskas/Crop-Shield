// CropShield AI - Assistant Service Adapter Architecture
// Multilingual, context-aware agronomic AI companion

import { LanguageCode } from './i18n';

export interface FarmAssistantContext {
  farmName: string;
  location: string;
  crop: string;
  weather: {
    temp: number;
    humidity: number;
    rainProb: number;
    windSpeed: number;
    vpd: number;
    condition: string;
  };
  outbreakRisk: {
    score: number;
    level: 'Low' | 'Moderate' | 'High' | 'Critical';
    topThreat: string;
    primaryFactors: string[];
  };
  sprayWindow: {
    isOptimalNow: boolean;
    recommendedSlot: string;
    windCondition: string;
    rainCondition: string;
  };
  recentScans: Array<{
    crop: string;
    diseaseName: string;
    severity: string;
    date: string;
  }>;
}

export interface AssistantPrescriptionCard {
  title: string;
  badge: string;
  badgeVariant: 'safe' | 'medium' | 'high' | 'info' | 'neural';
  details: string;
  dosage?: string;
  organicAlternative?: string;
  sprayTiming?: string;
  preventiveMeasures?: string[];
}

export interface AssistantChatRequest {
  query: string;
  language: LanguageCode;
  farmerMode: boolean;
  context?: FarmAssistantContext;
  history?: Array<{ sender: 'user' | 'assistant'; text: string }>;
}

export interface AssistantChatResponse {
  id: string;
  text: string;
  richCard?: AssistantPrescriptionCard;
  suggestedNextQuestions?: string[];
  timestamp: string;
  isDemo: boolean;
}

export interface IAssistantService {
  generateResponse(req: AssistantChatRequest): Promise<AssistantChatResponse>;
  getDefaultContext(): FarmAssistantContext;
}

export const DEFAULT_FARM_CONTEXT: FarmAssistantContext = {
  farmName: 'My Farm Field',
  location: 'Your Farm',
  crop: 'Cotton & Tomato',
  weather: {
    temp: 34,
    humidity: 78,
    rainProb: 0,
    windSpeed: 8.2,
    vpd: 0.68,
    condition: 'Hot & Humid (High Evaporation)',
  },
  outbreakRisk: {
    score: 73,
    level: 'High',
    topThreat: 'Cotton Whitefly (Bemisia tabaci) & Tomato Late Blight',
    primaryFactors: ['High microclimate humidity (78%)', 'Elevated diurnal temp (34°C)', 'Leaf wetness duration (6.2h)'],
  },
  sprayWindow: {
    isOptimalNow: false,
    recommendedSlot: 'Tomorrow 06:00 AM – 08:30 AM',
    windCondition: 'Calm morning breeze (< 8 km/h)',
    rainCondition: '0% rain probability for 18h',
  },
  recentScans: [
    {
      crop: 'Tomato',
      diseaseName: 'Tomato Late Blight (Phytophthora infestans)',
      severity: 'Moderate (28% leaf area affected)',
      date: 'Today 09:15 AM',
    },
    {
      crop: 'Cotton',
      diseaseName: 'Cotton Whitefly Stippling (Bemisia tabaci)',
      severity: 'High (34 nymphs/leaf)',
      date: 'Yesterday 04:30 PM',
    },
  ],
};

// Intelligent Local Domain Engine with Multi-Lingual Agronomic Prescriptions
class DemoAssistantAdapter implements IAssistantService {
  public getDefaultContext(): FarmAssistantContext {
    return { ...DEFAULT_FARM_CONTEXT };
  }

  public async generateResponse(req: AssistantChatRequest): Promise<AssistantChatResponse> {
    // Simulate brief AI reasoning latency
    await new Promise((resolve) => setTimeout(resolve, 850));

    const ctx = req.context || this.getDefaultContext();
    const q = (req.query || '').toLowerCase();
    const lang = req.language || 'en';
    const isFarmer = req.farmerMode;

    let responseText = '';
    let card: AssistantPrescriptionCard | undefined = undefined;
    let nextQuestions: string[] = [];

    // Rule-Matching based on query intents
    const isNovemberNextMonth = q.includes('next month') || q.includes('november') || q.includes('nov') || q.includes('వచ్చే నెల') || q.includes('తరువాతి నెల') || q.includes('నవంబర్') || q.includes('अगले महीने') || q.includes('नवंबर') || q.includes('அடுத்த மாதம்') || q.includes('நவம்பர்') || q.includes('ಮುಂದಿನ ತಿಂಗಳು') || q.includes('ನವೆಂಬರ್') || q.includes('അടുത്ത മാസം') || q.includes('നവംബർ') || q.includes('पुढील महिना') || q.includes('नोव्हेंबर');
    const isOctober = q.includes('october') || q.includes('this month') || q.includes('రబీ') || q.includes('ఈ నెల') || q.includes('అక్టోబర్') || q.includes('अक्टूबर') || q.includes('इस महीने') || q.includes('அக்டோபர்') || q.includes('இந்த மாதம்') || q.includes('ಅಕ್ಟೋಬರ್') || q.includes('ಈ ತಿಂಗಳು') || q.includes('ಒಕ್ಟೋಬರ್') || q.includes('ഈ മാസം') || q.includes('ऑक्टोबर') || q.includes('या महिन्यात');
    const isGeneralCrop = q.includes('crop') || q.includes('plant') || q.includes('sow') || q.includes('better') || q.includes('which crop') || q.includes('పంట') || q.includes('విత్తు') || q.includes('फसल') || q.includes('बुवाई') || q.includes('பயிர்') || q.includes('நடவு') || q.includes('ಬೆಳೆ') || q.includes('ವಿತ್ತನೆ') || q.includes('വിള') || q.includes('शेती') || q.includes('पेरणी');
    const isSprayQuery = q.includes('spray') || q.includes('safe') || q.includes('wind') || q.includes('rain') || q.includes('छिड़क') || q.includes('தெளிக்க') || q.includes('చల్ల') || q.includes('తಳಿ') || q.includes('തளിക്ക') || q.includes('फवार');
    const isTomatoQuery = q.includes('tomato') || q.includes('blight') || q.includes('spot') || q.includes('टमाटर') || q.includes('தக்காளி') || q.includes('టమాటా') || q.includes('ಟೊಮೆಟೊ') || q.includes('തக்காளி') || q.includes('टोमॅटो');
    const isWhiteflyQuery = q.includes('whitefly') || q.includes('cotton') || q.includes('aphid') || q.includes('मक्खी') || q.includes('ஈ') || q.includes('దోమ') || q.includes('ನೊಣ') || q.includes('ഈച്ച') || q.includes('माशी') || q.includes('कपास') || q.includes('பருத்தி') || q.includes('పత్తి') || q.includes('ಹತ್ತಿ') || q.includes('പരുത്തി') || q.includes('कापूस');
    const isRiskQuery = q.includes('risk') || q.includes('weather') || q.includes('why') || q.includes('जोखिम') || q.includes('அபாயம்') || q.includes('ముప్పు') || q.includes('ಅಪಾಯ') || q.includes('സാധ്യത') || q.includes('धोका') || q.includes('मौसम') || q.includes('வானிலை') || q.includes('వాతావరణం');
    const isOrganicQuery = q.includes('organic') || q.includes('bio') || q.includes('neem') || q.includes('जैविक') || q.includes('இயற்கை') || q.includes('సేంద్రీయ') || q.includes('ಸಾವಯವ') || q.includes('ജൈവ') || q.includes('सेंद्रिय');

    if (isNovemberNextMonth) {
      if (lang === 'te') {
        responseText = `నవంబర్ నెల భారతదేశంలో **రబీ ప్రధాన విత్తనాల సీజన్ (Peak Rabi Sowing)**.
నవంబర్ నెలలో ${ctx.location} ప్రాంతానికి అత్యుత్తమ పంటల సిఫార్సులు:
1. **శనగలు (Bengal Gram / Chana):** నవంబర్ మొదటి పక్షం రోజుల్లో విత్తుకుంటే తక్కువ నీటితో అధిక దిగుబడి లభిస్తుంది (రకాలు: JG-14, JAKI-9218).
2. **మొక్కజొన్న (Winter Maize):** రబీ సీజన్‌లో వర్షాలు తగ్గిన తర్వాత మంచి మార్కెట్ డిమాండ్ ఉండే లాభదాయక పంట.
3. **గోధుమలు (Wheat):** నవంబర్ 1 నుండి 20 మధ్య విత్తుకోవడానికి అనువైన సమయం (రకాలు: HD-2967, PBW-343).
4. **వెల్లుల్లి మరియు ఆలస్యపు బంగాళాదుంప:** నవంబర్ మొదటి వారంలో నాటుకుంటే నాణ్యమైన దిగుబడి వస్తుంది.
5. **శీతాకాలపు కూరగాయలు:** టమాటా, క్యాబేజీ, కాలీఫ్లవర్, పాలకూర, మెంతికూర, కొత్తిమీర, క్యారెట్, ముల్లంగి.
6. **దక్షిణ భారతదేశంలో (${ctx.location}):** జొన్నలు, మినుములు, పెసలు, మిరప, సన్‌ఫ్లవర్ మరియు వేరుశనగ.`;
      } else if (lang === 'hi') {
        responseText = `नवंबर का महीना भारत में **मुख्य रबी बुवाई (Peak Rabi Season)** का सबसे उत्तम समय है।
नवंबर माह में ${ctx.location} क्षेत्र के लिए शीर्ष अनुशंसित फसलें:
1. **गेहूं (Wheat - मुख्य बुवाई):** 1 से 20 नवंबर के बीच समय पर बुवाई करने से कल्ले फूटते हैं और अधिकतम पैदावार मिलती है (किस्में: HD-2967, DBW-187, PBW-550)।
2. **चना (Chickpea/Chana):** 15 नवंबर तक चने की बुवाई पूर्ण कर लें। कम पानी में अधिक मुनाफा देता है (किस्में: JG-14, जाकी-9218)।
3. **मक्का (Rabi Maize):** मध्य एवं दक्षिण भारत में रबी मक्के की बुवाई के लिए उत्तम समय।
4. **लहसुन व आलू:** नवंबर के प्रथम पखवाड़े में रोपाई करने से कंद व गांठे मजबूत बनती हैं।
5. **शीतकालीन सब्जियां:** मटर, पालक, मेथी, धनिया, गाजर, मूली, फूलगोभी व पत्तागोभी।
6. **दक्षिण भारत के लिए (${ctx.location}):** ज्वार, चना, उड़द, मूंग, मिर्च, सूरजमुखी और रबी मूंगफली।`;
      } else if (lang === 'ta') {
        responseText = `நவம்பர் மாதம் இந்தியாவில் **ரபி பருவத்தின் முக்கிய நடவு மாதமாகும் (Peak Rabi Sowing)**.
நவம்பர் மாதத்தில் ${ctx.location} பகுதிக்கு பரிந்துரைக்கப்படும் சிறந்த பயிர்கள்:
1. **நெல் (சம்பா / தாளடி - Paddy Samba/Thaladi):** வடகிழக்கு பருவமழை காலத்தில் பாசன வசதி உள்ள இடங்களில் பிரதான பயிர்.
2. **நிலக்கடலை (Groundnut):** ரபி பருவ இறவை சாகுபடிக்கு ஏற்றது.
3. **பயறு வகைகள் (உளுந்து, பாசிப்பயறு, கொண்டைக்கடலை):** நெல் தரிசு நிலங்களிலும், மானாவாரி நிலங்களிலும் குறைந்த தண்ணீரில் அதிக மகசூல் தரும்.
4. **மக்காச்சோளம் & சோளம்:** குறைந்த பாசனத்தில் அதிக லாபம் தரும் குறுகிய கால பயிர்கள்.
5. **குளிர்கால காய்கறிகள்:** தக்காளி, மிளகாய், முட்டைக்கோஸ், காலிஃபிளவர், வெங்காயம், பூண்டு மற்றும் கீரை வகைகள் (கொத்தமல்லி, வெந்தயக்கீரை).
6. **சூரியகாந்தி & பருத்தி:** கோவில்பட்டி பகுதிக்கு உகந்த பணப்பயிர்கள்.`;
      } else if (lang === 'kn') {
        responseText = `ನವೆಂಬರ್ ತಿಂಗಳು ಭಾರತದಲ್ಲಿ **ರಬಿ ಹಂಗಾಮಿನ ಮುಖ್ಯ ಬಿತ್ತನೆ ಸಮಯವಾಗಿದೆ (Peak Rabi Sowing)**.
ನವೆಂಬರ್‌ನಲ್ಲಿ ${ctx.location} ಪ್ರದೇಶಕ್ಕೆ ಸೂಕ್ತವಾದ ಅತ್ಯುತ್ತಮ ಬೆಳೆಗಳು:
1. **ಗೋಧಿ (Wheat):** ನವೆಂಬರ್ 1 ರಿಂದ 20 ರ ನಡುವೆ ಬಿತ್ತನೆ ಮಾಡಿದರೆ ಉತ್ತಮ ಇಳುವರಿ ದೊರೆಯುತ್ತದೆ (ತಳಿಗಳು: HD-2967, DWR-162).
2. **ಕಡಲೆ (Bengal Gram):** ನವೆಂಬರ್ ಮಧ್ಯಭಾಗದೊಳಗೆ ಬಿತ್ತನೆ ಮುಗಿಸಿದರೆ ಕೀಟ ಬಾಧೆ ಕಡಿಮೆಯಾಗಿ ಅಧಿಕ ಲಾಭ ಸಿಗುತ್ತದೆ.
3. **ಮೆಕ್ಕೆಜೋಳ (Rabi Maize):** ಕಡಿಮೆ ನೀರಿನಲ್ಲಿ ಉತ್ತಮ ಇಳುವರಿ ನೀಡುವ ಲಾಭದಾಯಕ ಬೆಳೆ.
4. **ಬೆಳ್ಳುಳ್ಳಿ ಮತ್ತು ಆಲೂಗಡ್ಡೆ:** ನವೆಂಬರ್ ಮೊದಲ ವಾರದಲ್ಲಿ ನಾಟಿ ಮಾಡಲು ಸೂಕ್ತ.
5. **ತರಕಾರಿಗಳು:** ಟೊಮೆಟೊ, ಹೂಕೋಸು, ಎಲೆಕೋಸು, ಕ್ಯಾರೆಟ್, ಮೆಂತ್ಯ ಮತ್ತು ಪಾಲಕ್.`;
      } else if (lang === 'ml') {
        responseText = `നവംബർ മാസം **റാബി സീസണിലെ പ്രധാന കൃഷി സമയമാണ്**.
നവംബർ മാസത്തിൽ ${ctx.location} പ്രദേശത്ത് കൃഷി ചെയ്യാൻ ഏറ്റവും അനുയോജ്യമായ വിളകൾ:
1. **ശീതകാല പച്ചക്കറികൾ:** തക്കാളി, കാബേജ്, കോളിഫ്ലവർ, കാരറ്റ്, ബീറ്റ്റൂട്ട്, വെണ്ട, പയർ.
2. **ഇലക്കറികൾ:** ചീര, മല്ലിയില, ഉലുവയില.
3. **പയർവർഗ്ഗങ്ങൾ:** ചെറുപയർ, ഉഴുന്ന്, കടല.
4. **കിഴങ്ങുവർഗ്ಗങ്ങൾ:** ചേമ്പ്, മരച്ചീനി, ഉരുളക്കിഴങ്ങ്, വെളുത്തുള്ളി.
5. **ചോളം & സൂര്യകാന്തി:** ജലസേചന സൗകര്യമുള്ള സ്ഥലങ്ങളിൽ മികച്ച വിളവ് തരുന്നു.`;
      } else if (lang === 'mr') {
        responseText = `नोव्हेंबर महिना संपूर्ण भारतात **रब्बी हंगामाच्या मुख्य पेरणीचा सर्वोत्तम काळ** आहे.
नोव्हेंबरमध्ये ${ctx.location} परिसरासाठी शिफारस केलेली प्रमुख पिके:
1. **गहू (Wheat - मुख्य पेरणी):** १ ते २० नोव्हेंबर दरम्यान वेळेवर पेरणी केल्यास फुटवे चांगले फुटतात आणि भरघोस उत्पादन मिळते (वाण: समाधान, लोक-१, HD-2967).
2. **हरभरा (चना):** १५ नोव्हेंबरपर्यंत पेरणी पूर्ण करावी (वाण: दिग्विजय, जाकी ९२१८, विजय).
3. **रब्बी मका:** पाण्याचा ताण सहन करणारे व अधिक नफा देणारे पीक.
4. **लसूण आणि रब्बी कांदा:** चांगल्या पोषणासाठी नोव्हेंबरच्या पहिल्या पंधरवड्यात लागवड करा.
5. **भाजीपाला व पालेभाज्या:** कोबी, फ्लॉवर, गाजर, पालक, मेथी, कोथिंबीर, मटार.`;
      } else {
        responseText = `November is the prime window for **Peak Rabi Sowing** across India.
Top recommended crops for planting in November for ${ctx.location}:
1. **Wheat (Gehun - Main Season):** Sowing between Nov 01–Nov 25 yields peak tillering (Recommended varieties: HD-2967, PBW-550, DBW-187).
2. **Chickpea / Bengal Gram (Chana):** Complete sowing by mid-November for optimal pod formation before winter frost (Varieties: JG-14, JAKI-9218).
3. **Winter Maize & Sweet Corn:** High demand cash crop; ideal sowing in warm/temperate regions of South & Central India.
4. **Garlic & Late Potato:** Planting early November allows root establishment before extreme cold.
5. **Winter Greens & Vegetables:** Spinach (Palak), Fenugreek (Methi), Coriander, Radish, Beetroot, Knol-khol, Cabbage, and Cauliflower.
6. **South India Special (${ctx.location}):** Paddy (Samba/Thaladi), Pulses (Blackgram/Greengram in rice fallows), Sorghum (Cholam), Chillies, Sunflower, and Groundnut.`;
      }

      card = {
        title: 'November Peak Rabi Sowing Advisory',
        badge: 'SEASONAL CROP CALENDAR',
        badgeVariant: 'safe',
        details: `Agronomic Plan for ${ctx.location} • Rabi Cycle 2026`,
        dosage: 'Wheat seed rate: 40–45 kg/acre • Chickpea: 25–30 kg/acre',
        organicAlternative: 'Treat seeds with Rhizobium & Trichoderma viride @ 10g/kg seed before sowing',
        sprayTiming: ctx.sprayWindow.recommendedSlot,
        preventiveMeasures: [
          'Ensure optimum seedbed preparation with fine tilth and moisture retention',
          'Incorporate 4–5 tonnes of well-decomposed FYM per acre before last ploughing',
          'Apply basal NPK balanced dose based on local soil test card',
        ],
      };

      nextQuestions = [
        'Which crop is best for October?',
        'What chemical dosage should I mix for winter vegetables?',
        'Show me organic neem biopesticide recipe',
      ];
    } else if (isOctober || (isGeneralCrop && !isSprayQuery && !isTomatoQuery && !isWhiteflyQuery)) {
      if (lang === 'te') {
        responseText = `అక్టోబర్ నెల భారతదేశంలో రబీ (శీతాకాలపు) పంటల సాగుకు ఎంతో అనుకూలమైన సమయం.
మీ ప్రాంతం (${ctx.location}) మరియు నేల స్వభావాన్ని బట్టి అక్టోబర్‌లో ఈ పంటలు అత్యుత్తమమైనవి:
1. శనగలు (Bengal Gram / Chana): శీతాకాలపు తేమలో అధిక దిగుబడి ఇస్తుంది.
2. ఆవాలు (Mustard): తక్కువ నీటితో 90-100 రోజుల్లో పంట చేతికి వస్తుంది.
3. గోధుమలు (Wheat): అక్టోబర్ చివరి వారం నుండి విత్తుకోవచ్చు.
4. కూరగాయలు: టమాటా, క్యాబేజీ, కాలీఫ్లవర్, బఠానీ మరియు క్యారెట్ నాటడానికి అనువైన సమయం.
5. ఉల్లిపాయలు మరియు వెల్లుల్లి: రబీ సీజన్ కోసం నారు పోసుకోవచ్చు.`;
      } else if (lang === 'hi') {
        responseText = `अक्टूबर का महीना भारत में रबी सीजन की बुवाई के लिए सबसे उत्तम समय है।
इस मौसम में ${ctx.location} के लिए प्रमुख लाभकारी फसलें:
1. सरसों (Mustard): 10 से 25 अक्टूबर के बीच बुवाई सर्वोत्तम है।
2. चना (Chickpea/Gram): कम पानी में बेहतरीन उत्पादन देता है।
3. गेहूं (Wheat): अक्टूबर के अंतिम सप्ताह से अगेती बुवाई शुरू करें।
4. आलू व मटर: सब्जी की खेती के लिए अगेती मटर व आलू लगाने का सही समय।
5. शीतकालीन सब्जियां: पत्तागोभी, फूलगोभी, मूली, पालक और गाजर।`;
      } else if (lang === 'ta') {
        responseText = `அக்டோபர் மாதம் இந்தியாவில் ரபி (குளிர்கால) பயிர்களுக்கு மிகவும் ஏற்ற காலமாகும்.
${ctx.location} பகுதியில் அக்டோபர் மாதத்தில் பயிரிட சிறந்த பயிர்கள்:
1. கடலை மற்றும் பயறு வகைகள்: குறைந்த தண்ணீரில் நல்ல மகசூல் தரும்.
2. கடுகு: 90 நாட்களில் அறுவடைக்கு வரும் குறுகிய கால பயிர்.
3. தக்காளி மற்றும் குளிர்கால காய்கறிகள்: முட்டைக்கோஸ், காலிஃபிளவர், வெங்காயம்.
4. பருத்தி & மக்காச்சோளம்: பாசன வசதி உள்ள இடங்களில் ஏற்றது.`;
      } else if (lang === 'kn') {
        responseText = `ಅಕ್ಟೋಬರ್ ತಿಂಗಳು ರಬಿ ಬೆಳೆಗಳನ್ನು ಬಿತ್ತನೆ ಮಾಡಲು ಅತ್ಯುತ್ತಮ ಸಮಯವಾಗಿದೆ.
${ctx.location} ಪ್ರದೇಶದಲ್ಲಿ ಅಕ್ಟೋಬರ್‌ನಲ್ಲಿ ಬೆಳೆಯಲು ಸೂಕ್ತವಾದ ಬೆಳೆಗಳು:
1. ಕಡಲೆ (Bengal Gram): ಕಡಿಮೆ ನೀರಿನಲ್ಲಿ ಉತ್ತಮ ಇಳುವರಿ.
2. ಸಾಸಿವೆ (Mustard): ಅಲ್ಪಾವಧಿಯ ಲಾಭದಾಯಕ ಬೆಳೆ.
3. ಗೋಧಿ (Wheat): ಅಕ್ಟೋಬರ್ ಕೊನೆಯ ವಾರದಲ್ಲಿ ಬಿತ್ತನೆ ಆರಂಭಿಸಿ.
4. ತರಕಾರಿಗಳು: ಟೊಮೆಟೊ, ಈರುಳ್ಳಿ, ಕೋಸು, ಕ್ಯಾರೆಟ್.`;
      } else if (lang === 'ml') {
        responseText = `ಒಕ್ಟೋബർ മാസം റാബി കൃഷിക്ക് ഏറ്റവും അനുയോജ്യമായ സമയമാണ്.
${ctx.location} പ്രദേശത്ത് ഈ മാസത്തിൽ കൃഷി ചെയ്യാൻ അനുയോജ്യമായ വിളകൾ:
1. പച്ചക്കറികൾ: തക്കാളി, കാബേജ്, കോളിഫ്ലവർ, കാരറ്റ്, വെണ്ട.
2. പയർവർഗ്ഗങ്ങൾ: ചെറുപയർ, ഉഴുന്ന്.
3. കിഴങ്ങുവർഗ്ഗങ്ങൾ: ചേമ്പ്, കാച്ചിൽ, ഉരുളക്കിഴങ്ങ്.`;
      } else if (lang === 'mr') {
        responseText = `ऑक्टोबर महिना रब्बी हंगामातील पिकांच्या पेरणीसाठी अत्यंत योग्य काळ आहे.
${ctx.location} भागात ऑक्टोबरमध्ये लागवडीसाठी सर्वोत्तम पिके:
1. हरभरा (चना): कमी पाण्यात उत्तम उत्पादन देणारे पीक.
2. मोहरी (Mustard): ९०-१०० दिवसांत येणारे फायदेशीर पीक.
3. गहू (Wheat): ऑक्टोबरच्या शेवटच्या आठवड्यापासून पेरणी सुरू करावी.
4. रब्बी कांदा व भाजीपाला: बटाटा, मटार, कोबी, फ्लॉवर, गाजर.`;
      } else {
        responseText = `October marks the official onset of the **Rabi (Winter) Sowing Season** across India.
Top recommended crops for planting in October for ${ctx.location}:
1. **Mustard & Rapeseed (Sarson):** Sowing window between Oct 10–Oct 25 ensures peak flowering before aphids peak.
2. **Chickpea / Bengal Gram (Chana):** Highly drought-resilient legume; requires low irrigation.
3. **Wheat (Gehun):** Early Rabi wheat sowing begins late October in central/northern plains.
4. **Potatoes & Green Peas:** Ideal temperature for tuberization and sweet pea pod development.
5. **Winter Cash Vegetables:** Tomato, Onion nursery, Cabbage, Cauliflower, Carrot, and Radish.`;
      }

      card = {
        title: 'October Rabi Sowing Advisory',
        badge: 'SEASONAL CROP CALENDAR',
        badgeVariant: 'safe',
        details: `Agronomic Calendar for ${ctx.location} • Soil Moisture: Optimal • Rabi Cycle 2026`,
        dosage: 'Mustard seed rate: 1.5–2 kg/acre • Chickpea: 25–30 kg/acre',
        organicAlternative: 'Treat seeds with Rhizobium & Trichoderma viride @ 10g/kg seed before sowing',
        sprayTiming: ctx.sprayWindow.recommendedSlot,
        preventiveMeasures: [
          'Perform deep summer ploughing followed by fine tilth preparation',
          'Incorporate 4–5 tonnes of well-decomposed FYM per acre before last ploughing',
          'Apply basal NPK balanced dose based on local soil test card',
        ],
      };

      nextQuestions = [
        'Which crop is best for next month?',
        'Is it safe to spray fungicide today?',
        'What chemical dosage should I mix?',
      ];
    } else if (isSprayQuery) {
      if (lang === 'te') {
        responseText = isFarmer
          ? `రేపు ఉదయం 06:00 నుండి 08:30 గంటల మధ్య మందు చల్లడం సురక్షితం. ఆ సమయంలో గాలి వేగం 8 కి.మీ లోపే ఉంటుంది మరియు వర్షం పడే అవకాశం లేదు.`
          : `మీ పొలం మైక్రోక్లైమేట్ ఆధారంగా: రేపు ఉదయం 06:00 - 08:30 గంటలు స్ప్రేయింగ్ కోసం ఉత్తమ సమయం. గాలి వేగం 8.2 km/h కంటే తక్కువ మరియు వర్ష సూచన 0% ఉంది. మధ్యాహ్నం 12 PM - 4 PM మధ్య అధిక ఉష్ణోగ్రత వల్ల మందు ఎవాపరేట్ అవుతుంది, కాబట్టి నివారించండి.`;
      } else if (lang === 'hi') {
        responseText = isFarmer
          ? `कल सुबह 06:00 से 08:30 बजे के बीच दवा छिड़कना सबसे अच्छा रहेगा। हवा की गति 8 किमी/घंटा से कम रहेगी और बारिश का कोई खतरा नहीं है।`
          : `स्थानीय मौसम डेटा के अनुसार: कल सुबह 06:00 AM – 08:30 AM दवा छिड़काव का सबसे अनुकूल समय है। हवा की गति शांत (8.2 km/h) रहेगी तथा अगले 18 घंटे बारिश की संभावना 0% है। दोपहर की तेज धूप में छिड़काव न करें।`;
      } else if (lang === 'ta') {
        responseText = isFarmer
          ? `நாளை காலை 06:00 முதல் 08:30 மணிக்குள் மருந்து தெளிப்பது மிகவும் பாதுகாப்பானது. காற்றின் வேகம் 8 கி.மீ-க்கு குறைவாகவும், மழை வாய்ப்பு இன்றியும் இருக்கும்.`
          : `கோவில்பட்டி வானிலை கணிப்புப்படி: நாளை காலை 06:00 AM – 08:30 AM மருந்து தெளிக்க உகந்த நேரம். காற்றின் வேகம் 8.2 கிமீ/மணிக்கும் குறைவு, 18 மணி நேரத்திற்கு மழை வாய்ப்பு இல்லை. நண்பகல் 12 - 4 மணி வரை வெப்ப ஆவியாதல் அதிகம் என்பதால் தவிர்க்கவும்.`;
      } else if (lang === 'kn') {
        responseText = isFarmer
          ? `ನಾಳೆ ಮುಂಜಾನೆ 06:00 ರಿಂದ 08:30 ಗಂಟೆಯೊಳಗೆ ಔಷಧಿ ಸಿಂಪಡಿಸುವುದು ಸುರಕ್ಷಿತ. ಆ ಸಮಯದಲ್ಲಿ ಗಾಳಿ ಶಾಂತವಾಗಿರುತ್ತದೆ ಮತ್ತು ಮಳೆ ಬರುವುದಿಲ್ಲ.`
          : `ಹವಾಮಾನ ದತ್ತಾಂಶದ ಪ್ರಕಾರ: ನಾಳೆ ಮುಂಜಾನೆ 06:00 AM – 08:30 AM ಸಿಂಪರಣೆಗೆ ಅತ್ಯುತ್ತಮ ಸಮಯ. ಗಾಳಿಯ ವೇಗ 8.2 km/h ಕಡಿಮೆ ಇದ್ದು, ಮುಂದಿನ 18 ಗಂಟೆ ಮಳೆ ಬರುವ ಸಾಧ್ಯತೆ ಶೂನ್ಯವಾಗಿದೆ.`;
      } else if (lang === 'ml') {
        responseText = isFarmer
          ? `നാളെ രാവിലെ 06:00 നും 08:30 നും ഇടയിൽ മരുന്ന് തളിക്കുന്നതാണ് ഏറ്റവും സുരക്ഷിതം. കാറ്റ് ശാന്തമായിരിക്കും, മഴ പെയ്യാൻ സാധ്യതയില്ല.`
          : `പ്രാദേശിക കാലാവസ്ഥ പരിശോധന പ്രകാരം: നാളെ രാവിലെ 06:00 AM – 08:30 AM മരുന്ന് തളിക്കാൻ ഏറ്റവും അനുയോജ്യമായ സമയമാണ്. കാറ്റിന്റെ വേഗത 8.2 km/h ന് താഴെയും മഴ സാധ്യത 0% മാണ്. ഉച്ചവെയിലിൽ മരുന്ന് തളിക്കുന്നത് ഒഴിവാക്കുക.`;
      } else if (lang === 'mr') {
        responseText = isFarmer
          ? `उद्या सकाळी ०६:०० ते ०८:३० दरम्यान औषध फवारणी करणे सुरक्षित राहील. वाऱ्याचा वेग कमी असेल आणि पावसाची शक्यता नाही.`
          : `हवामान विश्लेषणानुसार: उद्या सकाळी ०६:०० AM – ०८:३० AM फवारणीसाठी योग्य वेळ आहे. वाऱ्याचा वेग 8.2 km/h पेक्षा कमी राहील व पुढील १८ तास पावसाची शक्यता ०% आहे. दुपारच्या उन्हात फवारणी टाळावी.`;
      } else {
        responseText = isFarmer
          ? `Tomorrow morning between 06:00 AM and 08:30 AM is the safest time to spray. Wind speed will be gentle (under 8 km/h) and there is zero rain.`
          : `Microclimate analysis for ${ctx.location}: Tomorrow 06:00 AM – 08:30 AM is the certified safe spraying window. Wind velocity is predicted at 8.2 km/h with 0% precipitation probability for 18 hours. Avoid spraying between 12 PM - 4 PM due to thermal evaporation drift.`;
      }

      card = {
        title: 'Certified Safe Spray Window',
        badge: 'OPTIMAL WINDOW',
        badgeVariant: 'safe',
        details: `Wind Speed: ${ctx.weather.windSpeed} km/h • Precipitation: 0% • Temp: ${ctx.weather.temp}°C`,
        sprayTiming: ctx.sprayWindow.recommendedSlot,
        preventiveMeasures: [
          'Use flat fan or hollow cone spray nozzles for uniform foliar coverage',
          'Calibrate knapsack pressure to 2.5–3.0 bar to avoid fine aerosol drift',
          'Wear protective gloves, mask, and spray along wind direction',
        ],
      };

      nextQuestions = [
        'What chemical dosage should I mix?',
        'Can I mix fungicide with micro-nutrients?',
        'What organic neem recipe can I use instead?',
      ];
    } else if (isTomatoQuery) {
      if (lang === 'te') {
        responseText = isFarmer
          ? `టమాటా ఆకు మచ్చల వ్యాధి (లేట్ బ్లైట్) కోసం సైమోక్సానిల్ + మాంకోజెబ్ మందును లీటరు నీటికి 2 గ్రాముల చొప్పున కలిపి పిచికారీ చేయండి. ఆకులపై పైనుండి నీరు పోయవద్దు.`
          : `మీ టమాటా పంటలో లేట్ బ్లైట్ (Phytophthora infestans) లక్షణాలు ఉన్నాయి. సిఫార్సు చేయబడిన నివారణ: సైమోక్సానిల్ 8% + మాంకోజెబ్ 64% WP @ 2.0 గ్రా/లీటరు (ఎకరాకు 400 గ్రా). సేంద్రీయ నియంత్రణకు ట్రైకోడెర్మా హర్జియానం @ 5 గ్రా/లీటరు వాడండి.`;
      } else if (lang === 'hi') {
        responseText = isFarmer
          ? `टमाटर के झुलसा रोग (लेट ब्लाइट) के लिए साइमोक्सानिल + मैंकोजेब दवा 2 ग्राम प्रति लीटर पानी में मिलाकर सुबह के समय छिड़कें।`
          : `टमाटर की पत्ती पर फाइटोफ्थोरा लेट ब्लाइट के लक्षण हैं। अनुशंसित रासायनिक उपचार: साइमोक्सानिल 8% + मैंकोजेब 64% WP @ 2.0 ग्राम/लीटर (400 ग्राम प्रति एकड़)। जैविक नियंत्रण के लिए ट्राइकोडर्मा विरिडी 5 ग्राम/लीटर का छिड़काव करें।`;
      } else if (lang === 'ta') {
        responseText = isFarmer
          ? `தக்காளி இலை கருகல் நோய்க்கு சைமோக்சானில் + மேன்கோசெப் மருந்தை ஒரு லிட்டர் தண்ணீருக்கு 2 கிராம் கலந்து தெளிக்கவும். செடிகளின் மேல் நீர் தேங்காமல் பார்த்துக் கொள்ளவும்.`
          : `தக்காளி பயிரில் லேட் பிளைட் (Phytophthora infestans) பூஞ்சாண தாக்குதல் கண்டறியப்பட்டுள்ளது. பரிந்துரை: சைமோக்சானில் 8% + மேன்கோசெப் 64% WP @ 2.0 கிராம்/லிட்டர் (ஏக்கருக்கு 400 கிராம்). இயற்கை முறையில் டிரைக்கோடெர்மா விரிடி @ 5 கிராம்/லிட்டர் தெளிக்கவும்.`;
      } else if (lang === 'kn') {
        responseText = isFarmer
          ? `ಟೊಮೆಟೊ ಎಲೆ ಕರಗು ರೋಗಕ್ಕೆ (ಲೇಟ್ ಬ್ಲೈಟ್) ಸೈಮೋಕ್ಸಾನಿಲ್ + ಮ್ಯಾಂಕೋಜೆಬ್ ಔಷಧಿಯನ್ನು 1 ಲೀಟರ್ ನೀರಿಗೆ 2 ಗ್ರಾಂ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.`
          : `ಟೊಮೆಟೊ ಬೆಳೆಯಲ್ಲಿ ಲೇಟ್ ಬ್ಲೈಟ್ ಶಿಲೀಂಧ್ರ ರೋಗ ಕಂಡುಬಂದಿದೆ. ಶಿಫಾರಸು: ಸೈಮೋಕ್ಸಾನಿಲ್ 8% + ಮ್ಯಾಂಕೋಜೆಬ್ 64% WP @ 2.0 ಗ್ರಾಂ/ಲೀಟರ್ (ಎಕರೆಗೆ 400 ಗ್ರಾಂ). ಸಾವಯವ ನಿಯಂತ್ರಣಕ್ಕೆ ಟ್ರೈಕೋಡರ್ಮಾ @ 5 ಗ್ರಾಂ/ಲೀಟರ್ ಬಳಸಿ.`;
      } else if (lang === 'ml') {
        responseText = isFarmer
          ? `തക്കാളി ഇലയിലെ കരിമ്പൻ രോഗത്തിന് (ലേറ്റ് ബ്ലൈറ്റ്) സൈമോക്സാനിൽ + മാങ്കോസെബ് 2 ഗ്രാം ഒരു ലിറ്റർ വെള്ളത്തിൽ കലക്കി തളിക്കുക.`
          : `തക്കാളിയിലെ ലേറ്റ് ബ്ലൈറ്റ് (Phytophthora infestans) ഫംഗസ് ബാധയ്ക്ക് ശുപാർശ ചെയ്യുന്ന മരുന്ന്: സൈമോക്സാനിൽ 8% + മാങ്കോസെബ് 64% WP @ 2.0 ഗ്രാം/ലിറ്റർ (ഏക്കറിന് 400 ഗ്രാം). ജൈവ രീതിയിൽ ട്രൈക്കോഡെർമ 5 ഗ്രാം/ലിറ്റർ പ്രയോഗിക്കുക.`;
      } else if (lang === 'mr') {
        responseText = isFarmer
          ? `टोमॅटोवरील करपा रोगासाठी सायमोक्सॅनिल + मॅन्कोझेब २ ग्रॅम प्रति लिटर पाण्यात मिसळून सकाळी फवारणी करा.`
          : `टोमॅटो पिकावर लेट ब्लाइट (Phytophthora infestans) बुरशीचा प्रादुर्भाव आहे. रासायनिक उपचार: सायमोक्सॅनिल 8% + मॅन्कोझेब 64% WP @ २.० ग्रॅम/लिटर (४०० ग्रॅम प्रति एकर). सेंद्रिय नियंत्रणासाठी ट्रायकोडर्मा ५ ग्रॅम/लिटर फवारावे.`;
      } else {
        responseText = isFarmer
          ? `For tomato late blight leaf spots, spray Cymoxanil + Mancozeb at 2 grams per liter of water during the calm morning window. Avoid overhead sprinkler irrigation.`
          : `Pathology report for Tomato Late Blight (Phytophthora infestans): Recommended curative fungicide: Cymoxanil 8% + Mancozeb 64% WP @ 2.0g/L water (400g/acre). For biological suppression, drench root zone with Trichoderma harzianum @ 5g/L.`;
      }

      card = {
        title: 'Tomato Late Blight Clinical Prescription',
        badge: 'HIGH SEVERITY FUNGAL',
        badgeVariant: 'high',
        details: 'Cymoxanil 8% + Mancozeb 64% WP (Systemic + Contact Dual Action)',
        dosage: '2.0 g per liter of water (400g / acre)',
        organicAlternative: 'Trichoderma harzianum @ 5.0 g/L + Pseudomonas fluorescens @ 5 ml/L',
        sprayTiming: ctx.sprayWindow.recommendedSlot,
        preventiveMeasures: [
          'Prune lower 6 inches of foliage to enhance aerodynamic ventilation',
          'Destroy and bury severely infected leaves away from field bunds',
          'Maintain copper oxychloride 50% WP @ 2.5g/L preventive barrier after rainfall',
        ],
      };

      nextQuestions = [
        'How many days after spraying should I inspect?',
        'Is it safe to harvest tomatoes 3 days after this spray?',
        'Show me nearby community outbreak reports for tomato',
      ];
    } else if (isWhiteflyQuery) {
      if (lang === 'te') {
        responseText = isFarmer
          ? `ప్రస్తుతం ఎండ (34°C) మరియు తేమ (78%) ఎక్కువగా ఉండటం వల్ల పత్తిలో తెల్లదోమ ముప్పు 73% ఉంది. ఎకరాకు 25 పసుపు రంగు జిగురు అట్టలను అమర్చండి మరియు డయాఫెంథియురాన్ మందును పిచికారీ చేయండి.`
          : `పత్తిలో తెల్లదోమ (Bemisia tabaci) ముప్పు 73% తీవ్రతతో ఉంది. ఉష్ణోగ్రత 34°C ఉండటం వల్ల నింఫ్స్ వేగంగా పెరుగుతాయి. నివారణ చర్య: ఎకరాకు 25 పసుపు జిగురు ట్రాప్‌లు ఏర్పాటు చేసి, డయాఫెంథియురాన్ 50% WP @ 1.2 గ్రా/లీ లేదా వేప నూనె 10,000 ppm @ 2 మి.లీ/లీ స్ప్రే చేయండి.`;
      } else if (lang === 'hi') {
        responseText = isFarmer
          ? `कपास में सफेद मक्खी का खतरा 73% (उच्च) है। खेत में प्रति एकड़ 25 पीले चिपचिपे कार्ड लगाएं और डायफेनथियुरॉन 1.2 ग्राम प्रति लीटर पानी में मिलाकर छिड़कें।`
          : `कपास में सफेद मक्खी (Bemisia tabaci) का खतरा 73% तक बढ़ गया है। 34°C तापमान और 78% आर्द्रता इसके प्रजनन के अनुकूल हैं। उपचार: प्रति एकड़ 25 पीले चिपचिपे जाल लगाएं और डायफेनथियुरॉन 50% WP @ 1.2 ग्राम/लीटर या नीम बीज अर्क (5%) का छिड़काव करें।`;
      } else if (lang === 'ta') {
        responseText = isFarmer
          ? `பருத்தியில் வெள்ளை ஈ தாக்குதல் அபாயம் 73% அதிகமாக உள்ளது. ஏக்கருக்கு 25 மஞ்சள் நிற ஒட்டும் பொறிகளை வைத்து, டயாபென்துரான் மருந்தை தெளிக்கவும்.`
          : `பருத்தியில் வெள்ளை ஈ (Bemisia tabaci) ஆபத்து 73% உயர்ந்துள்ளது. 34°C வெப்பமும் 78% ஈரப்பதமும் இதற்குக் காரணம். உடனடியாக ஏக்கருக்கு 25 மஞ்சள் ஒட்டும் பொறிகளை நிறுவவும். டயாபென்துரான் 50% WP @ 1.2 கிராம்/லிட்டர் அல்லது வேப்பெண்ணெய் 10000 ppm @ 2 மி.லி/லிட்டர் தெளிக்கவும்.`;
      } else if (lang === 'kn') {
        responseText = isFarmer
          ? `ಹತ್ತಿ ಬೆಳೆಯಲ್ಲಿ ಬಿಳಿ ನೊಣದ ಅಪಾಯ 73% ಹೆಚ್ಚಾಗಿದೆ. ಎಕರೆಗೆ 25 ಹಳದಿ ಅಂಟು ಬಲೆಗಳನ್ನು ಅಳವಡಿಸಿ, ಡಯಾಫೆಂಥಿಯುರಾನ್ ಔಷಧಿಯನ್ನು ಸಿಂಪಡಿಸಿ.`
          : `ಹತ್ತಿಯಲ್ಲಿ ಬಿಳಿ ನೊಣ (Bemisia tabaci) ಅಪಾಯ 73% ಕ್ಕೆ ಏರಿದೆ. 34°C ತಾಪಮಾನ ಕೀಟಗಳ ಬೆಳವಣಿಗೆಯನ್ನು ವೇಗಗೊಳಿಸುತ್ತದೆ. ಎಕರೆಗೆ 25 ಹಳದಿ ಬಲೆಗಳನ್ನು ಹಾಕಿ, ಡಯಾಫೆಂಥಿಯುರಾನ್ 50% WP @ 1.2 ಗ್ರಾಂ/ಲೀಟರ್ ಸಿಂಪಡಿಸಿ.`;
      } else if (lang === 'ml') {
        responseText = isFarmer
          ? `പരുത്തിയിൽ വെള്ളീച്ച ശല്യം 73% ഉയർന്നിട്ടുണ്ട്. ഏക്കറിന് 25 മഞ്ഞ കെണികൾ സ്ഥാപിക്കുകയും ഡയാഫെന്തിയുറോൺ മരുന്ന് തളിക്കുകയും ചെയ്യുക.`
          : `പരുത്തിയിലെ വെള്ളീച്ച (Bemisia tabaci) ഭീഷണി 73% ആയി ഉയർന്നു. ഉയർന്ന ചൂടും ഈർപ്പവുമാണ് കാരണം. ഏക്കറിന് 25 മഞ്ഞ പശക്കെണികൾ സ്ഥാപിക്കുക. ഡയാഫെന്തിയുറോൺ 50% WP @ 1.2 ഗ്രാം/ലിറ്റർ പ്രയോഗിക്കുക.`;
      } else if (lang === 'mr') {
        responseText = isFarmer
          ? `कापसावर पांढऱ्या माशीचा धोका ७३% आहे. शेतात एकरी २५ पिवळे चिकट सापळे लावा आणि डायफेंथिउरॉन १.२ ग्रॅम प्रति लिटर फवारा.`
          : `कापूस पिकावर पांढरी माशी (Bemisia tabaci) धोका ७३% वर पोहोचला आहे. ३४°C तापमान आणि ७८% आर्द्रता यामुळे कीड वाढते. नियंत्रण: एकरी २५ पिवळे चिकट सापळे लावा आणि डायफेंथिउरॉन 50% WP @ १.२ ग्रॅम/लिटर किंवा निंबोळी अर्क ५% फवारा.`;
      } else {
        responseText = isFarmer
          ? `Whitefly pest danger on cotton is high (73%) due to hot 34°C weather. Install 25 yellow sticky sheets per acre and spray Diafenthiuron 50% WP @ 1.2g per liter.`
          : `Entomological assessment for Cotton Whitefly (Bemisia tabaci): Outbreak danger index is 73% (High). Ambient 34°C temperature coupled with 78% RH accelerates nymphal instar maturation by 42%. Install 25 yellow sticky traps/acre and apply Diafenthiuron 50% WP @ 1.2g/L (240g/acre).`;
      }

      card = {
        title: 'Cotton Whitefly Outbreak Protocol',
        badge: 'CRITICAL INSECT ALERT',
        badgeVariant: 'high',
        details: 'Diafenthiuron 50% WP (Vapor & translaminar action against nymphs/adults)',
        dosage: '1.2 g per liter of water (240g / acre)',
        organicAlternative: 'Neem Seed Kernel Extract (NSKE 5%) or 10,000 ppm Neem Oil @ 2.5 ml/L',
        sprayTiming: ctx.sprayWindow.recommendedSlot,
        preventiveMeasures: [
          'Install 25 yellow sticky sticky traps/acre at 1 foot above crop canopy',
          'Spray undersides of leaves where nymph colonies congregate',
          'Avoid excessive synthetic pyrethroids to protect native predator Encarsia wasps',
        ],
      };

      nextQuestions = [
        'How to prepare homemade Neem Seed Kernel Extract (5%)?',
        'Are nearby cotton farms also infected?',
        'How does whitefly transmit cotton leaf curl virus?',
      ];
    } else if (isOrganicQuery) {
      if (lang === 'te') {
        responseText = isFarmer
          ? `సేంద్రీయ వేప కషాయం: 5 కేజీల వేప గింజల పొడిని 100 లీటర్ల నీటిలో రాత్రంతా నానబెట్టి, ఉదయం వడకట్టి 100 గ్రాముల సబ్బు పొడిని కలిపి పిచికారీ చేయండి. ఇది అన్ని రకాల రసం పీల్చే పురుగులను అరికడుతుంది.`
          : `సహజ సేంద్రీయ వేప విత్తనాల కషాయం (NSKE 5%): 5 కిలోల బాగా ఎండిన వేప గింజలను దంచి 10 లీటర్ల నీటిలో 12 గంటలు నానబెట్టండి. వడపోసి 100 లీటర్ల నీటిలో కలిపి 100 గ్రాముల ఖాదీ సబ్బును మిక్స్ చేసి పిచికారీ చేయండి.`;
      } else if (lang === 'hi') {
        responseText = isFarmer
          ? `देसी जैविक नीम काढ़ा: 5 किलो नीम की निंबोली पाउडर को 100 लीटर पानी में रात भर भिगोएं, सुबह छानकर 100 ग्राम साबुन घोल मिलाकर फसल पर छिड़कें।`
          : `जैविक नीम बीज अर्क (NSKE 5%): 5 किलो नीम की गिरी का चूर्ण 10 लीटर पानी में 12 घंटे भिगोएं। कपड़े से छानकर 100 लीटर पानी में मिलाएं तथा 100 ग्राम साबुन का घोल मिलाकर सुबह के समय छिड़काव करें।`;
      } else if (lang === 'ta') {
        responseText = isFarmer
          ? `இயற்கை வேப்பங்கொட்டை கரைசல்: 5 கிலோ வேப்பங்கொட்டை தூளை 100 லிட்டர் தண்ணீரில் ஊறவைத்து, வடிகட்டி 100 கிராம் சோப்பு தூள் கலந்து தெளிக்கவும். இது பூச்சிகளை விரட்டும்.`
          : `இயற்கை பூச்சி விரட்டி (NSKE 5%): 5 கிலோ வேப்பங்கொட்டை தூளை 10 லிட்டர் நீரில் 12 மணி நேரம் ஊறவைக்கவும். பின் வடிகட்டி 100 லிட்டர் நீரில் கலந்து, ஒட்டும் திரவமாக 100 கிராம் காதி சோப்பு சேர்த்து தெளிக்கவும்.`;
      } else if (lang === 'kn') {
        responseText = isFarmer
          ? `ಸಾವಯವ ಬೇವಿನ ಕಷಾಯ: 5 ಕೆಜಿ ಬೇವಿನ ಬೀಜದ ಪುಡಿಯನ್ನು 100 ಲೀಟರ್ ನೀರಿನಲ್ಲಿ ನೆನೆಸಿ, ಬೆಳಿಗ್ಗೆ ಸೋಸಿ 100 ಗ್ರಾಂ ಸೋಪ್ ಪುಡಿ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.`
          : `ಸಾವಯವ ಕೀಟನಾಶಕ NSKE 5%: 5 ಕೆಜಿ ಒಣಗಿದ ಬೇವಿನ ಬೀಜಗಳನ್ನು ಪುಡಿಮಾಡಿ 10 ಲೀಟರ್ ನೀರಿನಲ್ಲಿ 12 ಗಂಟೆ ನೆನೆಸಿ. ನಂತರ ಸೋಸಿ 100 ಲೀಟರ್ ನೀರಿಗೆ ಸೇರಿಸಿ, 100 ಗ್ರಾಂ ಸಾಬೂನು ದ್ರಾವಣ ಬೆರೆಸಿ ಸಿಂಪಡಿಸಿ.`;
      } else if (lang === 'ml') {
        responseText = isFarmer
          ? `ജൈവ വേപ്പെണ്ണ മിശ്രിതം: 1 ലിറ്റർ വെള്ളത്തിൽ 5 മില്ലി വേപ്പെണ്ണയും 2 ഗ്രാം സോപ്പും ചേർത്ത് നന്നായി ഇളക്കി തളിക്കുക. കീടങ്ങൾ നശിക്കും.`
          : `ജൈവ കീടനാശിനി (NSKE 5%): 5 കിലോഗ്രാം വേപ്പിൻകുരു പൊടിച്ച് 10 ലിറ്റർ വെള്ളത്തിൽ 12 മണിക്കൂർ കുതിർക്കുക. അരിച്ചെടുത്ത് 100 ലിറ്റർ വെള്ളത്തിൽ ചേർത്ത് 100 ഗ്രാം സോപ്പ് മിശ്രിതവും ചേർത്ത് തളിക്കുക.`;
      } else if (lang === 'mr') {
        responseText = isFarmer
          ? `सेंद्रिय निंबोळी अर्क: ५ किलो निंबोळी पावडर १०० लिटर पाण्यात रात्रभर भिजवून, सकाळी गाळून १०० ग्रॅम साबणाचा चुरा मिसळून फवारा.`
          : `सेंद्रिय निंबोळी अर्क (NSKE 5%): ५ किलो वाळलेली निंबोळी बारीक करून १० लिटर पाण्यात १२ तास भिजवावी. सुती कापडाने गाळून १०० लिटर पाण्यात मिसळावी व १०० ग्रॅम साबणाचा अर्क मिसळून सकाळी फवारणी करावी.`;
      } else {
        responseText = isFarmer
          ? `Organic Neem Seed Kernel Extract (5%): Soak 5 kg crushed neem seed powder in 100 liters of water overnight, strain through a cloth, mix 100g of soap powder, and spray.`
          : `Organic Bio-Formulation Protocol (NSKE 5% Extract): Crush 5 kg of matured neem seed kernels. Soak in 10 liters of water for 12 hours. Filter through muslin cloth, dilute to 100 liters with water, and add 100g neutral soap surfacant. Provides high azadirachtin repellent and anti-feedant efficacy against aphids, jassids, and whiteflies.`;
      }

      card = {
        title: 'Standard Organic Bio-Pesticide Recipe (NSKE 5%)',
        badge: '100% ORGANIC / BIO',
        badgeVariant: 'safe',
        details: 'Neem Seed Kernel Extract 5% (Natural Azadirachtin Antifeedant)',
        dosage: '50 g / Liter of water (5 kg per 100 L per acre)',
        sprayTiming: 'Early Morning (06:00 – 08:30 AM) or Late Afternoon (05:00 – 06:30 PM)',
        preventiveMeasures: [
          'Use freshly extracted neem seeds for maximum active azadirachtin content',
          'Repeat spray at 7-day intervals for complete pest lifecycle disruption',
          'Safe for beneficial honeybees and predatory ladybird beetles',
        ],
      };

      nextQuestions = [
        'How to prepare Agni Astra organic pest repellent?',
        'Can I mix Panchagavya with neem oil?',
        'What is the shelf life of homemade bio-pesticide?',
      ];
    } else {
      // General Contextual Advisory
      if (lang === 'te') {
        responseText = isFarmer
          ? `నమస్తే! మీ కోవిల్‌పట్టి పొలంలో ప్రస్తుత ఉష్ణోగ్రత 34°C మరియు తేమ 78% గా ఉంది. అధిక తేమ వల్ల తెగుళ్లు పెరిగే అవకాశం ఉంది. క్రమం తప్పకుండా పొలాన్ని తనిఖీ చేయండి. రేపు ఉదయం 6:00 నుండి 8:30 వరకు మందు చల్లడానికి మంచి సమయం.`
          : `కోవిల్‌పట్టి వ్యవసాయ క్షేత్ర నివేదిక: ప్రస్తుత మైక్రోక్లైమేట్ (34°C, 78% RH, VPD 0.68 kPa) ప్రకారం తెల్లదోమ మరియు లేట్ బ్లైట్ ప్రమాదం 73% (High) గా ఉంది. రసాయన లేదా సేంద్రీయ మందుల స్ప్రే కోసం రేపు ఉదయం 06:00 - 08:30 AM సమయం అనుకూలంగా ఉంది.`;
      } else if (lang === 'hi') {
        responseText = isFarmer
          ? `नमस्ते! आपके कोविलपट्टी खेत में तापमान 34°C और आर्द्रता 78% है। आज कीटों का खतरा ज्यादा है। खेत की नियमित निगरानी रखें। कल सुबह 06:00 से 08:30 बजे के बीच दवा छिड़काव का सबसे सुरक्षित समय है।`
          : `कोविलपट्टी फार्म विश्लेषण: वर्तमान मौसम (34°C, 78% RH, VPD 0.68 kPa) के कारण सफेद मक्खी एवं लेट ब्लाइट का जोखिम 73% (High) बना हुआ है। रोग नियंत्रण हेतु कल सुबह 06:00 AM – 08:30 AM के सुरक्षित विंडो में अनुशंसित दवा का छिड़काव करें।`;
      } else if (lang === 'ta') {
        responseText = isFarmer
          ? `வணக்கம்! உங்கள் கோவில்பட்டி பண்ணையில் வெப்பநிலை 34°C மற்றும் ஈரப்பதம் 78% உள்ளது. இதனால் இன்று பூச்சி அபாயம் அதிகம். பயிரை கவனமாக கண்காணிக்கவும். நாளை காலை 6:00 முதல் 8:30 வரை மருந்து தெளிக்க சிறந்த நேரம்.`
          : `கோவில்பட்டி வேளாண் அறிக்கை: தற்போதைய மைக்ரோ கிளைமேட் (34°C, 78% ஈரப்பதம், VPD 0.68 kPa) காரணமாக வெள்ளை ஈ மற்றும் லேட் பிளைட் ஆபத்து 73% (High) ஆக உள்ளது. நாளை காலை 06:00 - 08:30 AM உகந்த மருந்து தெளிக்கும் நேரமாகும்.`;
      } else if (lang === 'kn') {
        responseText = isFarmer
          ? `ನಮಸ್ಕಾರ! ನಿಮ್ಮ ಕೋವಿಲ್ಪಟ್ಟಿ ಜಮೀನಿನಲ್ಲಿ ತಾಪಮಾನ 34°C ಮತ್ತು ತೇವಾಂಶ 78% ಇದೆ. ಇಂದು ಕೀಟಗಳ ಅಪಾಯ ಹೆಚ್ಚಾಗಿದೆ. ನಾಳೆ ಮುಂಜಾನೆ 06:00 ರಿಂದ 08:30 ರವರೆಗೆ ಔಷಧಿ ಸಿಂಪಡಿಸಲು ಉತ್ತಮ ಸಮಯ.`
          : `ಕೋವಿಲ್ಪಟ್ಟಿ ಕೃಷಿ ವರದಿ: ಪ್ರಸ್ತುತ ಹವಾಮಾನ (34°C, 78% RH) ಕಾರಣದಿಂದಾಗಿ ಬಿಳಿ ನೊಣ ಮತ್ತು ಶಿಲೀಂಧ್ರ ರೋಗದ ಅಪಾಯ 73% (High) ಇದೆ. ರೋಗ ಹತೋಟಿಗೆ ನಾಳೆ ಮುಂಜಾನೆ 06:00 AM – 08:30 AM ಸೂಕ್ತ ಸಮಯವಾಗಿದೆ.`;
      } else if (lang === 'ml') {
        responseText = isFarmer
          ? `നമസ്കാരം! നിങ്ങളുടെ കോവിൽപട്ടി കൃഷിയിടത്തിൽ താപനില 34°C ഉം ഈർപ്പം 78% ഉം ആണ്. ഇന്ന് കീടബാധ സാധ്യത കൂടുതലാണ്. നാളെ രാവിലെ 06:00 നും 08:30 നും ഇടയിൽ മരുന്ന് തളിക്കുന്നത് ഉചിതമായിരിക്കും.`
          : `കോവിൽപട്ടി കാർഷിക വിശകലനം: നിലവിലെ അന്തരീക്ഷ സ്ഥിതി (34°C, 78% ഈർപ്പം) പ്രകാരം വെള്ളീച്ച, ലേറ്റ് ബ്ലൈറ്റ് രോഗസാധ്യത 73% (High) ആണ്. നാളെ രാവിലെ 06:00 - 08:30 AM സമയത്ത് മരുന്ന് തളിക്കുന്നത് സുരക്ഷിതമാണ്.`;
      } else if (lang === 'mr') {
        responseText = isFarmer
          ? `नमस्कार! तुमच्या कोविलपट्टी शेतात तापमान ३४°C आणि आर्द्रता ७८% आहे. आज किडींचा प्रादुर्भाव वाढू शकतो. उद्या सकाळी ०६:०० ते ०८:३० दरम्यान फवारणी करणे फायदेशीर ठरेल.`
          : `कोविलपट्टी कृषी अहवाल: सध्याच्या हवामानानुसार (३४°C, ७८% RH, VPD 0.68 kPa) पांढरी माशी व करपा रोगाचा धोका ७३% (High) आहे. रोग नियंत्रणासाठी उद्या सकाळी ०६:०० AM – ०८:३० AM या सुरक्षित वेळेत फवारणी करावी.`;
      } else {
        responseText = isFarmer
          ? `Welcome! For your field in ${ctx.location}, the weather is 34°C with 78% humidity. Outbreak risk is High (73%). Inspect your leaves regularly and remember the safest spray window is tomorrow 06:00 AM to 08:30 AM.`
          : `Field Telemetry Summary for ${ctx.location}: Current microclimate sensors report 34°C, 78% relative humidity, and VPD of 0.68 kPa. XGBoost pest risk index is elevated at 73% (High) primarily driven by Cotton Whitefly and Tomato Late Blight sporulation. The certified safe spraying window opens tomorrow 06:00 AM – 08:30 AM before wind velocity climbs.`;
      }

      card = {
        title: 'Real-Time Farm Diagnostic Summary',
        badge: '73% PEST DANGER (HIGH)',
        badgeVariant: 'high',
        details: `Location: ${ctx.location} • Active Crops: ${ctx.crop} • Temp: ${ctx.weather.temp}°C • Humidity: ${ctx.weather.humidity}%`,
        sprayTiming: ctx.sprayWindow.recommendedSlot,
        preventiveMeasures: [
          'Maintain daily scouting on upper and lower foliar surfaces',
          'Deploy pheromone and sticky monitoring traps across all plot borders',
          'Keep farm drainage channels open to prevent standing water humidity pools',
        ],
      };

      nextQuestions = [
        'Is it safe to spray fungicide today?',
        "What's wrong with my tomato leaf scan?",
        'Show me the best bio-pesticide recipe for aphids',
      ];
    }

    return {
      id: `bot-${Date.now()}`,
      text: responseText,
      richCard: card,
      suggestedNextQuestions: nextQuestions,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      isDemo: true,
    };
  }
}

// Backend Proxied Adapter (Zero Client-Side API Keys)
class BackendAssistantAdapter implements IAssistantService {
  private demoFallback = new DemoAssistantAdapter();
  private apiUrl = (
    import.meta.env.VITE_API_URL !== undefined && import.meta.env.VITE_API_URL !== ''
      ? import.meta.env.VITE_API_URL
      : (import.meta.env.DEV ? 'http://localhost:5000' : '')
  ) + '/api/assistant/chat';

  public getDefaultContext(): FarmAssistantContext {
    return this.demoFallback.getDefaultContext();
  }

  public async generateResponse(req: AssistantChatRequest): Promise<AssistantChatResponse> {
    const token = localStorage.getItem('cropshield_jwt_token');

    try {
      const res = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          query: req.query,
          language: req.language,
          farmerMode: req.farmerMode,
          context: req.context || this.getDefaultContext(),
          history: req.history || [],
        }),
      });

      if (!res.ok) {
        throw new Error(`Server returned ${res.status}`);
      }

      const data = await res.json();
      return {
        id: data.id || `bot-${Date.now()}`,
        text: data.text,
        richCard: data.richCard,
        suggestedNextQuestions: data.suggestedNextQuestions || [],
        timestamp: data.timestamp || new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        isDemo: data.isDemo ?? false,
      };
    } catch (err) {
      console.warn('[AssistantService] Backend proxy unavailable, falling back to intelligent local engine:', err);
      return this.demoFallback.generateResponse(req);
    }
  }
}

// Clean Service Singleton with Graceful Hybrid Strategy
export const assistantService: IAssistantService = new BackendAssistantAdapter();
