import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  AlignCenter,
  AlignLeft,
  AlignRight,
  Award,
  Eye,
  FileText,
  Image as ImageIcon,
  Layers,
  Layout,
  Palette,
  Plus,
  Save,
  Sparkles,
  Trash2,
  Type,
  Upload,
  User,
  X,
} from 'lucide-react';
import {
  Language,
  PageBgPattern,
  PageBgType,
  PageDecorStyle,
  PortfolioProjectItem,
  ProjectCategory,
  ProjectFontSize,
  ProjectGalleryPhoto,
  ProjectLayoutMode,
  ProjectPageStyle,
  ProjectSectionsData,
  ProjectTextAlign,
  UserProfileData,
} from '../types';
import { CATEGORY_LABELS } from '../i18n/translations';
import {
  BOARD_COSTUME_ARCHITECTURE,
  createBlankProjectSections,
  DEFAULT_PAGE_STYLE,
  IMG_APPAREL_TECHWEAR,
  IMG_DETAIL_ORIGAMI,
  IMG_ENVIRONMENT_PAVILION,
  IMG_GRAPHIC_IDENTITY,
  IMG_INDUSTRIAL_ROVER,
} from '../data/seedProjects';
import {
  buildPageBackgroundStyle,
  getMediaFrameClass,
  isDarkHexColor,
} from '../utils/pageStyleHelpers';

export type EditorTab = 'basics' | 'stages' | 'design' | 'preview';

interface ProjectEditorModalProps {
  isOpen: boolean;
  onClose: () => void;
  lang: Language;
  currentUser: UserProfileData;
  initialProject?: PortfolioProjectItem | null;
  initialTab?: EditorTab;
  onSaveProject: (
    projectData: Omit<
      PortfolioProjectItem,
      | 'id'
      | 'createdAtMs'
      | 'updatedAtMs'
      | 'status'
      | 'moderationComment'
      | 'visibility'
    >,
    existingId?: string
  ) => Promise<void>;
}

const PRESET_THEMES: {
  name: string;
  bg: string;
  bg2: string;
  text: string;
  accent: string;
  bgType: PageBgType;
  bgPattern: PageBgPattern;
  decor: PageDecorStyle;
}[] = [
  {
    name: 'Светлый архитектурный',
    bg: '#FFFFFF',
    bg2: '#E0F2FE',
    text: '#0F172A',
    accent: '#0284C7',
    bgType: 'tinted',
    bgPattern: 'grid',
    decor: 'architectural',
  },
  {
    name: 'Галерейный тёплый',
    bg: '#FAF7F2',
    bg2: '#F1E8DC',
    text: '#1C1917',
    accent: '#B45309',
    bgType: 'gradient',
    bgPattern: 'paper',
    decor: 'gallery_frame',
  },
  {
    name: 'Эко-среда',
    bg: '#F0FDF4',
    bg2: '#DCFCE7',
    text: '#064E3B',
    accent: '#059669',
    bgType: 'gradient',
    bgPattern: 'dots',
    decor: 'gallery_frame',
  },
  {
    name: 'Глубокий Политех',
    bg: '#0B1324',
    bg2: '#172554',
    text: '#F8FAFC',
    accent: '#38BDF8',
    bgType: 'gradient',
    bgPattern: 'grid',
    decor: 'exhibition_board',
  },
  {
    name: 'Журнальный контраст',
    bg: '#FFFFFF',
    bg2: '#F8FAFC',
    text: '#111827',
    accent: '#E61E32',
    bgType: 'solid',
    bgPattern: 'none',
    decor: 'editorial_lines',
  },
  {
    name: 'Графитовый монолит',
    bg: '#18181B',
    bg2: '#27272A',
    text: '#F4F4F5',
    accent: '#00BFFF',
    bgType: 'tinted',
    bgPattern: 'dots',
    decor: 'architectural',
  },
];

function compressImageFile(file: File, maxDim = 820): Promise<string> {
  return new Promise((resolve) => {
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = typeof ev.target?.result === 'string' ? ev.target.result : '';
      if (!dataUrl) return resolve('');
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let w = img.width;
        let h = img.height;
        if (w > maxDim || h > maxDim) {
          if (w > h) {
            h = Math.round((h * maxDim) / w);
            w = maxDim;
          } else {
            w = Math.round((w * maxDim) / h);
            h = maxDim;
          }
        }
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.76));
        } else {
          resolve(dataUrl.slice(0, 220000));
        }
      };
      img.onerror = () => resolve(dataUrl.slice(0, 220000));
      img.src = dataUrl;
    };
    reader.onerror = () => resolve('');
    reader.readAsDataURL(file);
  });
}

