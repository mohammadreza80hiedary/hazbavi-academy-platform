import { AppState } from '../types';
import heroPortraitImg from '../assets/images/hazbavi_defender_hero_1797278405065.jpg';
import trainingFacilityImg from '../assets/images/ahvaz_training_pitch_1797278403173.jpg';

/**
 * تصاویر برند آکادمی حزباوی (قابل جایگزینی آسان با لینک یا فایل تصویر دلخواه)
 */
export const ACADEMY_MEDIA = {
  // تصویر پرتره/ورزشی اصلی با تگ نظارت مستقیم محمدامین حزباوی
  heroPortraitUrl: heroPortraitImg,
  // تصویر فضای تمرین و استعدادیابی آکادمی
  trainingFacilityUrl: trainingFacilityImg,
};

export const ACADEMY_INFO = {
  brandTitle: 'آکادمی تخصصی فوتبال محمدامین حزباوی',
  city: 'اهواز',
  supervisionCaption: 'تحت نظارت مستقیم محمدامین حزباوی — ملی‌پوش فوتبال ایران',
  tagline:
    'آموزش تخصصی فوتبال طبق استانداردهای روز دنیا | استعدادیابی و معرفی بازیکنان مستعد به لیگ برتر',
  address: 'اهواز، سلطان منش، مجموعه ۱۶ هکتاری',
  coordinates: { lat: 31.3418, lng: 48.7274 },
  phones: ['09161160166', '09904668094'],
  whatsapp: '09161160166',
};

export const FAQ_ITEMS = [
  {
    id: 'faq-1',
    question: 'شرایط تست استعدادیابی و پذیرش در آکادمی حزباوی چیست؟',
    answer:
      'بازیکنان متولد رده‌های زیر ۱۰ سال تا جوانان (۱۹ سال) می‌توانند پس از هماهنگی تلفنی با دفتر باشگاه در یکی از جلسات ارزیابی روزهای زوج شرکت کنند. ارزیابی توسط کادر فنی شامل تست تکنیک پایه، هوش تاکتیکی و آمادگی جسمانی است و بازیکنان برتر در لیست معرفی به تیم‌های لیگ برتری قرار می‌گیرند.',
  },
  {
    id: 'faq-2',
    question: 'مدارک مورد نیاز برای ثبت‌نام نهایی و صدور کارت عضویت کدامند؟',
    answer:
      'ارائه کپی شناسنامه بازیکن، دو قطعه عکس ۳×۴ جدید، کارت بیمه ورزشی معتبر فدراسیون پزشکی ورزشی (قابل صدور آنلاین) و تکمیل فرم رضایت‌نامه ولی در دفتر آکادمی الزامی است.',
  },
  {
    id: 'faq-3',
    question: 'نحوه تمدید شهریه و پرداخت در دفتر باشگاه چگونه انجام می‌شود؟',
    answer:
      'تسویه شهریه دوره‌های هفتگی (۷ روزه) و ماهانه (۳۰ روزه) به‌صورت حضوری از طریق دستگاه کارت‌خوان مستقر در دفتر باشگاه (مجموعه ۱۶ هکتاری سلطان منش) انجام می‌گیرد. بلافاصله پس از تأیید کارت‌خوان توسط مدیریت، اعتبار دوره در پنل بازیکن شارژ شده و رسید در بخش فاکتورها ثبت می‌شود.',
  },
  {
    id: 'faq-4',
    question: 'روزها و ساعات تمرین رده‌های سنی مختلف چگونه است؟',
    answer:
      'تمامی جلسات تمرینی رسمی آکادمی در روزهای زوج هفته (شنبه، دوشنبه و چهارشنبه) برگزار می‌شود. تمرین رده‌های زیر ۱۰ سال و نونهالان از ساعت ۱۶:۳۰ تا ۱۸:۰۰ و رده‌های نوجوانان و جوانان از ساعت ۱۸:۱۵ تا ۲۰:۰۰ در زمین چمن شماره ۱ و ۲ مجموعه برگزار می‌گردد.',
  },
  {
    id: 'faq-5',
    question: 'قوانین انضباطی، حضور به‌موقع و گزارش مصدومیت چیست؟',
    answer:
      'حضور بازیکن حداقل ۱۵ دقیقه پیش از شروع تمرین با البسه رسمی آکادمی الزامی است. بیش از ۳ غیبت غیرموجه در ماه باعث تعلیق حضور در مسابقات دوستانه استعدادیابی می‌شود. در صورت احساس هرگونه درد یا کشیدگی، بازیکن موظف است پیش از شروع تمرین تیکت مصدومیت را در پنل خود ثبت کند.',
  },
];

