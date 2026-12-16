// Central content for the public site. Edit values here to update every page.
import {
  BookOpen,
  Gift,
  HandHeart,
  HandHelping,
  HeartPulse,
  ShoppingBasket,
  Stethoscope,
  Wallet,
  type LucideIcon,
} from "lucide-react";

// صورة كفالة الأسر (وخبر الزيارات الميدانية) من فولدر assets
import familyImg from "@/assets/family-support.png";
import medical from "@/assets/original-patient-treatment.png.asset.json";
import quran from "@/assets/original-quran.png.asset.json";
import ramadanImg from "@/assets/original-seasonal-campaigns.jpg.asset.json";
import emergency from "@/assets/original-emergency-medical.png.asset.json";
import socialImg from "@/assets/original-social-support.png.asset.json";
import village from "@/assets/village-fields.jpg.asset.json";
import volunteersImg from "@/assets/volunteers.jpg.asset.json";


export const images = {
  family: familyImg,
  medical: medical.url,
  quran: quran.url,
  ramadan: ramadanImg.url,
  village: village.url,
  volunteers: volunteersImg.url,
  emergency: emergency.url,
  social: socialImg.url,
};

export const fmt = (n: number) => n.toLocaleString("en-US");
export const egp = (n: number) => `${fmt(n)} ج.م`;
export const pct = (part: number, total: number) =>
  total > 0 ? Math.min(100, Math.round((part / total) * 100)) : 0;

export const association = {
  name: "جمعية أبناء الشورانية للتنمية",
  founded: 2016,
  hq: "شارع زنين، بولاق الدكرور، الجيزة، مصر",
  community: "قرية الشورانية، محافظة سوهاج، مصر",
};

/** Only filled values are shown. Add phone, WhatsApp, email or hours when confirmed. */
export const contact: { address: string; phone?: string; whatsapp?: string; email?: string; hours?: string } = {
  address: association.hq,
};

/** Social links appear in the footer only when a URL is set. */
export const social: { label: string; url: string }[] = [];

/* ---------- Areas served ----------
   Families per area (eligible families / beneficiary records). Add new areas to this list.
   kind "hamlet" = نجع in الشورانية; kind "area" = separate service area. */
type AreaSeed = { name: string; families: number; kind: "hamlet" | "area" };
const areaSeed: AreaSeed[] = [
  { name: "نجع الكبير", families: 200, kind: "hamlet" },
  { name: "نجع الدلمة", families: 40, kind: "hamlet" },
  { name: "نجع الرماضنة", families: 70, kind: "hamlet" },
  { name: "نجع الصعايدة", families: 250, kind: "hamlet" },
  { name: "نجع الهواكل", families: 55, kind: "hamlet" },
  { name: "نجع إبراهيم عوض", families: 65, kind: "hamlet" },
  { name: "نجع السلام", families: 45, kind: "hamlet" },
  { name: "نجع الغزازلة", families: 50, kind: "hamlet" },
  { name: "نجع السواقي", families: 60, kind: "hamlet" },
  { name: "نجع الجزيرة", families: 75, kind: "hamlet" },
  { name: "بولاق الدكرور", families: 90, kind: "area" },
];

export const hamlets = areaSeed.map((a, i) => ({ id: `A-${String(i + 1).padStart(2, "0")}`, ...a }));

export const totals = {
  families: hamlets.reduce((s, h) => s + h.families, 0),
  areas: hamlets.length,
  hamlets: hamlets.filter((h) => h.kind === "hamlet").length,
};

