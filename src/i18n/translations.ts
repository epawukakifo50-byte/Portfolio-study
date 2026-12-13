import { Language, ProjectCategory } from '../types';

export const CATEGORY_LABELS: Record<ProjectCategory, { ru: string; en: string }> = {
  all: {
    ru: 'Все проекты',
    en: 'All Projects',
  },
  costume_construction: {
    ru: 'Конструирование и дизайн одежды',
    en: 'Apparel Engineering & Design',
  },
  graphic_design: {
    ru: 'Графический дизайн',
    en: 'Graphic Design',
  },
  costume_design: {
    ru: 'Дизайн костюма',
    en: 'Costume Design',
  },
  environment_design: {
    ru: 'Дизайн среды',
    en: 'Environmental Design',
  },
  industrial_design: {
    ru: 'Промышленный дизайн',
    en: 'Industrial Design',
  },
  engineering_lab: {
    ru: 'Лабораторные проекты',
    en: 'Laboratory & Engineering',
  },
};

export const TRANSLATIONS: Record<
  Language,
  {
    navPortfolio: string;
    navSchool: string;
    navContests: string;
    navAllProjects: string;
    navUniversity: string;
    navLogin: string;
    navCabinet: string;
    heroTitleLine1: string;
    heroTitleLine2: string;
    heroSubtitle: string;
    btnMorePortfolio: string;
    btnLabProjects: string;
    btnContactUs: string;
    btnPublishProject: string;
    searchPlaceholder: string;
    sortNewest: string;
    sortOldest: string;
    favoritesOnly: string;
    moderationQueueBadge: string;
    adminPanelBtn: string;
    backToCatalog: string;
    conceptLabel: string;
    inspirationLabel: string;
    feedbackHeading: string;
    feedbackSubtitle: string;
    senderNameLabel: string;
    messageTextLabel: string;
    messagePlaceholder: string;
    attachFileLabel: string;
    sendFeedbackBtn: string;
    encryptedBadge: string;
    syncBadge: string;
    authRequiredTitle: string;
    authRequiredDesc: string;
    loginGoogleBtn: string;
    demoSwitchLabel: string;
    statusApproved: string;
    statusPending: string;
    statusRejected: string;
    msgSent: string;
    msgDelivered: string;
    msgRead: string;
    msgReplied: string;
    footerApplicants: string;
    footerStudents: string;
    footerBusiness: string;
    footerScience: string;
  }
