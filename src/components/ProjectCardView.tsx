import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowLeft,
  Award,
  Bell,
  Bookmark,
  CheckCircle2,
  Download,
  Edit3,
  Eye,
  FileText,
  Lock,
  LogIn,
  Paperclip,
  Plus,
  Send,
  ShieldCheck,
  Trash2,
  User,
  X,
} from 'lucide-react';
import {
  FeedbackMessageItem,
  Language,
  PortfolioProjectItem,
  ProjectCategory,
  ProjectReviewCard,
  ProjectSectionsData,
  UserProfileData,
} from '../types';
import { CATEGORY_LABELS, TRANSLATIONS } from '../i18n/translations';
import {
  createBlankProjectSections,
  DEFAULT_PAGE_STYLE,
} from '../data/seedProjects';
import { SamgtuLogo } from './SamgtuLogo';
import { AttachmentViewerModal } from './AttachmentViewerModal';
import {
  buildPageBackgroundStyle,
  getMediaFrameClass,
  isDarkHexColor,
  resolvePageStyle,
} from '../utils/pageStyleHelpers';

interface ProjectCardViewProps {
  project: PortfolioProjectItem;
  authorProfile?: UserProfileData | null;
  lang: Language;
  onChangeLang: (lang: Language) => void;
  onBack: () => void;
  openedFromCabinet?: boolean;
  onReturnToCabinet?: () => void;
  onOpenCabinet?: (tab?: 'notifications' | 'profile') => void;
  onOpenAuth?: () => void;
  unreadNotifCount?: number;
  onOpenInfo?: (
    section: 'about_portfolio' | 'about_school' | 'contests' | 'university' | 'contact'
  ) => void;
  onSelectCategory: (cat: ProjectCategory) => void;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  currentUser: UserProfileData | null;
  onEditProject: (project: PortfolioProjectItem) => void;
  onDeleteProject: (projectId: string) => void;
  onModerateProject: (
    projectId: string,
    status: 'approved' | 'rejected',
    comment: string
  ) => void;
  onAddExpertReview: (
    projectId: string,
    review: ProjectReviewCard
  ) => Promise<void>;
  onSendFeedback: (payload: {
    projectId: string;
    projectTitle: string;
    recipientId: string;
    recipientName: string;
    senderName: string;
    content: string;
    attachmentName: string;
    attachmentData: string;
  }) => Promise<void>;
  projectMessages: FeedbackMessageItem[];
}

