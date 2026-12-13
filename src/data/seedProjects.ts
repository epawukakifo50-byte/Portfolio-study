import {
  FeedbackMessageItem,
  PortfolioProjectItem,
  ProjectPageStyle,
  ProjectSectionsData,
  UserNotificationItem,
  UserProfileData,
} from '../types';

function svgToDataUrl(svgString: string): string {
  return `data:image/svg+xml;utf8,${encodeURIComponent(svgString.trim())}`;
}

export const CAMPUS_PHOTOS = {
  university: '/src/assets/images/samgtu_campus_hero_1797182231038.jpg',
  designSchool: '/src/assets/images/samgtu_design_school_1797182229577.jpg',
  engineeringLab: '/src/assets/images/samgtu_engineering_lab_1797182230750.jpg',
};

export const DEFAULT_PAGE_STYLE: ProjectPageStyle = {
  accentColor: '#0284C7',
  bgSecondaryColor: '#F0F9FF',
  bgType: 'solid',
  bgPattern: 'none',
  decorStyle: 'minimal',
};

// 1. Main Architectural Costume Board
export const BOARD_COSTUME_ARCHITECTURE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 1000" width="800" height="1000">
  <rect width="800" height="1000" fill="#F8FAFC"/>
  <text x="36" y="48" font-family="sans-serif" font-size="20" font-weight="700" fill="#1E293B">КП 3.1 – АРХИТЕКТУРА КАК</text>
  <text x="36" y="74" font-family="sans-serif" font-size="20" font-weight="700" fill="#1E293B">ИСТОЧНИК В ДИЗАЙНЕ</text>
  <text x="36" y="100" font-family="sans-serif" font-size="20" font-weight="700" fill="#1E293B">КОСТЮМА</text>
  <rect x="365" y="32" width="395" height="32" fill="#0284C7"/>
  <text x="380" y="54" font-family="sans-serif" font-size="19" font-style="italic" font-weight="700" fill="#FFFFFF">ВЗМАХ НАД ГОРИЗОНТОМ</text>
  <rect x="36" y="120" width="210" height="150" fill="#0F172A" rx="4"/>
  <path d="M46 245 L140 140 L235 245 Z" fill="#38BDF8" opacity="0.85"/>
  <path d="M70 245 L140 165 L210 245 Z" fill="#E0F2FE"/>
  <line x1="140" y1="128" x2="140" y2="255" stroke="#FFFFFF" stroke-width="2"/>
  <text x="36" y="288" font-family="sans-serif" font-size="13" font-weight="600" fill="#334155">Арт музей Милуоки, США</text>
  <rect x="36" y="305" width="210" height="165" fill="#E0F2FE" stroke="#0284C7" stroke-width="1.5"/>
  <text x="48" y="325" font-family="sans-serif" font-size="11" font-weight="700" fill="#0369A1">КОНЦЕПЦИЯ ПРОЕКТА</text>
  <text x="48" y="344" font-family="sans-serif" font-size="10" fill="#1E293B">В качестве основы для создания коллекции</text>
  <text x="48" y="358" font-family="sans-serif" font-size="10" fill="#1E293B">выбрана бионическая архитектура Сантьяго</text>
  <text x="48" y="372" font-family="sans-serif" font-size="10" fill="#1E293B">Калатравы. Динамика крыльев павильона</text>
  <text x="48" y="386" font-family="sans-serif" font-size="10" fill="#1E293B">переосмыслена в сложных геометрических</text>
  <text x="48" y="400" font-family="sans-serif" font-size="10" fill="#1E293B">складках, асимметричном крое и чистом</text>
  <text x="48" y="414" font-family="sans-serif" font-size="10" fill="#1E293B">контрасте белого, кобальтового и небесного.</text>
  <rect x="265" y="85" width="245" height="390" fill="#FFFFFF" stroke="#CBD5E1"/>
  <circle cx="387" cy="128" r="18" fill="#E2E8F0" stroke="#475569" stroke-width="1.5"/>
  <polygon points="387,150 325,255 449,255" fill="#F1F5F9" stroke="#1E293B" stroke-width="1.8"/>
  <polygon points="340,255 435,255 455,395 360,395" fill="#0284C7" opacity="0.9"/>
  <polygon points="330,220 420,260 355,355" fill="#E0F2FE" stroke="#0369A1" stroke-width="1.5"/>
  <line x1="370" y1="395" x2="365" y2="455" stroke="#1E293B" stroke-width="2.5"/>
  <line x1="415" y1="395" x2="425" y2="455" stroke="#1E293B" stroke-width="2.5"/>
  <rect x="530" y="85" width="230" height="390" fill="#F1F5F9" stroke="#CBD5E1"/>
  <polygon points="560,115 625,105 605,175 545,160" fill="#64748B" stroke="#1E293B" stroke-width="1.5"/>
  <polygon points="650,110 735,130 695,185 645,165" fill="#94A3B8" stroke="#1E293B" stroke-width="1.5"/>
  <polygon points="555,215 630,195 615,280 550,265" fill="#475569" stroke="#1E293B" stroke-width="1.5"/>
  <polygon points="655,205 740,235 700,295 650,275" fill="#CBD5E1" stroke="#1E293B" stroke-width="1.5"/>
  <polygon points="560,320 635,310 620,390 555,380" fill="#334155" stroke="#1E293B" stroke-width="1.5"/>
  <polygon points="660,315 740,340 705,410 650,390" fill="#94A3B8" stroke="#1E293B" stroke-width="1.5"/>
  <text x="545" y="455" font-family="sans-serif" font-size="12" font-weight="600" fill="#334155">Абстрактный поиск формообразования</text>
  <rect x="36" y="495" width="724" height="175" fill="#FFFFFF" stroke="#0284C7" stroke-width="2"/>
  <text x="48" y="516" font-family="sans-serif" font-size="12" font-weight="700" fill="#0F172A">Поиск формообразования на фигуре · Форэскизы</text>
  <g transform="translate(55, 530)">
    <polygon points="35,10 10,85 65,95" fill="#E2E8F0" stroke="#0F172A" stroke-width="1.5"/>
    <polygon points="135,10 105,90 165,80" fill="#BAE6FD" stroke="#0F172A" stroke-width="1.5"/>
    <polygon points="235,10 200,85 270,95" fill="#E2E8F0" stroke="#0F172A" stroke-width="1.5"/>
    <polygon points="335,10 305,95 370,85" fill="#7DD3FC" stroke="#0F172A" stroke-width="1.5"/>
    <polygon points="435,10 400,85 465,90" fill="#E2E8F0" stroke="#0F172A" stroke-width="1.5"/>
    <polygon points="535,10 505,95 570,80" fill="#0284C7" opacity="0.8" stroke="#0F172A" stroke-width="1.5"/>
    <polygon points="635,10 600,90 665,95" fill="#E0F2FE" stroke="#0F172A" stroke-width="1.5"/>
  </g>
  <text x="36" y="695" font-family="sans-serif" font-size="14" font-weight="700" fill="#1E293B">Итоговые концептуальные образы коллекции</text>
  <polygon points="135,720 65,940 205,940" fill="#E0F2FE" stroke="#0284C7" stroke-width="2"/>
  <polygon points="135,720 95,855 185,840" fill="#0284C7" opacity="0.85"/>
  <polygon points="390,715 315,940 465,940" fill="#CBD5E1" stroke="#334155" stroke-width="2"/>
  <polygon points="390,715 340,860 445,830" fill="#F8FAFC" stroke="#0284C7" stroke-width="1.5"/>
  <polygon points="645,720 565,940 725,940" fill="#0284C7" stroke="#0369A1" stroke-width="2"/>
  <polygon points="645,720 585,845 705,875" fill="#38BDF8" opacity="0.9"/>
