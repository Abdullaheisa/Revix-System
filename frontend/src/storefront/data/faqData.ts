import type { RevixIconName } from "@storefront/components/ui/RevixIcons";

// ============================================================================
// Revix FAQ Data Source - Core 16 Questions: General, Booking & Rental
// ============================================================================

export type FAQCategoryKey = "all" | "general" | "booking" | "rental";

export interface FAQItem {
  id: string;
  category: FAQCategoryKey;
  question: {
    en: string;
    ar: string;
  };
  answer: {
    en: string;
    ar: string;
  };
}

export interface FAQCategoryMeta {
  key: FAQCategoryKey;
  name: {
    en: string;
    ar: string;
  };
  iconName: RevixIconName;
}

export const FAQ_CATEGORIES: FAQCategoryMeta[] = [
  {
    key: "all",
    name: { en: "All Questions", ar: "جميع الأسئلة" },
    iconName: "info",
  },
  {
    key: "general",
    name: { en: "General", ar: "عام" },
    iconName: "info",
  },
  {
    key: "booking",
    name: { en: "Booking", ar: "الحجز" },
    iconName: "calendar",
  },
  {
    key: "rental",
    name: { en: "Rental & Terms", ar: "التأجير" },
    iconName: "car-front",
  },
];

export const FAQ_ITEMS: FAQItem[] = [
  {
    "id": "how_to_book",
    "category": "general",
    "question": {
      "en": "How do I book a car with Revix?",
      "ar": "كيف أحجز سيارة مع ريفيكس؟"
    },
    "answer": {
      "en": "Choose your pick-up station, your dates and your times, then compare the cars quoted for your whole rental. Sign in or create an account, pick your car, add an additional driver if you want one, and confirm. You pay at the desk when you collect the car, not online.",
      "ar": "اختر محطة الاستلام والتواريخ والأوقات، ثم قارن بين السيارات بأسعارها لكامل مدة التأجير. سجّل الدخول أو أنشئ حساباً، واختر سيارتك، وأضف سائقاً إضافياً إن أردت، ثم أكّد الحجز. تدفع في المكتب عند استلام السيارة، وليس عبر الإنترنت."
    }
  },
  {
    "id": "required_documents",
    "category": "general",
    "question": {
      "en": "What documents do I need to rent a car?",
      "ar": "ما المستندات المطلوبة لاستئجار سيارة؟"
    },
    "answer": {
      "en": "Bring your driving licence and a passport or photo ID. Morocco requires a credit card in the driver's own name, presented physically; Saudi Arabia asks for two identity documents and a physical card. Check the expiry date too: the card must stay valid after the rental ends — six months in Bahrain, three in Saudi Arabia, 60 days in Qatar.",
      "ar": "أحضر رخصة القيادة وجواز السفر أو هوية تحمل صورة. يشترط المغرب بطاقة ائتمان باسم السائق نفسه تُقدَّم فعلياً في المكتب؛ وتطلب السعودية مستندَي هوية وبطاقة فعلية. وتحقّق من تاريخ الانتهاء أيضاً: يجب أن تظل البطاقة سارية بعد انتهاء مدة التأجير — ستة أشهر في البحرين، وثلاثة أشهر في السعودية، و60 يوماً في قطر."
    }
  },
  {
    "id": "pricing_deposits",
    "category": "general",
    "question": {
      "en": "How does pricing and deposits work?",
      "ar": "كيف تعمل الأسعار والتأمينات؟"
    },
    "answer": {
      "en": "The price you see is the total for your whole rental, including tax and any one-way fee. A deposit is taken at the desk where the country requires one, and released after you return the car. It is held on a credit card — in the driver's own name in Morocco — and Bahrain also takes it in cash.",
      "ar": "السعر الذي تراه هو الإجمالي لكامل مدة التأجير، شاملاً الضريبة وأي رسوم للتسليم في موقع آخر. ويُؤخذ مبلغ التأمين في المكتب حيث تشترطه الدولة، ويُفرج عنه بعد إعادة السيارة. ويُحجز على بطاقة ائتمان — باسم السائق في المغرب — وتقبله البحرين نقداً أيضاً."
    }
  },
  {
    "id": "vehicle_categories",
    "category": "rental",
    "question": {
      "en": "What vehicle categories are available?",
      "ar": "ما فئات السيارات المتاحة؟"
    },
    "answer": {
      "en": "Cars are grouped by the local rental company. You will see Mini, Economy and Compact cars, mid-size and full-size sedans, and at some stations SUVs, vans and premium models. Revix markets five headline classes — Economy, Compact, SUV, Luxury and Van — but which groups are quoted depends entirely on the station and your dates.",
      "ar": "يصنّف شريك التأجير المحلي السيارات إلى فئات. سترى سيارات ميني واقتصادية وكومباكت، وسيارات سيدان متوسطة وكبيرة الحجم، وفي بعض المحطات سيارات دفع رباعي (SUV) وفان وطرازات بريميوم. وتعرض Revix خمس فئات رئيسية — اقتصادية وكومباكت ودفع رباعي (SUV) وفاخرة وفان — لكن الفئات المتاحة تعتمد كلياً على المحطة وعلى تواريخك."
    }
  },
  {
    "id": "fuel_policy",
    "category": "rental",
    "question": {
      "en": "What is the fuel policy?",
      "ar": "ما هي سياسة الوقود؟"
    },
    "answer": {
      "en": "In every country, return the car with the same fuel level as at pick-up; it need not be a full tank. If it comes back with less: Morocco charges €30 plus €10 per missing fuel bar; Bahrain BD 20 plus the missing fuel at market price; Kuwait $15 plus the missing fuel at market price; Qatar $1 per missing litre.",
      "ar": "في كل الدول، أعِد السيارة بمستوى الوقود نفسه الذي استلمتها به. إذا أُعيدت بوقود أقل: يفرض المغرب 30 € إضافةً إلى 10 € عن كل شريط وقود ناقص؛ وتفرض البحرين 20 دينارًا بحرينيًا إضافةً إلى الوقود الناقص بسعر السوق؛ وتفرض الكويت 15 $ إضافةً إلى الوقود الناقص بسعر السوق؛ وتفرض قطر 1 $ عن كل لتر ناقص. وتنطبق القاعدة نفسها في السعودية والنمسا وإيطاليا والمجر."
    }
  },
  {
    "id": "mileage_limits",
    "category": "rental",
    "question": {
      "en": "Are there mileage limits?",
      "ar": "هل هناك حدود للمسافة المقطوعة؟"
    },
    "answer": {
      "en": "The included mileage is set for each car, and every car in the search results shows it. Two markets have a daily cap: Saudi Arabia, 225 km a day, and Bahrain, 200 km a day. Where the station quotes it, the price of each extra kilometre is shown on the car.",
      "ar": "تُحدَّد الكيلومترات المشمولة لكل سيارة، وتظهر مع كل سيارة في نتائج البحث. سوقان فقط يضعان حداً يومياً: السعودية، 225 كم في اليوم، والبحرين، 200 كم في اليوم. وحيث تحدّده المحطة، يظهر سعر كل كيلومتر إضافي على السيارة."
    }
  },
  {
    "id": "loyalty_program",
    "category": "general",
    "question": {
      "en": "How does the loyalty program work?",
      "ar": "كيف يعمل برنامج الولاء؟"
    },
    "answer": {
      "en": "Join Revix Rewards to earn points on every rental. Accumulated points unlock tier benefits and can be redeemed for discounts on future bookings.",
      "ar": "انضم إلى مكافآت ريفيكس لكسب النقاط على كل عملية استئجار. تفتح النقاط المتراكمة مزايا المستويات ويمكن استبدالها بخصومات على الحجوزات المستقبلية."
    }
  },
  {
    "id": "cancellation_policy",
    "category": "booking",
    "question": {
      "en": "What is the cancellation policy?",
      "ar": "ما هي سياسة الإلغاء؟"
    },
    "answer": {
      "en": "On most bookings, cancel at least 48 hours before pick-up and anything you paid online is refunded in full. Cancel later and it is not. Nothing is charged online before pick-up, so cancelling costs you nothing through Revix — but some rental companies charge their own late-cancellation or no-show fee, Qatar among them, so check your destination's conditions.",
      "ar": "في معظم الحجوزات، ألغِ الحجز قبل 48 ساعة على الأقل من موعد الاستلام ويُسترد بالكامل أي مبلغ دفعته عبر الإنترنت. أما الإلغاء بعد ذلك فلا يُسترد. ولا يُخصم أي مبلغ عبر الإنترنت قبل الاستلام، لذا لا يكلّفك الإلغاء شيئاً لدى Revix — لكن بعض شركاء التأجير يفرضون رسومهم الخاصة على الإلغاء المتأخر أو عدم الحضور، ومنهم شريك التأجير في قطر، لذا راجع شروط وجهتك."
    }
  },
  {
    "id": "pickup_dropoff_process",
    "category": "booking",
    "question": {
      "en": "How does pick-up and drop-off work?",
      "ar": "كيف تتم عملية الاستلام والإرجاع؟"
    },
    "answer": {
      "en": "Go to the rental counter at the airport or station with your booking confirmation, your driving licence, your passport or photo ID, and a credit card for the deposit — in the driver's own name in Morocco; Bahrain also takes cash. Drop off at the same station, or a different one if you chose that.",
      "ar": "توجّه إلى مكتب التأجير في المطار أو المحطة ومعك تأكيد الحجز، ورخصة القيادة، وجواز السفر أو هوية تحمل صورة، وبطاقة ائتمان لمبلغ التأمين — باسم السائق في المغرب؛ وتقبل البحرين النقد أيضاً. وأعد السيارة إلى المحطة نفسها، أو إلى محطة أخرى إن اخترت ذلك."
    }
  },
  {
    "id": "late_returns",
    "category": "booking",
    "question": {
      "en": "What happens if I return the car late?",
      "ar": "ماذا يحدث إذا أعدت السيارة متأخرًا؟"
    },
    "answer": {
      "en": "A grace period applies before a late return is charged: 59 minutes in Morocco, Saudi Arabia and Bahrain, and two hours in Qatar. Qatar then charges a full day at the rate on your rental agreement. In the other countries a grace period also applies but there is no fixed late charge, so ask the desk what applies.",
      "ar": "تُطبَّق مهلة سماح قبل احتساب رسوم التأخير: 59 دقيقة في المغرب والسعودية والبحرين، وساعتان في قطر. وبعدها تحتسب قطر يوماً كاملاً بالسعر المذكور في عقد التأجير. أما شروط الدول الأخرى فتنص على مهلة سماح دون رسوم تأخير محددة، لذا اسأل المكتب عمّا ينطبق."
    }
  },
  {
    "id": "additional_drivers",
    "category": "booking",
    "question": {
      "en": "Can I add additional drivers?",
      "ar": "هل يمكنني إضافة سائقين إضافيين؟"
    },
    "answer": {
      "en": "Yes. An additional driver is the only extra you can add to a Revix booking. The local rental company sets the price — free in Morocco, a daily charge in Bahrain that rises if the second driver is under 25, and quoted per vehicle in Qatar and Saudi Arabia. Every additional driver must meet the same age and licence rules as you.",
      "ar": "نعم. السائق الإضافي هو الإضافة الوحيدة التي يمكنك إضافتها إلى حجز Revix. ويحدّد شريك التأجير سعره — مجاناً في المغرب، ورسوم يومية في البحرين ترتفع إذا كان السائق الثاني دون 25 عاماً، وبسعر لكل مركبة في قطر والسعودية. ويجب أن يستوفي كل سائق إضافي قواعد العمر والرخصة نفسها التي تنطبق عليك."
    }
  },
  {
    "id": "child_seats",
    "category": "booking",
    "question": {
      "en": "Are child seats available?",
      "ar": "هل تتوفر مقاعد أطفال؟"
    },
    "answer": {
      "en": "Our rental partners quote no child seat through the booking system today, so there is nothing for us to price or promise. If that changes, seats will appear on the extras step at the rental company's price. Meanwhile ask the office for your country before you travel — the addresses are on our contact page — or bring your own.",
      "ar": "لا يعرض شركاء التأجير لدينا أي مقعد طفل عبر نظام الحجز اليوم، لذا ليس لدينا ما نسعّره أو نعد به. وإذا تغيّر ذلك، ستظهر مقاعد الأطفال في خطوة الإضافات بسعر شريك التأجير. وحتى ذلك الحين، اسأل المكتب في دولتك قبل السفر — العناوين موجودة في صفحة التواصل معنا — أو أحضر مقعدك الخاص."
    }
  },
  {
    "id": "gps_extras",
    "category": "booking",
    "question": {
      "en": "What extras are available?",
      "ar": "ما الإضافات المتاحة؟"
    },
    "answer": {
      "en": "An additional driver is the only extra you can add and pay for through a Revix booking. It is priced by the local rental company and shown before you confirm. Our rental partners quote no satellite navigation or child seat today, so neither can be added online. Your country's terms page lists anything the desk arranges separately.",
      "ar": "السائق الإضافي هو الإضافة الوحيدة التي يمكنك إضافتها ودفع قيمتها عبر حجز Revix. ويحدّد سعرها شريك التأجير المحلي وتُعرض قبل التأكيد. ولا يعرض شركاؤنا اليوم أي نظام ملاحة GPS أو مقعد أطفال، لذا لا يمكن إضافة أي منهما عبر الإنترنت. وتذكر صفحة شروط التأجير في دولتك كل ما يرتّبه المكتب بشكل منفصل."
    }
  },
  {
    "id": "cross_border_travel",
    "category": "rental",
    "question": {
      "en": "Can I drive across borders?",
      "ar": "هل يمكنني القيادة عبر الحدود؟"
    },
    "answer": {
      "en": "Whether you may drive a rental car out of the country depends on where you rent. Bahrain allows it into Saudi Arabia only, on request and for a weekly fee. Qatar does not permit it. In Morocco and Saudi Arabia it is not permitted unless the station agrees to it before you travel.",
      "ar": "يعتمد السماح بقيادة السيارة المستأجرة خارج الدولة على البلد الذي تستأجر فيه. تسمح البحرين بذلك إلى السعودية فقط، بناءً على طلب ومقابل رسوم أسبوعية. ولا تسمح قطر بذلك. أما في المغرب والسعودية فهو غير مسموح ما لم توافق المحطة عليه قبل سفرك."
    }
  },
  {
    "id": "insurance_cdw",
    "category": "rental",
    "question": {
      "en": "What insurance is included?",
      "ar": "ما التأمين المشمول؟"
    },
    "answer": {
      "en": "Every rental comes with basic cover (a collision damage waiver) and third-party liability. After damage you still pay an excess, set by the country and often by the car: in Morocco €1,400 for damage and €2,000 for theft, in Saudi Arabia at most SAR 4,000. Your car's exact excess is shown at checkout. Cover that lowers it is bought at the counter at pick-up.",
      "ar": "يشمل كل إيجار تغطية أساسية (إعفاء من أضرار التصادم) وتأمين المسؤولية تجاه الغير. وعند حدوث ضرر تبقى عليك قيمة تحمّل تختلف حسب الدولة وغالبًا حسب السيارة — مثلًا 1,400 € للأضرار و2,000 € للسرقة في المغرب، وبحد أقصى 4,000 ريال سعودي في السعودية. تظهر قيمة التحمّل الدقيقة لسيارتك عند الدفع. أما التغطية التي تخفّض قيمة التحمّل فتُشترى من المكتب عند الاستلام."
    }
  },
  {
    "id": "age_requirements",
    "category": "rental",
    "question": {
      "en": "What are the age requirements?",
      "ar": "ما هي متطلبات العمر؟"
    },
    "answer": {
      "en": "Minimum driver age: 19, or 21 in Saudi Arabia, Kuwait and Qatar. Maximum: 60 in Bahrain, 75 in Kuwait, 80 in Qatar, 90 in Saudi Arabia; none elsewhere. Young and senior driver fees, added automatically: Morocco €61 per rental under 25 and from 66; Bahrain BD 10 daily at 19–24, up to BD 50; Austria, Italy, Hungary €10 daily to 25, €15 from 70.",
      "ar": "الحد الأدنى للعمر: 19 عامًا في المغرب والبحرين والنمسا وإيطاليا والمجر، و21 عامًا في السعودية والكويت وقطر. الحد الأقصى: 60 في البحرين، و75 في الكويت، و80 في قطر، و90 في السعودية، ولا حد أقصى في غيرها. تُضاف رسوم العمر إلى المبلغ الإجمالي تلقائيًا: المغرب 61 € لكل إيجار من 19 إلى 24 عامًا ومن 66 عامًا؛ البحرين 10 دنانير يوميًا لعمر 19–24، بحد أقصى 50 دينارًا؛ النمسا وإيطاليا والمجر 10 € يوميًا من 19 إلى 25 عامًا، و15 € من 70 عامًا."
    }
  }
];