export const ProjectCardView: React.FC<ProjectCardViewProps> = ({
  project,
  authorProfile,
  lang,
  onChangeLang,
  onBack,
  openedFromCabinet = false,
  onReturnToCabinet,
  onOpenCabinet,
  onOpenAuth,
  unreadNotifCount = 0,
  onOpenInfo,
  onSelectCategory,
  isFavorite,
  onToggleFavorite,
  currentUser,
  onEditProject,
  onDeleteProject,
  onModerateProject,
  onAddExpertReview,
  onSendFeedback,
  projectMessages,
}) => {
  const t = TRANSLATIONS[lang];
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  let sections: ProjectSectionsData = createBlankProjectSections();
  try {
    const parsed = JSON.parse(project.sectionsJson);
    if (parsed && Array.isArray(parsed.section1Cards)) {
      sections = {
        ...createBlankProjectSections(),
        ...parsed,
        reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
        galleryImages: Array.isArray(parsed.galleryImages)
          ? parsed.galleryImages
          : [],
        pageStyle: {
          ...DEFAULT_PAGE_STYLE,
          ...(parsed.pageStyle || {}),
        },
      };
    }
  } catch {
    sections = createBlankProjectSections();
  }

  const pageStyle = resolvePageStyle(sections.pageStyle);
  const isDarkBg = isDarkHexColor(project.bgColor);
  const bgStyle = buildPageBackgroundStyle(
    project.bgColor,
    project.textColor,
    pageStyle
  );
  const mediaFrameClass = getMediaFrameClass(pageStyle.decorStyle, isDarkBg);
  const subtleBorderClass = isDarkBg ? 'border-white/15' : 'border-slate-200';
  const subtleSurfaceClass = isDarkBg ? 'bg-white/[0.06]' : 'bg-black/[0.025]';

  const [senderName, setSenderName] = useState(currentUser?.displayName || '');
  const [messageContent, setMessageContent] = useState('');
  const [attachmentName, setAttachmentName] = useState('');
  const [attachmentData, setAttachmentData] = useState('');
  const [sending, setSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);
  const [lightboxImg, setLightboxImg] = useState<string | null>(null);
  const [previewAttachment, setPreviewAttachment] = useState<{
    name: string;
    dataUrl: string;
  } | null>(null);
  const [specToast, setSpecToast] = useState<string | null>(null);
  const [modComment, setModComment] = useState(project.moderationComment || '');
  const [confirmDelete, setConfirmDelete] = useState(false);

  // Expert Review Form State (Moderator / Admin only)
  const [reviewQuote, setReviewQuote] = useState('');
  const [reviewAuthor, setReviewAuthor] = useState(
    currentUser?.displayName || ''
  );
  const [reviewRole, setReviewRole] = useState(
    currentUser?.department || 'Эксперт комиссии СамГТУ'
  );

  // Scroll cleanly to top and reset unsent form text & attached file whenever entering/switching a project
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'auto' });
    setMessageContent('');
    setAttachmentName('');
    setAttachmentData('');
    setSentSuccess(false);
    setConfirmDelete(false);
    setSpecToast(null);
    setModComment(project.moderationComment || '');
    setSenderName(
      currentUser && currentUser.role !== 'guest'
        ? currentUser.displayName
        : ''
    );
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  }, [project.id, currentUser?.uid]);

  // Escape key closes lightbox cleanly
  useEffect(() => {
    if (!lightboxImg) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        setLightboxImg(null);
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [lightboxImg]);

  const isAuthor =
    currentUser?.uid === project.authorId && currentUser?.role !== 'guest';
  const isStaff =
    currentUser?.role === 'moderator' || currentUser?.role === 'admin';

  const fontSizeClass =
    project.fontSize === 'sm'
      ? 'text-sm leading-relaxed'
      : project.fontSize === 'lg'
      ? 'text-lg leading-relaxed'
      : 'text-base leading-relaxed';

  const textAlignClass =
    project.textAlign === 'center'
      ? 'text-center'
      : project.textAlign === 'right'
      ? 'text-right'
      : 'text-left';

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setAttachmentName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setAttachmentData(result.slice(0, 320000));
    };
    reader.readAsDataURL(file);
  };

  // CRITICAL Technical Fix #1: Detach attached file cleanly
  const handleDetachFile = () => {
    setAttachmentName('');
    setAttachmentData('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleFeedbackSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!messageContent.trim()) return;
    setSending(true);
    try {
      await onSendFeedback({
        projectId: project.id,
        projectTitle: project.title,
        recipientId: project.authorId,
        recipientName: project.authorName,
        senderName:
          senderName.trim() ||
          (lang === 'ru' ? 'Гость портала СамГТУ' : 'SamSTU Portal Guest'),
        content: messageContent.trim(),
        attachmentName,
        attachmentData,
      });
      setMessageContent('');
      handleDetachFile();
      setSentSuccess(true);
      setTimeout(() => setSentSuccess(false), 6000);
    } finally {
      setSending(false);
    }
  };

  const handleAddReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewQuote.trim()) return;
    const author = reviewAuthor.trim() || currentUser?.displayName || 'Эксперт СамГТУ';
    const initials = author
      .split(' ')
      .map((w) => w[0])
      .join('')
      .slice(0, 2)
      .toUpperCase();
    await onAddExpertReview(project.id, {
      quote: reviewQuote.trim(),
      authorName: author,
      authorRole: reviewRole.trim() || 'Эксперт комиссии СамГТУ',
      avatar: initials || 'ЭК',
      dateStr: new Date().toLocaleDateString('ru-RU'),
    });
    setReviewQuote('');
  };

  const handleDownloadSpecification = () => {
    const lines = [
      `ПАСПОРТ И СПЕЦИФИКАЦИЯ ПРОЕКТА САМГТУ`,
      `==================================================`,
      `Проект: ${project.title}`,
      `Подзаголовок: ${project.subtitle}`,
      `Автор: ${project.authorName} (${project.authorGroup})`,
      `Направление: ${CATEGORY_LABELS[project.category]?.ru || project.category}`,
      ``,
      `КОНЦЕПЦИЯ:`,
      project.concept,
      ``,
      `ИСТОЧНИК ВДОХНОВЕНИЯ:`,
      project.inspiration,
      ``,
      `ЭТАПЫ РАБОТЫ (${sections.section1Heading}):`,
      ...sections.section1Cards.map(
        (c, idx) => `${idx + 1}. ${c.subheading} — ${c.body}`
      ),
      ``,
      `КЛЮЧЕВЫЕ РЕШЕНИЯ (${sections.section2Heading}):`,
      ...sections.section2Takeaways.map(
        (k, idx) => `${idx + 1}. ${k.subheading}: ${k.body}`
      ),
      ``,
      `МАТЕРИАЛЫ И ДЕТАЛИ (${sections.section3Heading}):`,
      ...sections.section3Cards.map(
        (m, idx) => `${idx + 1}. ${m.subheading}: ${m.body}`
      ),
      ``,
      `Самарский государственный технический университет (СамГТУ)`,
    ];
    const blob = new Blob([lines.join('\n')], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `samgtu_spec_${project.id}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    setSpecToast(
      lang === 'ru'
        ? 'Паспорт и спецификация проекта сохранены на ваше устройство.'
        : 'Project specification downloaded.'
    );
    setTimeout(() => setSpecToast(null), 4500);
  };

  const titleText =
    lang === 'en' && project.titleEn ? project.titleEn : project.title;
  const subtitleText =
    lang === 'en' && project.subtitleEn ? project.subtitleEn : project.subtitle;
  const authorNameText =
    lang === 'en' && project.authorNameEn
      ? project.authorNameEn
      : project.authorName;
  const authorGroupText =
    lang === 'en' && project.authorGroupEn
      ? project.authorGroupEn
      : project.authorGroup;
  const conceptText =
    lang === 'en' && project.conceptEn ? project.conceptEn : project.concept;
  const inspirationText =
    lang === 'en' && project.inspirationEn
      ? project.inspirationEn
      : project.inspiration;

  const subNavCategories: ProjectCategory[] = [
    'all',
    'costume_construction',
    'costume_design',
    'environment_design',
    'graphic_design',
    'industrial_design',
    'engineering_lab',
  ];

  const renderDecorCorner = () => {
    if (pageStyle.decorStyle !== 'architectural') return null;
    return (
      <>
        <span
          className="pointer-events-none absolute top-0 left-0 w-4 h-4 border-t-2 border-l-2"
          style={{ borderColor: pageStyle.accentColor }}
        />
        <span
          className="pointer-events-none absolute bottom-0 right-0 w-4 h-4 border-b-2 border-r-2"
          style={{ borderColor: pageStyle.accentColor }}
        />
      </>
    );
  };

  return (
    <div
      className={`min-h-screen transition-colors duration-200 ${fontSizeClass}`}
      style={bgStyle}
    >
      {/* Top Deep Navy Header Bar with Official White SamGTU Logo */}
      <div className="w-full min-h-16 bg-[#002F6C] flex flex-wrap items-center justify-between gap-3 px-4 sm:px-8 py-2 text-white shadow-sm sticky top-0 z-30">
        <div className="flex items-center gap-2.5 sm:gap-4">
          <button
            onClick={onBack}
            className="cursor-pointer shrink-0 hidden sm:block"
            title={lang === 'ru' ? 'На главную СамГТУ' : 'SamSTU Home'}
          >
            <SamgtuLogo variant="blue" size="sm" />
          </button>
          <button
            onClick={onBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/10 hover:bg-white/20 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{t.backToCatalog}</span>
          </button>
          {openedFromCabinet && onReturnToCabinet && (
            <button
              onClick={onReturnToCabinet}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#0284C7] hover:bg-[#0369A1] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>
                {lang === 'ru' ? '← Вернуться в кабинет' : '← Back to Cabinet'}
              </span>
            </button>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {/* Language switcher */}
          <div className="inline-flex rounded-lg bg-white/10 p-0.5 text-xs font-bold">
            <button
              onClick={() => onChangeLang('ru')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                lang === 'ru' ? 'bg-white text-[#002F6C]' : 'text-white/80'
              }`}
            >
              RU
            </button>
            <button
              onClick={() => onChangeLang('en')}
              className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                lang === 'en' ? 'bg-white text-[#002F6C]' : 'text-white/80'
              }`}
            >
              EN
            </button>
          </div>

          <button
            onClick={() => onToggleFavorite(project.id)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer whitespace-nowrap ${
              isFavorite
                ? 'bg-[#0284C7] text-white'
                : 'bg-white/10 text-white hover:bg-white/20'
            }`}
          >
            <Bookmark
              className={`w-3.5 h-3.5 ${isFavorite ? 'fill-current' : ''}`}
            />
            <span className="hidden sm:inline">
              {isFavorite
                ? lang === 'ru'
                  ? 'В избранном'
                  : 'Saved'
                : lang === 'ru'
                ? 'Сохранить'
                : 'Save'}
            </span>
          </button>

          {(isAuthor || isStaff) && (
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => onEditProject(project)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-amber-500 hover:bg-amber-600 text-white text-xs font-bold transition-colors cursor-pointer whitespace-nowrap"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span className="hidden md:inline">
                  {lang === 'ru'
                    ? 'Редактировать'
                    : 'Edit'}
                </span>
              </button>
              {confirmDelete ? (
                <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-rose-700 text-white text-xs font-bold">
                  <button
                    onClick={() => onDeleteProject(project.id)}
                    className="hover:underline cursor-pointer"
                  >
                    {lang === 'ru' ? 'Удалить?' : 'Confirm?'}
                  </button>
                  <span className="opacity-50">|</span>
                  <button
                    onClick={() => setConfirmDelete(false)}
                    className="opacity-85 hover:opacity-100 cursor-pointer"
                  >
                    {lang === 'ru' ? 'Нет' : 'No'}
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => setConfirmDelete(true)}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer"
                  title={lang === 'ru' ? 'Удалить проект' : 'Delete project'}
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          )}

          {/* Direct Cabinet or Login access right from any Project Page */}
          {currentUser && onOpenCabinet ? (
            <div className="flex items-center gap-1.5 pl-1 border-l border-white/15">
              <button
                onClick={() => onOpenCabinet('notifications')}
                className="relative p-1.5 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer"
                title={lang === 'ru' ? 'Уведомления' : 'Notifications'}
              >
                <Bell className="w-4 h-4" />
                {unreadNotifCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#D91A32] text-white text-[10px] font-bold flex items-center justify-center">
                    {unreadNotifCount}
                  </span>
                )}
              </button>
              <button
                onClick={() => onOpenCabinet('profile')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#002F6C] hover:bg-sky-50 text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">{t.navCabinet}</span>
              </button>
            </div>
          ) : (
            onOpenAuth && (
              <button
                onClick={onOpenAuth}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white text-[#002F6C] hover:bg-sky-50 text-xs font-extrabold cursor-pointer whitespace-nowrap"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>{t.navLogin}</span>
              </button>
            )
          )}
        </div>
      </div>

      {/* Modern Blue-Cyan Category Sub-Navigation Bar */}
      <div className="max-w-6xl mx-auto px-4 sm:px-8 pt-5">
        <div className="rounded-xl bg-gradient-to-r from-[#002F6C] via-[#004A8F] to-[#0284C7] p-2 shadow-xs overflow-x-auto">
          <div className="flex items-center gap-1.5 min-w-max">
            {subNavCategories.map((cat) => {
              const active = cat === project.category;
              return (
                <button
                  key={cat}
                  onClick={() => {
                    onSelectCategory(cat);
                    onBack();
                  }}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer whitespace-nowrap ${
                    active
                      ? 'bg-white text-[#002F6C] shadow-xs'
                      : 'text-white/90 hover:bg-white/15'
                  }`}
                >
                  {CATEGORY_LABELS[cat][lang]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Moderator Pre-Publication Banner if Pending or Staff (WCAG-AA Adaptive Contrast!) */}
      {(project.status !== 'approved' || isStaff) && (
        <div className="max-w-6xl mx-auto px-4 sm:px-8 mt-4">
          <div
            className={`p-4 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 ${
              isDarkBg
                ? 'border-sky-400/35 bg-slate-900/90 text-slate-100'
                : 'border-sky-200 bg-sky-50 text-slate-900'
            }`}
          >
            <div>
              <div
                className={`text-xs font-bold ${
                  isDarkBg ? 'text-sky-300' : 'text-[#004A8F]'
                }`}
              >
                {lang === 'ru'
                  ? 'Статус модерации проекта'
                  : 'Project Moderation Status'}
                :{' '}
                {project.status === 'approved'
                  ? t.statusApproved
                  : project.status === 'pending'
                  ? t.statusPending
                  : t.statusRejected}
              </div>
              <p className="text-xs opacity-80 mt-0.5">
                {project.moderationComment ||
                  (lang === 'ru'
                    ? 'Предварительный просмотр оформления и содержания кейса перед выкладкой в каталог.'
                    : 'Pre-publication preview of case layout and content.')}
              </p>
            </div>
            {isStaff && (
              <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
                <input
                  type="text"
                  value={modComment}
                  onChange={(e) => setModComment(e.target.value)}
                  placeholder={
                    lang === 'ru'
                      ? 'Комментарий модератора...'
                      : 'Moderator comment...'
                  }
                  className="px-3 py-1.5 text-xs rounded-lg border border-slate-300 bg-white text-slate-900 flex-1 md:w-56"
                />
                <button
                  onClick={() =>
                    onModerateProject(
                      project.id,
                      'approved',
                      modComment || 'Одобрено к публикации на сайте СамГТУ'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                >
                  {lang === 'ru' ? 'Одобрить и выложить' : 'Approve & Publish'}
                </button>
                <button
                  onClick={() =>
                    onModerateProject(
                      project.id,
                      'rejected',
                      modComment || 'Требуется доработка оформления планшета'
                    )
                  }
                  className="px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                >
                  {lang === 'ru' ? 'Отклонить' : 'Reject'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Main Content Container */}
      <main className={`max-w-6xl mx-auto px-4 sm:px-8 py-8 ${textAlignClass}`}>
        {/* Decorative top accent line if selected */}
        {pageStyle.decorStyle !== 'minimal' && (
          <div className="flex items-center gap-3 mb-7">
            <div
              className="h-1 w-16 rounded-full"
              style={{ backgroundColor: pageStyle.accentColor }}
            />
            <span
              className="text-xs font-bold uppercase tracking-widest opacity-70"
              style={{ color: pageStyle.accentColor }}
            >
              {CATEGORY_LABELS[project.category]?.[lang]}
            </span>
            <div className="h-px flex-1 bg-current opacity-15" />
          </div>
        )}

        {/* Top Hero Case Study Section */}
        <section className="mb-14">
          {project.layoutMode === 'hero_top' ? (
            <div className="space-y-8">
              <div
                onClick={() => setLightboxImg(project.coverImage)}
                className={`relative group cursor-zoom-in ${mediaFrameClass}`}
                style={{
                  borderColor:
                    pageStyle.decorStyle === 'architectural'
                      ? pageStyle.accentColor
                      : undefined,
                }}
              >
                {renderDecorCorner()}
                <img
                  src={project.coverImage}
                  alt={titleText}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-contain max-h-[620px] mx-auto"
                />
                <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded bg-black/70 text-white text-xs flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                  <Eye className="w-3.5 h-3.5" />
                  <span>
                    {lang === 'ru'
                      ? 'Открыть планшет целиком'
                      : 'View Full Board'}
                  </span>
                </div>
              </div>

              <div
                className={`grid grid-cols-1 md:grid-cols-12 gap-8 items-start p-6 rounded-xl border ${subtleBorderClass} ${subtleSurfaceClass}`}
              >
                <div className="md:col-span-5 flex items-center gap-4 text-left">
                  <div className="w-16 h-16 rounded-full bg-[#CBD5E1] text-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                    {authorProfile?.avatarUrl ? (
                      <img
                        src={authorProfile.avatarUrl}
                        alt={authorNameText}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-8 h-8" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl font-bold leading-snug">
                      {authorNameText}
                    </h2>
                    <p className="text-sm font-semibold opacity-80">
                      {authorGroupText}
                    </p>
                    <p className="text-xs opacity-65 mt-1">{titleText}</p>
                  </div>
                </div>
                <div className="md:col-span-7 space-y-4">
                  <div>
                    <h3
                      className="text-base font-bold mb-1"
                      style={{ color: pageStyle.accentColor }}
                    >
                      {t.conceptLabel}
                    </h3>
                    <p className="opacity-90">{conceptText}</p>
                  </div>
                  <div>
                    <h3
                      className="text-base font-bold mb-1"
                      style={{ color: pageStyle.accentColor }}
                    >
                      {t.inspirationLabel}
                    </h3>
                    <p className="opacity-90">{inspirationText}</p>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
              {/* Main Project Board */}
              <div
                className={`lg:col-span-7 ${
                  project.layoutMode === 'reverse_split'
                    ? 'lg:order-2'
                    : 'lg:order-1'
                }`}
              >
                <div
                  onClick={() => setLightboxImg(project.coverImage)}
                  className={`relative group cursor-zoom-in ${mediaFrameClass}`}
                  style={{
                    borderColor:
                      pageStyle.decorStyle === 'architectural'
                        ? pageStyle.accentColor
                        : undefined,
                  }}
                >
                  {renderDecorCorner()}
                  <img
                    src={project.coverImage}
                    alt={titleText}
                    referrerPolicy="no-referrer"
                    className="w-full h-auto object-contain rounded"
                  />
                  <div className="absolute bottom-3 right-3 px-3 py-1.5 rounded bg-black/75 text-white text-xs flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    <Eye className="w-3.5 h-3.5" />
                    <span>
                      {lang === 'ru'
                        ? 'Увеличить планшет проекта'
                        : 'Enlarge Project Board'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Right Column: Student Info + Concept + Inspiration */}
              <div
                className={`lg:col-span-5 space-y-7 pt-2 ${
                  project.layoutMode === 'reverse_split'
                    ? 'lg:order-1'
                    : 'lg:order-2'
                }`}
              >
                <div className="flex items-center gap-5 text-left">
                  <div className="w-16 h-16 rounded-full bg-[#CBD5E1] text-white flex items-center justify-center shrink-0 shadow-inner overflow-hidden">
                    {authorProfile?.avatarUrl ? (
                      <img
                        src={authorProfile.avatarUrl}
                        alt={authorNameText}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <User className="w-9 h-9 text-white" />
                    )}
                  </div>
                  <div>
                    <h2 className="text-xl sm:text-2xl font-bold leading-tight">
                      {authorNameText}
                    </h2>
                    <p className="text-sm sm:text-base font-bold opacity-85 mt-0.5">
                      {authorGroupText}
                    </p>
                  </div>
                </div>

                <div className={`border-t ${subtleBorderClass} pt-5`}>
                  <div
                    className="text-xs font-bold mb-1"
                    style={{ color: pageStyle.accentColor }}
                  >
                    {subtitleText}
                  </div>
                  <h1 className="text-xl sm:text-2xl font-extrabold leading-snug">
                    {titleText}
                  </h1>
                </div>

                <div className="space-y-5 pt-1">
                  <div>
                    <h3
                      className="text-base sm:text-lg font-bold mb-1.5"
                      style={{ color: pageStyle.accentColor }}
                    >
                      {t.conceptLabel}
                    </h3>
                    <p className="opacity-85 leading-relaxed">{conceptText}</p>
                  </div>

                  <div>
                    <h3
                      className="text-base sm:text-lg font-bold mb-1.5"
                      style={{ color: pageStyle.accentColor }}
                    >
                      {t.inspirationLabel}
                    </h3>
                    <p className="opacity-85 leading-relaxed">
                      {inspirationText}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </section>

        {/* ADDITIONAL MULTI-PHOTO GALLERY SECTION (Technical Fix #5) */}
        {(sections.galleryImages || []).length > 0 && (
          <section className="mb-16">
            <h2
              className="text-2xl sm:text-3xl font-bold mb-6"
              style={{ color: pageStyle.accentColor }}
            >
              {lang === 'ru'
                ? 'Фотогалерея и дополнительные ракурсы проекта'
                : 'Project Photo Gallery & Additional Views'}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
              {(sections.galleryImages || []).map((photo) => (
                <div key={photo.id} className="group flex flex-col">
                  <div
                    onClick={() => setLightboxImg(photo.url)}
                    className={`relative aspect-[4/3] w-full cursor-zoom-in mb-2.5 ${mediaFrameClass}`}
                    style={{
                      borderColor:
                        pageStyle.decorStyle === 'architectural'
                          ? pageStyle.accentColor
                          : undefined,
                    }}
                  >
                    {renderDecorCorner()}
                    <img
                      src={photo.url}
                      alt={photo.caption}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover rounded group-hover:scale-[1.02] transition-transform duration-200"
                    />
                  </div>
                  {photo.caption && (
                    <p className="text-xs font-semibold opacity-75">
                      {photo.caption}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>
        )}

        {/* SECTION 1: Work Stages */}
        <section className="mb-16">
          <h2
            className="text-2xl sm:text-3xl font-bold mb-7"
            style={{ color: pageStyle.accentColor }}
          >
            {lang === 'en' && sections.section1HeadingEn
              ? sections.section1HeadingEn
              : sections.section1Heading}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {sections.section1Cards.map((card, idx) => (
              <div key={idx} className="group flex flex-col">
                <div
                  onClick={() => setLightboxImg(card.image)}
                  className={`relative aspect-square w-full mb-4 cursor-zoom-in ${mediaFrameClass}`}
                  style={{
                    borderColor:
                      pageStyle.decorStyle === 'architectural'
                        ? pageStyle.accentColor
                        : undefined,
                  }}
                >
                  {renderDecorCorner()}
                  <img
                    src={card.image}
                    alt={card.subheading}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </div>
                <h3 className="text-base sm:text-lg font-bold mb-1.5">
                  {lang === 'en' && card.subheadingEn
                    ? card.subheadingEn
                    : card.subheading}
                </h3>
                <p className="text-sm opacity-75 leading-relaxed">
                  {lang === 'en' && card.bodyEn ? card.bodyEn : card.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 2: Solutions & Engineering */}
        <section className="mb-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
            <div className="lg:col-span-6 space-y-5">
              <h2
                className="text-2xl sm:text-3xl font-bold mb-4"
                style={{ color: pageStyle.accentColor }}
              >
                {lang === 'en' && sections.section2HeadingEn
                  ? sections.section2HeadingEn
                  : sections.section2Heading}
              </h2>

              {sections.section2Takeaways.map((item, idx) => (
                <div key={idx} className="space-y-1">
                  <h3 className="text-base font-bold">
                    {lang === 'en' && item.subheadingEn
                      ? item.subheadingEn
                      : item.subheading}
                  </h3>
                  <p className="text-sm opacity-75 leading-relaxed">
                    {lang === 'en' && item.bodyEn ? item.bodyEn : item.body}
                  </p>
                </div>
              ))}

              <div className="flex flex-wrap items-center gap-3 pt-3">
                <button
                  type="button"
                  onClick={handleDownloadSpecification}
                  style={{ backgroundColor: pageStyle.accentColor }}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg text-white text-xs sm:text-sm font-bold hover:opacity-90 transition-opacity cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>{sections.section2PrimaryBtn || 'Скачать спецификацию'}</span>
                </button>
                <button
                  type="button"
                  onClick={() => setLightboxImg(sections.section2Image)}
                  className="px-5 py-2.5 rounded-lg bg-slate-200 text-slate-900 text-xs sm:text-sm font-bold hover:bg-slate-300 transition-colors cursor-pointer"
                >
                  {sections.section2SecondaryBtn || 'Смотреть развертку'}
                </button>
              </div>
              {specToast && (
                <div className="p-3 rounded-lg bg-emerald-500/15 border border-emerald-500/30 text-xs flex items-center justify-between">
                  <span>{specToast}</span>
                  <button
                    onClick={() => setSpecToast(null)}
                    className="font-bold ml-3 cursor-pointer"
                  >
                    ✕
                  </button>
                </div>
              )}
            </div>

            <div className="lg:col-span-6">
              <div
                onClick={() => setLightboxImg(sections.section2Image)}
                className={`relative aspect-square w-full cursor-zoom-in ${mediaFrameClass}`}
                style={{
                  borderColor:
                    pageStyle.decorStyle === 'architectural'
                      ? pageStyle.accentColor
                      : undefined,
                }}
              >
                {renderDecorCorner()}
                <img
                  src={sections.section2Image}
                  alt={sections.section2Heading}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover rounded"
                />
              </div>
            </div>
          </div>
        </section>

        {/* SECTION 3: Materials & Implementation */}
        <section className="mb-16">
          <h2
            className="text-2xl sm:text-3xl font-bold mb-7"
            style={{ color: pageStyle.accentColor }}
          >
            {lang === 'en' && sections.section3HeadingEn
              ? sections.section3HeadingEn
              : sections.section3Heading}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {sections.section3Cards.map((card, idx) => (
              <div key={idx} className="flex flex-col">
                <div
                  onClick={() => setLightboxImg(card.image)}
                  className={`relative aspect-[16/10] w-full mb-4 cursor-zoom-in ${mediaFrameClass}`}
                  style={{
                    borderColor:
                      pageStyle.decorStyle === 'architectural'
                        ? pageStyle.accentColor
                        : undefined,
                  }}
                >
                  {renderDecorCorner()}
                  <img
                    src={card.image}
                    alt={card.subheading}
                    referrerPolicy="no-referrer"
                    className="w-full h-full object-cover rounded"
                  />
                </div>
                <h3 className="text-base sm:text-lg font-bold mb-1.5">
                  {lang === 'en' && card.subheadingEn
                    ? card.subheadingEn
                    : card.subheading}
                </h3>
                <p className="text-sm opacity-75 leading-relaxed">
                  {lang === 'en' && card.bodyEn ? card.bodyEn : card.body}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* SECTION 4: UNIQUE OFFICIAL JURY REVIEWS (Empty by default for new projects; editable only by Moderators/Admins) */}
        <section className="mb-16">
          <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
            <h2
              className="text-2xl sm:text-3xl font-bold"
              style={{ color: pageStyle.accentColor }}
            >
              {lang === 'en' && sections.section4HeadingEn
                ? sections.section4HeadingEn
                : sections.section4Heading}
            </h2>
            <span className="text-xs font-semibold opacity-65">
              {sections.reviews.length > 0
                ? `${lang === 'ru' ? 'Официальных рецензий:' : 'Official reviews:'} ${sections.reviews.length}`
                : lang === 'ru'
                ? 'Ожидает оценки комиссии'
                : 'Awaiting jury evaluation'}
            </span>
          </div>

          {sections.reviews.length === 0 ? (
            <div
              className={`p-8 rounded-2xl border border-dashed ${subtleBorderClass} ${subtleSurfaceClass} text-center space-y-2`}
            >
              <Award className="w-8 h-8 mx-auto opacity-45" />
              <div className="text-sm font-bold">
                {lang === 'ru'
                  ? 'Рецензии комиссии и экспертов СамГТУ пока отсутствуют'
                  : 'No SamSTU Faculty or Jury Reviews Yet'}
              </div>
              <p className="text-xs opacity-70 max-w-lg mx-auto">
                {lang === 'ru'
                  ? 'Официальные рецензии не создаются автоматически — их добавляют только преподаватели, эксперты или модераторы после фактической проверки данного проекта.'
                  : 'Official reviews are never auto-generated; they are added exclusively by verified faculty moderators after evaluating this work.'}
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {sections.reviews.map((rev, idx) => (
                <div
                  key={idx}
                  className="p-6 rounded-xl border border-black/10 bg-white/90 text-slate-900 shadow-xs flex flex-col justify-between gap-6 text-left"
                >
                  <p className="text-sm sm:text-base font-medium leading-relaxed">
                    {lang === 'en' && rev.quoteEn ? rev.quoteEn : rev.quote}
                  </p>
                  <div className="flex items-center gap-3">
                    <div
                      className="w-10 h-10 rounded-full text-white text-xs font-bold flex items-center justify-center shrink-0"
                      style={{ backgroundColor: pageStyle.accentColor }}
                    >
                      {rev.avatar}
                    </div>
                    <div>
                      <div className="text-xs font-bold text-slate-900">
                        {rev.authorName}
                      </div>
                      <div className="text-xs text-slate-500">
                        {lang === 'en' && rev.authorRoleEn
                          ? rev.authorRoleEn
                          : rev.authorRole}
                      </div>
                      {rev.dateStr && (
                        <div className="text-[10px] text-slate-400 mt-0.5">
                          {rev.dateStr}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Staff-Only Inline Official Review Form */}
          {isStaff && (
            <form
              onSubmit={handleAddReviewSubmit}
              className="mt-6 p-5 rounded-xl bg-white/95 text-slate-900 border border-sky-200 shadow-xs space-y-3 text-left"
            >
              <div className="text-xs font-bold uppercase tracking-wider text-[#004A8F] flex items-center gap-1.5">
                <Plus className="w-4 h-4" />
                <span>
                  {lang === 'ru'
                    ? 'Добавить официальную рецензию комиссии (Модератор / Эксперт)'
                    : 'Add Official Jury Review (Moderator / Expert)'}
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <input
                  type="text"
                  value={reviewAuthor}
                  onChange={(e) => setReviewAuthor(e.target.value)}
                  placeholder="ФИО эксперта"
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
                <input
                  type="text"
                  value={reviewRole}
                  onChange={(e) => setReviewRole(e.target.value)}
                  placeholder="Должность, кафедра"
                  className="px-3 py-2 rounded-lg border border-slate-300 text-xs"
                />
              </div>
              <textarea
                rows={2}
                required
                value={reviewQuote}
                onChange={(e) => setReviewQuote(e.target.value)}
                placeholder="Напишите экспертную рецензию по данному проекту..."
                className="w-full px-3 py-2 rounded-lg border border-slate-300 text-xs"
              />
              <button
                type="submit"
                className="px-4 py-2 rounded-lg bg-[#004A8F] hover:bg-[#003970] text-white text-xs font-bold cursor-pointer"
              >
                {lang === 'ru'
                  ? 'Опубликовать рецензию на странице проекта'
                  : 'Publish Review on Project Page'}
              </button>
            </form>
          )}
        </section>
      </main>

      {/* SECTION 5: Feedback Form to Student Personal Cabinet (With Detachable File & Post-Send File Viewer) */}
      <section className="w-full bg-[#F5F7FA] text-slate-900 py-12 border-t border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-flex items-center gap-2 text-xs font-bold text-[#004A8F] uppercase tracking-wider">
                <ShieldCheck className="w-4 h-4" />
                <span>{t.encryptedBadge}</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-slate-900">
                {t.feedbackHeading}
              </h2>
              <p className="text-sm text-slate-600 leading-relaxed">
                {t.feedbackSubtitle}
              </p>

              {/* Recent message statuses & VIEWABLE ATTACHMENTS for this project */}
              {projectMessages.length > 0 && (
                <div className="pt-4 space-y-2.5">
                  <div className="text-xs font-bold uppercase tracking-wider text-slate-500">
                    {lang === 'ru'
                      ? 'Отправленные отклики и прикрепленные файлы:'
                      : 'Sent Feedback & Attached Files:'}
                  </div>
                  {projectMessages.slice(0, 4).map((msg) => (
                    <div
                      key={msg.id}
                      className="p-3.5 rounded-xl bg-white border border-slate-200 text-xs space-y-2 shadow-xs"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-bold text-slate-900">
                          {msg.senderName}
                        </span>
                        <span
                          className={`font-bold ${
                            msg.status === 'replied'
                              ? 'text-emerald-700'
                              : msg.status === 'read'
                              ? 'text-sky-700'
                              : 'text-amber-700'
                          }`}
                        >
                          {msg.status === 'replied'
                            ? t.msgReplied
                            : msg.status === 'read'
                            ? t.msgRead
                            : msg.status === 'delivered'
                            ? t.msgDelivered
                            : t.msgSent}
                        </span>
                      </div>
                      <p className="text-slate-600">{msg.content}</p>
                      {msg.attachmentName && (
                        <div className="flex flex-wrap items-center gap-2 pt-0.5">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-50 border border-sky-200 text-[11px] text-[#004A8F] font-semibold">
                            <FileText className="w-3.5 h-3.5" />
                            <span className="truncate max-w-[180px]">
                              {msg.attachmentName}
                            </span>
                          </span>
                          {msg.attachmentData && (
                            <button
                              type="button"
                              onClick={() =>
                                setPreviewAttachment({
                                  name: msg.attachmentName,
                                  dataUrl: msg.attachmentData,
                                })
                              }
                              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#004A8F] hover:bg-[#003970] text-white text-[11px] font-bold cursor-pointer"
                            >
                              <Eye className="w-3 h-3" />
                              <span>
                                {lang === 'ru'
                                  ? 'Просмотреть файл'
                                  : 'View File'}
                              </span>
                            </button>
                          )}
                        </div>
                      )}
                      {msg.replyText && (
                        <div className="p-2.5 rounded-lg bg-sky-50 border border-sky-100 text-slate-800">
                          <span className="font-bold">
                            {lang === 'ru'
                              ? 'Ответ студента: '
                              : 'Student reply: '}
                          </span>
                          {msg.replyText}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-7">
              <form
                onSubmit={handleFeedbackSubmit}
                className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-xs space-y-4"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {t.senderNameLabel}
                    </label>
                    <input
                      type="text"
                      value={senderName}
                      onChange={(e) => setSenderName(e.target.value)}
                      placeholder={
                        lang === 'ru'
                          ? 'Иванов И.И. / Компания / Гость'
                          : 'Your Name / Company / Guest'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#004A8F]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5">
                      {lang === 'ru'
                        ? 'Получатель (в Личный кабинет)'
                        : 'Recipient (Student Cabinet)'}
                    </label>
                    <input
                      type="text"
                      disabled
                      value={`${authorNameText} (${authorGroupText})`}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-slate-600 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">
                    {t.messageTextLabel} *
                  </label>
                  <textarea
                    required
                    rows={4}
                    value={messageContent}
                    onChange={(e) => setMessageContent(e.target.value)}
                    placeholder={t.messagePlaceholder}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#004A8F]"
                  />
                </div>

                {/* File Attachment Input WITH Detach & Pre-send Preview */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-2 px-3.5 py-2 rounded-xl border border-dashed border-slate-300 hover:border-[#004A8F] text-xs font-semibold text-slate-700 cursor-pointer transition-colors">
                      <Paperclip className="w-4 h-4 text-[#004A8F]" />
                      <span className="truncate max-w-[200px]">
                        {attachmentName
                          ? `${lang === 'ru' ? 'Заменить:' : 'Replace:'} ${attachmentName}`
                          : t.attachFileLabel}
                      </span>
                      <input
                        ref={fileInputRef}
                        type="file"
                        onChange={handleFileChange}
                        className="hidden"
                      />
                    </label>

                    {attachmentName && (
                      <div className="inline-flex items-center gap-1.5">
                        {attachmentData && (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewAttachment({
                                name: attachmentName,
                                dataUrl: attachmentData,
                              })
                            }
                            className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100 text-[#004A8F] text-xs font-bold cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>{lang === 'ru' ? 'Открыть' : 'View'}</span>
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={handleDetachFile}
                          className="inline-flex items-center gap-1 px-2.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                          title={
                            lang === 'ru' ? 'Открепить файл' : 'Detach file'
                          }
                        >
                          <X className="w-3.5 h-3.5" />
                          <span>
                            {lang === 'ru' ? 'Открепить' : 'Detach'}
                          </span>
                        </button>
                      </div>
                    )}
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="inline-flex items-center gap-1 text-[11px] text-slate-500">
                      <Lock className="w-3.5 h-3.5 text-emerald-600" />
                      TLS 1.3 + AES-256
                    </span>
                    <button
                      type="submit"
                      disabled={sending}
                      className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#002F6C] hover:bg-[#004A8F] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-4 h-4" />
                      <span>
                        {sending
                          ? lang === 'ru'
                            ? 'Отправка...'
                            : 'Sending...'
                          : t.sendFeedbackBtn}
                      </span>
                    </button>
                  </div>
                </div>

                {sentSuccess && (
                  <div className="p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>
                      {lang === 'ru'
                        ? 'Сообщение зашифровано и доставлено в личный кабинет студента! Прикрепленный файл доступен для просмотра.'
                        : 'Message encrypted and delivered! Attached file is available for viewing.'}
                    </span>
                  </div>
                )}
              </form>
            </div>
          </div>
        </div>
      </section>

      {/* Footer with Full-Color Official SamGTU Logo + Real Contacts */}
      <footer className="bg-white text-slate-800 border-t border-slate-200 py-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5 space-y-3">
            <SamgtuLogo variant="light" size="md" />
            <div className="text-xs text-slate-600 space-y-1">
              <div className="font-bold text-slate-900">
                Самарский государственный технический университет
              </div>
              <div>г. Самара, ул. Молодогвардейская, 244</div>
              <div>Тел.: +7 (846) 278-43-11 · E-mail: portfolio@samgtu.ru</div>
            </div>
          </div>

          <div className="md:col-span-7 grid grid-cols-2 sm:grid-cols-3 gap-6 text-xs text-slate-600">
            <div className="space-y-2.5">
              <div className="font-bold text-slate-900">
                {lang === 'ru' ? 'Разделы портала' : 'Portal Sections'}
              </div>
              <button
                onClick={() =>
                  onOpenInfo ? onOpenInfo('about_portfolio') : onBack()
                }
                className="block hover:text-[#004A8F] cursor-pointer"
              >
                {t.btnMorePortfolio}
              </button>
              <button
                onClick={() =>
                  onOpenInfo ? onOpenInfo('about_school') : onBack()
                }
                className="block hover:text-[#004A8F] cursor-pointer"
              >
                {t.navSchool}
              </button>
              <button
                onClick={() => (onOpenInfo ? onOpenInfo('contests') : onBack())}
                className="block hover:text-[#004A8F] cursor-pointer"
              >
                {t.navContests}
              </button>
            </div>
            <div className="space-y-2.5">
              <div className="font-bold text-slate-900">
                {lang === 'ru' ? 'Направления ФАиД' : 'Departments'}
              </div>
              <button
                onClick={() => {
                  onSelectCategory('graphic_design');
                  onBack();
                }}
                className="block hover:text-slate-900 cursor-pointer"
              >
                {CATEGORY_LABELS.graphic_design[lang]}
              </button>
              <button
                onClick={() => {
                  onSelectCategory('costume_design');
                  onBack();
                }}
                className="block hover:text-slate-900 cursor-pointer"
              >
                {CATEGORY_LABELS.costume_design[lang]}
              </button>
              <button
                onClick={() => {
                  onSelectCategory('industrial_design');
                  onBack();
                }}
                className="block hover:text-slate-900 cursor-pointer"
              >
                {CATEGORY_LABELS.industrial_design[lang]}
              </button>
            </div>
            <div className="space-y-2.5">
              <div className="font-bold text-slate-900">
                {lang === 'ru' ? 'Контакты' : 'Contacts'}
              </div>
              <div>+7 (846) 278-44-00</div>
              <div>rector@samgtu.ru</div>
              <div>Samara Polytech © 2026</div>
            </div>
          </div>
        </div>
      </footer>

      {/* Lightbox Modal for High-Resolution Board Inspection */}
      {lightboxImg && (
        <div
          onClick={() => setLightboxImg(null)}
          className="fixed inset-0 z-[70] bg-black/85 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative max-w-5xl w-full max-h-[90vh] bg-white rounded-xl overflow-hidden p-2 shadow-2xl"
          >
            <div className="flex items-center justify-between px-4 py-2 border-b border-slate-200 text-slate-900">
              <span className="text-xs font-bold">{titleText}</span>
              <div className="flex items-center gap-2">
                <a
                  href={lightboxImg}
                  download={`${project.id}_media`}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded bg-slate-100 hover:bg-slate-200 text-xs font-semibold"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>{lang === 'ru' ? 'Скачать' : 'Download'}</span>
                </a>
                <button
                  onClick={() => setLightboxImg(null)}
                  className="p-1 rounded hover:bg-slate-100 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            <div className="overflow-auto max-h-[80vh] p-4 bg-slate-50 flex items-center justify-center">
              <img
                src={lightboxImg}
                alt={titleText}
                className="max-w-full max-h-[75vh] object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Post-Send Attachment Viewer Modal */}
      <AttachmentViewerModal
        file={previewAttachment}
        onClose={() => setPreviewAttachment(null)}
        lang={lang}
      />
    </div>
  );
};