> = {
  ru: {
    navPortfolio: 'Портфолио',
    navSchool: 'О школе',
    navContests: 'Конкурсы',
    navAllProjects: 'Все проекты',
    navUniversity: 'О университете',
    navLogin: 'Вход',
    navCabinet: 'Кабинет',
    heroTitleLine1: 'ПОРТФОЛИО СТУДЕНТОВ',
    heroTitleLine2: 'САМГТУ',
    heroSubtitle:
      'Здесь представлены лучшие курсовые и проектные работы студентов Самарского политеха — от инженерных решений до творческих проектов.',
    btnMorePortfolio: 'Подробнее о портфолио',
    btnLabProjects: 'Лабораторные проекты',
    btnContactUs: 'Связаться с нами',
    btnPublishProject: 'Выложить проект',
    searchPlaceholder: 'Поиск проектов по ключевым словам, ФИО студента, кафедре или концепции...',
    sortNewest: 'Сначала новые',
    sortOldest: 'Сначала ранние',
    favoritesOnly: 'Избранное',
    moderationQueueBadge: 'Модерация',
    adminPanelBtn: 'Панель админа',
    backToCatalog: '← Ко всем проектам',
    conceptLabel: 'Концепция:',
    inspirationLabel: 'Вдохновение:',
    feedbackHeading: 'Связаться с автором проекта',
    feedbackSubtitle:
      'Отправьте сообщение напрямую в личный кабинет студента (доступно без обязательной авторизации). Все сообщения и вложения защищены сквозным шифрованием AES-256-GCM.',
    senderNameLabel: 'Ваше имя / организация',
    messageTextLabel: 'Сообщение автору проекта',
    messagePlaceholder: 'Напишите отзыв, предложение о стажировке или вопрос по проекту...',
    attachFileLabel: 'Прикрепить файл (ТЗ, эскиз, PDF, фото)',
    sendFeedbackBtn: 'Отправить в личный кабинет',
    encryptedBadge: 'Шифрование AES-256-GCM активно',
    syncBadge: 'Web ↔ Mobile Cloud Sync',
    authRequiredTitle: 'Требуется авторизация для публикации',
    authRequiredDesc:
      'Выкладывать новые проекты, управлять портфолио и настраивать индивидуальное оформление кейсов могут только авторизованные студенты и сотрудники СамГТУ.',
    loginGoogleBtn: 'Войти через аккаунт Google',
    demoSwitchLabel: 'Быстрый вход (Тестовый профиль):',
    statusApproved: 'Опубликован',
    statusPending: 'На модерации',
    statusRejected: 'Отклонен',
    msgSent: 'Отправлено',
    msgDelivered: 'Доставлено в кабинет',
    msgRead: 'Прочитано автором',
    msgReplied: 'Получен ответ',
    footerApplicants: 'Поступающим',
    footerStudents: 'Обучающимся',
    footerBusiness: 'Бизнесу',
    footerScience: 'Наука',
  },
  en: {
    navPortfolio: 'Portfolio',
    navSchool: 'About School',
    navContests: 'Competitions',
    navAllProjects: 'All Projects',
    navUniversity: 'University',
    navLogin: 'Sign In',
    navCabinet: 'Dashboard',
    heroTitleLine1: 'STUDENT PORTFOLIO',
    heroTitleLine2: 'SAMSTU POLYTECH',
    heroSubtitle:
      'Featuring top coursework, architectural, design, and engineering projects by students of Samara State Technical University.',
    btnMorePortfolio: 'About Portfolio',
    btnLabProjects: 'Laboratory Projects',
    btnContactUs: 'Contact Us',
    btnPublishProject: 'Submit Project',
    searchPlaceholder: 'Search projects by keyword, student name, department, or concept...',
    sortNewest: 'Newest First',
    sortOldest: 'Oldest First',
    favoritesOnly: 'Saved Favorites',
    moderationQueueBadge: 'Moderation',
    adminPanelBtn: 'Admin Panel',
    backToCatalog: '← Back to All Projects',
    conceptLabel: 'Concept:',
    inspirationLabel: 'Inspiration:',
    feedbackHeading: 'Contact the Student Author',
    feedbackSubtitle:
      'Send feedback directly to the student’s personal cabinet (available without mandatory sign-in). All messages and file attachments are protected with AES-256-GCM encryption.',
    senderNameLabel: 'Your Name / Organization',
    messageTextLabel: 'Message to Student',
    messagePlaceholder: 'Write feedback, internship offer, or question about this case study...',
    attachFileLabel: 'Attach File (Brief, Sketch, PDF, Image)',
    sendFeedbackBtn: 'Send to Student Cabinet',
    encryptedBadge: 'AES-256-GCM Encryption Active',
    syncBadge: 'Web ↔ Mobile Cloud Sync',
    authRequiredTitle: 'Authentication Required to Publish',
    authRequiredDesc:
      'Only authenticated SamSTU students and faculty can upload new portfolio projects, customize case layouts, and manage publications.',
    loginGoogleBtn: 'Sign in with Google',
    demoSwitchLabel: 'Quick Access (Demo Role Switcher):',
    statusApproved: 'Published',
    statusPending: 'Pending Review',
    statusRejected: 'Needs Revision',
    msgSent: 'Sent',
    msgDelivered: 'Delivered to Cabinet',
    msgRead: 'Read by Student',
    msgReplied: 'Author Replied',
    footerApplicants: 'Applicants',
    footerStudents: 'Students',
    footerBusiness: 'Industry & Business',
    footerScience: 'Research & Science',
  },
};
