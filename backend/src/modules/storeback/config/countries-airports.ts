export interface OfficialAirport {
  code: string;
  name: string;
  nameAr: string;
  city: string;
  cityAr: string;
}

export interface SupportedCountryConfig {
  code: string;
  name: string;
  nameAr: string;
  defaultCurrency: string;
  currencySymbol: string;
  currencyNameAr: string;
  phoneCode: string;
  timezone: string;
  airports: OfficialAirport[];
}

export const SUPPORTED_COUNTRIES_AND_AIRPORTS: SupportedCountryConfig[] = [
  {
    code: 'KW',
    name: 'Kuwait',
    nameAr: 'الكويت',
    defaultCurrency: 'KWD',
    currencySymbol: 'د.ك',
    currencyNameAr: 'دينار كويتي',
    phoneCode: '+965',
    timezone: 'Asia/Kuwait',
    airports: [
      {
        code: 'KWI',
        name: 'Kuwait International Airport (KWI)',
        nameAr: 'مطار الكويت الدولي (KWI)',
        city: 'Kuwait City',
        cityAr: 'مدينة الكويت',
      },
    ],
  },
  {
    code: 'EG',
    name: 'Egypt',
    nameAr: 'مصر',
    defaultCurrency: 'EGP',
    currencySymbol: 'ج.م',
    currencyNameAr: 'جنيه مصري',
    phoneCode: '+20',
    timezone: 'Africa/Cairo',
    airports: [
      {
        code: 'CAI',
        name: 'Cairo International Airport (CAI)',
        nameAr: 'مطار القاهرة الدولي (CAI)',
        city: 'Cairo',
        cityAr: 'القاهرة',
      },
      {
        code: 'SPX',
        name: 'Sphinx International Airport (SPX)',
        nameAr: 'مطار سفنكس الدولي - الجيزة (SPX)',
        city: 'Giza',
        cityAr: 'الجيزة',
      },
      {
        code: 'HBE',
        name: 'Borg El Arab International Airport (HBE)',
        nameAr: 'مطار برج العرب الدولي - الإسكندرية (HBE)',
        city: 'Alexandria',
        cityAr: 'الإسكندرية',
      },
      {
        code: 'HRG',
        name: 'Hurghada International Airport (HRG)',
        nameAr: 'مطار الغردقة الدولي (HRG)',
        city: 'Hurghada',
        cityAr: 'الغردقة',
      },
      {
        code: 'SSH',
        name: 'Sharm El Sheikh International Airport (SSH)',
        nameAr: 'مطار شرم الشيخ الدولي (SSH)',
        city: 'Sharm El Sheikh',
        cityAr: 'شرم الشيخ',
      },
      {
        code: 'LXR',
        name: 'Luxor International Airport (LXR)',
        nameAr: 'مطار الأقصر الدولي (LXR)',
        city: 'Luxor',
        cityAr: 'الأقصر',
      },
    ],
  },
  {
    code: 'AE',
    name: 'United Arab Emirates',
    nameAr: 'الإمارات',
    defaultCurrency: 'AED',
    currencySymbol: 'د.إ',
    currencyNameAr: 'درهم إماراتي',
    phoneCode: '+971',
    timezone: 'Asia/Dubai',
    airports: [
      {
        code: 'DXB',
        name: 'Dubai International Airport (DXB)',
        nameAr: 'مطار دبي الدولي (DXB)',
        city: 'Dubai',
        cityAr: 'دبي',
      },
      {
        code: 'DWC',
        name: 'Al Maktoum International Airport (DWC)',
        nameAr: 'مطار آل مكتوم الدولي - دبي (DWC)',
        city: 'Dubai',
        cityAr: 'دبي',
      },
      {
        code: 'AUH',
        name: 'Zayed International Airport - Abu Dhabi (AUH)',
        nameAr: 'مطار زايد الدولي - أبوظبي (AUH)',
        city: 'Abu Dhabi',
        cityAr: 'أبوظبي',
      },
      {
        code: 'SHJ',
        name: 'Sharjah International Airport (SHJ)',
        nameAr: 'مطار الشارقة الدولي (SHJ)',
        city: 'Sharjah',
        cityAr: 'الشارقة',
      },
    ],
  },
  {
    code: 'OM',
    name: 'Oman',
    nameAr: 'عمان',
    defaultCurrency: 'OMR',
    currencySymbol: 'ر.ع',
    currencyNameAr: 'ريال عماني',
    phoneCode: '+968',
    timezone: 'Asia/Muscat',
    airports: [
      {
        code: 'MCT',
        name: 'Muscat International Airport (MCT)',
        nameAr: 'مطار مسقط الدولي (MCT)',
        city: 'Muscat',
        cityAr: 'مسقط',
      },
      {
        code: 'SLL',
        name: 'Salalah International Airport (SLL)',
        nameAr: 'مطار صلالة الدولي (SLL)',
        city: 'Salalah',
        cityAr: 'صلالة',
      },
      {
        code: 'DQM',
        name: 'Duqm Airport (DQM)',
        nameAr: 'مطار الدقم (DQM)',
        city: 'Duqm',
        cityAr: 'الدقم',
      },
    ],
  },
  {
    code: 'JO',
    name: 'Jordan',
    nameAr: 'الأردن',
    defaultCurrency: 'JOD',
    currencySymbol: 'د.أ',
    currencyNameAr: 'دينار أردني',
    phoneCode: '+962',
    timezone: 'Asia/Amman',
    airports: [
      {
        code: 'AMM',
        name: 'Queen Alia International Airport - Amman (AMM)',
        nameAr: 'مطار الملكة علياء الدولي - عمان (AMM)',
        city: 'Amman',
        cityAr: 'عمان',
      },
      {
        code: 'AQJ',
        name: 'King Hussein International Airport - Aqaba (AQJ)',
        nameAr: 'مطار الملك حسين الدولي - العقبة (AQJ)',
        city: 'Aqaba',
        cityAr: 'العقبة',
      },
    ],
  },
  {
    code: 'MA',
    name: 'Morocco',
    nameAr: 'المغرب',
    defaultCurrency: 'MAD',
    currencySymbol: 'د.م',
    currencyNameAr: 'درهم مغربي',
    phoneCode: '+212',
    timezone: 'Africa/Casablanca',
    airports: [
      {
        code: 'CMN',
        name: 'Mohammed V International Airport - Casablanca (CMN)',
        nameAr: 'مطار محمد الخامس الدولي - الدار البيضاء (CMN)',
        city: 'Casablanca',
        cityAr: 'الدار البيضاء',
      },
      {
        code: 'RAK',
        name: 'Marrakesh Menara Airport (RAK)',
        nameAr: 'مطار مراكش المنارة الدولي (RAK)',
        city: 'Marrakesh',
        cityAr: 'مراكش',
      },
      {
        code: 'RBA',
        name: 'Rabat-Salé Airport (RBA)',
        nameAr: 'مطار الرباط سلا الدولي (RBA)',
        city: 'Rabat',
        cityAr: 'الرباط',
      },
      {
        code: 'TNG',
        name: 'Tangier Ibn Battouta Airport (TNG)',
        nameAr: 'مطار طنجة ابن بطوطة الدولي (TNG)',
        city: 'Tangier',
        cityAr: 'طنجة',
      },
      {
        code: 'AGA',
        name: 'Agadir Al-Massira Airport (AGA)',
        nameAr: 'مطار أكادير المسيرة الدولي (AGA)',
        city: 'Agadir',
        cityAr: 'أكادير',
      },
    ],
  },
  {
    code: 'QA',
    name: 'Qatar',
    nameAr: 'قطر',
    defaultCurrency: 'QAR',
    currencySymbol: 'ر.ق',
    currencyNameAr: 'ريال قطري',
    phoneCode: '+974',
    timezone: 'Asia/Qatar',
    airports: [
      {
        code: 'DOH',
        name: 'Hamad International Airport - Doha (DOH)',
        nameAr: 'مطار حمد الدولي - الدوحة (DOH)',
        city: 'Doha',
        cityAr: 'الدوحة',
      },
    ],
  },
  {
    code: 'SA',
    name: 'Saudi Arabia',
    nameAr: 'السعودية',
    defaultCurrency: 'SAR',
    currencySymbol: 'ر.س',
    currencyNameAr: 'ريال سعودي',
    phoneCode: '+966',
    timezone: 'Asia/Riyadh',
    airports: [
      {
        code: 'RUH',
        name: 'King Khalid International Airport - Riyadh (RUH)',
        nameAr: 'مطار الملك خالد الدولي - الرياض (RUH)',
        city: 'Riyadh',
        cityAr: 'الرياض',
      },
      {
        code: 'JED',
        name: 'King Abdulaziz International Airport - Jeddah (JED)',
        nameAr: 'مطار الملك عبدالعزيز الدولي - جدة (JED)',
        city: 'Jeddah',
        cityAr: 'جدة',
      },
      {
        code: 'DMM',
        name: 'King Fahd International Airport - Dammam (DMM)',
        nameAr: 'مطار الملك فهد الدولي - الدمام (DMM)',
        city: 'Dammam',
        cityAr: 'الدمام',
      },
      {
        code: 'MED',
        name: 'Prince Mohammad bin Abdulaziz Airport - Madinah (MED)',
        nameAr: 'مطار الأمير محمد بن عبدالعزيز الدولي - المدينة المنورة (MED)',
        city: 'Madinah',
        cityAr: 'المدينة المنورة',
      },
      {
        code: 'AHB',
        name: 'Abha International Airport (AHB)',
        nameAr: 'مطار أبها الدولي (AHB)',
        city: 'Abha',
        cityAr: 'أبها',
      },
      {
        code: 'TIF',
        name: 'Taif International Airport (TIF)',
        nameAr: 'مطار الطائف الدولي (TIF)',
        city: 'Taif',
        cityAr: 'الطائف',
      },
    ],
  },
  {
    code: 'AW', name: 'Aruba', nameAr: 'أروبا', defaultCurrency: 'AWG', currencySymbol: 'Afl.', currencyNameAr: 'فلورن أروبي',
    phoneCode: '+297', timezone: 'America/Aruba', airports: [
      { code: 'AUA', name: 'Queen Beatrix International Airport (AUA)', nameAr: 'مطار الملكة بياتريكس الدولي (AUA)', city: 'Oranjestad', cityAr: 'أورانجيستاد' },
    ],
  },
];