/* ---------- Services ---------- */
export type Service = { id: string; title: string; desc: string; icon: LucideIcon };
export const services: Service[] = [
  { id: "families", title: "مساعدة الأسر المحتاجة", desc: "متابعة احتياجات الأسر المستحقة وتقديم الدعم المناسب لكل أسرة.", icon: HandHeart },
  { id: "financial", title: "المساعدات المالية", desc: "دعم مالي شهري أو مقطوع بعد دراسة الحالة واعتمادها.", icon: Wallet },
  { id: "food", title: "المساعدات الغذائية", desc: "سلال غذائية ومواد أساسية تصل إلى الأسر المستحقة.", icon: ShoppingBasket },
  { id: "medical", title: "علاج المرضى", desc: "المساهمة في تكاليف العلاج والكشوفات لغير القادرين.", icon: Stethoscope },
  { id: "emergency", title: "الحالات الطبية الطارئة", desc: "تدخّل سريع للحالات العاجلة التي لا تحتمل الانتظار.", icon: HeartPulse },
  { id: "social", title: "المساعدات الاجتماعية", desc: "المساهمة في تجهيز العرائس والكسوة والمستلزمات المدرسية.", icon: HandHelping },
  { id: "seasonal", title: "المبادرات الموسمية", desc: "شنط رمضان، لحوم الأضاحي وكسوة الشتاء في مواسمها.", icon: Gift },
  { id: "quran", title: "تحفيظ القرآن الكريم", desc: "حلقات أسبوعية منتظمة لتحفيظ أبنائنا كتاب الله.", icon: BookOpen },
];

/* ---------- Campaigns ---------- */
export type Campaign = {
  id: string;
  title: string;
  category: string;
  image: string;
  summary: string;
  description: string;
  /** Fill goal / raised / donors only with real figures; empty values stay hidden. */
  goal: number | null;
  raised: number | null;
  donors: number | null;
  status: "نشطة" | "مكتملة" | "مستمرة";
};
export const campaigns: Campaign[] = [
  {
    id: "ramadan-bags", title: "شنط رمضان", category: "حملة موسمية", image: images.ramadan,
    summary: "تجهيز وتوزيع شنط رمضان على الأسر المستحقة في النجوع والمناطق التي نخدمها.",
    description: "تضم الشنطة المواد الغذائية الأساسية للأسرة في الشهر الكريم، وتُسلَّم يدًا بيد للأسر المستحقة.",
    goal: null, raised: null, donors: null, status: "نشطة",
  },
  {
    id: "patients", title: "علاج المرضى غير القادرين", category: "طبي", image: images.medical,
    summary: "تغطية تكاليف الأدوية الشهرية والعمليات للحالات المعتمدة.",
    description: "تُراجَع كل حالة طبيًا واجتماعيًا قبل الاعتماد، ولا تُنشر بيانات المرضى إلا بموافقة مكتوبة.",
    goal: null, raised: null, donors: null, status: "نشطة",
  },
  {
    id: "families", title: "كفالة الأسر المستحقة", category: "اجتماعي", image: images.family,
    summary: "كفالة شهرية ثابتة للأسر الأشد احتياجًا والأرامل والأيتام.",
    description: "الكفالة تُصرف شهريًا وتُسجَّل داخل ملف الأسرة مع متابعة ميدانية كل ثلاثة أشهر.",
    goal: null, raised: null, donors: null, status: "نشطة",
  },
  {
    id: "quran", title: "دعم حلقات تحفيظ القرآن", category: "تعليمي", image: images.quran,
    summary: "دعم المحفّظات، وتوفير المصاحف، وتشجيع الطلاب المتميزين.",
    description: "التبرعات المخصصة للتحفيظ تُتابَع في بند مستقل وتُصرف في الأغراض المعتمدة فقط.",
    goal: null, raised: null, donors: null, status: "نشطة",
  },
  {
    id: "emergency", title: "صندوق الحالات الطارئة", category: "طوارئ", image: images.emergency,
    summary: "رصيد جاهز للتدخل الفوري في الحوادث والحالات العاجلة.",
    description: "يُصرف من الصندوق بقرار عاجل من المسؤول المختص ثم يُعتمد من الإدارة.",
    goal: null, raised: null, donors: null, status: "نشطة",
  },
  {
    id: "general", title: "التبرع العام للجمعية", category: "عام", image: images.social,
    summary: "يوجَّه إلى الأنشطة الأكثر احتياجًا حسب أولويات الجمعية.",
    description: "تبرع مفتوح بدون هدف مالي محدد، يُستخدم في تغطية البرامج والخدمات المختلفة.",
    goal: null, raised: null, donors: null, status: "مستمرة",
  },
];
export const campaignById = (id: string) => campaigns.find((c) => c.id === id);