</svg>
`);

export const IMG_DETAIL_ORIGAMI = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
  <rect width="600" height="450" fill="#F1F5F9"/>
  <polygon points="80,360 220,90 360,360" fill="#E0F2FE" stroke="#0284C7" stroke-width="3"/>
  <polygon points="220,90 360,360 510,210" fill="#0284C7" opacity="0.85"/>
  <polygon points="160,360 310,140 470,360" fill="#38BDF8" opacity="0.55" stroke="#0F172A" stroke-width="2"/>
  <text x="32" y="418" font-family="sans-serif" font-size="16" font-weight="700" fill="#0F172A">01 · Модуль геометрического складывания</text>
</svg>
`);

export const IMG_DETAIL_TEXTILE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
  <rect width="600" height="450" fill="#0F172A"/>
  <path d="M 40 350 Q 180 80 320 260 T 560 120" fill="none" stroke="#38BDF8" stroke-width="6"/>
  <path d="M 40 390 Q 200 130 340 300 T 560 180" fill="none" stroke="#E0F2FE" stroke-width="3" stroke-dasharray="8 6"/>
  <circle cx="210" cy="195" r="44" fill="#0284C7" opacity="0.5"/>
  <circle cx="430" cy="215" r="64" fill="#38BDF8" opacity="0.3"/>
  <text x="32" y="418" font-family="sans-serif" font-size="16" font-weight="700" fill="#F8FAFC">02 · Каркасная пластика и мембранный текстиль</text>
</svg>
`);

export const IMG_DETAIL_PATTERN = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 450">
  <rect width="600" height="450" fill="#FFFBEB"/>
  <rect x="60" y="50" width="480" height="310" fill="#FFFFFF" stroke="#0284C7" stroke-width="2" stroke-dasharray="6 4"/>
  <line x1="60" y1="50" x2="540" y2="360" stroke="#0284C7" stroke-width="1.5"/>
  <line x1="540" y1="50" x2="60" y2="360" stroke="#94A3B8" stroke-width="1.5"/>
  <polygon points="300,75 170,330 430,330" fill="#0284C7" opacity="0.18" stroke="#0369A1" stroke-width="2.5"/>
  <text x="32" y="418" font-family="sans-serif" font-size="16" font-weight="700" fill="#1E293B">03 · Конструкторская развертка лекал САПР</text>
</svg>
`);

export const IMG_INDUSTRIAL_ROVER = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#0F172A"/>
  <rect x="50" y="50" width="700" height="500" fill="none" stroke="#0EA5E9" stroke-width="1.5" opacity="0.4"/>
  <polygon points="180,360 270,220 550,220 630,360" fill="#F8FAFC" stroke="#38BDF8" stroke-width="3"/>
  <polygon points="285,240 520,240 565,320 235,320" fill="#0284C7"/>
  <circle cx="240" cy="390" r="62" fill="#1E293B" stroke="#38BDF8" stroke-width="5"/>
  <circle cx="240" cy="390" r="24" fill="#E61E32"/>
  <circle cx="405" cy="390" r="62" fill="#1E293B" stroke="#38BDF8" stroke-width="5"/>
  <circle cx="405" cy="390" r="24" fill="#38BDF8"/>
  <circle cx="570" cy="390" r="62" fill="#1E293B" stroke="#38BDF8" stroke-width="5"/>
  <circle cx="570" cy="390" r="24" fill="#E61E32"/>
  <text x="70" y="105" font-family="sans-serif" font-size="24" font-weight="800" fill="#FFFFFF">ПРОМЫШЛЕННЫЙ ДИЗАЙН · ВЕЗДЕХОД «ПОЛЯР-М»</text>
  <text x="70" y="138" font-family="sans-serif" font-size="15" fill="#38BDF8">Автономная модульная платформа для арктических экспедиций СамГТУ</text>
</svg>
`);

export const IMG_GRAPHIC_IDENTITY = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#18181B"/>
  <rect x="60" y="60" width="320" height="480" fill="#E61E32"/>
  <circle cx="220" cy="260" r="110" fill="none" stroke="#FFFFFF" stroke-width="6"/>
  <circle cx="220" cy="260" r="65" fill="none" stroke="#FFFFFF" stroke-width="3" stroke-dasharray="10 6"/>
  <rect x="410" y="60" width="330" height="225" fill="#00BFFF"/>
  <rect x="410" y="315" width="330" height="225" fill="#F4F4F5"/>
  <text x="90" y="475" font-family="sans-serif" font-size="26" font-weight="800" fill="#FFFFFF">САМГТУ НАВИГАЦИЯ</text>
  <text x="440" y="175" font-family="sans-serif" font-size="22" font-weight="800" fill="#FFFFFF">БРЕНДБУК 2026</text>
  <text x="440" y="425" font-family="sans-serif" font-size="20" font-weight="700" fill="#18181B">МОДУЛЬНАЯ СЕТКА</text>
</svg>
`);

export const IMG_ENVIRONMENT_PAVILION = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#ECFDF5"/>
  <rect x="0" y="420" width="800" height="180" fill="#047857"/>
  <path d="M 90 420 Q 250 140 410 420 Z" fill="#10B981" opacity="0.85"/>
  <path d="M 290 420 Q 470 110 690 420 Z" fill="#059669" opacity="0.9"/>
  <line x1="90" y1="420" x2="690" y2="420" stroke="#064E3B" stroke-width="6"/>
  <text x="60" y="85" font-family="sans-serif" font-size="26" font-weight="800" fill="#064E3B">ЭКО-ПАВИЛЬОН «ВОЛЖСКИЙ ГОРИЗОНТ»</text>
  <text x="60" y="120" font-family="sans-serif" font-size="16" fill="#047857">Параметрическая деревянная архитектура для набережной Самары</text>