export function findCountryConfig(countryNameOrCode?: string) {
  if (!countryNameOrCode) return undefined;
  const clean = countryNameOrCode.trim().toLowerCase();
  const cleanAr = countryNameOrCode
    .trim()
    .replace(/[\u064B-\u065F\u0670]/g, '')
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/ى/g, 'ي');
  const found = SUPPORTED_COUNTRIES_AND_AIRPORTS.find((c) => {
    const cCleanAr = c.nameAr
      .replace(/[\u064B-\u065F\u0670]/g, '')
      .replace(/[أإآٱ]/g, 'ا')
      .replace(/ة/g, 'ه')
      .replace(/ى/g, 'ي');
    return (
      c.code.toLowerCase() === clean ||
      c.name.toLowerCase() === clean ||
      c.nameAr === countryNameOrCode.trim() ||
      cCleanAr === cleanAr
    );
  });
  if (!found) return undefined;
  return {
    ...found,
    nameEn: found.name,
    currency: found.defaultCurrency,
    airports: found.airports.map((a) => ({
      ...a,
      nameEn: a.name,
      cityEn: a.city,
    })),
  };
}

export function findAirportByCode(airportCode?: string) {
  if (!airportCode) return undefined;
  const clean = airportCode.trim().toUpperCase();
  for (const country of SUPPORTED_COUNTRIES_AND_AIRPORTS) {
    const airport = country.airports.find((a) => a.code.toUpperCase() === clean);
    if (airport) {
      return {
        ...airport,
        nameEn: airport.name,
        cityEn: airport.city,
        countryCode: country.code,
        countryNameEn: country.name,
        countryNameAr: country.nameAr,
        currency: country.defaultCurrency,
        timezone: country.timezone,
      };
    }
  }
  return undefined;
}