/* ---------- News ---------- */
export type NewsItem = {
  id: string;
  title: string;
  category: string;
  /** Publication date; leave empty when unknown and it stays hidden. */
  date?: string;
  image: string;
  imageAlt: string;
  excerpt: string;
  body: string[];
};
export const news: NewsItem[] = [
  {
    id: "ramadan-preparation", title: "بدء تجهيز شنط رمضان للأسر المستحقة", category: "حملات", image: images.ramadan,
    imageAlt: "كراتين مواد غذائية مجهّزة للتوزيع",
    excerpt: "فرق المتطوعين تبدأ تجهيز شنط المواد الغذائية استعدادًا لتوزيعها على الأسر المستحقة.",
    body: [
      "بدأت فرق المتطوعين من أبناء الشورانية تجهيز شنط رمضان التي تضم المواد الغذائية الأساسية للأسرة.",
      "تُوزَّع الشنط على الأسر المستحقة في النجوع والمناطق التي تخدمها الجمعية، ويمكن المساهمة في الحملة من صفحة التبرعات.",
    ],
  },
  {
    id: "quran-circles", title: "استمرار حلقات تحفيظ القرآن الكريم أسبوعيًا", category: "تحفيظ القرآن", image: images.quran,
    imageAlt: "مصحف مفتوح في حلقة تحفيظ",
    excerpt: "ثلاث حلقات أسبوعية أيام الأربعاء والجمعة والسبت لتحفيظ أبنائنا كتاب الله.",
    body: [
      "تواصل الجمعية حلقات تحفيظ القرآن الكريم ثلاث مرات أسبوعيًا أيام الأربعاء والجمعة والسبت، وتشمل حلقات الفجر والعصر.",
      "تتابع المحفّظات مستوى الحفظ لكل طالب وطالبة، ويمكن لأولياء الأمور تقديم طلب التحاق من صفحة البرنامج.",
    ],
  },
  {
    id: "medical-support", title: "دعم علاج المرضى غير القادرين", category: "طبي", image: images.medical,
    imageAlt: "أدوات ومستلزمات طبية في عيادة",
    excerpt: "الجمعية تساهم في تكاليف العلاج والكشوفات للحالات المستحقة بعد دراستها.",
    body: [
      "تساهم الجمعية في تكاليف العلاج والكشوفات والأدوية للمرضى غير القادرين بعد دراسة كل حالة.",
      "تُعامل بيانات المرضى بسرّية تامة، ولا تُنشر إلا بموافقة صاحبها.",
    ],
  },
  {
    id: "winter-clothing", title: "يوم تطوعي لفرز كسوة الشتاء", category: "أنشطة", image: images.volunteers,
    imageAlt: "متطوعون يفرزون الملابس والبطاطين",
    excerpt: "متطوعون من أبناء القرية يشاركون في فرز الملابس والبطاطين الشتوية وتجهيزها للتوزيع.",
    body: [
      "شارك متطوعون من أبناء القرية في يوم عمل لفرز الملابس والبطاطين الشتوية وتجهيزها.",
      "يمكن لمن يرغب في المشاركة في الأنشطة القادمة التسجيل من صفحة التطوع.",
    ],
  },
  {
    id: "family-visits", title: "زيارات ميدانية لتحديث بيانات الأسر", category: "مستفيدون", image: images.family,
    imageAlt: "متطوع يسلّم مساعدات لأسرة",
    excerpt: "فرق البحث الاجتماعي تزور الأسر المستحقة لتحديث بياناتها والتعرف على احتياجاتها.",
    body: [
      "تقوم فرق البحث الاجتماعي بزيارات ميدانية للأسر المستحقة لتحديث بياناتها والتعرف على احتياجاتها الحالية.",
      "تساعد هذه الزيارات على توجيه الدعم لمن يحتاجه فعلًا وبشكل عادل.",
    ],
  },
];
export const newsById = (id: string) => news.find((n) => n.id === id);