</svg>
`);

export const IMG_APPAREL_TECHWEAR = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#1E1B4B"/>
  <polygon points="400,80 250,230 300,520 500,520 550,230" fill="#312E81" stroke="#818CF8" stroke-width="3"/>
  <line x1="400" y1="80" x2="400" y2="520" stroke="#38BDF8" stroke-width="3"/>
  <rect x="330" y="240" width="140" height="90" fill="none" stroke="#F43F5E" stroke-width="2" stroke-dasharray="6 4"/>
  <text x="60" y="75" font-family="sans-serif" font-size="24" font-weight="800" fill="#FFFFFF">КОНСТРУИРОВАНИЕ ОДЕЖДЫ · «ВЕКТОР-Т»</text>
  <text x="60" y="565" font-family="sans-serif" font-size="15" fill="#A5B4FC">Инженерная мембранная куртка с терморегуляцией</text>
</svg>
`);

export const IMG_LAB_COMPOSITE = svgToDataUrl(`
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 600">
  <rect width="800" height="600" fill="#090D16"/>
  <circle cx="400" cy="310" r="170" fill="none" stroke="#00BFFF" stroke-width="3" stroke-dasharray="12 6"/>
  <circle cx="400" cy="310" r="115" fill="none" stroke="#E61E32" stroke-width="2.5"/>
  <path d="M 160 310 L 640 310 M 400 110 L 400 510" stroke="#334155" stroke-width="1.5"/>
  <text x="60" y="75" font-family="sans-serif" font-size="24" font-weight="800" fill="#FFFFFF">ЛАБОРАТОРНЫЙ ПРОЕКТ · ДЕФЕКТОСКОПИЯ КОМПОЗИТОВ</text>
  <text x="60" y="110" font-family="sans-serif" font-size="15" fill="#00BFFF">Лазерно-ультразвуковой контроль авиационных углепластиков</text>
</svg>
`);

/** Clean template for NEW student projects: NO pre-baked fake jury reviews! */
export function createBlankProjectSections(): ProjectSectionsData {
  return {
    section1Heading: 'Этапы работы над проектом',
    section1HeadingEn: 'Project Workflow & Stages',
    section1Cards: [
      {
        subheading: 'Этап 1. Исследование и концепция',
        subheadingEn: 'Stage 1. Research & Concept',
        body: 'Опишите предпроектный анализ, поиск аналогов и ключевую задачу проекта.',
        bodyEn: 'Describe initial research, references, and key design challenge.',
        image: IMG_DETAIL_ORIGAMI,
      },
      {
        subheading: 'Этап 2. Прототипирование и макетирование',
        subheadingEn: 'Stage 2. Prototyping & Modeling',
        body: 'Расскажите о рабочих эскизах, макетах и итерациях конструкции.',
        bodyEn: 'Describe working sketches, prototypes, and structural iterations.',
        image: IMG_DETAIL_PATTERN,
      },
    ],
    section2Heading: 'Ключевые решения проекта',
    section2HeadingEn: 'Key Solutions',
    section2Takeaways: [
      {
        subheading: 'Функциональная архитектура',
        subheadingEn: 'Functional Architecture',
        body: 'Основное конструкторское или композиционное решение работы.',
        bodyEn: 'Core structural or compositional approach of the project.',
      },
      {
        subheading: 'Технологичность реализации',
        subheadingEn: 'Implementation Feasibility',
        body: 'Выбранные материалы, программный стек или производственная технология.',
        bodyEn: 'Chosen materials, software tools, or manufacturing methods.',
      },
    ],
    section2Image: IMG_DETAIL_TEXTILE,
    section2PrimaryBtn: 'Скачать спецификацию',
    section2SecondaryBtn: 'Открыть чертеж',
    section3Heading: 'Материалы и детали реализации',
    section3HeadingEn: 'Materials & Details',
    section3Cards: [
      {
        subheading: 'Основной материал / текстура',
        subheadingEn: 'Primary Material / Texture',
        body: 'Описание характеристик и преимуществ выбранного материала.',
        bodyEn: 'Characteristics and benefits of the selected material.',
        image: IMG_DETAIL_ORIGAMI,
      },
    ],
    section4Heading: 'Рецензии комиссии и экспертов СамГТУ',
    section4HeadingEn: 'SamSTU Faculty & Jury Reviews',
    reviews: [], // Strictly empty until a moderator or faculty expert writes a real review!
    galleryImages: [],
    pageStyle: { ...DEFAULT_PAGE_STYLE },
  };
}

