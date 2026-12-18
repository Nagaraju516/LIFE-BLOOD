export type LanguageDirection = 'ltr' | 'rtl';

export interface LanguageMeta {
  code: string;
  englishName: string;
  nativeName: string;
  pronunciationSample: string;
  direction: LanguageDirection;
  bcp47: string;
  intlLocale: string;
  fontFamily: string;
}

/**
 * Central extensible registry of supported Indian & regional languages.
 * Adding a new language requires appending an entry here and adding locales/<code>.json.
 */
export const SUPPORTED_LANGUAGES: LanguageMeta[] = [
  {
    code: 'te',
    englishName: 'Telugu',
    nativeName: 'తెలుగు',
    pronunciationSample: 'తెలుగు. లైఫ్ బ్లడ్ కు స్వాగతం. డబ్బు లేదు, మానవత్వం మాత్రమే.',
    direction: 'ltr',
    bcp47: 'te-IN',
    intlLocale: 'te-IN',
    fontFamily: "'Noto Sans Telugu', 'Gautami', sans-serif",
  },
  {
    code: 'en',
    englishName: 'English',
    nativeName: 'English',
    pronunciationSample: 'English. Welcome to LIFE BLOOD. No money, only humanity.',
    direction: 'ltr',
    bcp47: 'en-IN',
    intlLocale: 'en-IN',
    fontFamily: "'Inter', 'Noto Sans', system-ui, sans-serif",
  },
  {
    code: 'hi',
    englishName: 'Hindi',
    nativeName: 'हिन्दी',
    pronunciationSample: 'हिन्दी। लाइफ ब्लड में आपका स्वागत है। पैसा नहीं, केवल मानवता।',
    direction: 'ltr',
    bcp47: 'hi-IN',
    intlLocale: 'hi-IN',
    fontFamily: "'Noto Sans Devanagari', 'Mangal', sans-serif",
  },
  {
    code: 'ta',
    englishName: 'Tamil',
    nativeName: 'தமிழ்',
    pronunciationSample: 'தமிழ். லைஃப் பிளட் வரவேற்கிறது. பணம் இல்லை, மனிதநேயம் மட்டுமே.',
    direction: 'ltr',
    bcp47: 'ta-IN',
    intlLocale: 'ta-IN',
    fontFamily: "'Noto Sans Tamil', 'Latha', sans-serif",
  },
  {
    code: 'kn',
    englishName: 'Kannada',
    nativeName: 'ಕನ್ನಡ',
    pronunciationSample: 'ಕನ್ನಡ. ಲೈಫ್ ಬ್ಲಡ್‌ಗೆ ಸ್ವಾಗತ. ಹಣವಿಲ್ಲ, ಮಾನವೀಯತೆ ಮಾತ್ರ.',
    direction: 'ltr',
    bcp47: 'kn-IN',
    intlLocale: 'kn-IN',
    fontFamily: "'Noto Sans Kannada', 'Tunga', sans-serif",
  },
  {
    code: 'ml',
    englishName: 'Malayalam',
    nativeName: 'മലയാളം',
    pronunciationSample: 'മലയാളം. ലൈഫ് ബ്ലഡിലേക്ക് സ്വാഗതം. പണമില്ല, മനുഷ്യത്വം മാത്രം.',
    direction: 'ltr',
    bcp47: 'ml-IN',
    intlLocale: 'ml-IN',
    fontFamily: "'Noto Sans Malayalam', 'Kartika', sans-serif",
  },
  {
    code: 'bn',
    englishName: 'Bengali',
    nativeName: 'বাংলা',
    pronunciationSample: 'বাংলা। লাইফ ব্লাডে স্বাগতম। টাকা নয়, শুধুই মানবতা।',
    direction: 'ltr',
    bcp47: 'bn-IN',
    intlLocale: 'bn-IN',
    fontFamily: "'Noto Sans Bengali', 'Vrinda', sans-serif",
  },
  {
    code: 'mr',
    englishName: 'Marathi',
    nativeName: 'मराठी',
    pronunciationSample: 'मराठी. लाईफ ब्लडमध्ये आपले स्वागत आहे. पैसा नाही, फक्त माणुसकी.',
    direction: 'ltr',
    bcp47: 'mr-IN',
    intlLocale: 'mr-IN',
    fontFamily: "'Noto Sans Devanagari', sans-serif",
  },
  {
    code: 'gu',
    englishName: 'Gujarati',
    nativeName: 'ગુજરાતી',
    pronunciationSample: 'ગુજરાતી. લાઇફ બ્લડમાં આપનું સ્વાગત છે. પૈસા નહીં, માત્ર માનવતા.',
    direction: 'ltr',
    bcp47: 'gu-IN',
    intlLocale: 'gu-IN',
    fontFamily: "'Noto Sans Gujarati', 'Shruti', sans-serif",
  },
  {
    code: 'pa',
    englishName: 'Punjabi',
    nativeName: 'ਪੰਜਾਬੀ',
    pronunciationSample: 'ਪੰਜਾਬੀ। ਲਾਈਫ ਬਲੱਡ ਵਿੱਚ ਜੀ ਆਇਆਂ ਨੂੰ। ਪੈਸਾ ਨਹੀਂ, ਸਿਰਫ਼ ਇਨਸਾਨੀਅਤ।',
    direction: 'ltr',
    bcp47: 'pa-IN',
    intlLocale: 'pa-IN',
    fontFamily: "'Noto Sans Gurmukhi', 'Raavi', sans-serif",
  },
  {
    code: 'or',
    englishName: 'Odia',
    nativeName: 'ଓଡ଼ିଆ',
    pronunciationSample: 'ଓଡ଼ିଆ। ଲାଇଫ୍ ବ୍ଲଡକୁ ସ୍ୱାଗତ। ଟଙ୍କା ନୁହେँ, କେବଳ ମାନବିକତା।',
    direction: 'ltr',
    bcp47: 'or-IN',
    intlLocale: 'or-IN',
    fontFamily: "'Noto Sans Oriya', 'Kalinga', sans-serif",
  },
  {
    code: 'ur',
    englishName: 'Urdu',
    nativeName: 'اردو',
    pronunciationSample: 'اردو۔ لائف بلڈ میں خوش آمدید۔ پیسہ نہیں، صرف انسانیت۔',
    direction: 'rtl',
    bcp47: 'ur-IN',
    intlLocale: 'ur-IN',
    fontFamily: "'Noto Nastaliq Urdu', 'Noto Sans Arabic', sans-serif",
  },
];

export function getLanguageMeta(code: string): LanguageMeta {
  return SUPPORTED_LANGUAGES.find((l) => l.code === code) ?? SUPPORTED_LANGUAGES[1];
}