/* ---------- Status tones ---------- */
export type Tone = "success" | "warning" | "info" | "danger" | "neutral";
const toneMap: Record<string, Tone> = {
  نشط: "success", نشطة: "success", مكتمل: "success", مكتملة: "success", مؤكد: "success", مقبول: "success",
  "تم التسليم": "success", منشور: "success", مدفوع: "success", معتمد: "success", منتظم: "success", مفعّل: "success",
  "قيد المراجعة": "warning", مستحق: "warning", "قيد التجهيز": "warning", مسودة: "warning", "استكمال بيانات": "warning", "بانتظار الاعتماد": "warning",
  جديد: "info", "قيد التنفيذ": "info", معلق: "info", مستمرة: "info", "تحت المتابعة": "info", مخصصة: "info",
  مرفوض: "danger", منتهي: "danger", متأخر: "danger", "فشل الدفع": "danger", عاجلة: "danger", موقوف: "danger",
};
export const toneOf = (label: string): Tone => toneMap[label] ?? "neutral";

/* ---------- Admin: members ---------- */
export const members = [
  { id: "M-0001", name: "أحمد محمود عبد الرحيم", type: "مؤسس", phone: "0100 000 0101", joined: "2009/04/12", plan: "سنوي", fee: 600, status: "نشط", renew: "2027/04/12" },
  { id: "M-0002", name: "محمد سيد عبد العال", type: "مؤسس", phone: "0100 000 0102", joined: "2009/04/12", plan: "سنوي", fee: 600, status: "نشط", renew: "2027/04/12" },
  { id: "M-0017", name: "خالد عبد الله حسن", type: "مؤسس", phone: "0100 000 0117", joined: "2010/01/05", plan: "سنوي", fee: 600, status: "مستحق", renew: "2026/12/20" },
  { id: "M-0143", name: "مصطفى علي إبراهيم", type: "عادي", phone: "0100 000 0143", joined: "2017/09/18", plan: "شهري", fee: 50, status: "نشط", renew: "2027/01/01" },
  { id: "M-0211", name: "سارة حسين فؤاد", type: "عادي", phone: "0100 000 0211", joined: "2019/03/02", plan: "شهري", fee: 50, status: "مستحق", renew: "2026/12/15" },
  { id: "M-0286", name: "ياسر جمال عبد الناصر", type: "عادي", phone: "0100 000 0286", joined: "2021/06/24", plan: "سنوي", fee: 600, status: "نشط", renew: "2027/06/24" },
  { id: "M-0342", name: "منى رجب عثمان", type: "عادي", phone: "0100 000 0342", joined: "2022/11/09", plan: "شهري", fee: 50, status: "منتهي", renew: "2026/09/09" },
  { id: "M-0398", name: "عمر صلاح الدين طه", type: "عادي", phone: "0100 000 0398", joined: "2024/02/15", plan: "سنوي", fee: 600, status: "نشط", renew: "2027/02/15" },
  { id: "M-0415", name: "هدى كمال شحاتة", type: "عادي", phone: "0100 000 0415", joined: "2025/08/30", plan: "شهري", fee: 50, status: "نشط", renew: "2027/01/01" },
];
export const memberStats = { total: 2516, active: 2104, founders: 38, due: 187, paidThisMonth: 96400, dueAmount: 41250 };

/* ---------- Admin: beneficiaries ---------- */
export const beneficiaries = [
  { file: "F-10021", head: "فاطمة عبد الحميد سالم", hamlet: "نجع الشيخ حسن", size: 6, need: "غذائي", lastAid: "2026/11/28", status: "نشط", docs: 5 },
  { file: "F-10022", head: "عبد الرحمن محمد قاسم", hamlet: "نجع العمدة", size: 4, need: "طبي", lastAid: "2026/12/02", status: "تحت المتابعة", docs: 7 },
  { file: "F-10037", head: "زينب حسن عبد الباقي", hamlet: "نجع الجزيرة", size: 5, need: "مالي", lastAid: "2026/11/15", status: "نشط", docs: 4 },
  { file: "F-10044", head: "محمود رمضان عطية", hamlet: "نجع الساقية", size: 8, need: "غذائي", lastAid: "2026/10/30", status: "نشط", docs: 6 },
  { file: "F-10058", head: "نادية أحمد الشريف", hamlet: "نجع البحري", size: 3, need: "اجتماعي", lastAid: "2026/09/18", status: "استكمال بيانات", docs: 2 },
  { file: "F-10063", head: "سعيد فتحي عبد الله", hamlet: "نجع الترعة", size: 7, need: "طبي", lastAid: "2026/12/05", status: "تحت المتابعة", docs: 8 },
  { file: "F-10079", head: "أم كلثوم صابر علي", hamlet: "نجع النخيل", size: 5, need: "مالي", lastAid: "2026/11/20", status: "نشط", docs: 5 },
  { file: "F-10084", head: "حسن إسماعيل مراد", hamlet: "نجع القبلي", size: 6, need: "غذائي", lastAid: "2026/08/11", status: "موقوف", docs: 3 },
  { file: "F-10091", head: "رحاب سمير يوسف", hamlet: "نجع المحطة", size: 4, need: "اجتماعي", lastAid: "2026/11/30", status: "نشط", docs: 4 },
  { file: "F-10102", head: "عادل نصر عبد الغني", hamlet: "نجع الكوم", size: 9, need: "غذائي", lastAid: "2026/12/01", status: "نشط", docs: 6 },
];
export const duplicateAlerts = [
  { a: "F-10044", b: "F-10318", reason: "تطابق رقم الهاتف والاسم الثلاثي" },
  { a: "F-10079", b: "F-10560", reason: "تطابق الرقم القومي لرب الأسرة" },
];

