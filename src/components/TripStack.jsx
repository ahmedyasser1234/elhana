import React, { useState, useEffect, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Star,
  ArrowLeft,
  ArrowRight
} from 'lucide-react';
import { EXPERIENCES, getLocalizedExperience } from '../data/experiences';
import { useCurrency } from '../context/CurrencyContext';
import StackSection from './StackSection';
import { useMediaManifest, getAlternatingAtvImages } from '../utils/mediaScanner';

const pad = (n) => String(n).padStart(2, '0');
const toWebp = (url) => (url ? url.replace(/\.(jpg|jpeg|png)$/i, '.webp') : url);

const getBadgeColor = (group) => {
  switch (group) {
    case 'safari':
      return 'text-amber-600';
    case 'sea':
      return 'text-[#0284C7]';
    case 'transfers':
      return 'text-emerald-600';
    default:
      return 'text-purple-600';
  }
};

// Strictly ordered 24 trips (3 cards per row on desktop):
// 1. Safari First -> 2. Sea & Marine -> 3. Transfers -> 4. Outside Sharm -> 5. Private VIP
const ORDERED_TRIP_DEFINITIONS = [
  // ═══════════════════════════════════════════════════════════════
  // 1. رحلات السفاري والصحراء أولاً (Desert Safari Group)
  // ═══════════════════════════════════════════════════════════════
  {
    slug: 'atv-quad-bike-safari',
    group: 'safari',
    href: '/safari',
    groupBadgeAr: 'سفاري البيتش باجي في الصحراء',
    groupBadgeEn: 'Sinai Desert Quad Safari',
    groupBadgeIt: 'Safari in Quad nel Deserto',
    focus: 'center 32%',
    isAlternatingAtv: true,
    image: '/images/safari/atv/double/WhatsApp Image 2026-12-06 at 7.38.54 AM (1).jpeg',
    images: [
      '/images/safari/atv/double/WhatsApp Image 2026-12-06 at 7.38.54 AM (1).jpeg',
      '/images/safari/atv/single/943639507_17971118175249299_6536313039942650097_n.jpg'
    ]
  },
  {
    slug: 'dune-buggy-adventure',
    group: 'safari',
    href: '/buggy-tours',
    groupBadgeAr: 'سفاري الكار باجي في الجبال',
    groupBadgeEn: 'Polaris Dune Buggy Safari',
    groupBadgeIt: 'Avventura in Dune Buggy Polaris',
    focus: 'center 65%',
    image: '/images/safari/buggy/2seater/WhatsApp Image 2026-12-05 at 1.54.47 PM (2).jpeg',
    images: [
      '/images/safari/buggy/2seater/WhatsApp Image 2026-12-05 at 1.54.47 PM (2).jpeg',
      '/images/safari/buggy/4seater/WhatsApp Image 2026-12-05 at 1.54.29 PM.jpeg',
      '/images/safari/buggy/4seater/WhatsApp Image 2026-12-05 at 1.54.28 PM (1).jpeg',
      '/images/safari/buggy/4seater/WhatsApp Image 2026-12-05 at 1.54.27 PM.jpeg'
    ]
  },
  {
    slug: 'luxury-polaris-canam-buggy-safari',
    group: 'safari',
    href: '/buggy-tours?tab=buggy&option=polaris1000',
    groupBadgeAr: 'سفاري بولاريس وكان-آم توربو VIP',
    groupBadgeEn: 'Can-Am & Polaris Turbo VIP',
    groupBadgeIt: 'Safari Can-Am & Polaris VIP',
    focus: 'center 68%',
    image: '/images/safari/buggy/polaris1000/WhatsApp Image 2026-12-05 at 1.54.46 PM (2).jpeg',
    images: [
      '/images/safari/buggy/polaris1000/WhatsApp Image 2026-12-05 at 1.54.46 PM (2).jpeg',
      '/images/safari/buggy/polaris1000/WhatsApp Image 2026-12-05 at 1.54.43 PM.jpeg',
      '/images/safari/buggy/polaris1000/WhatsApp Image 2026-12-05 at 1.54.44 PM.jpeg',
      '/images/real/user-luxury-buggy-combined.webp'
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // السهرات البدوية وقوافل الجمال (Bedouin & Caravans)
  // ═══════════════════════════════════════════════════════════════
  {
    slug: 'super-desert-combo-safari',
    group: 'safari',
    groupBadgeAr: 'سوبر سفاري كومبو شامل',
    groupBadgeEn: 'Super Safari Combo All-In-One',
    groupBadgeIt: 'Super Safari Combo Completo',
    focus: 'center 45%',
    image: '/images/safari/super-safari-combo-hero.webp',
    images: [
      '/images/safari/super-safari-combo-hero.webp',
      '/images/real/polaris-buggy-family.webp',
      '/images/real/user-atv-safari.webp',
      '/images/safari/camel/camel-safari-01.webp'
    ]
  },
  {
    slug: 'authentic-bedouin-experience-dinner',
    group: 'safari',
    href: '/bedouin-experience',
    groupBadgeAr: 'سهرة وعشاء بدوي ورصد النجوم',
    groupBadgeEn: 'Bedouin Dinner & Stargazing',
    groupBadgeIt: 'Cena Beduina & Stelle',
    focus: 'center 40%',
    image: '/images/safari/bedouin/bedouin-night-henna-lady.webp',
    images: [
      '/images/safari/bedouin/bedouin-night-henna-lady.webp',
      '/images/safari/bedouin/bedouin-dinner-stage-show.webp',
      '/images/safari/bedouin/bedouin-desert-fire-show.webp',
      '/images/safari/bedouin/bedouin-vip-traditional-attire.webp'
    ]
  },
  {
    slug: 'camel-riding',
    group: 'safari',
    href: '/camel-riding',
    groupBadgeAr: 'جولة ركوب الجمال في الصحراء',
    groupBadgeEn: 'Desert Camel Riding Tour',
    groupBadgeIt: 'Tour a Dorso di Cammello nel Deserto',
    focus: 'center 35%',
    image: '/images/safari/camel/camel-safari-01.webp',
    images: [
      '/images/safari/camel/camel-safari-01.webp',
      '/images/safari/camel/945717482_17971118256249299_4882128247291051947_n.jpg',
      '/images/safari/camel/camel-safari-05.jpg',
      '/images/safari/camel/camel-caravan.webp'
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // الخيل العربي والتجارب الرومانسية (Horses & Romantic)
  // ═══════════════════════════════════════════════════════════════
  {
    slug: 'horse-riding',
    group: 'safari',
    href: '/horse-riding',
    groupBadgeAr: 'ركوب الخيل العربي الأصيل',
    groupBadgeEn: 'Arabian Horseback Riding',
    groupBadgeIt: 'Passeggiata a Cavallo nel Deserto',
    focus: 'center 32%',
    image: '/images/safari/horse/horse-safari-05.jpg',
    images: [
      '/images/safari/horse/horse-safari-05.jpg',
      '/images/safari/horse/horse-safari-01.jpg',
      '/images/safari/horse/horse-safari-12.jpg',
      '/images/safari/horse/horse-safari-08.jpg'
    ]
  },
  {
    slug: 'romantic-bedouin-candlelight-dinner',
    group: 'safari',
    href: '/bedouin-experience?tab=bedouin&option=romantic',
    groupBadgeAr: 'عشاء رومانسي بالخيمة البدوية',
    groupBadgeEn: 'Romantic Bedouin Dinner',
    groupBadgeIt: 'Cena Beduina Romantica',
    focus: 'center 45%',
    image: '/images/safari/bedouin/bedouin-couple-traditional-costume.webp',
    images: [
      '/images/safari/bedouin/bedouin-couple-traditional-costume.webp',
      '/images/romantic/romantic-bedouin-candlelight-dinner.webp',
      '/images/safari/bedouin/bedouin-dinner-stage-show.webp',
      '/images/safari/bedouin/bedouin-desert-fire-show.webp'
    ]
  },
  {
    slug: 'marry-me-proposal-desert',
    group: 'safari',
    href: '/bedouin-experience?tab=bedouin&option=proposal',
    groupBadgeAr: 'باقة طلب الزواج VIP في الصحراء',
    groupBadgeEn: 'Desert VIP Proposal Package',
    groupBadgeIt: 'Proposta di Matrimonio VIP nel Deserto',
    focus: 'center 35%',
    image: '/images/romantic/marry-me-proposal-desert.webp',
    images: [
      '/images/romantic/marry-me-proposal-desert.webp',
      '/images/romantic/WhatsApp Image 2026-12-05 at 1.54.40 PM.jpeg',
      '/images/romantic/WhatsApp Image 2026-12-05 at 1.54.36 PM.jpeg',
      '/images/romantic/romantic-bedouin-candlelight-dinner.webp'
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // 2. الرحلات والأنشطة البحرية (Sea & Marine Group)
  // ═══════════════════════════════════════════════════════════════
  {
    slug: 'vip-yacht-ras-mohammed-white-island',
    group: 'sea',
    href: '/yacht-trips',
    groupBadgeAr: 'يخوت ملكية VIP لرأس محمد',
    groupBadgeEn: 'VIP Luxury Yacht & White Island',
    groupBadgeIt: 'Crociera Yacht VIP & Isola Bianca',
    focus: 'center 45%',
    image: '/images/sea/ras-mohammed-luxury-yacht.webp',
    images: [
      '/images/sea/ras-mohammed-luxury-yacht.webp',
      '/images/sea/white-island-sandbar.jpg',
      '/images/sea/yacht-sea-jump-fun.jpg',
      '/images/sea/yacht-buffet-lunch.jpg'
    ]
  },
  {
    slug: 'introductory-scuba-diving-red-sea',
    group: 'sea',
    href: '/diving',
    groupBadgeAr: 'غوص استكشافي بالأسطوانة PADI',
    groupBadgeEn: 'Red Sea Scuba Diving & Reefs',
    groupBadgeIt: 'Battesimo del Mare & Barriere PADI',
    focus: 'center 35%',
    image: '/images/sea/scuba-diving-intro.jpg',
    images: [
      '/images/sea/scuba-diving-intro.jpg',
      '/images/sea/snorkeling-ras-mohammed-reef.jpg',
      '/images/sea/yacht-sea-jump-fun.jpg',
      '/images/sea/ras-mohammed-luxury-yacht.webp'
    ]
  },
  {
    slug: 'tiran-island-snorkeling-boat-trip',
    group: 'sea',
    href: '/snorkeling',
    groupBadgeAr: 'رحلة يخت وسنوركلينج جزيرة تيران',
    groupBadgeEn: 'Tiran Island Snorkeling Cruise',
    groupBadgeIt: 'Snorkeling e Yacht Isola di Tiran',
    focus: 'center 40%',
    image: '/images/sea/snorkeling-ras-mohammed-reef.jpg',
    images: [
      '/images/sea/snorkeling-ras-mohammed-reef.jpg',
      '/images/destinations/tiran-island.jpg',
      '/images/sea/white-island-sandbar.jpg',
      '/images/sea/ras-mohammed-luxury-yacht.webp'
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // الألعاب المائية وعروض الدلافين (Water Sports & Dolphin)
  // ═══════════════════════════════════════════════════════════════
  {
    slug: 'red-sea-parasailing-adventure',
    group: 'sea',
    href: '/parasailing',
    groupBadgeAr: 'باراشوت الألعاب المائية بشرم',
    groupBadgeEn: 'Red Sea Parasailing Flight',
    groupBadgeIt: 'Volo in Paracadute a Sharm',
    focus: 'center 40%',
    image: '/images/sea/parasailing-sharm-flight.jpg',
    images: [
      '/images/sea/parasailing-sharm-flight.jpg',
      '/images/destinations/naama-bay.jpg',
      '/images/sea/yacht-sea-jump-fun.jpg'
    ]
  },
  {
    slug: 'banana-boat-tube-water-fun',
    group: 'sea',
    href: '/banana-boat',
    groupBadgeAr: 'ألعاب البانانا بوت والتيوب المائية',
    groupBadgeEn: 'Banana Boat & Water Tube Ride',
    groupBadgeIt: 'Banana Boat & Sport Acquatici',
    focus: 'center 45%',
    image: '/images/sea/banana-boat-water-ride.jpg',
    images: [
      '/images/sea/banana-boat-water-ride.jpg',
      '/images/sea/yacht-sea-jump-fun.jpg',
      '/images/destinations/nabq-bay.jpg'
    ]
  },
  {
    slug: 'dolphin-swim-show-experience',
    group: 'sea',
    href: '/dolphin-experience',
    groupBadgeAr: 'عرض ودولفين شو والسباحة معها',
    groupBadgeEn: 'Dolphin Show & Swim Experience',
    groupBadgeIt: 'Spettacolo e Nuoto con i Delfini',
    focus: 'center 40%',
    image: '/images/sea/dolphin-show-sharm.jpg',
    images: [
      '/images/sea/dolphin-show-sharm.jpg',
      '/images/sea/dolphin-swim-fun.jpg',
      '/images/destinations/hadaba-ras-um-sid.jpg'
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // عروض اليخوت الخاصة وانتقالات المطار (VIP Charters & Transfers)
  // ═══════════════════════════════════════════════════════════════
  {
    slug: 'marry-me-proposal-yacht',
    group: 'sea',
    href: '/yacht-trips?tab=yacht&option=marry_me',
    groupBadgeAr: 'باقة طلب الزواج VIP على اليخت',
    groupBadgeEn: 'VIP Yacht Proposal Package',
    groupBadgeIt: 'Proposta di Matrimonio VIP su Yacht',
    focus: 'center 45%',
    image: '/images/romantic/marry-me-proposal-yacht.jpg',
    images: [
      '/images/romantic/marry-me-proposal-yacht.jpg',
      '/images/romantic/romantic-yacht-dinner.jpg',
      '/images/sea/ras-mohammed-luxury-yacht.webp',
      '/images/sea/white-island-sandbar.jpg'
    ]
  },
  {
    slug: 'ras-mohammed-land-bus-tour',
    group: 'sea',
    groupBadgeAr: 'جولة محمية رأس محمد البرية بالباص',
    groupBadgeEn: 'Ras Mohammed Overland Bus Tour',
    groupBadgeIt: 'Tour Parco Ras Mohammed via Terra',
    focus: 'center 45%',
    image: '/images/excursions/ras-mohammed/ras-mohammed-gate-of-allah.jpg',
    images: [
      '/images/excursions/ras-mohammed/ras-mohammed-gate-of-allah.jpg',
      '/images/excursions/ras-mohammed/ras-mohammed-magic-lake.jpg',
      '/images/destinations/ras-mohammed.jpg',
      '/images/destinations/south-sinai-desert.jpg'
    ]
  },
  {
    slug: 'vip-airport-transfers-sinai',
    group: 'transfers',
    isCustomTransfer: true,
    groupBadgeAr: 'انتقالات خاصة 24/7 داخل جنوب سيناء',
    groupBadgeEn: '24/7 South Sinai VIP Transfers',
    groupBadgeIt: 'Trasferimenti Privati 24/7 Sud Sinai',
    focus: 'center 45%',
    image: '/images/transfers/vip-transfers-sharm.jpg',
    images: [
      '/images/transfers/vip-transfers-sharm.jpg',
      '/images/transfers/corolla-sedan-sharm.jpg',
      '/images/transfers/family-minivan-sharm.jpg',
      '/images/transfers/hiace-van-sharm.jpg'
    ],
    titleAr: 'انتقالات خاصة VIP بين مطار وفنادق شرم الشيخ وجنوب سيناء',
    titleEn: 'VIP Private Airport & South Sinai Hotel Transfers 24/7',
    titleIt: 'Trasferimenti Privati VIP Aeroporto e Hotel Sharm El Sheikh',
    subtitleAr: 'توصيل مريح ومكيف بأسعار ثابتة ومحددة مسبقاً من مطار شرم الشيخ الدولي لجميع الفنادق والمنتجعات، ورحلات سياحية خاصة لدهب وسانت كاترين بأسطول ليموزين سيدان، ميني فان 6 ركاب، وتويوتا هاي إيس 15 راكب.',
    subtitleEn: 'Pre-fixed price private airport and intercity transfers across Sharm El Sheikh, Dahab, and Saint Catherine with licensed luxury sedans, 6-pax minivans, and 15-pax HiAce microbuses.',
    subtitleIt: 'Navette con aria condizionata a tariffa fissa dall\'Aeroporto di Sharm El Sheikh per tutti i resort, Dahab e Santa Caterina con limousine, minivan 6 posti e Toyota HiAce 15 posti.',
    startingPrice: 15,
    rating: 4.95,
    href: '/transfers'
  },

  // ═══════════════════════════════════════════════════════════════
  // 4. الرحلات إلى خارج شرم الشيخ (Excursions Outside Sharm)
  // ═══════════════════════════════════════════════════════════════
  {
    slug: 'dahab-blue-hole-canyon-trip',
    group: 'outside-sharm',
    href: '/excursions?tab=dahab',
    groupBadgeAr: 'جولة دهب وبلو هول والوادي الملون',
    groupBadgeEn: 'Dahab & Blue Hole Canyon Tour',
    groupBadgeIt: 'Escursione Dahab, Blue Hole e Canyon',
    focus: 'center 55%',
    image: '/images/excursions/dahab/dahab-blue-hole-lagoon.jpg',
    images: [
      '/images/excursions/dahab/dahab-blue-hole-lagoon.jpg',
      '/images/excursions/dahab/dahab-blue-hole.jpg',
      '/images/excursions/dahab/dahab-canyon-camels.jpg',
      '/images/excursions/dahab/dahab-seaside-lunch.jpg'
    ]
  },
  {
    slug: 'st-catherine-mount-sinai-trip',
    group: 'outside-sharm',
    href: '/excursions?tab=catherine',
    groupBadgeAr: 'شروق جبل موسى ودير سانت كاترين',
    groupBadgeEn: 'Mount Sinai Sunrise & Monastery',
    groupBadgeIt: 'Alba Monte Sinai & Monastero di Santa Caterina',
    focus: 'center 50%',
    image: '/images/excursions/catherine/mount-sinai-sea-of-clouds.jpg',
    images: [
      '/images/excursions/catherine/mount-sinai-sea-of-clouds.jpg',
      '/images/excursions/catherine/mount-sinai-golden-sunrise.jpg',
      '/images/excursions/catherine/mount-sinai-sunrise.jpg',
      '/images/excursions/catherine/st-catherine-monastery.jpg'
    ]
  },
  {
    slug: 'nuweiba-wishwashi-canyon-safari',
    group: 'outside-sharm',
    href: '/excursions?tab=nuweiba',
    groupBadgeAr: 'مغامرة وادي الوشواشي في نويبع',
    groupBadgeEn: 'Nuweiba Wishwashi Canyon Safari',
    groupBadgeIt: 'Avventura Canyon Wishwashi a Nuweiba',
    focus: 'center 50%',
    image: '/images/excursions/nuweiba/nuweiba-wishwashi-emerald.jpg',
    images: [
      '/images/excursions/nuweiba/nuweiba-wishwashi-emerald.jpg',
      '/images/excursions/nuweiba/nuweiba-wishwashi-canyon.jpg',
      '/images/excursions/nuweiba/nuweiba-ras-shitan-bamboo.jpg',
      '/images/excursions/nuweiba/nuweiba-ras-shitan-camp.png'
    ]
  },

  // ═══════════════════════════════════════════════════════════════
  // طابا والجولات المخصصة وتأجير اليخوت (Taba & Custom VIP)
  // ═══════════════════════════════════════════════════════════════
  {
    slug: 'taba-fjord-bay-castle-tour',
    group: 'outside-sharm',
    href: '/excursions?tab=taba',
    groupBadgeAr: 'فيورد طابا وقلعة صلاح الدين',
    groupBadgeEn: 'Taba Fjord Bay & Castle',
    groupBadgeIt: 'Fiordo di Taba & Fortezza di Salah El Din',
    focus: 'center 50%',
    image: '/images/excursions/taba/taba-fjord-bay-crystal.jpg',
    images: [
      '/images/excursions/taba/taba-fjord-bay-crystal.jpg',
      '/images/excursions/taba/taba-fjord-bay.jpg',
      '/images/excursions/taba/taba-pharaoh-island.jpg'
    ]
  },
  {
    slug: 'vip-private-yacht-charter',
    group: 'sea',
    isCustomExperience: true,
    groupBadgeAr: 'تأجير يخوت خاصة VIP',
    groupBadgeEn: 'Private VIP Yacht Charter',
    groupBadgeIt: 'Noleggio Yacht VIP Esclusivo',
    focus: 'center 45%',
    image: '/images/sea/ras-mohammed-luxury-yacht.webp',
    images: [
      '/images/sea/ras-mohammed-luxury-yacht.webp',
      '/images/sea/yacht-buffet-lunch.jpg',
      '/images/sea/white-island-sandbar.jpg',
      '/images/sea/yacht-sea-jump-fun.jpg'
    ],
    titleAr: 'تأجير يخت سياحي ملكي خاص VIP لرأس محمد والجزيرة البيضاء',
    titleEn: 'Private VIP Luxury Yacht Charter to Ras Mohammed & White Island',
    titleIt: 'Noleggio Yacht Privato VIP per Ras Mohammed e Isola Bianca',
    subtitleAr: 'يخت سياحي ملكي خاص بالكامل لك ولعائلتك لرحلات بحرية استثنائية مع طاقم محترف، ومعدات سنوركلينج وبوفيه سي فود مفتوح طوال اليوم.',
    subtitleEn: 'Exclusive private yacht charter for you and your family with professional crew, snorkeling gear, and open seafood buffet throughout the day.',
    subtitleIt: 'Yacht privato di lusso per te e la tua famiglia con equipaggio professionale, attrezzatura snorkeling e buffet di pesce aperto.',
    startingPrice: 220,
    rating: 5.0,
    href: '/yacht-trips?tab=yacht&option=vip_private'
  },
  {
    slug: 'custom-vip-adventure',
    group: 'outside-sharm',
    isCustomExperience: true,
    groupBadgeAr: 'برامج سياحية VIP مخصصة',
    groupBadgeEn: 'Tailor-Made VIP Itineraries',
    groupBadgeIt: 'Itinerari VIP su Misura',
    focus: 'center 45%',
    image: '/images/real/polaris-buggy-family.webp',
    images: [
      '/images/real/polaris-buggy-family.webp',
      '/images/safari/buggy/polaris1000/WhatsApp Image 2026-12-05 at 1.54.46 PM (2).jpeg',
      '/images/sea/ras-mohammed-luxury-yacht.webp',
      '/images/excursions/dahab/dahab-blue-hole-lagoon.jpg'
    ],
    titleAr: 'برامج سياحية وجولات VIP مخصصة في شرم الشيخ وجنوب سيناء',
    titleEn: 'Custom Tailor-Made VIP Sinai Tours & Holiday Itineraries',
    titleIt: 'Programmi Turistici VIP su Misura a Sharm e nel Sinai',
    subtitleAr: 'صمم جدول إجازتك ورحلاتك في شرم الشيخ وسيناء باختيارك الخاص مع مرشدين وخدمة كونسيرج متميزة وسيارات خاصة على مدار الساعة.',
    subtitleEn: 'Customize your private holiday itinerary across Sharm and South Sinai with dedicated concierge service and private chauffeur 24/7.',
    subtitleIt: 'Crea il tuo itinerario esclusivo a Sharm El Sheikh con concierge dedicato, guide private e auto di lusso 24/7.',
    startingPrice: 35,
    rating: 5.0,
    href: '/experiences'
  }
];

/**
 * Single Responsive Luxury Card Component
 * Fully edge-to-edge photography with zero empty space or bars.
 */
function TripCard({ trip, total, index, isAr, isIt, formatPrice, t, ArrowIcon }) {
  const cardImages = useMemo(
    () => (
      trip.images && trip.images.length > 0
        ? (trip.isAlternatingAtv ? trip.images : trip.images.slice(0, 4))
        : [trip.image]
    ),
    [trip.images, trip.image, trip.isAlternatingAtv]
  );
  const [activeImgIdx, setActiveImgIdx] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (cardImages.length <= 1 || isPaused) return;

    const staggerDelay = (index % 3) * 600;
    let intervalId;

    const timeoutId = setTimeout(() => {
      setActiveImgIdx((prev) => (prev + 1) % cardImages.length);
      intervalId = setInterval(() => {
        setActiveImgIdx((prev) => (prev + 1) % cardImages.length);
      }, 3500);
    }, 3500 + staggerDelay);

    return () => {
      clearTimeout(timeoutId);
      if (intervalId) clearInterval(intervalId);
    };
  }, [cardImages.length, isPaused, index]);

  const safeActiveIdx = activeImgIdx < cardImages.length ? activeImgIdx : 0;

  return (
    <div
      onMouseEnter={() => setIsPaused(true)}
      onMouseLeave={() => setIsPaused(false)}
      className="w-full max-w-[360px] lg:max-w-[400px] xl:max-w-[430px] bg-white rounded-2xl sm:rounded-3xl overflow-hidden shadow-xl shadow-slate-900/8 border border-slate-200/90 flex flex-col justify-between transition-all duration-300 hover:shadow-2xl hover:border-slate-300 max-h-[calc(100svh-var(--header-h)-1.5rem)] group/card"
    >
      {/* High-Resolution Photo Bay - Edge-to-Edge with Smooth Auto-Cycling Crossfade */}
      <div className="relative h-48 sm:h-54 md:h-48 lg:h-54 xl:h-58 w-full overflow-hidden bg-slate-100 group shrink-0">
        {cardImages.map((imgSrc, i) => (
          <picture
            key={`${imgSrc}-${i}`}
            className={`absolute inset-0 w-full h-full transition-opacity duration-700 ease-in-out ${
              i === safeActiveIdx ? 'opacity-100 z-[1]' : 'opacity-0 z-0 pointer-events-none'
            }`}
          >
            {/\.(jpg|png)$/i.test(imgSrc) && !imgSrc.startsWith('/images/safari/') && (
              <source srcSet={encodeURI(toWebp(imgSrc))} type="image/webp" />
            )}
            <img
              src={imgSrc}
              alt={`${trip.title} ${i + 1}`}
              loading={index < 3 && i === 0 ? 'eager' : 'lazy'}
              decoding="async"
              onError={(e) => {
                const fallback = '/images/real/user-atv-combined.webp';
                if (e.currentTarget.src !== fallback && !e.currentTarget.src.endsWith(fallback)) {
                  e.currentTarget.src = fallback;
                }
              }}
              className="w-full h-full object-cover transition-transform duration-700 group-hover/card:scale-105"
              style={{ objectPosition: trip.focus || 'center 45%' }}
            />
          </picture>
        ))}

        {/* Subtle Darkening Gradient for Badge & Image Contrast */}
        <div className="absolute inset-0 z-[2] bg-gradient-to-t from-black/55 via-transparent to-black/15 pointer-events-none" />

        {/* Top Floating Badge: Counter Only (Trip name moved to card title below) */}
        <div className="absolute top-3 start-3 pointer-events-none z-10">
          <span dir="ltr" className="text-xs font-mono font-bold text-slate-700 bg-white/95 backdrop-blur-md px-2 py-0.5 rounded-full border border-slate-200/80 shadow-xs">
            {pad(index + 1)} / {pad(total)}
          </span>
        </div>

        {/* Multi-Photo Dots Navigation */}
        {cardImages.length > 1 && cardImages.length <= 8 && (
          <div className="absolute bottom-2.5 inset-x-0 flex items-center justify-center gap-1.5 z-10 pointer-events-auto">
            {cardImages.map((_, i) => (
              <button
                key={i}
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setActiveImgIdx(i);
                }}
                className={`transition-all rounded-full h-1.5 cursor-pointer ${
                  safeActiveIdx === i
                    ? 'w-5 bg-white shadow-md ring-1 ring-black/20'
                    : 'w-2 bg-white/70 hover:bg-white'
                }`}
                aria-label={`Photo ${i + 1}`}
              />
            ))}
          </div>
        )}
        {cardImages.length > 8 && (
          <div className="absolute bottom-2.5 end-3 z-10 pointer-events-none">
            <span dir="ltr" className="text-[10px] font-mono font-bold text-white bg-slate-950/70 backdrop-blur-md px-2 py-0.5 rounded-full border border-white/15">
              {pad(safeActiveIdx + 1)} / {pad(cardImages.length)}
            </span>
          </div>
        )}
      </div>

      {/* Details Body */}
      <div className="p-3.5 sm:p-4 lg:p-4.5 flex flex-col justify-between flex-1 gap-2.5 bg-white">
        {/* Title & Short Description */}
        <div className="space-y-1">
          <h3 className="text-sm sm:text-base lg:text-lg font-black font-heading leading-snug text-slate-900 line-clamp-1 hover:text-[#0284C7] transition-colors">
            <Link to={trip.href}>{trip.title}</Link>
          </h3>
          <p className="text-xs sm:text-xs lg:text-[13px] leading-relaxed text-slate-600 line-clamp-2 min-h-[2.25rem]">
            {trip.subtitle}
          </p>
        </div>

        {/* Meta Row: Rating & Price */}
        <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-1.5 font-bold text-amber-500">
            <Star className="w-4 h-4 fill-amber-400 text-amber-400 shrink-0" />
            <span className="text-sm font-black text-slate-900">{trip.rating}</span>
          </div>

          <div className="text-end">
            <span className="text-[10px] text-slate-400 block leading-none mb-0.5 font-semibold">
              {isAr ? 'السعر يبدأ من' : isIt ? 'A partire da' : 'From'}
            </span>
            <span className="text-base sm:text-lg lg:text-xl font-black text-[#0284C7] leading-none">
              {formatPrice(trip.startingPrice)}
            </span>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="pt-0.5 flex items-center gap-2">
          <Link
            to={trip.href}
            aria-label={`${t('trips.view', 'عرض الرحلة')}: ${trip.title}`}
            className="inline-flex items-center justify-center gap-1.5 flex-1 py-2 sm:py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#0284C7] to-[#0369A1] hover:from-[#0369A1] hover:to-[#075985] text-white text-xs font-extrabold shadow-sm hover:shadow-md transition-all group/btn cursor-pointer whitespace-nowrap"
          >
            <span>{trip.isTransfer ? (isAr ? 'حجز الانتقالات' : isIt ? 'Prenota Trasferimento' : 'Book Transfers') : (isIt ? 'Vedi Dettagli' : t('trips.view', 'عرض التفاصيل'))}</span>
            <ArrowIcon className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-1 rtl:group-hover/btn:-translate-x-1" />
          </Link>

          <Link
            to="/experiences"
            className="inline-flex items-center justify-center py-2 sm:py-2.5 px-2.5 rounded-xl border border-slate-200 bg-slate-50 hover:bg-slate-100 hover:border-slate-300 text-xs font-bold text-slate-700 hover:text-[#0284C7] transition-all whitespace-nowrap cursor-pointer shadow-2xs"
          >
            {isAr ? 'كل الرحلات' : isIt ? 'Tutti i Tour' : 'All Tours'}
          </Link>
        </div>
      </div>
    </div>
  );
}

export default function TripStack({ startIndex = 2, trips: customTrips }) {
  const { t, i18n } = useTranslation();
  const { formatPrice } = useCurrency();
  const isAr = i18n.language === 'ar';
  const isIt = i18n.language === 'it';
  const ArrowIcon = isAr ? ArrowLeft : ArrowRight;
  const { loading: mediaLoading } = useMediaManifest();

  // Resolve ordered trips with authentic high-res images and localized details
  const trips = useMemo(() => {
    if (customTrips && customTrips.length > 0) return customTrips;

    const alternatingAtvUrls = getAlternatingAtvImages().map((s) => s.url);

    return ORDERED_TRIP_DEFINITIONS.map((item, idx) => {
      // Custom Transfer or Custom Experience Card
      if (item.isCustomTransfer || item.isCustomExperience) {
        const badgeTitle = isAr ? item.groupBadgeAr : isIt ? (item.groupBadgeIt || item.groupBadgeEn) : item.groupBadgeEn;
        const oldTitle = isAr ? item.titleAr : isIt ? (item.titleIt || item.titleEn) : item.titleEn;
        const oldSub = isAr ? item.subtitleAr : isIt ? (item.subtitleIt || item.subtitleEn) : item.subtitleEn;
        const cardDesc = oldTitle && oldSub ? `${oldTitle}: ${oldSub}` : (oldTitle || oldSub || '');

        return {
          id: `custom-exp-${item.slug}`,
          index: idx,
          slug: item.slug,
          title: badgeTitle || oldTitle,
          subtitle: cardDesc,
          categoryBadge: badgeTitle,
          group: item.group,
          image: item.image,
          images: item.images && item.images.length > 0 ? item.images : [item.image],
          href: item.href,
          focus: item.focus || 'center 45%',
          rating: item.rating || 5.0,
          startingPrice: item.startingPrice,
          isTransfer: !!item.isCustomTransfer
        };
      }

      // Catalog Experience Card
      const found = EXPERIENCES.find((e) => e.slug === item.slug) || EXPERIENCES[0];
      const localized = getLocalizedExperience(found, i18n.language);
      
      const resolvedImagesList = item.isAlternatingAtv && alternatingAtvUrls.length > 0
        ? alternatingAtvUrls
        : (item.images && item.images.length > 0
          ? item.images
          : (found.images && found.images.length > 0 ? found.images : [tripImage]));

      const tripImage = resolvedImagesList[0] || item.image || (found.images && found.images.length > 0 ? found.images[0] : '/images/real/user-atv-safari.webp');

      const badgeLabel = isAr
        ? (item.groupBadgeAr || localized.categoryLabel || 'رحلة مميزة')
        : isIt
        ? (item.groupBadgeIt || localized.categoryLabel || 'Esperienza Esclusiva')
        : (item.groupBadgeEn || localized.categoryLabel || 'Featured Tour');

      // Trip name from top becomes main title; bold title becomes the start of the description
      const cardTitle = badgeLabel || localized.title;
      const cardDescription = localized.title && localized.shortDescription
        ? `${localized.title}: ${localized.shortDescription}`
        : (localized.title || localized.shortDescription || '');

      return {
        id: found.id || `trip-${item.slug}`,
        index: idx,
        slug: found.slug,
        title: cardTitle,
        subtitle: cardDescription,
        categoryBadge: badgeLabel,
        group: item.group,
        image: tripImage,
        images: resolvedImagesList,
        isAlternatingAtv: !!item.isAlternatingAtv,
        href: item.href || `/experience/${found.slug}`,
        focus: item.focus || 'center 45%',
        rating: localized.rating || 4.9,
        startingPrice: localized.startingPrice || 25,
        isTransfer: false
      };
    });
  }, [customTrips, i18n.language, isAr, isIt, mediaLoading]);

  const total = trips.length;

  return (
    <>
      {trips.map((trip, i) => {
        // Desktop 3-Cards-Per-Row Sequential Sliding System:
        // Every scroll brings 1 card up.
        // On desktop, the screen has 3 columns (Slot 0: 0..33%, Slot 1: 33..66%, Slot 2: 66..100%).
        // i % 3 determines the slot column:
        // - col 0 (i = 0, 3, 6...): occupies Slot 0 (start-0)
        // - col 1 (i = 1, 4, 7...): occupies Slot 1 (ms-[33.333333%])
        // - col 2 (i = 2, 5, 8...): occupies Slot 2 (ms-[66.666667%])
        const col = i % 3;
        const isFirst = i === 0;
        const globalIndex = startIndex + i;

        // Section classes:
        // i === 0 is the full-width white base with fixed logo watermark & placeholders for slots 1 and 2.
        // i > 0 sections are md:w-1/3 and md:bg-transparent, sliding into their respective slot!
        const sectionClasses = isFirst
          ? 'h-[calc(100svh-var(--header-h))] relative w-full'
          : col === 0
          ? 'h-[calc(100svh-var(--header-h))] relative w-full md:w-1/3 md:start-0 md:shadow-none'
          : col === 1
          ? 'h-[calc(100svh-var(--header-h))] relative w-full md:w-1/3 md:ms-[33.333333%] md:shadow-none'
          : 'h-[calc(100svh-var(--header-h))] relative w-full md:w-1/3 md:ms-[66.666667%] md:shadow-none';

        const sectionBg = isFirst ? 'bg-white' : 'bg-white md:bg-transparent';

        return (
          <StackSection
            key={trip.id}
            as="article"
            index={globalIndex}
            id={`trip-${trip.slug}`}
            bg={sectionBg}
            className={sectionClasses}
          >
            {/* Fixed White Canvas with Logo Watermark (Rendered on Base Section 0) */}
            {isFirst && (
              <div className="absolute inset-0 bg-white pointer-events-none overflow-hidden">
                {/* Subtle Ambient Radial Glow */}
                <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(2,132,199,0.035)_0%,transparent_70%)]" />

                {/* Subtle El Hana Logo Watermark in Center of Screen */}
                <div className="absolute inset-0 flex items-center justify-center">
                  <img
                    src="/logo-transparent.webp"
                    alt=""
                    aria-hidden="true"
                    className="w-72 h-72 sm:w-96 sm:h-96 lg:w-[460px] lg:h-[460px] object-contain opacity-[0.045] grayscale brightness-90 select-none pointer-events-none"
                  />
                </div>
              </div>
            )}

            {/* Desktop Slot 1 Teaser Placeholder (Rendered on Base Section 0 until Trip 1 slides in) */}
            {isFirst && (
              <div className="hidden md:flex absolute inset-y-0 start-[33.333333%] w-1/3 items-center justify-center p-2 sm:p-2.5 lg:p-3 xl:p-4 pointer-events-none z-10">
                <div className="flex flex-col items-center justify-center gap-3 p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-50/80 backdrop-blur-xs border-2 border-dashed border-slate-200/90 text-slate-700 w-full max-w-[360px] lg:max-w-[400px] xl:max-w-[430px] min-h-[380px] lg:min-h-[420px] text-center pointer-events-auto shadow-xs">
                  <div className="w-12 h-12 rounded-2xl bg-white shadow-xs flex items-center justify-center text-[#0284C7] font-black text-lg border border-slate-100">
                    02
                  </div>
                  <span className="text-xs uppercase tracking-wider text-[#0284C7] font-black">
                    {isAr ? 'الرحلة التالية' : isIt ? 'Prossima Avventura' : 'Next Adventure'}
                  </span>
                  <span className="inline-flex items-center gap-2 text-xs sm:text-sm font-bold text-slate-600 bg-white px-4 py-2 rounded-full border border-slate-200 shadow-2xs">
                    <span>{isAr ? 'مرر لأسفل لعرض باقي الرحلات' : isIt ? 'Scorri verso il basso per scoprire altri tour' : 'Scroll down to reveal more tours'}</span>
                    <span className="animate-bounce text-[#0284C7]">↓</span>
                  </span>
                </div>
              </div>
            )}

            {/* Desktop Slot 2 Teaser Placeholder (Rendered on Base Section 0 until Trip 2 slides in) */}
            {isFirst && (
              <div className="hidden md:flex absolute inset-y-0 start-[66.666667%] w-1/3 items-center justify-center p-2 sm:p-2.5 lg:p-3 xl:p-4 pointer-events-none z-10">
                <div className="flex flex-col items-center justify-center gap-3 p-5 sm:p-6 rounded-2xl sm:rounded-3xl bg-slate-50/50 backdrop-blur-xs border-2 border-dashed border-slate-200/70 text-slate-500 w-full max-w-[360px] lg:max-w-[400px] xl:max-w-[430px] min-h-[380px] lg:min-h-[420px] text-center pointer-events-auto">
                  <div className="w-12 h-12 rounded-2xl bg-white/90 shadow-2xs flex items-center justify-center text-slate-400 font-black text-lg border border-slate-100">
                    03
                  </div>
                  <span className="text-xs uppercase tracking-wider text-slate-500 font-bold">
                    {isAr ? 'رحلات وتجارب VIP' : isIt ? 'Esperienze VIP' : 'VIP Experiences'}
                  </span>
                  <p className="text-xs text-slate-400 font-medium px-4 leading-relaxed">
                    {isAr ? 'أكثر من 24 رحلة وسفاري ويخوت فاخرة في شرم الشيخ' : isIt ? 'Oltre 24 safari esclusivi, yacht VIP ed escursioni nel Sinai' : '24+ Luxury Safaris, VIP Yachts & Sinai Excursions'}
                  </p>
                </div>
              </div>
            )}

            {/* Active Card Column Container */}
            <div
              className={`relative h-full w-full flex items-center justify-center p-2 sm:p-2.5 lg:p-3 xl:p-4 z-10 ${
                isFirst ? 'md:w-1/3 md:start-0' : ''
              }`}
            >
              <TripCard
                trip={trip}
                total={total}
                index={i}
                isAr={isAr}
                isIt={isIt}
                formatPrice={formatPrice}
                t={t}
                ArrowIcon={ArrowIcon}
              />
            </div>
          </StackSection>
        );
      })}
    </>
  );
}