export const DEFAULT_SECTIONS_ARCH: ProjectSectionsData = {
  section1Heading: 'Этапы проектирования и формообразования',
  section1HeadingEn: 'Design Process & Form-Finding Stages',
  section1Cards: [
    {
      subheading: 'Бионический анализ конструкции',
      subheadingEn: 'Bionic Structural Analysis',
      body: 'Исследование кинематики крыла павильона Калатравы и перевод жестких архитектурных ребер в текстильные складки.',
      bodyEn: 'Study of Calatrava pavilion wing kinematics and translation of structural ribs into textile pleats.',
      image: IMG_DETAIL_ORIGAMI,
    },
    {
      subheading: 'Макетирование методом наколки',
      subheadingEn: 'Draping & 3D Prototyping',
      body: 'Поиск объемно-пространственной формы на манекене с использованием плотного формоустойчивого хлопка и неопрена.',
      bodyEn: 'Sculptural form exploration on the mannequin using structured cotton and neoprene membranes.',
      image: IMG_DETAIL_TEXTILE,
    },
    {
      subheading: 'Градация и цифровая развертка',
      subheadingEn: 'CAD Pattern Engineering',
      body: 'Построение точных лекал в САПР с сохранением динамического баланса асимметричных деталей кроя.',
      bodyEn: 'Precision CAD pattern drafting preserving dynamic balance across asymmetric garment panels.',
      image: IMG_DETAIL_PATTERN,
    },
  ],
  section2Heading: 'Конструкторско-технологическое решение',
  section2HeadingEn: 'Structural & Technological Engineering',
  section2Takeaways: [
    {
      subheading: 'Асимметричный геометрический крой',
      subheadingEn: 'Asymmetric Geometric Cut',
      body: 'Сложные радиальные вытачки и рельефы формируют силуэт парящего крыла без использования жесткого корсетного каркаса.',
      bodyEn: 'Radial darts and relief seams sculpt a soaring wing silhouette without rigid boning.',
    },
    {
      subheading: 'Контрастная палитра и светотень',
      subheadingEn: 'Contrast Palette & Chiaroscuro',
      body: 'Сочетание оптического белого, глубокого кобальта и лазурного подчеркивает глубину складок при движении модели.',
      bodyEn: 'Optical white, deep cobalt, and azure highlight pleat depth in motion.',
    },
    {
      subheading: 'Модульная трансформация деталей',
      subheadingEn: 'Modular Component Transformation',
      body: 'Съемные архитектурные воротники и пелерины позволяют адаптировать подиумный образ для выставочных и городских сценариев.',
      bodyEn: 'Detachable architectural collars adapt the runway piece for exhibition and urban wear.',
    },
  ],
  section2Image: IMG_DETAIL_TEXTILE,
  section2PrimaryBtn: 'Скачать спецификацию лекал',
  section2SecondaryBtn: 'Смотреть 3D-развертку',
  section3Heading: 'Материаловедение и фактурная карта',
  section3HeadingEn: 'Material Science & Texture Mapping',
  section3Cards: [
    {
      subheading: 'Формоустойчивый мембранный дуплекс',
      subheadingEn: 'Shape-Retaining Membrane Duplex',
      body: 'Ламинированное полотно с водоотталкивающей пропиткой обеспечивает четкость граней и долговечность складок.',
      bodyEn: 'Laminated water-repellent fabric ensures crisp geometric edges and pleat durability.',
      image: IMG_DETAIL_ORIGAMI,
    },
    {
      subheading: 'Бесшовная лазерная перфорация',
      subheadingEn: 'Seamless Laser Perforation',
      body: 'Локальная лазерная обработка краев снижает вес изделия на 28% и создает графичный ритм по линии низа.',
      bodyEn: 'Laser-cut edges reduce garment weight by 28% and create a graphic hemline rhythm.',
      image: IMG_DETAIL_PATTERN,
    },
  ],
  section4Heading: 'Рецензии комиссии и экспертов СамГТУ',
  section4HeadingEn: 'SamSTU Faculty & Jury Reviews',
  reviews: [
    {
      quote: '«Безупречный перевод архитектурной бионики музея Милуоки в пластику костюма. Рекомендовано к участию во Всероссийском конкурсе молодых дизайнеров».',
      quoteEn: '“Flawless translation of Milwaukee Art Museum bionics into contemporary costume plasticity.”',
      authorName: 'Орлова Елена Викторовна',
      authorRole: 'Профессор кафедры «Дизайн», СамГТУ',
      authorRoleEn: 'Professor, Department of Design, SamSTU',
      avatar: 'ЕО',
      dateStr: '18.05.2026',
    },
    {
      quote: '«Высокая культура работы с формой и графической подачей планшета. Конструкторская часть лекал САПР проработана на уровне внедрения».',
      quoteEn: '“Exceptional form discipline and CAD pattern engineering ready for prototyping.”',
      authorName: 'Соколов Андрей Игоревич',
      authorRole: 'Член Союза дизайнеров России',
      authorRoleEn: 'Member of the Union of Designers of Russia',
      avatar: 'АС',
      dateStr: '20.05.2026',
    },
  ],
  galleryImages: [
    { id: 'gal_1', url: IMG_DETAIL_ORIGAMI, caption: 'Поиск складчатой формы на макете' },
    { id: 'gal_2', url: IMG_DETAIL_PATTERN, caption: 'Конструкторская схема развертки' },
  ],
  pageStyle: {
    accentColor: '#0284C7',
    bgSecondaryColor: '#F0F9FF',
    bgType: 'tinted',
    bgPattern: 'grid',
    decorStyle: 'architectural',
  },
};

const SECTIONS_ROVER: ProjectSectionsData = {
  ...createBlankProjectSections(),
  section1Heading: 'Инженерные этапы проектирования «ПОЛЯР-М»',
  section1HeadingEn: 'Engineering Stages of POLYAR-M',
  section1Cards: [
    {
      subheading: 'Анализ экстремальной эргономики',
      body: 'Расчет обзорности кабины, термоизоляции салона и автономности экипажа на 14 суток в условиях Заполярья.',
      image: IMG_INDUSTRIAL_ROVER,
    },
    {
      subheading: 'Компоновка колесно-гусеничного шасси',
      body: 'Оптимизация клиренса и давления на снежный наст с независимой торсионной подвеской трех осей.',
      image: IMG_DETAIL_PATTERN,
    },
  ],
  section2Heading: 'Конструкторское решение корпуса',
  section2Image: IMG_INDUSTRIAL_ROVER,
  section3Heading: 'Композитные материалы кузова',
  section3Cards: [
    {
      subheading: 'Морозостойкий сэндвич-стеклопластик',
      body: 'Выдерживает ударные нагрузки при температуре до -55 °C без хрупкого разрушения.',
      image: IMG_DETAIL_TEXTILE,
    },
  ],
  reviews: [
    {
      quote: '«Убедительная компоновка арктического шасси «ПОЛЯР-М» и продуманная эргономика спасательного модуля. Рекомендую к участию в грантовом акселераторе».',
      authorName: 'Лебедев Владимир Николаевич',
      authorRole: 'Зав. кафедрой промышленного дизайна, д.т.н.',
      avatar: 'ВЛ',
      dateStr: '02.06.2026',
    },
  ],
  pageStyle: {
    accentColor: '#0EA5E9',
    bgSecondaryColor: '#E2E8F0',
    bgType: 'gradient',
    bgPattern: 'grid',
    decorStyle: 'exhibition_board',
  },
};

const SECTIONS_GRAPHIC: ProjectSectionsData = {
  ...createBlankProjectSections(),
  section1Heading: 'Этапы разработки навигации кампуса',
  section1Cards: [
    {
      subheading: 'Аудит потоков студентов в 1-м и 8-м корпусах',
      body: 'Выявление 24 критических точек дезориентации, особенно для первокурсников и иностранных студентов.',
      image: IMG_GRAPHIC_IDENTITY,
    },
    {
      subheading: 'Модульная типографическая сетка RU / EN',
      body: 'Проектирование двуязычных пиктограмм и цветовых кодов факультетов с высокой читаемостью с 15 метров.',
      image: IMG_DETAIL_ORIGAMI,
    },
  ],
  section2Image: IMG_GRAPHIC_IDENTITY,
  reviews: [
    {
      quote: '«Навигационная система логична, лаконична и решает реальную проблему ориентирования в исторических корпусах СамГТУ. Одобрено для пилотного монтажа».',
      authorName: 'Трофимова Ирина Павловна',
      authorRole: 'Доцент кафедры графического дизайна СамГТУ',
      avatar: 'ИТ',
      dateStr: '11.06.2026',
    },
  ],
  pageStyle: {
    accentColor: '#E61E32',
    bgSecondaryColor: '#FAFAFA',
    bgType: 'solid',
    bgPattern: 'dots',
    decorStyle: 'editorial_lines',
  },
};