/* ---------- Admin: aid requests ---------- */
export const requests = [
  { id: "R-2301", name: "إيمان عبد الفتاح", hamlet: "نجع السوق", type: "طبي", priority: "عاجلة", date: "2026/12/12", owner: "مسؤول العلاج", status: "جديد" },
  { id: "R-2300", name: "صابر محمد عوض", hamlet: "نجع الحاجر", type: "غذائي", priority: "عادية", date: "2026/12/11", owner: "مسؤول المستفيدين", status: "قيد المراجعة" },
  { id: "R-2298", name: "هناء جابر حسين", hamlet: "نجع أبو سالم", type: "مالي", priority: "متوسطة", date: "2026/12/10", owner: "مسؤول المستفيدين", status: "استكمال بيانات" },
  { id: "R-2295", name: "طارق عبد المنعم", hamlet: "نجع الوسطاني", type: "اجتماعي", priority: "عادية", date: "2026/12/08", owner: "مسؤول المستفيدين", status: "مقبول" },
  { id: "R-2291", name: "سميرة فوزي أحمد", hamlet: "نجع العمدة", type: "طبي", priority: "عاجلة", date: "2026/12/07", owner: "مسؤول العلاج", status: "قيد التنفيذ" },
  { id: "R-2287", name: "جمال عبد العزيز", hamlet: "نجع الساقية", type: "مالي", priority: "متوسطة", date: "2026/12/04", owner: "مسؤول المستفيدين", status: "مرفوض" },
  { id: "R-2282", name: "وفاء محمود سيد", hamlet: "نجع الشيخ حسن", type: "غذائي", priority: "عادية", date: "2026/12/01", owner: "مسؤول المستفيدين", status: "مكتمل" },
  { id: "R-2279", name: "إبراهيم حلمي ناصر", hamlet: "نجع الترعة", type: "طبي", priority: "متوسطة", date: "2026/11/29", owner: "مسؤول العلاج", status: "مكتمل" },
];
export const requestStats = { fresh: 24, review: 37, accepted: 412, rejected: 58 };

/* ---------- Admin: medical cases ---------- */
export const medicalCases = [
  { id: "C-0412", file: "F-10022", kind: "علاج شهري — ضغط وسكر", cost: 1850, date: "2026/12/02", status: "قيد التنفيذ" },
  { id: "C-0411", file: "F-10063", kind: "عملية عظام", cost: 24000, date: "2026/12/05", status: "بانتظار الاعتماد" },
  { id: "C-0409", file: "F-10231", kind: "جلسات غسيل كلوي", cost: 6400, date: "2026/11/26", status: "معتمد" },
  { id: "C-0405", file: "F-10190", kind: "أشعة وتحاليل", cost: 2300, date: "2026/11/19", status: "مكتمل" },
  { id: "C-0401", file: "F-10347", kind: "حالة طارئة — حادث", cost: 11500, date: "2026/11/12", status: "مكتمل" },
];
export const aidByService = [
  { label: "المساعدات الغذائية", value: 1284 },
  { label: "المساعدات المالية", value: 906 },
  { label: "علاج المرضى", value: 512 },
  { label: "المساعدات الاجتماعية", value: 347 },
  { label: "المبادرات الموسمية", value: 2140 },
  { label: "الحالات الطارئة", value: 63 },
];