export const INJURY_AREAS = [
  'کشاله ران',
  'همسترینگ',
  'مچ پا',
  'زانو',
  'کمر',
  'گرفتگی عمومی',
  'سایر',
];

export const STORAGE_KEY = 'hazbavi_academy_v2_state';

export function createInitialState(): AppState {
  return {
    activeView: 'login',
    activePlayerId: 'p-1',
    impersonatedFrom: null,
    players: [
      {
        id: 'p-1',
        fullName: 'امیرحسین کاظمی',
        phone: '09164201855',
        ageGroup: 'U16',
        age: 15,
        heightCm: 174,
        weightKg: 64,
        position: 'دفاع میانی',
        preferredFoot: 'راست',
        jerseyNumber: 4,
        periodLabel: 'دوره ماهانه پاییز',
        remainingDays: 12,
        totalPeriodDays: 30,
        joinedAt: '۱۴۰۵/۰۷/۰۱',
        program: {
          id: 'prog-1',
          title: 'برنامه اختصاصی مدافعین میانی — هفته سوم آذر',
          fileName: 'Hazbavi-U16-Defender-Week3.pdf',
          uploadedAt: '۱۴۰۵/۰۹/۲۰',
          assignedBy: 'مربی رده نوجوانان',
          summary: 'تمرکز بر جاگیری در نبردهای هوایی، بازی‌سازی از خط دفاع و سرعت تغییر جهت',
        },
      },
      {
        id: 'p-2',
        fullName: 'محمدطاها الباجی',
        phone: '09357142290',
        ageGroup: 'U13',
        age: 12,
        heightCm: 158,
        weightKg: 48,
        position: 'هافبک طراح',
        preferredFoot: 'چپ',
        jerseyNumber: 10,
        periodLabel: 'دوره ماهانه پاییز',
        remainingDays: 2,
        totalPeriodDays: 30,
        joinedAt: '۱۴۰۵/۰۶/۱۵',
        program: {
          id: 'prog-2',
          title: 'برنامه کنترل توپ و پاس خط‌شکن — نونهالان',
          fileName: 'Hazbavi-U13-Playmaker-Week3.pdf',
          uploadedAt: '۱۴۰۵/۰۹/۱۹',
          assignedBy: 'مربی رده نونهالان',
          summary: 'دریبل در فضای فشرده، پاس تک‌ضرب و اسکن محیط پیش از دریافت توپ',
        },
      },
      {
        id: 'p-3',
        fullName: 'رضا سواری',
        phone: '09168843912',
        ageGroup: 'U19',
        age: 18,
        heightCm: 182,
        weightKg: 74,
        position: 'مهاجم نوک',
        preferredFoot: 'راست',
        jerseyNumber: 9,
        periodLabel: 'دوره ماهانه آذر',
        remainingDays: 25,
        totalPeriodDays: 30,
        joinedAt: '۱۴۰۵/۰۴/۱۰',
        program: {
          id: 'prog-3',
          title: 'برنامه تمام‌کنندگی و قدرت انفجاری — جوانان',
          fileName: 'Hazbavi-U19-Striker-Week3.pdf',
          uploadedAt: '۱۴۰۵/۰۹/۲۱',
          assignedBy: 'مربی رده جوانان',
          summary: 'استارت‌های ۱۵ متری انفجاری، شوت‌زنی با دوپا و فرار از تله آفساید',
        },
      },
      {
        id: 'p-4',
        fullName: 'علیرضا موسوی',
        phone: '09903156420',
        ageGroup: 'U10',
        age: 9,
        heightCm: 136,
        weightKg: 32,
        position: 'وینگر راست',
        preferredFoot: 'راست',
        jerseyNumber: 7,
        periodLabel: 'دوره ماهانه آبان',
        remainingDays: 0,
        totalPeriodDays: 30,
        joinedAt: '۱۴۰۵/۰۷/۲۰',
        program: {
          id: 'prog-4',
          title: 'برنامه هماهنگی عصب و عضله — زیر ۱۰ سال',
          fileName: 'Hazbavi-U10-Agility-Week3.pdf',
          uploadedAt: '۱۴۰۵/۰۹/۱۸',
          assignedBy: 'مربی پایه آکادمی',
          summary: 'بازی‌های مهارتی با توپ، تعادل پایه و حمل توپ سریع',
        },
      },
      {
        id: 'p-5',
        fullName: 'سجاد بهرامی',
        phone: '09167094511',
        ageGroup: 'U16',
        age: 16,
        heightCm: 179,
        weightKg: 69,
        position: 'دروازه‌بان',
        preferredFoot: 'راست',
        jerseyNumber: 1,
        periodLabel: 'دوره ماهانه آذر',
        remainingDays: 18,
        totalPeriodDays: 30,
        joinedAt: '۱۴۰۵/۰۵/۰۵',
        program: {
          id: 'prog-5',
          title: 'برنامه واکنش سریع و خروج‌های هوایی — دروازه‌بانان',
          fileName: 'Hazbavi-U16-GK-Week3.pdf',
          uploadedAt: '۱۴۰۵/۰۹/۲۰',
          assignedBy: 'مربی رده نوجوانان',
          summary: 'شیرجه دو مرحله‌ای، شروع مجدد دقیق با پا و مدیریت خط دفاعی',
        },
      },
      {
        id: 'p-6',
        fullName: 'مهدی زرگانی',
        phone: '09165529804',
        ageGroup: 'U19',
        age: 17,
        heightCm: 177,
        weightKg: 70,
        position: 'دفاع چپ',
        preferredFoot: 'چپ',
        jerseyNumber: 3,
        periodLabel: 'دوره ماهانه پاییز',
        remainingDays: 9,
        totalPeriodDays: 30,
        joinedAt: '۱۴۰۵/۰۶/۰۱',
        program: {
          id: 'prog-6',
          title: 'برنامه اورلپ و ارسال‌های دقیق — جوانان',
          fileName: 'Hazbavi-U19-LeftBack-Week3.pdf',
          uploadedAt: '۱۴۰۵/۰۹/۲۱',
          assignedBy: 'مربی رده جوانان',
          summary: 'استقامت سرعتی در کناره زمین، سانتر در حال حرکت و دفاع یک در برابر یک',
        },
      },
    ],
    sessions: [
      {
        id: 'sess-1',
        dayName: 'شنبه',
        date: '۱۴۰۵/۰۹/۲۱',
        title: 'تمرین تاکتیکی و پرس از جلو',
        records: {
          'p-1': 'present',
          'p-2': 'present',
          'p-3': 'present',
          'p-4': 'absent',
          'p-5': 'present',
          'p-6': 'late',
        },
      },
      {
        id: 'sess-2',
        dayName: 'دوشنبه',
        date: '۱۴۰۵/۰۹/۲۳',
        title: 'بدنسازی اختصاصی با توپ و انتقال سریع',
        records: {
          'p-1': 'present',
          'p-2': 'late',
          'p-3': 'present',
          'p-4': 'present',
          'p-5': 'present',
          'p-6': 'present',
        },
      },
      {
        id: 'sess-3',
        dayName: 'چهارشنبه',
        date: '۱۴۰۵/۰۹/۲۵',
        title: 'بازی درون‌تیمی انتخابی و ضربات ایستگاهی',
        records: {
          'p-1': 'late',
          'p-2': 'present',
          'p-3': 'absent',
          'p-4': 'absent',
          'p-5': 'present',
          'p-6': 'present',
        },
      },
    ],
    invoices: [
      {
        id: 'inv-103',
        playerId: 'p-1',
        periodType: 'monthly',
        daysAdded: 30,
        amountToman: 2500000,
        description: 'تمدید شهریه دوره ماهانه دی‌ماه (۳۰ روزه) — رده نوجوانان',
        issuedAt: '۱۴۰۵/۰۹/۲۴',
        status: 'pending',
        trackingCode: 'HZB-۴۸۲۹۱۰',
      },
      {
        id: 'inv-102',
        playerId: 'p-3',
        periodType: 'monthly',
        daysAdded: 30,
        amountToman: 2800000,
        description: 'شهریه دوره ماهانه آذرماه (۳۰ روزه) — رده جوانان',
        issuedAt: '۱۴۰۵/۰۹/۰۵',
        settledAt: '۱۴۰۵/۰۹/۰۶',
        status: 'paid',
        trackingCode: 'HZB-۴۷۹۳۰۲',
      },
      {
        id: 'inv-101',
        playerId: 'p-1',
        periodType: 'monthly',
        daysAdded: 30,
        amountToman: 2500000,
        description: 'شهریه دوره ماهانه آبان‌ماه (۳۰ روزه) — رده نوجوانان',
        issuedAt: '۱۴۰۵/۰۸/۰۴',
        settledAt: '۱۴۰۵/۰۸/۰۵',
        status: 'paid',
        trackingCode: 'HZB-۴۶۵۱۱۸',
      },
    ],
    injuries: [
      {
        id: 'inj-1',
        playerId: 'p-1',
        area: 'همسترینگ',
        severity: 'moderate',
        needsPhysio: true,
        description:
          'در ۱۵ دقیقه پایانی تمرین استارت چهارشنبه احساس کشیدگی خفیف تا متوسط در پشت ران راست داشتم و هنگام دویدن سریع تیر می‌کشد.',
        createdAt: '۱۴۰۵/۰۹/۲۵ — ساعت ۱۹:۴۰',
        status: 'pending',
      },
      {
        id: 'inj-2',
        playerId: 'p-2',
        area: 'مچ پا',
        severity: 'mild',
        needsPhysio: false,
        description: 'پیچ‌خوردگی جزئی مچ پای چپ حین تمرین راندو؛ ورم خیلی کم است.',
        createdAt: '۱۴۰۵/۰۹/۲۳ — ساعت ۱۸:۱۵',
        status: 'reviewed',
        coachInstruction:
          '۳ جلسه تمرین سبک اختصاصی بدون برخورد فیزیکی، کمپرس یخ روزی ۲ بار به مدت ۱۵ دقیقه و استفاده از مچ‌بند طبی در تمرین دوشنبه.',
        reviewedBy: 'مربی رده نونهالان',
        reviewedAt: '۱۴۰۵/۰۹/۲۳ — ساعت ۲۰:۰۵',
      },
    ],
    scoutingNotes: [
      {
        id: 'scout-1',
        playerId: 'p-1',
        coachName: 'فرهاد حیدری (سرمربی نوجوانان)',
        createdAt: '۱۴۰۵/۰۹/۲۳ — ساعت ۲۰:۱۵',
        category: 'پیشنهاد معرفی به باشگاه لیگ برتری',
        content:
          'هوش دفاعی و زمان‌بندی تکل در بازی درون‌تیمی بسیار فراتر از رده سنی خودش است. با تقویت پای چپ و ۵ کیلوگرم افزایش عضله خالص، گزینه قطعی معرفی به تست تیم نوجوانان فولاد خوزستان در پایان فصل است.',
      },
      {
        id: 'scout-2',
        playerId: 'p-3',
        coachName: 'سعید مرادی (مربی تخصصی جوانان)',
        createdAt: '۱۴۰۵/۰۹/۲۱ — ساعت ۲۱:۰۰',
        category: 'فنی و تاکتیکی',
        content:
          'قدرت سرزنی و حفظ توپ پشت به دروازه عالی است. نیاز به تمرکز بیشتر روی برگشت به فاز دفاعی در انتقال منفی دارد.',
      },
      {
        id: 'scout-3',
        playerId: 'p-2',
        coachName: 'فرهاد حیدری (سرمربی نوجوانان)',
        createdAt: '۱۴۰۵/۰۹/۱۸ — ساعت ۱۹:۳۰',
        category: 'انضباط و اخلاق',
        content:
          'بسیار منظم، گوش‌به‌فرمان و الگوی رفتاری در تمرینات گروهی. دید محیطی کم‌نظیری در ارسال پاس‌های عمقی دارد.',
      },
    ],
    announcements: [
      {
        id: 'ann-1',
        category: 'شرایط جوی اهواز',
        title: 'تغییر ساعت تمرین نونهالان و نوجوانان به دلیل گردوغبار اهواز',
        body: 'با توجه به گزارش هواشناسی استان خوزستان مبنی بر افزایش شاخص ریزگرد در ساعات ابتدایی عصر، تمرین جلسه آینده با ۳۰ دقیقه تأخیر و همراه با تهویه و آب‌رسانی ویژه در زمین چمن شماره ۱ برگزار می‌شود. بازیکنان دارای حساسیت تنفسی حتماً به مربی اطلاع دهند.',
        eventDate: 'شنبه ۱۴۰۵/۰۹/۲۸ — ساعت ۱۷:۰۰',
        publishedAt: '۱۴۰۵/۰۹/۲۵',
        author: 'دفتر مدیریت آکادمی حزباوی',
      },
      {
        id: 'ann-2',
        category: 'مسابقه دوستانه',
        title: 'برگزاری بازی دوستانه انتخابی و استعدادیابی در زمین چمن شماره ۱',
        body: 'مسابقه تدارکاتی رده‌های نوجوانان و جوانان با حضور ناظران فنی باشگاه‌های لیگ برتری استان برگزار خواهد شد. حضور بازیکنان منتخب ۴۵ دقیقه پیش از سوت آغاز با لباس یکدست مشکی-طلایی الزامی است.',
        eventDate: 'جمعه ۱۴۰۵/۰۹/۲۷ — ساعت ۱۶:۰۰',
        publishedAt: '۱۴۰۵/۰۹/۲۴',
        author: 'کادر فنی و استعدادیابی',
      },
      {
        id: 'ann-3',
        category: 'برنامه تمرینی',
        title: 'آغاز دوره ارزیابی بدنی و ثبت رکوردهای سرعتی فصل پاییز',
        body: 'در هفته پایانی آذرماه، تست‌های دوی ۳۰ متر، چابکی ایلینویز و قد و وزن تمامی بازیکنان در مجموعه ۱۶ هکتاری سلطان منش ثبت شده و در پرونده فنی هر بازیکن به‌روزرسانی می‌گردد.',
        eventDate: 'دوشنبه ۱۴۰۵/۰۹/۳۰ — ساعت ۱۷:۳۰',
        publishedAt: '۱۴۰۵/۰۹/۲۲',
        author: 'واحد آنالیز و بدنسازی',
      },
    ],
    supportMessages: [
      {
        id: 'msg-1',
        playerId: 'p-1',
        department: 'دفتر اداری و مالی',
        subject: 'هماهنگی ساعت مراجعه برای تسویه کارت‌خوان دی‌ماه',
        message:
          'سلام وقت بخیر، پدرم دوشنبه ساعت ۱۷:۳۰ برای کشیدن کارت شهریه دی‌ماه به دفتر مجموعه مراجعه می‌کنند. آیا دفتر باز است؟',
        createdAt: '۱۴۰۵/۰۹/۲۴ — ساعت ۱۶:۱۰',
        reply: {
          responder: 'مسئول دفتر باشگاه',
          text: 'سلام امیرحسین جان، بله دفتر باشگاه روزهای زوج از ساعت ۱۶:۰۰ تا ۲۰:۳۰ فعال است و دستگاه کارت‌خوان آماده انجام تسویه و شارژ آنی دوره شماست.',
          repliedAt: '۱۴۰۵/۰۹/۲۴ — ساعت ۱۷:۲۵',
        },
      },
      {
        id: 'msg-2',
        playerId: 'p-2',
        department: 'کادر فنی (مربی)',
        subject: 'درخواست تمرین اضافه برای تقویت شوت با پای راست',
        message:
          'سلام آقای مربی، می‌خواستم بپرسم برای تقویت پای غیرتخصصی (پای راست) چه تمرین‌هایی در منزل انجام دهم؟',
        createdAt: '۱۴۰۵/۰۹/۲۵ — ساعت ۱۵:۴۵',
      },
    ],
  };
}