const SECTIONS_PAVILION: ProjectSectionsData = {
  ...createBlankProjectSections(),
  section1Heading: 'Архитектурно-средовое моделирование',
  section1Cards: [
    {
      subheading: 'Инсоляция и ветровой анализ набережной',
      body: 'Параметрическое моделирование кривизны навеса для защиты зрителей от волжского ветра и полуденного солнца.',
      image: IMG_ENVIRONMENT_PAVILION,
    },
    {
      subheading: 'Узлы клееного деревянного каркаса',
      body: 'Разработка сборно-разборных металлических коннекторов для быстрой сезонной сборки павильона.',
      image: IMG_DETAIL_PATTERN,
    },
  ],
  section2Image: IMG_ENVIRONMENT_PAVILION,
  reviews: [
    {
      quote: '«Эко-павильон «Волжский горизонт» деликатно вписан в ландшафт и грамотно использует клееный брус. Высокий уровень проработки узлов».',
      authorName: 'Карпов Михаил Андреевич',
      authorRole: 'Главный архитектор-эксперт ФАиД СамГТУ',
      avatar: 'МК',
      dateStr: '14.06.2026',
    },
  ],
  pageStyle: {
    accentColor: '#059669',
    bgSecondaryColor: '#DCFCE7',
    bgType: 'gradient',
    bgPattern: 'paper',
    decorStyle: 'gallery_frame',
  },
};

const SECTIONS_TECHWEAR: ProjectSectionsData = {
  ...createBlankProjectSections(),
  section1Heading: 'Конструирование функциональной экипировки',
  section1Cards: [
    {
      subheading: 'Антропометрия движений в полевых условиях',
      body: 'Разработка эргономичного рукава реглан и системы магнитных вентиляционных клапанов для работы на ветру.',
      image: IMG_APPAREL_TECHWEAR,
    },
  ],
  section2Image: IMG_APPAREL_TECHWEAR,
  reviews: [
    {
      quote: '«Продуманная посадка изделия «ВЕКТОР-Т» и удачный подбор трехслойной климат-мембраны. Достойная работа для производственной практики».',
      authorName: 'Михайлова Наталья Сергеевна',
      authorRole: 'Куратор направления «Конструирование одежды»',
      avatar: 'НМ',
      dateStr: '19.06.2026',
    },
  ],
  pageStyle: {
    accentColor: '#38BDF8',
    bgSecondaryColor: '#1E293B',
    bgType: 'gradient',
    bgPattern: 'grid',
    decorStyle: 'architectural',
  },
};

const SECTIONS_LAB: ProjectSectionsData = {
  ...createBlankProjectSections(),
  section1Heading: 'Методика лабораторных испытаний композитов',
  section1Cards: [
    {
      subheading: 'Калибровка ультразвукового сканера',
      body: 'Снятие эталонных эхограмм расслоений на образцах авиационного углепластика толщиной 4–12 мм.',
      image: IMG_LAB_COMPOSITE,
    },
  ],
  section2Image: IMG_LAB_COMPOSITE,
  reviews: [
    {
      quote: '«Экспериментальный стенд показал точность обнаружения микротрещин 96,4%. Результаты рекомендованы к публикации в научном сборнике СамГТУ».',
      authorName: 'Морозов Сергей Викторович',
      authorRole: 'Научный руководитель лаборатории композитов, к.т.н.',
      avatar: 'СМ',
      dateStr: '21.06.2026',
    },
  ],
  pageStyle: {
    accentColor: '#00BFFF',
    bgSecondaryColor: '#F8FAFC',
    bgType: 'solid',
    bgPattern: 'dots',
    decorStyle: 'exhibition_board',
  },
};

const SECTIONS_PENDING_EMPTY_REVIEWS: ProjectSectionsData = {
  ...createBlankProjectSections(),
  section1Heading: 'Этапы создания капсулы «Кристалл Волги»',
  section1Cards: [
    {
      subheading: 'Эскизирование и подбор биотекстиля',
      body: 'Первичные форэскизы на основе ледяных торосов и испытания биоразлагаемых тканей.',
      image: IMG_DETAIL_ORIGAMI,
    },
  ],
  reviews: [], // Pending project has NO reviews yet!
};