/* ---------- Admin: donations ---------- */
export const donations = [
  { id: "D-88214", donor: "فاعل خير", campaign: "شنط رمضان", amount: 5000, method: "InstaPay", date: "2026/12/13", status: "مؤكد" },
  { id: "D-88213", donor: "م. شريف عبد الوهاب", campaign: "علاج المرضى غير القادرين", amount: 2500, method: "بطاقة بنكية", date: "2026/12/13", status: "مؤكد" },
  { id: "D-88210", donor: "أ. نهى السيد", campaign: "كفالة الأسر المستحقة", amount: 1200, method: "محفظة إلكترونية", date: "2026/12/12", status: "قيد المراجعة" },
  { id: "D-88207", donor: "فاعل خير", campaign: "التبرع العام للجمعية", amount: 300, method: "محفظة إلكترونية", date: "2026/12/12", status: "مؤكد" },
  { id: "D-88201", donor: "شركة النيل للتوريدات", campaign: "شنط رمضان", amount: 50000, method: "تحويل بنكي", date: "2026/12/11", status: "قيد المراجعة" },
  { id: "D-88196", donor: "د. هشام فاروق", campaign: "صندوق الحالات الطارئة", amount: 10000, method: "InstaPay", date: "2026/12/10", status: "مؤكد" },
  { id: "D-88190", donor: "فاعل خير", campaign: "دعم حلقات تحفيظ القرآن", amount: 750, method: "بطاقة بنكية", date: "2026/12/09", status: "فشل الدفع" },
  { id: "D-88184", donor: "أ. علاء منصور", campaign: "دعم حلقات تحفيظ القرآن", amount: 2000, method: "InstaPay", date: "2026/12/08", status: "مؤكد" },
];
export const donationsByMethod = [
  { label: "InstaPay", value: 41 },
  { label: "محفظة إلكترونية", value: 27 },
  { label: "تحويل بنكي", value: 19 },
  { label: "بطاقة بنكية", value: 13 },
];

/* ---------- Admin: Quran ---------- */
/** Public Quran program facts. Update teachers, times and registrations here. */
export const quranProgram = {
  teachersNote: "محفّظتان إلى ثلاث محفّظات",
  sessionsPerWeek: 3,
  days: ["الأربعاء", "الجمعة", "السبت"],
  periods: ["حلقات الفجر", "حلقات العصر"],
};
export const quranStats = { students: 386, teachers: 14, circles: 22, attendance: 91 };
export const students = [
  { id: "S-0101", name: "يوسف أحمد محمود", guardian: "أحمد محمود", circle: "حلقة الفجر (أ)", teacher: "الشيخ عبد الله", level: "5 أجزاء", attendance: 96, status: "منتظم" },
  { id: "S-0118", name: "مريم خالد حسن", guardian: "خالد حسن", circle: "حلقة البنات (أ)", teacher: "الأستاذة آمنة", level: "8 أجزاء", attendance: 98, status: "منتظم" },
  { id: "S-0127", name: "عمر مصطفى علي", guardian: "مصطفى علي", circle: "حلقة العصر (ب)", teacher: "الشيخ محمود", level: "جزء عمّ", attendance: 82, status: "تحت المتابعة" },
  { id: "S-0140", name: "آية سعيد فتحي", guardian: "سعيد فتحي", circle: "حلقة البنات (ب)", teacher: "الأستاذة آمنة", level: "3 أجزاء", attendance: 93, status: "منتظم" },
  { id: "S-0156", name: "حمزة ياسر جمال", guardian: "ياسر جمال", circle: "حلقة الفجر (أ)", teacher: "الشيخ عبد الله", level: "12 جزءًا", attendance: 99, status: "منتظم" },
  { id: "S-0163", name: "زياد عادل نصر", guardian: "عادل نصر", circle: "حلقة المغرب", teacher: "الشيخ إبراهيم", level: "جزءان", attendance: 68, status: "متأخر" },
];
export const teachers = [
  { name: "الشيخ عبد الله رمضان", phone: "0100 000 0501", circles: 2, students: 34 },
  { name: "الشيخ محمود السيد", phone: "0100 000 0502", circles: 2, students: 31 },
  { name: "الأستاذة آمنة حسين", phone: "0100 000 0503", circles: 3, students: 46 },
  { name: "الشيخ إبراهيم طه", phone: "0100 000 0504", circles: 1, students: 18 },
];
export const circles = [
  { name: "حلقة الفجر (أ)", teacher: "الشيخ عبد الله", days: "السبت · الإثنين · الأربعاء", time: "بعد الفجر", students: 18, attendance: 95 },
  { name: "حلقة العصر (ب)", teacher: "الشيخ محمود", days: "الأحد · الثلاثاء · الخميس", time: "بعد العصر", students: 16, attendance: 88 },
  { name: "حلقة البنات (أ)", teacher: "الأستاذة آمنة", days: "السبت · الثلاثاء", time: "4:00 م", students: 20, attendance: 97 },
  { name: "حلقة المغرب", teacher: "الشيخ إبراهيم", days: "يوميًا عدا الجمعة", time: "بعد المغرب", students: 18, attendance: 84 },
];