export const ProjectEditorModal: React.FC<ProjectEditorModalProps> = ({
  isOpen,
  onClose,
  lang,
  currentUser,
  initialProject,
  initialTab = 'basics',
  onSaveProject,
}) => {
  const isStaff =
    currentUser.role === 'moderator' || currentUser.role === 'admin';

  const parseInitialSections = (proj?: PortfolioProjectItem | null): ProjectSectionsData => {
    if (proj?.sectionsJson) {
      try {
        const parsed = JSON.parse(proj.sectionsJson);
        if (parsed && Array.isArray(parsed.section1Cards)) {
          return {
            ...createBlankProjectSections(),
            ...parsed,
            reviews: Array.isArray(parsed.reviews) ? parsed.reviews : [],
            galleryImages: Array.isArray(parsed.galleryImages) ? parsed.galleryImages : [],
            pageStyle: {
              ...DEFAULT_PAGE_STYLE,
              ...(parsed.pageStyle || {}),
            },
          };
        }
      } catch {
        // fallback below
      }
    }
    return createBlankProjectSections();
  };

  const [activeTab, setActiveTab] = useState<EditorTab>('basics');
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [authorName, setAuthorName] = useState('');
  const [authorGroup, setAuthorGroup] = useState('');
  const [category, setCategory] =
    useState<Exclude<ProjectCategory, 'all'>>('costume_design');
  const [concept, setConcept] = useState('');
  const [inspiration, setInspiration] = useState('');
  const [coverImage, setCoverImage] = useState(BOARD_COSTUME_ARCHITECTURE);

  // Full editable sections (stages, solutions, materials, gallery, reviews, pageStyle)
  const [sections, setSections] = useState<ProjectSectionsData>(() =>
    createBlankProjectSections()
  );

  // Core Visual Styling
  const [bgColor, setBgColor] = useState('#FFFFFF');
  const [textColor, setTextColor] = useState('#111827');
  const [fontSize, setFontSize] = useState<ProjectFontSize>('md');
  const [textAlign, setTextAlign] = useState<ProjectTextAlign>('left');
  const [layoutMode, setLayoutMode] =
    useState<ProjectLayoutMode>('classic_split');
  const [saving, setSaving] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);

  // New expert review fields (for moderators/admins only)
  const [newReviewQuote, setNewReviewQuote] = useState('');
  const [newReviewAuthor, setNewReviewAuthor] = useState(
    currentUser.displayName
  );
  const [newReviewRole, setNewReviewRole] = useState(currentUser.department);

  useEffect(() => {
    if (!isOpen) return;
    setActiveTab(initialTab);
    setValidationError(null);
    const sec = parseInitialSections(initialProject);
    setTitle(initialProject?.title || '');
    setSubtitle(initialProject?.subtitle || '');
    setAuthorName(initialProject?.authorName || currentUser.displayName);
    setAuthorGroup(initialProject?.authorGroup || currentUser.studentGroup);
    setCategory(initialProject?.category || 'costume_design');
    setConcept(initialProject?.concept || '');
    setInspiration(initialProject?.inspiration || '');
    setCoverImage(initialProject?.coverImage || BOARD_COSTUME_ARCHITECTURE);
    setBgColor(initialProject?.bgColor || '#FFFFFF');
    setTextColor(initialProject?.textColor || '#111827');
    setFontSize(initialProject?.fontSize || 'md');
    setTextAlign(initialProject?.textAlign || 'left');
    setLayoutMode(initialProject?.layoutMode || 'classic_split');
    setSections(sec);
    setNewReviewQuote('');
    setNewReviewAuthor(currentUser.displayName);
    setNewReviewRole(currentUser.department);
  }, [isOpen, initialProject, initialTab, currentUser]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const pageStyle: ProjectPageStyle = {
    ...DEFAULT_PAGE_STYLE,
    ...(sections.pageStyle || {}),
  };

  const updatePageStyle = (patch: Partial<ProjectPageStyle>) => {
    setSections((prev) => ({
      ...prev,
      pageStyle: {
        ...DEFAULT_PAGE_STYLE,
        ...(prev.pageStyle || {}),
        ...patch,
      },
    }));
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const compressed = await compressImageFile(file, 900);
    if (compressed) setCoverImage(compressed);
    e.target.value = '';
  };

  const handleMultipleGalleryUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    const uploaded: ProjectGalleryPhoto[] = [];
    for (const f of files.slice(0, 8)) {
      const dataUrl = await compressImageFile(f, 700);
      if (dataUrl) {
        uploaded.push({
          id: `gal_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          url: dataUrl,
          caption: f.name.replace(/\.[^.]+$/, ''),
        });
      }
    }
    setSections((prev) => ({
      ...prev,
      galleryImages: [...(prev.galleryImages || []), ...uploaded],
    }));
    e.target.value = '';
  };

  const handleStagePhotoUpload = async (
    sectionKey: 'section1Cards' | 'section3Cards',
    index: number,
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 640);
    if (!dataUrl) return;
    setSections((prev) => {
      const updated = [...prev[sectionKey]];
      updated[index] = { ...updated[index], image: dataUrl };
      return { ...prev, [sectionKey]: updated };
    });
    e.target.value = '';
  };

  const handleSection2PhotoUpload = async (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const dataUrl = await compressImageFile(file, 700);
    if (dataUrl) {
      setSections((prev) => ({ ...prev, section2Image: dataUrl }));
    }
    e.target.value = '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);
    if (!title.trim()) {
      setValidationError(
        lang === 'ru'
          ? 'Укажите название проекта на вкладке «1. Основное и Фотографии».'
          : 'Please enter a project title in Tab 1 (Basics & Photos).'
      );
      setActiveTab('basics');
      return;
    }
    if (!concept.trim()) {
      setValidationError(
        lang === 'ru'
          ? 'Заполните поле «Концепция проекта» на вкладке «1. Основное и Фотографии».'
          : 'Please describe the project concept in Tab 1 (Basics & Photos).'
      );
      setActiveTab('basics');
      return;
    }
    setSaving(true);
    try {
      await onSaveProject(
        {
          authorId: initialProject?.authorId || currentUser.uid,
          authorName: authorName.trim() || currentUser.displayName,
          authorGroup: authorGroup.trim() || currentUser.studentGroup,
          title: title.trim(),
          subtitle:
            subtitle.trim() ||
            (lang === 'ru' ? 'Проектная работа СамГТУ' : 'SamSTU Student Project'),
          category,
          concept: concept.trim(),
          inspiration:
            inspiration.trim() ||
            (lang === 'ru'
              ? 'Проектные референсы и методическая база СамГТУ.'
              : 'SamSTU design references and methodology.'),
          coverImage,
          sectionsJson: JSON.stringify(sections),
          bgColor,
          textColor,
          fontSize,
          textAlign,
          layoutMode,
        },
        initialProject?.id
      );
      onClose();
    } finally {
      setSaving(false);
    }
  };

  const isDarkPreview = isDarkHexColor(bgColor);
  const previewBgStyle = buildPageBackgroundStyle(bgColor, textColor, pageStyle);
  const frameClass = getMediaFrameClass(pageStyle.decorStyle, isDarkPreview);

  return (
    <div className="fixed inset-0 z-50 bg-black/75 flex items-center justify-center p-2 sm:p-5 overflow-y-auto">
      <div className="bg-white text-slate-900 rounded-2xl max-w-6xl w-full max-h-[94vh] flex flex-col shadow-2xl overflow-hidden">
        {/* Top Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#002F6C] via-[#004A8F] to-[#0284C7] text-white flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-sky-200" />
            <div>
              <h2 className="text-sm sm:text-lg font-extrabold leading-tight">
                {initialProject
                  ? lang === 'ru'
                    ? 'Редактор проекта, этапов работы и оформления страницы'
                    : 'Project, Stages & Page Styling Editor'
                  : lang === 'ru'
                  ? 'Создание нового проекта в портфолио СамГТУ'
                  : 'Create New SamSTU Portfolio Project'}
              </h2>
              <p className="text-[11px] text-sky-100 hidden sm:block">
                {lang === 'ru'
                  ? 'Загружайте несколько фотографий, редактируйте этапы работы, оформляйте страницу и проверяйте результат во вкладке «Предпросмотр».'
                  : 'Upload multiple photos, edit project stages, style the page, and inspect everything in the Preview tab.'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* 4 Clear Prominent Tabs */}
        <div className="px-4 sm:px-6 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
          {(
            [
              {
                id: 'basics',
                icon: FileText,
                labelRu: '1. Основное и Фотографии',
                labelEn: '1. Basics & Photos',
              },
              {
                id: 'stages',
                icon: Layers,
                labelRu: `2. Этапы работы и Материалы (${sections.section1Cards.length})`,
                labelEn: `2. Work Stages & Materials (${sections.section1Cards.length})`,
              },
              {
                id: 'design',
                icon: Palette,
                labelRu: '3. Оформление страницы и Декор',
                labelEn: '3. Page Styling & Decor',
              },
              {
                id: 'preview',
                icon: Eye,
                labelRu: '4. Предпросмотр кейса',
                labelEn: '4. Full Case Preview',
              },
            ] as const
          ).map(({ id, icon: Icon, labelRu, labelEn }) => (
            <button
              key={id}
              type="button"
              onClick={() => setActiveTab(id)}
              className={`inline-flex items-center gap-2 px-4 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === id
                  ? 'border-[#004A8F] text-[#004A8F] bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900 hover:bg-white/60'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{lang === 'ru' ? labelRu : labelEn}</span>
            </button>
          ))}
        </div>

        {/* Main Editor Form */}
        <form
          onSubmit={handleSubmit}
          className="flex-1 overflow-y-auto flex flex-col"
        >
          <div className="p-5 sm:p-6 flex-1 space-y-6">
            {/* TAB 1: BASICS & MULTI-PHOTO GALLERY */}
            {activeTab === 'basics' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-4">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {lang === 'ru' ? 'Название проекта *' : 'Project Title *'}
                      </label>
                      <input
                        type="text"
                        maxLength={180}
                        value={title}
                        onChange={(e) => {
                          setTitle(e.target.value);
                          if (validationError) setValidationError(null);
                        }}
                        placeholder={
                          lang === 'ru'
                            ? 'Например: КП 3.1 – Архитектура в дизайне костюма'
                            : 'e.g., Architectural Costume Design'
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#004A8F]"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {lang === 'ru' ? 'Подзаголовок / Тема' : 'Subtitle / Theme'}
                      </label>
                      <input
                        type="text"
                        maxLength={180}
                        value={subtitle}
                        onChange={(e) => setSubtitle(e.target.value)}
                        placeholder={
                          lang === 'ru'
                            ? 'Краткий девиз или подзаголовок работы'
                            : 'Short project theme'
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#004A8F]"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {lang === 'ru' ? 'ФИО студента' : 'Student Name'}
                      </label>
                      <input
                        type="text"
                        maxLength={110}
                        value={authorName}
                        onChange={(e) => setAuthorName(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {lang === 'ru' ? 'Группа, курс' : 'Group & Year'}
                      </label>
                      <input
                        type="text"
                        maxLength={75}
                        value={authorGroup}
                        onChange={(e) => setAuthorGroup(e.target.value)}
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {lang === 'ru' ? 'Направление факультета' : 'Department Category'}
                      </label>
                      <select
                        value={category}
                        onChange={(e) =>
                          setCategory(
                            e.target.value as Exclude<ProjectCategory, 'all'>
                          )
                        }
                        className="w-full px-3 py-2 rounded-xl border border-slate-300 text-sm bg-white"
                      >
                        {(Object.keys(CATEGORY_LABELS) as ProjectCategory[])
                          .filter((c) => c !== 'all')
                          .map((catKey) => (
                            <option key={catKey} value={catKey}>
                              {CATEGORY_LABELS[catKey][lang]}
                            </option>
                          ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'ru' ? 'Концепция проекта *' : 'Project Concept *'}
                    </label>
                    <textarea
                      rows={3}
                      maxLength={1800}
                      value={concept}
                      onChange={(e) => {
                        setConcept(e.target.value);
                        if (validationError) setValidationError(null);
                      }}
                      placeholder={
                        lang === 'ru'
                          ? 'Опишите главную идею, конструктивное или художественное решение...'
                          : 'Describe the core concept and solution...'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'ru' ? 'Источник вдохновения' : 'Inspiration Source'}
                    </label>
                    <textarea
                      rows={2}
                      maxLength={1800}
                      value={inspiration}
                      onChange={(e) => setInspiration(e.target.value)}
                      placeholder={
                        lang === 'ru'
                          ? 'Архитектурные, природные или инженерные референсы...'
                          : 'Architectural, natural, or engineering references...'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                {/* Right 5 Cols: Cover Board + Multi-Photo Gallery */}
                <div className="lg:col-span-5 space-y-5">
                  {/* Cover Image */}
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                        <ImageIcon className="w-4 h-4 text-[#004A8F]" />
                        {lang === 'ru'
                          ? 'Главный планшет / Обложка'
                          : 'Main Board / Cover Image'}
                      </span>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#004A8F] hover:bg-[#003970] text-white text-xs font-bold cursor-pointer">
                        <Upload className="w-3.5 h-3.5" />
                        <span>{lang === 'ru' ? 'Загрузить фото' : 'Upload'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleCoverUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    <div className="h-44 rounded-lg border border-slate-200 bg-white overflow-hidden flex items-center justify-center">
                      <img
                        src={coverImage}
                        alt="Cover"
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>

                    <div className="flex items-center gap-1.5 overflow-x-auto pb-1">
                      {[
                        { label: 'Костюм', img: BOARD_COSTUME_ARCHITECTURE },
                        { label: 'Вездеход', img: IMG_INDUSTRIAL_ROVER },
                        { label: 'Айдентика', img: IMG_GRAPHIC_IDENTITY },
                        { label: 'Павильон', img: IMG_ENVIRONMENT_PAVILION },
                        { label: 'Одежда', img: IMG_APPAREL_TECHWEAR },
                      ].map((preset, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => setCoverImage(preset.img)}
                          className={`px-2 py-1 rounded border text-[11px] font-semibold whitespace-nowrap cursor-pointer ${
                            coverImage === preset.img
                              ? 'border-[#004A8F] bg-sky-50 text-[#004A8F]'
                              : 'border-slate-200 bg-white text-slate-600'
                          }`}
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Multi-Photo Gallery Uploader */}
                  <div className="p-4 rounded-xl bg-sky-50/60 border border-sky-200 space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="text-xs font-bold text-[#002F6C] block">
                          {lang === 'ru'
                            ? `Галерея дополнительных фотографий (${
                                (sections.galleryImages || []).length
                              })`
                            : `Additional Project Photos (${
                                (sections.galleryImages || []).length
                              })`}
                        </span>
                        <span className="text-[11px] text-slate-500">
                          {lang === 'ru'
                            ? 'Можно выбрать и загрузить сразу несколько снимков'
                            : 'Select and upload multiple photos at once'}
                        </span>
                      </div>
                      <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00BFFF] hover:bg-sky-500 text-white text-xs font-bold cursor-pointer shrink-0">
                        <Plus className="w-3.5 h-3.5" />
                        <span>
                          {lang === 'ru' ? 'Добавить фото' : 'Add Photos'}
                        </span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          onChange={handleMultipleGalleryUpload}
                          className="hidden"
                        />
                      </label>
                    </div>

                    {(sections.galleryImages || []).length === 0 ? (
                      <div className="p-4 rounded-lg border border-dashed border-sky-300 bg-white/70 text-center text-xs text-slate-500">
                        {lang === 'ru'
                          ? 'Дополнительные фотографии еще не добавлены. Нажмите «Добавить фото», чтобы прикрепить эскизы, рендеры или ракурсы проекта.'
                          : 'No extra photos added yet. Click Add Photos to upload sketches or angles.'}
                      </div>
                    ) : (
                      <div className="grid grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                        {(sections.galleryImages || []).map((photo, idx) => (
                          <div
                            key={photo.id}
                            className="p-2 rounded-lg bg-white border border-slate-200 space-y-1.5 relative"
                          >
                            <img
                              src={photo.url}
                              alt={photo.caption}
                              className="w-full h-24 object-cover rounded"
                            />
                            <input
                              type="text"
                              value={photo.caption}
                              onChange={(e) => {
                                const val = e.target.value;
                                setSections((prev) => {
                                  const list = [...(prev.galleryImages || [])];
                                  list[idx] = { ...list[idx], caption: val };
                                  return { ...prev, galleryImages: list };
                                });
                              }}
                              placeholder={lang === 'ru' ? 'Подпись к фото...' : 'Caption...'}
                              className="w-full px-2 py-1 text-[11px] rounded border border-slate-200"
                            />
                            <button
                              type="button"
                              onClick={() => {
                                setSections((prev) => ({
                                  ...prev,
                                  galleryImages: (prev.galleryImages || []).filter(
                                    (g) => g.id !== photo.id
                                  ),
                                }));
                              }}
                              className="absolute top-3 right-3 p-1 rounded-full bg-rose-600 text-white hover:bg-rose-700 cursor-pointer shadow"
                              title={lang === 'ru' ? 'Удалить фото' : 'Remove photo'}
                            >
                              <X className="w-3 h-3" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 2: EDITABLE WORK STAGES, SOLUTIONS, MATERIALS & (STAFF-ONLY) REVIEWS */}
            {activeTab === 'stages' && (
              <div className="space-y-8">
                {/* Section 1: Work Stages */}
                <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex-1 min-w-[240px]">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#004A8F] mb-1">
                        {lang === 'ru'
                          ? 'Заголовок блока этапов работы'
                          : 'Work Stages Section Title'}
                      </label>
                      <input
                        type="text"
                        value={sections.section1Heading}
                        onChange={(e) =>
                          setSections((prev) => ({
                            ...prev,
                            section1Heading: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-bold"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSections((prev) => ({
                          ...prev,
                          section1Cards: [
                            ...prev.section1Cards,
                            {
                              subheading: `Этап ${prev.section1Cards.length + 1}. Новая стадия работы`,
                              body: 'Описание проделанной работы на данном этапе.',
                              image: IMG_DETAIL_ORIGAMI,
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#004A8F] hover:bg-[#003970] text-white text-xs font-bold cursor-pointer self-end"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{lang === 'ru' ? 'Добавить этап' : 'Add Stage'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {sections.section1Cards.map((card, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5 flex flex-col justify-between"
                      >
                        <div className="space-y-2.5">
                          <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                            <span>
                              {lang === 'ru' ? `Этап №${idx + 1}` : `Stage #${idx + 1}`}
                            </span>
                            {sections.section1Cards.length > 1 && (
                              <button
                                type="button"
                                onClick={() =>
                                  setSections((prev) => ({
                                    ...prev,
                                    section1Cards: prev.section1Cards.filter(
                                      (_, i) => i !== idx
                                    ),
                                  }))
                                }
                                className="text-rose-600 hover:underline flex items-center gap-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                                <span>{lang === 'ru' ? 'Удалить' : 'Delete'}</span>
                              </button>
                            )}
                          </div>

                          <div className="relative h-32 rounded-lg overflow-hidden border border-slate-200 bg-slate-100">
                            <img
                              src={card.image}
                              alt={card.subheading}
                              className="w-full h-full object-cover"
                            />
                            <label className="absolute bottom-2 right-2 px-2.5 py-1 rounded bg-black/75 hover:bg-black text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1">
                              <Upload className="w-3 h-3" />
                              <span>
                                {lang === 'ru' ? 'Сменить фото' : 'Change Photo'}
                              </span>
                              <input
                                type="file"
                                accept="image/*"
                                onChange={(e) =>
                                  handleStagePhotoUpload('section1Cards', idx, e)
                                }
                                className="hidden"
                              />
                            </label>
                          </div>

                          <input
                            type="text"
                            value={card.subheading}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSections((prev) => {
                                const list = [...prev.section1Cards];
                                list[idx] = { ...list[idx], subheading: val };
                                return { ...prev, section1Cards: list };
                              });
                            }}
                            placeholder={lang === 'ru' ? 'Название этапа' : 'Stage title'}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                          />

                          <textarea
                            rows={3}
                            value={card.body}
                            onChange={(e) => {
                              const val = e.target.value;
                              setSections((prev) => {
                                const list = [...prev.section1Cards];
                                list[idx] = { ...list[idx], body: val };
                                return { ...prev, section1Cards: list };
                              });
                            }}
                            placeholder={lang === 'ru' ? 'Текст этапа...' : 'Stage description...'}
                            className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                          />
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Section 2: Key Technological / Design Solutions */}
                <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4">
                  <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
                    <div className="lg:col-span-7 space-y-3">
                      <div className="flex items-center justify-between gap-2">
                        <label className="text-[11px] font-bold uppercase tracking-wider text-[#004A8F]">
                          {lang === 'ru'
                            ? 'Блок конструкторско-технологических решений'
                            : 'Key Solutions & Engineering Block'}
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setSections((prev) => ({
                              ...prev,
                              section2Takeaways: [
                                ...prev.section2Takeaways,
                                {
                                  subheading: 'Новое решение',
                                  body: 'Краткое описание ключевого преимущества.',
                                },
                              ],
                            }))
                          }
                          className="text-xs font-bold text-[#004A8F] hover:underline cursor-pointer"
                        >
                          + {lang === 'ru' ? 'Добавить пункт' : 'Add Item'}
                        </button>
                      </div>

                      <input
                        type="text"
                        value={sections.section2Heading}
                        onChange={(e) =>
                          setSections((prev) => ({
                            ...prev,
                            section2Heading: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-bold"
                      />

                      <div className="space-y-2.5">
                        {sections.section2Takeaways.map((item, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-white border border-slate-200 space-y-2"
                          >
                            <div className="flex items-center gap-2">
                              <input
                                type="text"
                                value={item.subheading}
                                onChange={(e) => {
                                  const val = e.target.value;
                                  setSections((prev) => {
                                    const list = [...prev.section2Takeaways];
                                    list[idx] = { ...list[idx], subheading: val };
                                    return { ...prev, section2Takeaways: list };
                                  });
                                }}
                                className="flex-1 px-2.5 py-1.5 rounded border border-slate-300 text-xs font-bold"
                              />
                              {sections.section2Takeaways.length > 1 && (
                                <button
                                  type="button"
                                  onClick={() =>
                                    setSections((prev) => ({
                                      ...prev,
                                      section2Takeaways:
                                        prev.section2Takeaways.filter(
                                          (_, i) => i !== idx
                                        ),
                                    }))
                                  }
                                  className="p-1.5 text-rose-600 hover:bg-rose-50 rounded cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              )}
                            </div>
                            <textarea
                              rows={2}
                              value={item.body}
                              onChange={(e) => {
                                const val = e.target.value;
                                setSections((prev) => {
                                  const list = [...prev.section2Takeaways];
                                  list[idx] = { ...list[idx], body: val };
                                  return { ...prev, section2Takeaways: list };
                                });
                              }}
                              className="w-full px-2.5 py-1.5 rounded border border-slate-300 text-xs"
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="lg:col-span-5 space-y-2">
                      <span className="block text-xs font-bold text-slate-700">
                        {lang === 'ru'
                          ? 'Иллюстрация блока решений'
                          : 'Solutions Section Image'}
                      </span>
                      <div className="relative h-56 rounded-xl overflow-hidden border border-slate-200 bg-white">
                        <img
                          src={sections.section2Image}
                          alt="Solutions"
                          className="w-full h-full object-cover"
                        />
                        <label className="absolute bottom-3 right-3 px-3 py-1.5 rounded-lg bg-black/75 hover:bg-black text-white text-xs font-bold cursor-pointer inline-flex items-center gap-1.5">
                          <Upload className="w-3.5 h-3.5" />
                          <span>
                            {lang === 'ru' ? 'Заменить фото' : 'Replace Photo'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleSection2PhotoUpload}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 3: Materials & Implementation Details */}
                <div className="p-5 rounded-2xl border border-slate-200 bg-slate-50/70 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex-1 min-w-[240px]">
                      <label className="block text-[11px] font-bold uppercase tracking-wider text-[#004A8F] mb-1">
                        {lang === 'ru'
                          ? 'Блок материалов и деталей реализации'
                          : 'Materials & Details Section Title'}
                      </label>
                      <input
                        type="text"
                        value={sections.section3Heading}
                        onChange={(e) =>
                          setSections((prev) => ({
                            ...prev,
                            section3Heading: e.target.value,
                          }))
                        }
                        className="w-full px-3 py-2 rounded-lg border border-slate-300 bg-white text-sm font-bold"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() =>
                        setSections((prev) => ({
                          ...prev,
                          section3Cards: [
                            ...prev.section3Cards,
                            {
                              subheading: 'Новый материал / узел',
                              body: 'Описание текстуры или инженерной детали.',
                              image: IMG_DETAIL_ORIGAMI,
                            },
                          ],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-[#004A8F] hover:bg-[#003970] text-white text-xs font-bold cursor-pointer self-end"
                    >
                      <Plus className="w-4 h-4" />
                      <span>{lang === 'ru' ? 'Добавить карточку' : 'Add Card'}</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {sections.section3Cards.map((card, idx) => (
                      <div
                        key={idx}
                        className="p-3.5 rounded-xl bg-white border border-slate-200 space-y-2.5"
                      >
                        <div className="flex items-center justify-between text-xs font-bold text-slate-500">
                          <span>
                            {lang === 'ru' ? `Карточка #${idx + 1}` : `Card #${idx + 1}`}
                          </span>
                          {sections.section3Cards.length > 1 && (
                            <button
                              type="button"
                              onClick={() =>
                                setSections((prev) => ({
                                  ...prev,
                                  section3Cards: prev.section3Cards.filter(
                                    (_, i) => i !== idx
                                  ),
                                }))
                              }
                              className="text-rose-600 hover:underline cursor-pointer"
                            >
                              {lang === 'ru' ? 'Удалить' : 'Delete'}
                            </button>
                          )}
                        </div>
                        <div className="relative h-32 rounded-lg overflow-hidden border border-slate-200">
                          <img
                            src={card.image}
                            alt={card.subheading}
                            className="w-full h-full object-cover"
                          />
                          <label className="absolute bottom-2 right-2 px-2.5 py-1 rounded bg-black/75 hover:bg-black text-white text-[11px] font-bold cursor-pointer inline-flex items-center gap-1">
                            <Upload className="w-3 h-3" />
                            <span>{lang === 'ru' ? 'Сменить фото' : 'Change Photo'}</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) =>
                                handleStagePhotoUpload('section3Cards', idx, e)
                              }
                              className="hidden"
                            />
                          </label>
                        </div>
                        <input
                          type="text"
                          value={card.subheading}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSections((prev) => {
                              const list = [...prev.section3Cards];
                              list[idx] = { ...list[idx], subheading: val };
                              return { ...prev, section3Cards: list };
                            });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold"
                        />
                        <textarea
                          rows={2}
                          value={card.body}
                          onChange={(e) => {
                            const val = e.target.value;
                            setSections((prev) => {
                              const list = [...prev.section3Cards];
                              list[idx] = { ...list[idx], body: val };
                              return { ...prev, section3Cards: list };
                            });
                          }}
                          className="w-full px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Staff-Only Jury Reviews Editor (Moderators & Admins) */}
                {isStaff ? (
                  <div className="p-5 rounded-2xl border border-sky-200 bg-sky-50/50 space-y-4">
                    <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#004A8F]">
                      <Award className="w-4 h-4" />
                      <span>
                        {lang === 'ru'
                          ? `Официальные рецензии комиссии СамГТУ (доступно только Модератору / Админу) — ${sections.reviews.length}`
                          : `Official SamSTU Jury Reviews (Moderator/Admin Only) — ${sections.reviews.length}`}
                      </span>
                    </div>

                    {sections.reviews.length > 0 && (
                      <div className="space-y-2">
                        {sections.reviews.map((rev, idx) => (
                          <div
                            key={idx}
                            className="p-3 rounded-xl bg-white border border-slate-200 flex items-start justify-between gap-3 text-xs"
                          >
                            <div>
                              <div className="font-bold text-slate-900">
                                {rev.authorName} ·{' '}
                                <span className="font-normal text-slate-500">
                                  {rev.authorRole}
                                </span>
                              </div>
                              <p className="text-slate-700 mt-1">{rev.quote}</p>
                            </div>
                            <button
                              type="button"
                              onClick={() =>
                                setSections((prev) => ({
                                  ...prev,
                                  reviews: prev.reviews.filter(
                                    (_, i) => i !== idx
                                  ),
                                }))
                              }
                              className="text-rose-600 hover:bg-rose-50 p-1.5 rounded cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-sky-200">
                      <input
                        type="text"
                        value={newReviewAuthor}
                        onChange={(e) => setNewReviewAuthor(e.target.value)}
                        placeholder="ФИО эксперта комиссии"
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                      />
                      <input
                        type="text"
                        value={newReviewRole}
                        onChange={(e) => setNewReviewRole(e.target.value)}
                        placeholder="Должность / Кафедра"
                        className="px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                      />
                      <textarea
                        rows={2}
                        value={newReviewQuote}
                        onChange={(e) => setNewReviewQuote(e.target.value)}
                        placeholder="Текст официальной рецензии эксперта по данному проекту..."
                        className="sm:col-span-2 px-3 py-2 rounded-lg border border-slate-300 bg-white text-xs"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (!newReviewQuote.trim()) return;
                          const initials = newReviewAuthor
                            .split(' ')
                            .map((w) => w[0])
                            .join('')
                            .slice(0, 2)
                            .toUpperCase();
                          setSections((prev) => ({
                            ...prev,
                            reviews: [
                              ...prev.reviews,
                              {
                                quote: newReviewQuote.trim(),
                                authorName:
                                  newReviewAuthor.trim() ||
                                  currentUser.displayName,
                                authorRole:
                                  newReviewRole.trim() ||
                                  'Эксперт комиссии СамГТУ',
                                avatar: initials || 'ЭК',
                                dateStr: new Date().toLocaleDateString('ru-RU'),
                              },
                            ],
                          }));
                          setNewReviewQuote('');
                        }}
                        className="sm:col-span-2 py-2 rounded-lg bg-[#004A8F] hover:bg-[#003970] text-white text-xs font-bold cursor-pointer"
                      >
                        + {lang === 'ru' ? 'Добавить рецензию комиссии' : 'Add Official Jury Review'}
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-600 flex items-center gap-2.5">
                    <Award className="w-4 h-4 text-[#004A8F] shrink-0" />
                    <span>
                      {lang === 'ru'
                        ? 'Блок «Рецензии комиссии и экспертов СамГТУ» заполняется исключительно преподавателями и модераторами после проверки вашей работы — автоматически чужие рецензии не добавляются.'
                        : 'Official SamSTU Jury Reviews are added exclusively by faculty moderators after inspecting your work.'}
                    </span>
                  </div>
                )}
              </div>
            )}

            {/* TAB 3: FULL PAGE STYLING, SHADES, PATTERNS & DECORATIVE INSERTS */}
            {activeTab === 'design' && (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-7 space-y-6">
                  {/* Curated Presets */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      {lang === 'ru'
                        ? 'Готовые стили оформления всей страницы проекта'
                        : 'Curated Full-Page Case Themes'}
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                      {PRESET_THEMES.map((theme, i) => (
                        <button
                          key={i}
                          type="button"
                          onClick={() => {
                            setBgColor(theme.bg);
                            setTextColor(theme.text);
                            updatePageStyle({
                              accentColor: theme.accent,
                              bgSecondaryColor: theme.bg2,
                              bgType: theme.bgType,
                              bgPattern: theme.bgPattern,
                              decorStyle: theme.decor,
                            });
                          }}
                          className="p-3 rounded-xl border border-slate-200 hover:border-[#004A8F] bg-white text-left space-y-1.5 cursor-pointer transition-all"
                        >
                          <div className="flex items-center gap-1.5">
                            <span
                              className="w-5 h-5 rounded-full border border-slate-300"
                              style={{ backgroundColor: theme.bg }}
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-slate-300"
                              style={{ backgroundColor: theme.bg2 }}
                            />
                            <span
                              className="w-5 h-5 rounded-full border border-slate-300"
                              style={{ backgroundColor: theme.accent }}
                            />
                          </div>
                          <div className="text-xs font-bold text-slate-900">
                            {theme.name}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Colors: Primary Bg, Secondary Shade, Text Color, Accent Color */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-4 rounded-xl bg-slate-50 border border-slate-200">
                    <div>
                      <span className="block text-[11px] font-bold text-slate-600 mb-1">
                        {lang === 'ru' ? 'Основной фон' : 'Base Background'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={bgColor}
                          onChange={(e) => setBgColor(e.target.value)}
                          className="w-full px-1.5 py-1 text-[11px] rounded border border-slate-300 bg-white font-mono-num"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-[11px] font-bold text-slate-600 mb-1">
                        {lang === 'ru' ? 'Оттенок фона' : 'Shade / Tint'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={pageStyle.bgSecondaryColor}
                          onChange={(e) =>
                            updatePageStyle({
                              bgSecondaryColor: e.target.value,
                            })
                          }
                          className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={pageStyle.bgSecondaryColor}
                          onChange={(e) =>
                            updatePageStyle({
                              bgSecondaryColor: e.target.value,
                            })
                          }
                          className="w-full px-1.5 py-1 text-[11px] rounded border border-slate-300 bg-white font-mono-num"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-[11px] font-bold text-slate-600 mb-1">
                        {lang === 'ru' ? 'Цвет текста' : 'Text Color'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={textColor}
                          onChange={(e) => setTextColor(e.target.value)}
                          className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={textColor}
                          onChange={(e) => setTextColor(e.target.value)}
                          className="w-full px-1.5 py-1 text-[11px] rounded border border-slate-300 bg-white font-mono-num"
                        />
                      </div>
                    </div>

                    <div>
                      <span className="block text-[11px] font-bold text-slate-600 mb-1">
                        {lang === 'ru' ? 'Цвет акцентов' : 'Accent Color'}
                      </span>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="color"
                          value={pageStyle.accentColor}
                          onChange={(e) =>
                            updatePageStyle({ accentColor: e.target.value })
                          }
                          className="w-8 h-8 rounded border border-slate-300 cursor-pointer"
                        />
                        <input
                          type="text"
                          value={pageStyle.accentColor}
                          onChange={(e) =>
                            updatePageStyle({ accentColor: e.target.value })
                          }
                          className="w-full px-1.5 py-1 text-[11px] rounded border border-slate-300 bg-white font-mono-num"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Background Shade Type & Pattern */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {lang === 'ru' ? 'Режим заливки фона' : 'Background Fill Mode'}
                      </label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {(
                          [
                            { id: 'solid', label: lang === 'ru' ? 'Сплошной' : 'Solid' },
                            { id: 'gradient', label: lang === 'ru' ? 'Градиент' : 'Gradient' },
                            { id: 'tinted', label: lang === 'ru' ? 'Оттеночный' : 'Tinted' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() => updatePageStyle({ bgType: opt.id })}
                            className={`py-2 px-2 rounded-lg border text-xs font-bold cursor-pointer ${
                              pageStyle.bgType === opt.id
                                ? 'border-[#004A8F] bg-[#004A8F] text-white'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {lang === 'ru' ? 'Фоновая текстура / паттерн' : 'Background Texture'}
                      </label>
                      <div className="grid grid-cols-2 gap-1.5">
                        {(
                          [
                            { id: 'none', label: lang === 'ru' ? 'Чистый фон' : 'Clean' },
                            { id: 'grid', label: lang === 'ru' ? 'Чертежная сетка' : 'Blueprint Grid' },
                            { id: 'dots', label: lang === 'ru' ? 'Точечная сетка' : 'Dot Matrix' },
                            { id: 'paper', label: lang === 'ru' ? 'Штрих бумаги' : 'Paper Grain' },
                          ] as const
                        ).map((opt) => (
                          <button
                            key={opt.id}
                            type="button"
                            onClick={() =>
                              updatePageStyle({ bgPattern: opt.id })
                            }
                            className={`py-1.5 px-2 rounded-lg border text-xs font-bold cursor-pointer ${
                              pageStyle.bgPattern === opt.id
                                ? 'border-[#004A8F] bg-sky-50 text-[#004A8F]'
                                : 'border-slate-200 bg-white text-slate-700'
                            }`}
                          >
                            {opt.label}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Decorative Inserts Around Works */}
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-2">
                      {lang === 'ru'
                        ? 'Декоративные вставки и обрамление работ на странице'
                        : 'Decorative Inserts & Artwork Framing'}
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {(
                        [
                          {
                            id: 'minimal',
                            label: lang === 'ru' ? 'Чистый минимализм' : 'Minimalist',
                          },
                          {
                            id: 'architectural',
                            label:
                              lang === 'ru'
                                ? 'Архитектурные уголки и рамки'
                                : 'Architectural Corners',
                          },
                          {
                            id: 'gallery_frame',
                            label:
                              lang === 'ru'
                                ? 'Галерейное паспарту'
                                : 'Gallery Passe-Partout',
                          },
                          {
                            id: 'editorial_lines',
                            label:
                              lang === 'ru'
                                ? 'Журнальные разделители'
                                : 'Editorial Lines',
                          },
                          {
                            id: 'exhibition_board',
                            label:
                              lang === 'ru'
                                ? 'Выставочный планшет'
                                : 'Exhibition Board',
                          },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            updatePageStyle({ decorStyle: opt.id })
                          }
                          className={`p-2.5 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                            pageStyle.decorStyle === opt.id
                              ? 'border-[#004A8F] bg-sky-50 text-[#004A8F]'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Right 5 Cols: Typography, Layout & Quick Jump to Preview */}
                <div className="lg:col-span-5 space-y-5 bg-slate-50 p-5 rounded-2xl border border-slate-200">
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                        <Type className="w-3.5 h-3.5" />
                        <span>{lang === 'ru' ? 'Размер шрифта' : 'Font Size'}</span>
                      </label>
                      <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-lg border border-slate-200">
                        {(['sm', 'md', 'lg'] as ProjectFontSize[]).map((sz) => (
                          <button
                            key={sz}
                            type="button"
                            onClick={() => setFontSize(sz)}
                            className={`py-1.5 rounded text-xs font-bold cursor-pointer ${
                              fontSize === sz
                                ? 'bg-[#004A8F] text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            {sz === 'sm' ? 'S' : sz === 'md' ? 'M' : 'L'}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1.5">
                        {lang === 'ru' ? 'Выравнивание' : 'Alignment'}
                      </label>
                      <div className="grid grid-cols-3 gap-1 bg-white p-1 rounded-lg border border-slate-200">
                        {(
                          [
                            { id: 'left', icon: AlignLeft },
                            { id: 'center', icon: AlignCenter },
                            { id: 'right', icon: AlignRight },
                          ] as const
                        ).map(({ id, icon: Icon }) => (
                          <button
                            key={id}
                            type="button"
                            onClick={() => setTextAlign(id)}
                            className={`py-1.5 rounded flex items-center justify-center cursor-pointer ${
                              textAlign === id
                                ? 'bg-[#004A8F] text-white'
                                : 'text-slate-600 hover:bg-slate-100'
                            }`}
                          >
                            <Icon className="w-4 h-4" />
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1.5 flex items-center gap-1">
                      <Layout className="w-3.5 h-3.5" />
                      <span>
                        {lang === 'ru'
                          ? 'Композиция фотографий и текста'
                          : 'Photo & Text Layout'}
                      </span>
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        {
                          id: 'classic_split',
                          label:
                            lang === 'ru'
                              ? 'Планшет слева + Текст справа'
                              : 'Board Left + Text Right',
                        },
                        {
                          id: 'reverse_split',
                          label:
                            lang === 'ru'
                              ? 'Текст слева + Планшет справа'
                              : 'Text Left + Board Right',
                        },
                        {
                          id: 'hero_top',
                          label:
                            lang === 'ru'
                              ? 'Широкий планшет сверху'
                              : 'Top Banner Layout',
                        },
                        {
                          id: 'editorial_grid',
                          label:
                            lang === 'ru'
                              ? 'Журнальная сетка'
                              : 'Editorial Grid',
                        },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() =>
                            setLayoutMode(opt.id as ProjectLayoutMode)
                          }
                          className={`p-2.5 rounded-xl border text-xs font-bold text-left cursor-pointer ${
                            layoutMode === opt.id
                              ? 'border-[#004A8F] bg-sky-50 text-[#004A8F]'
                              : 'border-slate-200 bg-white text-slate-700'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => setActiveTab('preview')}
                    className="w-full py-3 rounded-xl bg-[#002F6C] hover:bg-[#004A8F] text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer transition-colors"
                  >
                    <Eye className="w-4 h-4 text-[#00BFFF]" />
                    <span>
                      {lang === 'ru'
                        ? 'Открыть полноэкранную вкладку «Предпросмотр» →'
                        : 'Open Full Case Preview Tab →'}
                    </span>
                  </button>
                </div>
              </div>
            )}

            {/* TAB 4: FULL LIVE CASE PREVIEW TAB */}
            {activeTab === 'preview' && (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 bg-sky-50 border border-sky-200 px-4 py-3 rounded-xl text-xs">
                  <span className="font-bold text-[#002F6C]">
                    {lang === 'ru'
                      ? 'Живой предпросмотр итоговой страницы проекта с вашим оформлением, декором, фотографиями и этапами работы:'
                      : 'Live full-page preview with your styling, decorations, gallery, and stages:'}
                  </span>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setActiveTab('stages')}
                      className="px-3 py-1.5 rounded-lg bg-white border border-slate-300 text-slate-700 font-bold hover:bg-slate-50 cursor-pointer"
                    >
                      {lang === 'ru' ? 'Править этапы' : 'Edit Stages'}
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveTab('design')}
                      className="px-3 py-1.5 rounded-lg bg-[#004A8F] text-white font-bold hover:bg-[#003970] cursor-pointer"
                    >
                      {lang === 'ru' ? 'Изменить стиль' : 'Change Style'}
                    </button>
                  </div>
                </div>

                {/* Live Styled Page Simulation */}
                <div
                  className={`rounded-2xl border border-slate-300 p-6 sm:p-8 shadow-inner transition-all ${
                    fontSize === 'sm'
                      ? 'text-sm'
                      : fontSize === 'lg'
                      ? 'text-lg'
                      : 'text-base'
                  } ${
                    textAlign === 'center'
                      ? 'text-center'
                      : textAlign === 'right'
                      ? 'text-right'
                      : 'text-left'
                  }`}
                  style={previewBgStyle}
                >
                  {/* Decorative top accent stripe */}
                  {pageStyle.decorStyle !== 'minimal' && (
                    <div
                      className="h-1.5 w-24 mb-6 rounded-full"
                      style={{
                        backgroundColor: pageStyle.accentColor,
                        marginLeft:
                          textAlign === 'center'
                            ? 'auto'
                            : textAlign === 'right'
                            ? 'auto'
                            : '0',
                        marginRight: textAlign === 'center' ? 'auto' : '0',
                      }}
                    />
                  )}

                  {/* Hero Split / Banner Preview */}
                  <div
                    className={`grid grid-cols-1 ${
                      layoutMode === 'hero_top' ? '' : 'lg:grid-cols-12'
                    } gap-6 items-start mb-10`}
                  >
                    <div
                      className={`${
                        layoutMode === 'hero_top'
                          ? ''
                          : layoutMode === 'reverse_split'
                          ? 'lg:col-span-7 lg:order-2'
                          : 'lg:col-span-7 lg:order-1'
                      }`}
                    >
                      <div
                        className={frameClass}
                        style={{
                          borderColor:
                            pageStyle.decorStyle === 'architectural'
                              ? pageStyle.accentColor
                              : undefined,
                        }}
                      >
                        <img
                          src={coverImage}
                          alt={title}
                          className="w-full max-h-[380px] object-contain mx-auto rounded"
                        />
                      </div>
                    </div>

                    <div
                      className={`${
                        layoutMode === 'hero_top'
                          ? ''
                          : layoutMode === 'reverse_split'
                          ? 'lg:col-span-5 lg:order-1'
                          : 'lg:col-span-5 lg:order-2'
                      } space-y-4`}
                    >
                      <div className="flex items-center gap-3 text-left">
                        <div className="w-12 h-12 rounded-full bg-slate-300 text-slate-700 flex items-center justify-center shrink-0 overflow-hidden">
                          {currentUser.avatarUrl ? (
                            <img
                              src={currentUser.avatarUrl}
                              alt={authorName}
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <User className="w-6 h-6" />
                          )}
                        </div>
                        <div>
                          <div className="font-bold text-base">
                            {authorName || currentUser.displayName}
                          </div>
                          <div className="text-xs opacity-75">
                            {authorGroup || currentUser.studentGroup}
                          </div>
                        </div>
                      </div>

                      <div>
                        <div
                          className="text-xs font-extrabold uppercase tracking-wider mb-1"
                          style={{ color: pageStyle.accentColor }}
                        >
                          {subtitle || 'Подзаголовок проекта'}
                        </div>
                        <h3 className="text-2xl font-extrabold leading-tight">
                          {title || 'Название вашего проекта'}
                        </h3>
                      </div>

                      <div className="space-y-3 pt-1">
                        <div>
                          <div className="font-bold text-sm">Концепция:</div>
                          <p className="opacity-85 text-sm">
                            {concept || 'Текст концепции появится здесь.'}
                          </p>
                        </div>
                        <div>
                          <div className="font-bold text-sm">Вдохновение:</div>
                          <p className="opacity-85 text-sm">
                            {inspiration || 'Источники вдохновения.'}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Gallery Photos Preview */}
                  {(sections.galleryImages || []).length > 0 && (
                    <div className="mb-10">
                      <h4
                        className="text-lg font-extrabold mb-3"
                        style={{ color: pageStyle.accentColor }}
                      >
                        {lang === 'ru' ? 'Галерея фотографий проекта' : 'Project Gallery'}
                      </h4>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {(sections.galleryImages || []).map((g) => (
                          <div key={g.id} className={frameClass}>
                            <img
                              src={g.url}
                              alt={g.caption}
                              className="w-full h-28 object-cover rounded"
                            />
                            {g.caption && (
                              <div className="text-[11px] opacity-75 mt-1.5 truncate">
                                {g.caption}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Work Stages Preview */}
                  <div className="mb-10">
                    <h4
                      className="text-xl font-extrabold mb-4"
                      style={{ color: pageStyle.accentColor }}
                    >
                      {sections.section1Heading}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                      {sections.section1Cards.map((st, idx) => (
                        <div key={idx} className="space-y-2">
                          <div
                            className={frameClass}
                            style={{
                              borderColor:
                                pageStyle.decorStyle === 'architectural'
                                  ? pageStyle.accentColor
                                  : undefined,
                            }}
                          >
                            <img
                              src={st.image}
                              alt={st.subheading}
                              className="w-full h-36 object-cover rounded"
                            />
                          </div>
                          <div className="font-bold text-sm">{st.subheading}</div>
                          <p className="text-xs opacity-80">{st.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Section 2: Solutions Preview */}
                  <div className="mb-10 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                    <div className="md:col-span-6 space-y-3">
                      <h4
                        className="text-xl font-extrabold"
                        style={{ color: pageStyle.accentColor }}
                      >
                        {sections.section2Heading}
                      </h4>
                      {sections.section2Takeaways.map((tk, idx) => (
                        <div key={idx} className="space-y-0.5">
                          <div className="font-bold text-sm">{tk.subheading}</div>
                          <p className="text-xs opacity-80">{tk.body}</p>
                        </div>
                      ))}
                    </div>
                    <div className="md:col-span-6">
                      <div className={frameClass}>
                        <img
                          src={sections.section2Image}
                          alt={sections.section2Heading}
                          className="w-full h-52 object-cover rounded"
                        />
                      </div>
                    </div>
                  </div>

                  {/* Section 3: Materials Preview */}
                  <div>
                    <h4
                      className="text-xl font-extrabold mb-4"
                      style={{ color: pageStyle.accentColor }}
                    >
                      {sections.section3Heading}
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {sections.section3Cards.map((mat, idx) => (
                        <div key={idx} className="space-y-2">
                          <div className={frameClass}>
                            <img
                              src={mat.image}
                              alt={mat.subheading}
                              className="w-full h-36 object-cover rounded"
                            />
                          </div>
                          <div className="font-bold text-sm">{mat.subheading}</div>
                          <p className="text-xs opacity-80">{mat.body}</p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Inline Cross-Tab Validation Alert */}
          {validationError && (
            <div className="px-6 py-2.5 bg-rose-50 border-t border-rose-200 text-rose-700 text-xs font-bold flex items-center gap-2 shrink-0">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{validationError}</span>
            </div>
          )}

          {/* Sticky Bottom Action Bar */}
          <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0">
            <div className="text-xs text-slate-500">
              {initialProject
                ? lang === 'ru'
                  ? 'Изменения в этапах, фото и оформлении сохранятся сразу.'
                  : 'Changes to stages, photos, and styling will be saved.'
                : lang === 'ru'
                ? 'После отправки проект поступит модератору на проверку (рецензии комиссии появятся только после оценки эксперта).'
                : 'After submission, the project enters moderation (jury reviews remain empty until evaluated).'}
            </div>
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2.5 rounded-xl border border-slate-300 text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                {lang === 'ru' ? 'Отмена' : 'Cancel'}
              </button>
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#E61E32] hover:bg-rose-700 text-white text-xs sm:text-sm font-extrabold shadow-xs cursor-pointer disabled:opacity-50"
              >
                <Save className="w-4 h-4" />
                <span>
                  {saving
                    ? lang === 'ru'
                      ? 'Сохранение...'
                      : 'Saving...'
                    : initialProject
                    ? lang === 'ru'
                      ? 'Сохранить изменения проекта'
                      : 'Save Project Changes'
                    : lang === 'ru'
                    ? 'Опубликовать / Отправить на модерацию'
                    : 'Submit Project'}
                </span>
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
};