export const SEED_PROJECTS: PortfolioProjectItem[] = [
  {
    id: 'seed_arch_costume_01',
    authorId: 'student_alina_01',
    authorName: 'Воронцова Алина Дмитриевна',
    authorNameEn: 'Alina D. Vorontsova',
    authorGroup: 'ФАиД · Группа ДИЗ-31, 3 курс обучения',
    authorGroupEn: 'Faculty of Architecture & Design · Group DIZ-31, Year 3',
    title: 'КП 3.1 – Архитектура как источник в дизайне костюма',
    titleEn: 'KP 3.1 – Architecture as a Source in Costume Design',
    subtitle: 'Взмах над горизонтом (Арт-музей Милуоки)',
    subtitleEn: 'Sweep Above the Horizon (Milwaukee Art Museum)',
    category: 'costume_design',
    concept:
      'В качестве основы для создания коллекции была выбрана бионическая архитектура музея искусств Милуоки (арх. Сантьяго Калатрава). Динамика раскрывающихся крыльев павильона переведена в систему трансформируемых складок, асимметричных лацканов и консольных объемов плечевого пояса.',
    conceptEn:
      'Inspired by the kinetic Burke Brise Soleil of the Milwaukee Art Museum by Santiago Calatrava. The soaring wing geometry is translated into transformable origami pleats, asymmetric lapels, and cantilevered shoulder volumes.',
    inspiration:
      'Кинетическая структура павильона Калатравы над озером Мичиган, пластика бумажного оригами, контраст белого бетона и кобальтового неба.',
    inspirationEn:
      'Calatrava’s kinetic pavilion structure over Lake Michigan, structural origami folding, and the contrast of white concrete against cobalt sky.',
    coverImage: BOARD_COSTUME_ARCHITECTURE,
    sectionsJson: JSON.stringify(DEFAULT_SECTIONS_ARCH),
    bgColor: '#FFFFFF',
    textColor: '#111827',
    fontSize: 'md',
    textAlign: 'left',
    layoutMode: 'classic_split',
    status: 'approved',
    moderationComment: 'Одобрено кафедрой дизайна с высшим баллом (98/100).',
    visibility: 'public',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 2,
    updatedAtMs: Date.now() - 1000 * 60 * 60 * 2,
  },
  {
    id: 'seed_industrial_rover_02',
    authorId: 'student_artem_02',
    authorName: 'Ковалев Артём Сергеевич',
    authorNameEn: 'Artem S. Kovalev',
    authorGroup: 'ИИЭГО · Группа ПД-42, 4 курс обучения',
    authorGroupEn: 'Industrial Design · Group PD-42, Year 4',
    title: 'Автономный арктический вездеход-спасатель «ПОЛЯР-М»',
    titleEn: 'Autonomous Arctic Rescue Rover “POLYAR-M”',
    subtitle: 'Промышленный дизайн экстремального транспорта',
    subtitleEn: 'Industrial Design of Extreme Terrain Vehicles',
    category: 'industrial_design',
    concept:
      'Модульная колесно-гусеничная платформа с композитным утепленным кузовом для поисково-спасательных операций и доставки грузов в условиях Крайнего Севера при температурах до -55 °C.',
    conceptEn:
      'Modular wheel-track platform with an insulated composite hull designed for search-and-rescue operations in Arctic conditions down to -55 °C.',
    inspiration:
      'Полярные ледоколы, геометрия граненых кристаллов льда и эргономика космических обитаемых модулей.',
    inspirationEn:
      'Polar icebreakers, faceted ice crystal geometry, and spacecraft habitat ergonomics.',
    coverImage: IMG_INDUSTRIAL_ROVER,
    sectionsJson: JSON.stringify(SECTIONS_ROVER),
    bgColor: '#F8FAFC',
    textColor: '#0F172A',
    fontSize: 'md',
    textAlign: 'left',
    layoutMode: 'classic_split',
    status: 'approved',
    moderationComment: 'Рекомендовано на выставку инжиниринговых проектов СамГТУ.',
    visibility: 'public',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 14,
    updatedAtMs: Date.now() - 1000 * 60 * 60 * 14,
  },
  {
    id: 'seed_graphic_campus_03',
    authorId: 'student_daria_03',
    authorName: 'Смирнова Дарья Алексеевна',
    authorNameEn: 'Daria A. Smirnova',
    authorGroup: 'ФАиД · Группа ГД-21, 2 курс обучения',
    authorGroupEn: 'Graphic Design · Group GD-21, Year 2',
    title: 'Система визуальной навигации и айдентика кампуса СамГТУ',
    titleEn: 'Visual Wayfinding System & Campus Identity for SamSTU',
    subtitle: 'Модульная типографика и пространственное ориентирование',
    subtitleEn: 'Modular Typography & Spatial Wayfinding',
    category: 'graphic_design',
    concept:
      'Единая цветокодированная система указателей, цифровых пилонов и схем корпусов Самарского политеха для российских и иностранных студентов.',
    conceptEn:
      'Unified color-coded wayfinding signage, digital totems, and campus maps for Russian and international students at Samara Polytech.',
    inspiration:
      'Швейцарский интернациональный типографический стиль, советский конструктивизм Куйбышева и радарная эмблема Политеха.',
    inspirationEn:
      'Swiss International Typographic Style, Samara constructivist heritage, and the Polytech radar emblem.',
    coverImage: IMG_GRAPHIC_IDENTITY,
    sectionsJson: JSON.stringify(SECTIONS_GRAPHIC),
    bgColor: '#FFFFFF',
    textColor: '#18181B',
    fontSize: 'md',
    textAlign: 'left',
    layoutMode: 'hero_top',
    status: 'approved',
    moderationComment: 'Одобрено к пилотному внедрению в 1-м и 8-м корпусах.',
    visibility: 'public',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 28,
    updatedAtMs: Date.now() - 1000 * 60 * 60 * 28,
  },
  {
    id: 'seed_env_pavilion_04',
    authorId: 'student_maxim_04',
    authorName: 'Белов Максим Игоревич',
    authorNameEn: 'Maxim I. Belov',
    authorGroup: 'ФАиД · Группа ДС-41, 4 курс обучения',
    authorGroupEn: 'Environmental Design · Group DS-41, Year 4',
    title: 'Эко-павильон и амфитеатр «Волжский горизонт»',
    titleEn: 'Eco-Pavilion & Amphitheater “Volga Horizon”',
    subtitle: 'Дизайн общественной среды и параметрических малых форм',
    subtitleEn: 'Public Realm & Parametric Timber Architecture',
    category: 'environment_design',
    concept:
      'Проект благоустройства студенческого сквера и открытого лектория из клееного бруса с интегрированными солнечными панелями и системой сбора дождевой воды.',
    conceptEn:
      'Student park revitalization and open-air lecture pavilion built from glulam timber with integrated solar shading and rainwater harvesting.',
    inspiration:
      'Рельеф Жигулевских гор, волжская волна и бионические решетчатые оболочки.',
    inspirationEn:
      'Zhiguli Mountains topography, Volga river waves, and bionic timber gridshells.',
    coverImage: IMG_ENVIRONMENT_PAVILION,
    sectionsJson: JSON.stringify(SECTIONS_PAVILION),
    bgColor: '#F0FDF4',
    textColor: '#064E3B',
    fontSize: 'md',
    textAlign: 'left',
    layoutMode: 'editorial_grid',
    status: 'approved',
    moderationComment: 'Проект одобрен градостроительным советом факультета.',
    visibility: 'public',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 48,
    updatedAtMs: Date.now() - 1000 * 60 * 60 * 48,
  },
  {
    id: 'seed_apparel_vector_05',
    authorId: 'student_alina_01',
    authorName: 'Воронцова Алина Дмитриевна',
    authorNameEn: 'Alina D. Vorontsova',
    authorGroup: 'ФАиД · Группа ДИЗ-31, 3 курс обучения',
    authorGroupEn: 'Faculty of Architecture & Design · Group DIZ-31, Year 3',
    title: 'Адаптивная экипировка с климат-мембраной «ВЕКТОР-Т»',
    titleEn: 'Adaptive Climate-Membrane Techwear “VECTOR-T”',
    subtitle: 'Конструирование и дизайн функциональной одежды',
    subtitleEn: 'Functional Apparel Engineering & Ergonomics',
    category: 'costume_construction',
    concept:
      'Разработка эргономичной куртки-трансформера с магнитной фурнитурой и вентиляционными клапанами для инженеров-испытателей и геодезистов.',
    conceptEn:
      'Ergonomic convertible jacket with magnetic closures and rapid ventilation baffles engineered for field surveyors and test engineers.',
    inspiration:
      'Аэрокосмические скафандры, модульная тактическая экипировка и топографические изолинии.',
    inspirationEn:
      'Aerospace pressure suits, modular technical gear, and topographic contour lines.',
    coverImage: IMG_APPAREL_TECHWEAR,
    sectionsJson: JSON.stringify(SECTIONS_TECHWEAR),
    bgColor: '#0F172A',
    textColor: '#F8FAFC',
    fontSize: 'md',
    textAlign: 'left',
    layoutMode: 'reverse_split',
    status: 'approved',
    moderationComment: 'Опубликовано после проверки лекал.',
    visibility: 'public',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 72,
    updatedAtMs: Date.now() - 1000 * 60 * 60 * 72,
  },
  {
    id: 'seed_lab_composite_06',
    authorId: 'student_kirill_05',
    authorName: 'Громов Кирилл Романович',
    authorNameEn: 'Kirill R. Gromov',
    authorGroup: 'ФММТ · Группа МТ-33, 3 курс обучения',
    authorGroupEn: 'Materials & Mechanical Eng · Group MT-33, Year 3',
    title: 'Лабораторный стенд нейросетевой дефектоскопии композитов',
    titleEn: 'Laboratory Testbed for Composite Non-Destructive Testing',
    subtitle: 'Инженерно-лабораторный проект кафедры материаловедения',
    subtitleEn: 'Materials Science & Engineering Laboratory Project',
    category: 'engineering_lab',
    concept:
      'Автоматизированный оптико-акустический комплекс для выявления микротрещин в углепластиковых силовых элементах на этапе формовки.',
    conceptEn:
      'Automated opto-acoustic inspection rig for detecting micro-delaminations in carbon-fiber structural components.',
    inspiration:
      'Авиационное двигателестроение Самарского региона и прецизионная лазерная интерферометрия.',
    inspirationEn:
      'Samara aerospace propulsion heritage and precision laser interferometry.',
    coverImage: IMG_LAB_COMPOSITE,
    sectionsJson: JSON.stringify(SECTIONS_LAB),
    bgColor: '#FFFFFF',
    textColor: '#111827',
    fontSize: 'md',
    textAlign: 'left',
    layoutMode: 'classic_split',
    status: 'approved',
    moderationComment: 'Одобрено научным руководителем лаборатории.',
    visibility: 'public',
    createdAtMs: Date.now() - 1000 * 60 * 60 * 96,
    updatedAtMs: Date.now() - 1000 * 60 * 60 * 96,
  },
  {
    id: 'seed_pending_bionic_07',
    authorId: 'student_alina_01',
    authorName: 'Воронцова Алина Дмитриевна',
    authorNameEn: 'Alina D. Vorontsova',
    authorGroup: 'ФАиД · Группа ДИЗ-31, 3 курс обучения',
    authorGroupEn: 'Faculty of Architecture & Design · Group DIZ-31, Year 3',
    title: 'Экспериментальный капсульный гардероб «КРИСТАЛЛ ВОЛГИ»',
    titleEn: 'Experimental Capsule Wardrobe “VOLGA CRYSTAL”',
    subtitle: 'Дизайн костюма · На предварительной проверке модератора',
    subtitleEn: 'Costume Design · Awaiting Moderator Pre-Publication Review',
    category: 'costume_design',
    concept:
      'Новая курсовая работа с применением биоразлагаемого текстиля и параметрической 3D-печати фурнитуры. Ожидает одобрения модератора перед публикацией в общий каталог.',
    conceptEn:
      'Coursework featuring biodegradable textiles and parametric 3D-printed hardware. Currently in the moderation queue awaiting review.',
    inspiration: 'Ледяные торосы Волги и параметрическая генеративная сетка.',
    inspirationEn: 'Volga river ice formations and generative parametric meshes.',
    coverImage: IMG_DETAIL_ORIGAMI,
    sectionsJson: JSON.stringify(SECTIONS_PENDING_EMPTY_REVIEWS),
    bgColor: '#F8FAFC',
    textColor: '#0F172A',
    fontSize: 'lg',
    textAlign: 'center',
    layoutMode: 'hero_top',
    status: 'pending',
    moderationComment: 'Ожидает проверки куратором направления.',
    visibility: 'public',
    createdAtMs: Date.now() - 1000 * 60 * 35,
    updatedAtMs: Date.now() - 1000 * 60 * 35,
  },
];