/* ---------- Admin: Ramadan ---------- */
export const ramadan = {
  target: 2500, funded: 1875, packed: 1320, distributed: 940, bagCost: 300,
  items: ["أرز 5 كجم", "مكرونة 4 كجم", "زيت 2 لتر", "سكر 3 كجم", "عدس 1 كجم", "فول 1 كجم", "تمر 1 كجم", "شاي 250 جم", "صلصة 2 عبوة", "سمن 1 كجم"],
};
export const distribution = [
  { hamlet: "نجع الشيخ حسن", allocated: 310, delivered: 228, date: "2026/12/10", status: "قيد التنفيذ" },
  { hamlet: "نجع العمدة", allocated: 250, delivered: 250, date: "2026/12/08", status: "تم التسليم" },
  { hamlet: "نجع الساقية", allocated: 280, delivered: 196, date: "2026/12/11", status: "قيد التنفيذ" },
  { hamlet: "نجع الترعة", allocated: 260, delivered: 260, date: "2026/12/09", status: "تم التسليم" },
  { hamlet: "نجع المحطة", allocated: 230, delivered: 0, date: "2026/12/16", status: "قيد التجهيز" },
  { hamlet: "نجع الجزيرة", allocated: 200, delivered: 0, date: "2026/12/17", status: "مخصصة" },
];

/* ---------- Admin: volunteers ---------- */
export const volunteers = [
  { name: "كريم أشرف نبيل", skills: "تنظيم ميداني · قيادة", activity: "توزيع شنط رمضان", hours: 86, status: "نشط" },
  { name: "ندى محمد فهمي", skills: "إدخال بيانات · تصميم", activity: "تحديث ملفات الأسر", hours: 64, status: "نشط" },
  { name: "إسلام رضا عبد الحكيم", skills: "تمريض", activity: "القافلة الطبية", hours: 41, status: "نشط" },
  { name: "آلاء سامي حمدي", skills: "تدريس · تحفيظ", activity: "حلقات البنات", hours: 112, status: "نشط" },
  { name: "مروان حاتم لطفي", skills: "نقل وتوصيل", activity: "كسوة الشتاء", hours: 29, status: "معلق" },
  { name: "بسمة طلعت راشد", skills: "تصوير · محتوى", activity: "تغطية الفعاليات", hours: 53, status: "نشط" },
];
export const events = [
  { title: "تجهيز الدفعة الثانية من الشنط", date: "2026/12/15", place: "مقر الجمعية", volunteers: 40 },
  { title: "توزيع نجع المحطة", date: "2026/12/16", place: "نجع المحطة", volunteers: 18 },
  { title: "قافلة طبية — أطفال وباطنة", date: "2026/12/22", place: "الوحدة الصحية", volunteers: 12 },
];

/* ---------- Admin: finance ---------- */
export const monthly = [
  { label: "يوليو", income: 182000, expense: 141000 },
  { label: "أغسطس", income: 204000, expense: 163000 },
  { label: "سبتمبر", income: 176000, expense: 158000 },
  { label: "أكتوبر", income: 231000, expense: 172000 },
  { label: "نوفمبر", income: 298000, expense: 214000 },
  { label: "ديسمبر", income: 356000, expense: 247000 },
];
export const transactions = [
  { id: "T-5521", desc: "تبرعات حملة شنط رمضان", kind: "إيراد", amount: 55000, by: "مسؤول التبرعات", approvedBy: "المسؤول المالي", date: "2026/12/13", status: "معتمد" },
  { id: "T-5520", desc: "شراء مواد غذائية للشنط", kind: "مصروف", amount: 84000, by: "مسؤول شنط رمضان", approvedBy: "—", date: "2026/12/12", status: "بانتظار الاعتماد" },
  { id: "T-5518", desc: "اشتراكات الأعضاء — ديسمبر", kind: "إيراد", amount: 32400, by: "مسؤول الأعضاء", approvedBy: "المسؤول المالي", date: "2026/12/10", status: "معتمد" },
  { id: "T-5515", desc: "صرف علاج شهري (38 حالة)", kind: "مصروف", amount: 46300, by: "مسؤول العلاج", approvedBy: "المسؤول المالي", date: "2026/12/09", status: "معتمد" },
  { id: "T-5511", desc: "مكافآت المحفظين", kind: "مصروف", amount: 21000, by: "مسؤول تحفيظ القرآن", approvedBy: "المسؤول المالي", date: "2026/12/05", status: "معتمد" },
  { id: "T-5507", desc: "مصروفات تشغيلية — كهرباء وإيجار", kind: "مصروف", amount: 9800, by: "المسؤول المالي", approvedBy: "الإدارة العليا", date: "2026/12/03", status: "معتمد" },
  { id: "T-5502", desc: "كفالات شهرية للأسر", kind: "مصروف", amount: 67500, by: "مسؤول المستفيدين", approvedBy: "—", date: "2026/12/01", status: "قيد المراجعة" },
];
export const allocations = [
  { label: "المساعدات الغذائية والموسمية", value: 38 },
  { label: "المساعدات المالية والكفالات", value: 27 },
  { label: "العلاج والحالات الطبية", value: 19 },
  { label: "تحفيظ القرآن الكريم", value: 9 },
  { label: "مصروفات تشغيلية", value: 7 },
];

/* ---------- Admin: content ---------- */
export const contentItems = [
  { title: "انطلاق تجهيز شنط رمضان", kind: "خبر", author: "مسؤول المحتوى", date: "2026/12/08", status: "منشور" },
  { title: "إعلان: مواعيد استلام الشنط", kind: "إعلان", author: "مسؤول شنط رمضان", date: "2026/12/12", status: "مسودة" },
  { title: "قصة نجاح: مشروع صغير لأسرة مستحقة", kind: "قصة نجاح", author: "مسؤول المحتوى", date: "2026/12/06", status: "قيد المراجعة" },
  { title: "حالة تحتاج تبرعًا — عملية عظام", kind: "حالة تبرع", author: "مسؤول العلاج", date: "2026/12/05", status: "بانتظار الاعتماد" },
  { title: "تكريم طلاب التحفيظ", kind: "خبر", author: "مسؤول المحتوى", date: "2026/11/27", status: "منشور" },
];

/* ---------- Admin: recent activity ---------- */
export const activity = [
  { text: "تأكيد تبرع بقيمة 5,000 ج.م لحملة شنط رمضان", by: "مسؤول التبرعات", time: "منذ 12 دقيقة", kind: "donation" },
  { text: "طلب مساعدة طبية جديد R-2301 بأولوية عاجلة", by: "الموقع", time: "منذ 40 دقيقة", kind: "request" },
  { text: "تسليم 22 شنطة في نجع الشيخ حسن", by: "مسؤول شنط رمضان", time: "منذ ساعتين", kind: "ramadan" },
  { text: "تجديد اشتراك العضو M-0286 (سنوي)", by: "مسؤول الأعضاء", time: "منذ 3 ساعات", kind: "member" },
  { text: "تحديث بيانات الأسرة F-10063 وإرفاق تقرير طبي", by: "مسؤول المستفيدين", time: "أمس", kind: "file" },
  { text: "اعتماد مصروف T-5515 — علاج شهري", by: "المسؤول المالي", time: "أمس", kind: "finance" },
];