export const SEED_MESSAGES: FeedbackMessageItem[] = [
  {
    id: 'msg_seed_01',
    projectId: 'seed_arch_costume_01',
    projectTitle: 'КП 3.1 – Архитектура как источник в дизайне костюма',
    senderId: 'guest_employer_01',
    senderName: 'Бюро промышленного дизайна «Волга-Лаб» (HR-отдел)',
    recipientId: 'student_alina_01',
    recipientName: 'Воронцова Алина Дмитриевна',
    content:
      'Здравствуйте, Алина! Нас впечатлил ваш проект «Взмах над горизонтом» и работа с САПР лекалами. Приглашаем вас на оплачиваемую стажировку и конкурс молодых конструкторов. Во вложении программа стажировки.',
    encryptedPayload:
      'AES256GCM:dGxzMTNfaXZfMDE=.U2FtR1RVX0VuY3J5cHRlZF9QYXlsb2FkX1ZlcmlmaWVkXzI1NkJpdA==',
    attachmentName: 'Stazhirovka_VolgaLab_2026.txt',
    attachmentData:
      'data:text/plain;charset=utf-8,' +
      encodeURIComponent(
        'ПРОГРАММА ОПЛАЧИВАЕМОЙ СТАЖИРОВКИ «ВОЛГА-ЛАБ» 2026\n\nНаправление: Конструирование и цифровой дизайн одежды (САПР).\nДлительность: 3 месяца, гибкий график для студентов СамГТУ.\nКонтакт HR-отдела: hr@volgalab-design.ru | +7 (846) 278-44-10'
      ),
    status: 'replied',
    replyText:
      'Добрый день! Большое спасибо за высокую оценку проекта и приглашение. С удовольствием приму участие в собеседовании на этой неделе!',
    thread: [
      {
        id: 'th_01',
        senderId: 'guest_employer_01',
        senderName: 'Бюро промышленного дизайна «Волга-Лаб» (HR-отдел)',
        text: 'Здравствуйте, Алина! Нас впечатлил ваш проект «Взмах над горизонтом» и работа с САПР лекалами. Приглашаем вас на оплачиваемую стажировку и конкурс молодых конструкторов. Во вложении программа стажировки.',
        attachmentName: 'Stazhirovka_VolgaLab_2026.txt',
        attachmentData:
          'data:text/plain;charset=utf-8,' +
          encodeURIComponent(
            'ПРОГРАММА ОПЛАЧИВАЕМОЙ СТАЖИРОВКИ «ВОЛГА-ЛАБ» 2026\n\nНаправление: Конструирование и цифровой дизайн одежды (САПР).\nДлительность: 3 месяца, гибкий график для студентов СамГТУ.\nКонтакт HR-отдела: hr@volgalab-design.ru | +7 (846) 278-44-10'
          ),
        createdAtMs: Date.now() - 1000 * 60 * 180,
      },
      {
        id: 'th_02',
        senderId: 'student_alina_01',
        senderName: 'Воронцова Алина Дмитриевна',
        text: 'Добрый день! Большое спасибо за высокую оценку проекта и приглашение. С удовольствием приму участие в собеседовании на этой неделе!',
        createdAtMs: Date.now() - 1000 * 60 * 90,
      },
    ],
    visibility: 'platform',
    createdAtMs: Date.now() - 1000 * 60 * 180,
    updatedAtMs: Date.now() - 1000 * 60 * 90,
  },
  {
    id: 'msg_seed_02',
    projectId: 'seed_industrial_rover_02',
    projectTitle: 'Автономный арктический вездеход-спасатель «ПОЛЯР-М»',
    senderId: 'moderator_staff_01',
    senderName: 'Орлова Елена Викторовна (Модератор)',
    recipientId: 'student_artem_02',
    recipientName: 'Ковалев Артём Сергеевич',
    content:
      'Артём, направляю замечания по расчету подвески для грантового конкурса. Проверьте чертежи узла крепления перед защитой диплома.',
    encryptedPayload:
      'AES256GCM:dGxzMTNfaXZfMDI=.U2FtR1RVX0VuY3J5cHRlZF9DaGVja19TdGF0dXNfT0s=',
    attachmentName: 'Spec_Podveska_v2.svg',
    attachmentData: IMG_DETAIL_PATTERN,
    status: 'delivered',
    replyText: '',
    thread: [
      {
        id: 'th_03',
        senderId: 'moderator_staff_01',
        senderName: 'Орлова Елена Викторовна (Модератор)',
        text: 'Артём, направляю замечания по расчету подвески для грантового конкурса. Проверьте чертежи узла крепления перед защитой диплома.',
        attachmentName: 'Spec_Podveska_v2.svg',
        attachmentData: IMG_DETAIL_PATTERN,
        createdAtMs: Date.now() - 1000 * 60 * 45,
      },
    ],
    visibility: 'platform',
    createdAtMs: Date.now() - 1000 * 60 * 45,
    updatedAtMs: Date.now() - 1000 * 60 * 45,
  },
];

export const SEED_NOTIFICATIONS: UserNotificationItem[] = [
  {
    id: 'notif_seed_01',
    recipientId: 'student_alina_01',
    senderId: 'guest_employer_01',
    type: 'new_feedback',
    title: 'Новый отклик по проекту «Взмах над горизонтом»',
    body: 'Бюро «Волга-Лаб» отправило вам сообщение с вложением Stazhirovka_VolgaLab_2026.txt',
    projectId: 'seed_arch_costume_01',
    read: false,
    createdAtMs: Date.now() - 1000 * 60 * 180,
  },
  {
    id: 'notif_seed_02',
    recipientId: 'moderator_staff_01',
    senderId: 'student_alina_01',
    type: 'moderation_request',
    title: 'Новый проект ожидает модерации перед публикацией',
    body: 'Студент Воронцова А.Д. отправила проект «Экспериментальный капсульный гардероб КРИСТАЛЛ ВОЛГИ» на предварительный просмотр.',
    projectId: 'seed_pending_bionic_07',
    read: false,
    createdAtMs: Date.now() - 1000 * 60 * 35,
  },
];

export const SEED_USERS: UserProfileData[] = [
  {
    uid: 'student_alina_01',
    displayName: 'Воронцова Алина Дмитриевна',
    email: 'vorontsova.alina@samgtu.ru',
    studentGroup: 'ФАиД · Группа ДИЗ-31, 3 курс',
    department: 'Кафедра «Дизайн» (Дизайн костюма)',
    role: 'student',
    studentCardId: 's23-diz-014',
    bio: 'Студентка 3 курса ФАиД СамГТУ. Специализируюсь на архитектурном формообразовании в дизайне костюма, 3D-макетировании и разработке лекал в САПР.',
    notifyOnFeedback: true,
    notifyOnModeration: true,
  },
  {
    uid: 'student_artem_02',
    displayName: 'Ковалев Артём Сергеевич',
    email: 'kovalev.artem@samgtu.ru',
    studentGroup: 'ИИЭГО · Группа ПД-42, 4 курс',
    department: 'Кафедра промышленного дизайна',
    role: 'student',
    studentCardId: 's22-pd-042',
    bio: 'Проектирую экстремальный арктический транспорт и эргономичные промышленные комплексы.',
    notifyOnFeedback: true,
    notifyOnModeration: true,
  },
  {
    uid: 'guest_employer_01',
    displayName: 'Бюро промышленного дизайна «Волга-Лаб» (HR-отдел)',
    email: 'hr@volgalab-design.ru',
    studentGroup: 'Индустриальный партнер СамГТУ',
    department: 'Центр карьеры и стажировок',
    role: 'guest',
    bio: 'Самарское конструкторско-дизайнерское бюро. Отбираем талантливых студентов СамГТУ на оплачиваемые стажировки и совместные R&D проекты.',
    notifyOnFeedback: true,
    notifyOnModeration: false,
  },
  {
    uid: 'moderator_staff_01',
    displayName: 'Орлова Елена Викторовна (Модератор)',
    email: 'orlova.moderator@samgtu.ru',
    studentGroup: 'Куратор комиссии по портфолио',
    department: 'Факультет архитектуры и дизайна (ФАиД)',
    role: 'moderator',
    studentCardId: 'emp-faid-108',
    bio: 'Профессор кафедры «Дизайн» СамГТУ, председатель экспертной комиссии студенческого портфолио.',
    notifyOnFeedback: true,
    notifyOnModeration: true,
  },
  {
    uid: 'admin_root_01',
    displayName: 'Администратор портала СамГТУ',
    email: 'epawukakifo50@gmail.com',
    studentGroup: 'Управление цифровизации СамГТУ',
    department: 'Ректорат / Проектный офис',
    role: 'admin',
    studentCardId: 'adm-samgtu-001',
    bio: 'Системное администрирование портала студенческих портфолио, аудит безопасности и управление правами модераторов.',
    notifyOnFeedback: true,
    notifyOnModeration: true,
  },
];
