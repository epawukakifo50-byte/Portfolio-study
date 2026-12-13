import React, { useEffect, useRef, useState } from 'react';
import {
  Bell,
  Bookmark,
  Camera,
  CheckCircle2,
  Edit3,
  ExternalLink,
  Eye,
  FileText,
  FolderKanban,
  Lock,
  MessageSquare,
  Paperclip,
  Plus,
  Search,
  Send,
  Shield,
  ShieldAlert,
  Smartphone,
  Trash2,
  User,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import {
  FeedbackMessageItem,
  Language,
  PortfolioProjectItem,
  UserNotificationItem,
  UserProfileData,
  UserRole,
} from '../types';
import { CATEGORY_LABELS } from '../i18n/translations';
import { AttachmentViewerModal } from './AttachmentViewerModal';

export type CabinetTab =
  | 'notifications'
  | 'profile'
  | 'publications'
  | 'messages'
  | 'favorites'
  | 'moderation'
  | 'admin';

interface UserCabinetModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialTab?: CabinetTab;
  lang: Language;
  currentUser: UserProfileData;
  onUpdateProfile: (updates: Partial<UserProfileData>) => Promise<void>;
  onRequestRoleSwitch: (role: UserRole) => void;
  projects: PortfolioProjectItem[];
  favoriteIds: string[];
  onToggleFavorite: (id: string) => void;
  onOpenProject: (project: PortfolioProjectItem, fromTab?: CabinetTab) => void;
  onCreateNewProject: (fromTab?: CabinetTab) => void;
  onEditProject: (project: PortfolioProjectItem, fromTab?: CabinetTab) => void;
  onDeleteProject: (projectId: string) => void;
  onModerateProject: (
    projectId: string,
    status: 'approved' | 'rejected',
    comment: string
  ) => Promise<void>;
  messages: FeedbackMessageItem[];
  onReplyMessage: (
    messageId: string,
    replyText: string,
    attachment?: { name: string; data: string }
  ) => Promise<void>;
  onMarkMessageRead: (messageId: string) => Promise<void>;
  notifications: UserNotificationItem[];
  onMarkNotificationsRead: () => Promise<void>;
  allUsers: UserProfileData[];
  onChangeUserRole: (uid: string, newRole: UserRole) => Promise<void>;
  isOverlayActive?: boolean;
}

export const UserCabinetModal: React.FC<UserCabinetModalProps> = ({
  isOpen,
  onClose,
  initialTab = 'notifications',
  lang,
  currentUser,
  onUpdateProfile,
  onRequestRoleSwitch,
  projects,
  favoriteIds,
  onToggleFavorite,
  onOpenProject,
  onCreateNewProject,
  onEditProject,
  onDeleteProject,
  onModerateProject,
  messages,
  onReplyMessage,
  onMarkMessageRead,
  notifications,
  onMarkNotificationsRead,
  allUsers,
  onChangeUserRole,
  isOverlayActive = false,
}) => {
  const [activeTab, setActiveTab] = useState<CabinetTab>(initialTab);
  const [selectedDialogId, setSelectedDialogId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [replyAttachName, setReplyAttachName] = useState('');
  const [replyAttachData, setReplyAttachData] = useState('');
  const replyFileInputRef = useRef<HTMLInputElement | null>(null);

  const [modComments, setModComments] = useState<Record<string, string>>({});
  const [modStatusFilter, setModStatusFilter] = useState<
    'all' | 'pending' | 'approved' | 'rejected'
  >('all');
  const [confirmDeleteId, setConfirmDeleteId] = useState<string | null>(null);
  const [dialogKeyword, setDialogKeyword] = useState('');

  // Profile form states
  const [profileName, setProfileName] = useState(currentUser.displayName);
  const [profileGroup, setProfileGroup] = useState(currentUser.studentGroup);
  const [profileDept, setProfileDept] = useState(currentUser.department);
  const [profileBio, setProfileBio] = useState(currentUser.bio || '');
  const [profileAvatar, setProfileAvatar] = useState(currentUser.avatarUrl || '');
  const [profileSaved, setProfileSaved] = useState(false);

  // Sender Profile Inspector & Attachment Viewer
  const [viewedUser, setViewedUser] = useState<{
    uid: string;
    name: string;
    profile?: UserProfileData;
  } | null>(null);
  const [previewAttachment, setPreviewAttachment] = useState<{
    name: string;
    dataUrl: string;
  } | null>(null);

  // Sync requested initialTab ONLY when Cabinet opens or initialTab explicitly changes
  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setConfirmDeleteId(null);
      setViewedUser(null);
      setPreviewAttachment(null);
    }
  }, [isOpen, initialTab]);

  // Sync profile form fields when user changes (without forcibly kicking user off current tab!)
  useEffect(() => {
    if (isOpen) {
      setProfileName(currentUser.displayName);
      setProfileGroup(currentUser.studentGroup);
      setProfileDept(currentUser.department);
      setProfileBio(currentUser.bio || '');
      setProfileAvatar(currentUser.avatarUrl || '');
      setProfileSaved(false);
    }
  }, [isOpen, currentUser]);

  // Prevent blank tab state when switching away from Admin/Moderator to Student/Guest
  useEffect(() => {
    const canModerate =
      currentUser.role === 'moderator' || currentUser.role === 'admin';
    const canAdmin = currentUser.role === 'admin';
    if (activeTab === 'admin' && !canAdmin) {
      setActiveTab(canModerate ? 'moderation' : 'profile');
    } else if (activeTab === 'moderation' && !canModerate) {
      setActiveTab('profile');
    }
  }, [currentUser.role, activeTab]);

  // Reset unsent chat reply draft & attached file whenever switching dialogs or closing Cabinet
  useEffect(() => {
    setReplyText('');
    setReplyAttachName('');
    setReplyAttachData('');
    if (replyFileInputRef.current) {
      replyFileInputRef.current.value = '';
    }
  }, [selectedDialogId, isOpen]);

  // Close top-most modal layer on Escape key
  useEffect(() => {
    if (!isOpen || isOverlayActive) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== 'Escape') return;
      if (previewAttachment) {
        setPreviewAttachment(null);
      } else if (viewedUser) {
        setViewedUser(null);
      } else {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isOverlayActive, previewAttachment, viewedUser, onClose]);

  if (!isOpen) return null;

  const isGuest = currentUser.role === 'guest';
  const isStaff =
    currentUser.role === 'moderator' || currentUser.role === 'admin';
  const isAdmin = currentUser.role === 'admin';

  // Filter notifications by current user's role so Guests don't see internal staff moderation alerts
  const visibleNotifications = notifications.filter((n) => {
    if (isStaff) return true;
    if (currentUser.role === 'guest') {
      return n.recipientId === currentUser.uid || n.recipientId === 'guest_visitor';
    }
    return (
      n.recipientId === currentUser.uid ||
      (currentUser.studentCardId === 's23-diz-014' &&
        n.recipientId === 'student_alina_01')
    );
  });

  const myProjects = projects.filter(
    (p) =>
      p.authorId === currentUser.uid ||
      (currentUser.role === 'student' &&
        currentUser.studentCardId === 's23-diz-014' &&
        p.authorId === 'student_alina_01')
  );

  const favoriteProjects = projects.filter((p) => favoriteIds.includes(p.id));

  const myMessages = messages.filter((m) => {
    if (isStaff) return true;
    return (
      m.recipientId === currentUser.uid ||
      m.senderId === currentUser.uid ||
      (currentUser.role === 'student' &&
        currentUser.studentCardId === 's23-diz-014' &&
        m.recipientId === 'student_alina_01')
    );
  });

  const sortedModProjects = [...projects]
    .filter((p) =>
      modStatusFilter === 'all' ? true : p.status === modStatusFilter
    )
    .sort((a, b) => {
      const rank = (s: PortfolioProjectItem['status']) =>
        s === 'pending' ? 0 : s === 'rejected' ? 1 : 2;
      const diff = rank(a.status) - rank(b.status);
      return diff !== 0 ? diff : b.updatedAtMs - a.updatedAtMs;
    });

  const activeDialog =
    myMessages.find((m) => m.id === selectedDialogId) || myMessages[0] || null;

  const filteredAllDialogs = messages.filter((m) => {
    if (!dialogKeyword.trim()) return true;
    const kw = dialogKeyword.toLowerCase();
    const threadText = (m.thread || []).map((th) => th.text).join(' ');
    return (
      m.content.toLowerCase().includes(kw) ||
      m.replyText.toLowerCase().includes(kw) ||
      threadText.toLowerCase().includes(kw) ||
      m.projectTitle.toLowerCase().includes(kw) ||
      m.senderName.toLowerCase().includes(kw) ||
      m.recipientName.toLowerCase().includes(kw) ||
      m.attachmentName.toLowerCase().includes(kw)
    );
  });

  const handleAvatarUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const dataUrl = typeof ev.target?.result === 'string' ? ev.target.result : '';
      if (!dataUrl) return;
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const size = 256;
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        if (ctx) {
          const minSide = Math.min(img.width, img.height);
          const sx = (img.width - minSide) / 2;
          const sy = (img.height - minSide) / 2;
          ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
          setProfileAvatar(canvas.toDataURL('image/jpeg', 0.82));
        } else {
          setProfileAvatar(dataUrl);
        }
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    await onUpdateProfile({
      displayName: profileName.trim() || currentUser.displayName,
      studentGroup: profileGroup.trim() || currentUser.studentGroup,
      department: profileDept.trim() || currentUser.department,
      bio: profileBio.trim(),
      avatarUrl: profileAvatar,
    });
    setProfileSaved(true);
    setTimeout(() => setProfileSaved(false), 3000);
  };

  const handleReplyFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setReplyAttachName(file.name);
    const reader = new FileReader();
    reader.onload = () => {
      const result = typeof reader.result === 'string' ? reader.result : '';
      setReplyAttachData(result.slice(0, 300000));
    };
    reader.readAsDataURL(file);
  };

  const handleDetachReplyFile = () => {
    setReplyAttachName('');
    setReplyAttachData('');
    if (replyFileInputRef.current) {
      replyFileInputRef.current.value = '';
    }
  };

  const handleSendChatReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeDialog || !replyText.trim()) return;
    await onReplyMessage(
      activeDialog.id,
      replyText.trim(),
      replyAttachName
        ? { name: replyAttachName, data: replyAttachData }
        : undefined
    );
    setReplyText('');
    handleDetachReplyFile();
  };

  const openSenderPage = (uid: string, fallbackName: string) => {
    const found = allUsers.find(
      (u) => u.uid === uid || u.displayName === fallbackName
    );
    setViewedUser({
      uid,
      name: found?.displayName || fallbackName,
      profile: found,
    });
  };

  const roleLabelMap: Record<UserRole, { ru: string; en: string }> = {
    guest: { ru: 'Гость', en: 'Guest' },
    student: { ru: 'Студент', en: 'Student' },
    moderator: { ru: 'Модератор', en: 'Moderator' },
    admin: { ru: 'Администратор', en: 'Admin' },
  };

  return (
    <div
      onClick={() => {
        if (!viewedUser && !previewAttachment && !isOverlayActive) {
          onClose();
        }
      }}
      className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-2 sm:p-5 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-slate-900 rounded-2xl max-w-6xl w-full max-h-[93vh] flex flex-col shadow-2xl overflow-hidden"
      >
        {/* Top Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-[#002F6C] via-[#004A8F] to-[#0284C7] text-white flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-white/20 text-white font-extrabold flex items-center justify-center text-sm overflow-hidden border-2 border-white/40 shrink-0">
              {currentUser.avatarUrl ? (
                <img
                  src={currentUser.avatarUrl}
                  alt={currentUser.displayName}
                  className="w-full h-full object-cover"
                />
              ) : (
                currentUser.displayName.slice(0, 2).toUpperCase()
              )}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-base sm:text-lg font-extrabold leading-tight">
                  {currentUser.displayName}
                </h2>
                <span className="text-[11px] px-2 py-0.5 rounded bg-white/20 font-bold uppercase">
                  {roleLabelMap[currentUser.role][lang]}
                </span>
              </div>
              <p className="text-xs text-sky-100">
                {currentUser.studentGroup} · {currentUser.department}
              </p>
            </div>
          </div>

          {/* Authenticated Role Switcher (triggers SamGTU verification modal for Student/Moderator/Admin!) */}
          <div className="flex items-center gap-2">
            <span className="text-[11px] text-sky-100 hidden sm:inline">
              {lang === 'ru' ? 'Сменить роль:' : 'Switch Role:'}
            </span>
            <div className="inline-flex bg-black/20 p-0.5 rounded-xl text-xs">
              {(['guest', 'student', 'moderator', 'admin'] as UserRole[]).map(
                (r) => (
                  <button
                    key={r}
                    onClick={() => {
                      if (r !== currentUser.role) {
                        onRequestRoleSwitch(r);
                      }
                    }}
                    className={`px-2.5 py-1 rounded-lg font-bold transition-colors cursor-pointer ${
                      currentUser.role === r
                        ? 'bg-white text-[#002F6C]'
                        : 'text-white/85 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {roleLabelMap[r][lang]}
                  </button>
                )
              )}
            </div>

            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer ml-1"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Navigation Tabs — SEPARATE Notifications (#1) and Profile (#2) FIRST! */}
        <div className="px-4 sm:px-6 bg-slate-100 border-b border-slate-200 flex items-center gap-1.5 overflow-x-auto shrink-0">
          <button
            onClick={() => setActiveTab('notifications')}
            className={`inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'notifications'
                ? 'border-[#004A8F] text-[#004A8F] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bell className="w-4 h-4" />
            <span>
              {lang === 'ru'
                ? `Уведомления (${visibleNotifications.filter((n) => !n.read).length})`
                : `Notifications (${visibleNotifications.filter((n) => !n.read).length})`}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('profile')}
            className={`inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'profile'
                ? 'border-[#004A8F] text-[#004A8F] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <User className="w-4 h-4" />
            <span>{lang === 'ru' ? 'Профиль' : 'Profile'}</span>
          </button>

          <button
            onClick={() => setActiveTab('publications')}
            className={`inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'publications'
                ? 'border-[#004A8F] text-[#004A8F] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <FolderKanban className="w-4 h-4" />
            <span>
              {lang === 'ru'
                ? `Мои публикации (${myProjects.length})`
                : `My Publications (${myProjects.length})`}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('messages')}
            className={`inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'messages'
                ? 'border-[#004A8F] text-[#004A8F] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>
              {lang === 'ru'
                ? `Переписка (${myMessages.length})`
                : `Messages (${myMessages.length})`}
            </span>
          </button>

          <button
            onClick={() => setActiveTab('favorites')}
            className={`inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
              activeTab === 'favorites'
                ? 'border-[#004A8F] text-[#004A8F] bg-white'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            <Bookmark className="w-4 h-4" />
            <span>
              {lang === 'ru'
                ? `Избранное (${favoriteProjects.length})`
                : `Favorites (${favoriteProjects.length})`}
            </span>
          </button>

          {isStaff && (
            <button
              onClick={() => setActiveTab('moderation')}
              className={`inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'moderation'
                  ? 'border-[#E61E32] text-[#E61E32] bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <Shield className="w-4 h-4" />
              <span>
                {lang === 'ru'
                  ? `Модерация (${
                      projects.filter((p) => p.status === 'pending').length
                    })`
                  : `Moderation (${
                      projects.filter((p) => p.status === 'pending').length
                    })`}
              </span>
            </button>
          )}

          {isAdmin && (
            <button
              onClick={() => setActiveTab('admin')}
              className={`inline-flex items-center gap-2 px-3.5 py-3 text-xs sm:text-sm font-bold border-b-2 transition-colors whitespace-nowrap cursor-pointer ${
                activeTab === 'admin'
                  ? 'border-[#E61E32] text-[#E61E32] bg-white'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              <ShieldAlert className="w-4 h-4" />
              <span>
                {lang === 'ru' ? 'Панель админа' : 'Admin Panel'}
              </span>
            </button>
          )}
        </div>

        {/* Tab Body */}
        <div className="p-6 overflow-y-auto flex-1 space-y-6">
          {/* TAB 1 (FIRST): NOTIFICATIONS ONLY */}
          {activeTab === 'notifications' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {lang === 'ru'
                      ? 'Центр уведомлений'
                      : 'Notification Center'}
                  </h3>
                  <button
                    onClick={onMarkNotificationsRead}
                    className="text-xs font-bold text-[#004A8F] hover:underline cursor-pointer"
                  >
                    {lang === 'ru'
                      ? 'Отметить все прочитанными'
                      : 'Mark all read'}
                  </button>
                </div>

                {visibleNotifications.length === 0 ? (
                  <div className="p-8 rounded-xl border border-dashed border-slate-300 text-center text-sm text-slate-500">
                    {lang === 'ru'
                      ? 'Новых уведомлений пока нет.'
                      : 'No notifications yet.'}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {visibleNotifications.map((n) => {
                      const linkedProj = n.projectId
                        ? projects.find((p) => p.id === n.projectId)
                        : undefined;
                      return (
                        <div
                          key={n.id}
                          className={`p-4 rounded-xl border transition-colors ${
                            n.read
                              ? 'border-slate-200 bg-white'
                              : 'border-sky-300 bg-sky-50/70'
                          } flex items-start justify-between gap-3`}
                        >
                          <div className="space-y-1.5 flex-1 min-w-0">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-slate-900">
                                {n.title}
                              </span>
                              {!n.read && (
                                <span className="text-[10px] font-extrabold uppercase text-[#004A8F]">
                                  {lang === 'ru' ? 'НОВОЕ' : 'NEW'}
                                </span>
                              )}
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">
                              {n.body}
                            </p>
                            <div className="flex flex-wrap items-center gap-3 pt-1">
                              {linkedProj && (
                                <button
                                  type="button"
                                  onClick={() => {
                                    onOpenProject(linkedProj, 'notifications');
                                    onClose();
                                  }}
                                  className="text-[11px] font-bold text-[#004A8F] hover:underline cursor-pointer"
                                >
                                  {lang === 'ru'
                                    ? 'Открыть проект →'
                                    : 'Open Project →'}
                                </button>
                              )}
                              {n.type === 'new_feedback' ||
                              n.type === 'message_status' ? (
                                <button
                                  type="button"
                                  onClick={() => setActiveTab('messages')}
                                  className="text-[11px] font-bold text-slate-700 hover:text-[#004A8F] hover:underline cursor-pointer"
                                >
                                  {lang === 'ru'
                                    ? 'Перейти в переписку →'
                                    : 'Go to Messages →'}
                                </button>
                              ) : null}
                              {n.type === 'moderation_request' && isStaff && (
                                <button
                                  type="button"
                                  onClick={() => setActiveTab('moderation')}
                                  className="text-[11px] font-bold text-rose-700 hover:underline cursor-pointer"
                                >
                                  {lang === 'ru'
                                    ? 'Открыть очередь модерации →'
                                    : 'Open Moderation Queue →'}
                                </button>
                              )}
                            </div>
                          </div>
                          <span className="text-[11px] text-slate-400 shrink-0 font-mono-num">
                            {new Date(n.createdAtMs).toLocaleDateString(
                              lang === 'ru' ? 'ru-RU' : 'en-US',
                              { day: '2-digit', month: '2-digit' }
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="lg:col-span-5 space-y-5">
                <div className="p-5 rounded-xl bg-slate-50 border border-slate-200 space-y-4">
                  <h4 className="text-sm font-extrabold text-slate-900">
                    {lang === 'ru'
                      ? 'Настройки оповещений'
                      : 'Alert Preferences'}
                  </h4>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentUser.notifyOnFeedback}
                      onChange={(e) =>
                        onUpdateProfile({ notifyOnFeedback: e.target.checked })
                      }
                      className="mt-1 rounded text-[#004A8F]"
                    />
                    <div className="text-xs">
                      <div className="font-bold text-slate-800">
                        {lang === 'ru'
                          ? 'Оповещать о новых откликах и сообщениях'
                          : 'Notify on new feedback & messages'}
                      </div>
                      <div className="text-slate-500">
                        {lang === 'ru'
                          ? 'Уведомления о входящих сообщениях и статусах ответов.'
                          : 'Alerts for incoming messages and status changes.'}
                      </div>
                    </div>
                  </label>

                  <label className="flex items-start gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={currentUser.notifyOnModeration}
                      onChange={(e) =>
                        onUpdateProfile({
                          notifyOnModeration: e.target.checked,
                        })
                      }
                      className="mt-1 rounded text-[#004A8F]"
                    />
                    <div className="text-xs">
                      <div className="font-bold text-slate-800">
                        {lang === 'ru'
                          ? 'Уведомления по статусу модерации'
                          : 'Moderation review alerts'}
                      </div>
                      <div className="text-slate-500">
                        {lang === 'ru'
                          ? 'Уведомления о проверке и одобрении проектов перед публикацией.'
                          : 'Alerts when projects enter or complete moderation.'}
                      </div>
                    </div>
                  </label>
                </div>

                <div className="p-5 rounded-xl bg-[#002F6C] text-white space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-sky-200">
                    <Smartphone className="w-4 h-4 shrink-0" />
                    <span>
                      {lang === 'ru'
                        ? 'Единый личный кабинет СамГТУ'
                        : 'Unified SamSTU Account'}
                    </span>
                  </div>
                  <p className="text-xs text-white/85 leading-relaxed">
                    {lang === 'ru'
                      ? 'Все уведомления о статусе модерации и откликах работодателей сохраняются в вашем профиле и доступны с любого устройства.'
                      : 'All moderation alerts and employer inquiries are saved to your profile and accessible from any device.'}
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2 (SEPARATE): PROFILE WITH AVATAR UPLOAD & BIO DESCRIPTION */}
          {activeTab === 'profile' && (
            <form
              onSubmit={handleSaveProfile}
              className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start"
            >
              {/* Left 4 Cols: Avatar & Role Card */}
              <div className="lg:col-span-4 p-6 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col items-center text-center space-y-4">
                <div className="relative">
                  <div className="w-28 h-28 rounded-full bg-[#004A8F] text-white text-3xl font-extrabold flex items-center justify-center overflow-hidden border-4 border-white shadow-md">
                    {profileAvatar ? (
                      <img
                        src={profileAvatar}
                        alt={profileName}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      profileName.slice(0, 2).toUpperCase()
                    )}
                  </div>
                  <label
                    className="absolute bottom-0 right-0 p-2 rounded-full bg-[#00BFFF] hover:bg-sky-500 text-white shadow-md cursor-pointer transition-colors"
                    title={lang === 'ru' ? 'Сменить аватарку' : 'Change avatar'}
                  >
                    <Camera className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                </div>

                <div>
                  <h3 className="text-base font-extrabold text-slate-900">
                    {profileName}
                  </h3>
                  <p className="text-xs font-bold text-[#004A8F] mt-0.5">
                    {roleLabelMap[currentUser.role][lang]}
                  </p>
                  <p className="text-xs text-slate-500 mt-1">
                    {currentUser.email}
                  </p>
                  {currentUser.studentCardId && (
                    <div className="text-[11px] font-mono-num text-slate-500 mt-1">
                      ID АИС СамГТУ: {currentUser.studentCardId}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 pt-1">
                  <label className="px-3 py-1.5 rounded-lg bg-[#004A8F] hover:bg-[#003970] text-white text-xs font-bold cursor-pointer">
                    {lang === 'ru' ? 'Загрузить аватарку' : 'Upload Avatar'}
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleAvatarUpload}
                      className="hidden"
                    />
                  </label>
                  {profileAvatar && (
                    <button
                      type="button"
                      onClick={() => setProfileAvatar('')}
                      className="px-3 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                    >
                      {lang === 'ru' ? 'Удалить' : 'Remove'}
                    </button>
                  )}
                </div>
              </div>

              {/* Right 8 Cols: Editable Personal Info & Bio Description */}
              <div className="lg:col-span-8 p-6 rounded-2xl border border-slate-200 bg-white space-y-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {lang === 'ru'
                      ? 'Личный профиль и описание о себе'
                      : 'Personal Profile & Bio Description'}
                  </h3>
                  <p className="text-xs text-slate-500">
                    {lang === 'ru'
                      ? 'Эти данные, аватарка и описание отображаются на ваших проектах и при открытии вашей страницы в переписке.'
                      : 'Your avatar, details, and bio appear on your projects and sender profile card in chats.'}
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'ru' ? 'ФИО / Имя' : 'Full Name'}
                    </label>
                    <input
                      type="text"
                      value={profileName}
                      onChange={(e) => setProfileName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'ru'
                        ? 'Группа, курс / Должность'
                        : 'Group & Year / Title'}
                    </label>
                    <input
                      type="text"
                      value={profileGroup}
                      onChange={(e) => setProfileGroup(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'ru'
                      ? 'Факультет / Кафедра / Организация'
                      : 'Faculty / Department / Organization'}
                  </label>
                  <input
                    type="text"
                    value={profileDept}
                    onChange={(e) => setProfileDept(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1">
                    {lang === 'ru'
                      ? 'Описание о себе (навыки, специализация, интересы)'
                      : 'About Me / Bio (Skills, Interests, Specialization)'}
                  </label>
                  <textarea
                    rows={4}
                    maxLength={600}
                    value={profileBio}
                    onChange={(e) => setProfileBio(e.target.value)}
                    placeholder={
                      lang === 'ru'
                        ? 'Расскажите о себе, своем направлении обучения, ключевых навыках (САПР, 3D-моделирование, графика) и участии в конкурсах...'
                        : 'Describe your study track, key skills, and design interests...'
                    }
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm"
                  />
                </div>

                <div className="flex items-center justify-between pt-2">
                  {profileSaved ? (
                    <span className="text-xs font-bold text-emerald-700 flex items-center gap-1.5">
                      <CheckCircle2 className="w-4 h-4" />
                      {lang === 'ru'
                        ? 'Профиль, аватарка и описание сохранены!'
                        : 'Profile, avatar & bio saved!'}
                    </span>
                  ) : (
                    <span />
                  )}
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-[#004A8F] hover:bg-[#003970] text-white text-xs sm:text-sm font-extrabold cursor-pointer"
                  >
                    {lang === 'ru' ? 'Сохранить профиль' : 'Save Profile'}
                  </button>
                </div>
              </div>
            </form>
          )}

          {/* TAB 3: MY PUBLICATIONS */}
          {activeTab === 'publications' && (
            <div className="space-y-5">
              {isGuest ? (
                <div className="p-8 rounded-2xl bg-sky-50 border border-sky-200 text-center space-y-3">
                  <Lock className="w-9 h-9 text-[#004A8F] mx-auto" />
                  <h3 className="text-base font-extrabold text-slate-900">
                    {lang === 'ru'
                      ? 'В роли «Гость» публикация проектов недоступна'
                      : 'Project Submission Disabled in Guest Mode'}
                  </h3>
                  <p className="text-xs text-slate-600 max-w-md mx-auto">
                    {lang === 'ru'
                      ? 'Гости могут просматривать работы, добавлять в избранное и общаться с авторами. Чтобы выложить свой проект, войдите как Студент СамГТУ.'
                      : 'Guests can browse, bookmark, and message authors. Sign in as a SamSTU Student to submit projects.'}
                  </p>
                  <button
                    onClick={() => onRequestRoleSwitch('student')}
                    className="px-5 py-2.5 rounded-xl bg-[#004A8F] hover:bg-[#003970] text-white text-xs font-bold cursor-pointer"
                  >
                    {lang === 'ru'
                      ? 'Войти как Студент СамГТУ'
                      : 'Sign In as SamSTU Student'}
                  </button>
                </div>
              ) : (
                <>
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h3 className="text-lg font-extrabold text-slate-900">
                        {lang === 'ru'
                          ? 'История публикаций и управление проектами'
                          : 'Publication History & Project Management'}
                      </h3>
                      <p className="text-xs text-slate-500">
                        {lang === 'ru'
                          ? 'Редактируйте этапы работы, галерею фото, оформление страницы и проверяйте статус модерации.'
                          : 'Edit work stages, multi-photo galleries, page styling, and moderation status.'}
                      </p>
                    </div>
                    <button
                      onClick={() => onCreateNewProject('publications')}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#D91A32] hover:bg-rose-700 text-white text-xs sm:text-sm font-bold cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                      <span>
                        {lang === 'ru'
                          ? 'Добавить новый проект'
                          : 'Add New Project'}
                      </span>
                    </button>
                  </div>

                  {myProjects.length === 0 ? (
                    <div className="p-10 rounded-2xl border border-dashed border-slate-300 text-center space-y-3 bg-slate-50/60">
                      <FolderKanban className="w-9 h-9 text-slate-400 mx-auto" />
                      <div className="text-sm font-bold text-slate-800">
                        {lang === 'ru'
                          ? 'У вас пока нет опубликованных проектов'
                          : 'You have not published any projects yet'}
                      </div>
                      <p className="text-xs text-slate-500 max-w-md mx-auto">
                        {lang === 'ru'
                          ? 'Создайте первый кейс: загрузите фотографии, опишите этапы работы и настройте оформление страницы.'
                          : 'Create your first case study with photos, work stages, and custom styling.'}
                      </p>
                      <button
                        onClick={() => onCreateNewProject('publications')}
                        className="px-5 py-2.5 rounded-xl bg-[#004A8F] hover:bg-[#003970] text-white text-xs font-bold cursor-pointer"
                      >
                        {lang === 'ru' ? '+ Создать первый проект' : '+ Create First Project'}
                      </button>
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {myProjects.map((proj) => (
                        <div
                          key={proj.id}
                          className="p-4 rounded-xl border border-slate-200 bg-white flex gap-4 items-start justify-between shadow-xs"
                        >
                          <img
                            src={proj.coverImage}
                            alt={proj.title}
                            onClick={() => {
                              onOpenProject(proj, 'publications');
                              onClose();
                            }}
                            className="w-24 h-28 object-cover rounded-lg border border-slate-200 shrink-0 cursor-pointer bg-slate-50"
                          />
                          <div className="flex-1 min-w-0 space-y-1.5">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[11px] font-semibold text-slate-500 truncate">
                                {CATEGORY_LABELS[proj.category]?.[lang]}
                              </span>
                              <span
                                className={`text-[11px] font-bold shrink-0 ${
                                  proj.status === 'approved'
                                    ? 'text-emerald-700'
                                    : proj.status === 'pending'
                                    ? 'text-amber-700'
                                    : 'text-rose-700'
                                }`}
                              >
                                {proj.status === 'approved'
                                  ? lang === 'ru'
                                    ? 'Опубликован'
                                    : 'Published'
                                  : proj.status === 'pending'
                                  ? lang === 'ru'
                                    ? 'На модерации'
                                    : 'Pending Review'
                                  : lang === 'ru'
                                  ? 'Отклонен'
                                  : 'Rejected'}
                              </span>
                            </div>

                            <h4
                              onClick={() => {
                                onOpenProject(proj, 'publications');
                                onClose();
                              }}
                              className="text-sm font-bold text-slate-900 hover:text-[#004A8F] cursor-pointer line-clamp-1"
                            >
                              {proj.title}
                            </h4>

                            <p className="text-xs text-slate-600 line-clamp-2">
                              {proj.concept}
                            </p>

                            <div className="pt-2 flex flex-wrap items-center gap-2">
                              <button
                                onClick={() => {
                                  onOpenProject(proj, 'publications');
                                  onClose();
                                }}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                              >
                                <Eye className="w-3.5 h-3.5" />
                                <span>{lang === 'ru' ? 'Открыть' : 'View'}</span>
                              </button>
                              <button
                                onClick={() => onEditProject(proj, 'publications')}
                                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#004A8F] text-xs font-bold cursor-pointer"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                                <span>
                                  {lang === 'ru'
                                    ? 'Этапы и Оформление'
                                    : 'Edit Stages & Style'}
                                </span>
                              </button>
                              {confirmDeleteId === proj.id ? (
                                <div className="inline-flex items-center gap-1.5 bg-rose-50 border border-rose-200 rounded-lg px-2 py-1">
                                  <button
                                    onClick={() => {
                                      onDeleteProject(proj.id);
                                      setConfirmDeleteId(null);
                                    }}
                                    className="text-[11px] font-extrabold text-rose-700 hover:underline cursor-pointer"
                                  >
                                    {lang === 'ru' ? 'Удалить?' : 'Confirm?'}
                                  </button>
                                  <span className="text-slate-300">|</span>
                                  <button
                                    onClick={() => setConfirmDeleteId(null)}
                                    className="text-[11px] font-bold text-slate-600 hover:underline cursor-pointer"
                                  >
                                    {lang === 'ru' ? 'Нет' : 'No'}
                                  </button>
                                </div>
                              ) : (
                                <button
                                  onClick={() => setConfirmDeleteId(proj.id)}
                                  className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold cursor-pointer"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                  <span>{lang === 'ru' ? 'Удалить' : 'Delete'}</span>
                                </button>
                              )}
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {/* TAB 4: REAL INTERACTIVE CHAT CONVERSATIONS WITH SENDER PROFILE & FILE VIEWER */}
          {activeTab === 'messages' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 min-h-[460px]">
              {/* Left 4 cols: Dialog List */}
              <div className="lg:col-span-4 space-y-2.5 border-r border-slate-200 pr-0 lg:pr-4">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="text-sm font-extrabold text-slate-900">
                    {lang === 'ru'
                      ? `Диалоги (${myMessages.length})`
                      : `Conversations (${myMessages.length})`}
                  </h3>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                    <Lock className="w-3 h-3" /> AES-256
                  </span>
                </div>

                {myMessages.length === 0 ? (
                  <div className="p-6 rounded-xl border border-dashed border-slate-300 text-center text-xs text-slate-500">
                    {lang === 'ru'
                      ? 'Диалогов пока нет. Отправьте сообщение на странице любого проекта.'
                      : 'No conversations yet.'}
                  </div>
                ) : (
                  myMessages.map((msg) => {
                    const selected = activeDialog?.id === msg.id;
                    return (
                      <div
                        key={msg.id}
                        onClick={() => {
                          setSelectedDialogId(msg.id);
                          if (msg.status === 'delivered' || msg.status === 'sent') {
                            onMarkMessageRead(msg.id);
                          }
                        }}
                        className={`p-3.5 rounded-xl border cursor-pointer transition-all space-y-1 ${
                          selected
                            ? 'border-[#004A8F] bg-sky-50/80 shadow-xs'
                            : 'border-slate-200 bg-white hover:border-slate-300'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-extrabold text-slate-900 truncate">
                            {msg.senderName}
                          </span>
                          <span
                            className={`text-[10px] font-bold shrink-0 ${
                              msg.status === 'replied'
                                ? 'text-emerald-700'
                                : msg.status === 'read'
                                ? 'text-sky-700'
                                : 'text-amber-700'
                            }`}
                          >
                            {msg.status === 'replied'
                              ? 'Отвечено'
                              : msg.status === 'read'
                              ? 'Прочитано'
                              : 'Новое'}
                          </span>
                        </div>
                        <div className="text-[11px] font-semibold text-[#004A8F] truncate">
                          {msg.projectTitle}
                        </div>
                        <p className="text-xs text-slate-600 line-clamp-1">
                          {msg.replyText || msg.content}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Right 8 cols: Full Active Chat Thread + Sender Page Link + Always-On Reply Form */}
              <div className="lg:col-span-8 flex flex-col rounded-2xl border border-slate-200 bg-slate-50/50 overflow-hidden">
                {!activeDialog ? (
                  <div className="flex-1 flex items-center justify-center p-10 text-sm text-slate-500">
                    {lang === 'ru'
                      ? 'Выберите диалог слева, чтобы открыть переписку'
                      : 'Select a conversation on the left'}
                  </div>
                ) : (
                  <>
                    {/* Chat Header with Clickable Sender Profile Button */}
                    <div className="px-5 py-3.5 bg-white border-b border-slate-200 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() =>
                              openSenderPage(
                                activeDialog.senderId,
                                activeDialog.senderName
                              )
                            }
                            className="text-sm font-extrabold text-[#004A8F] hover:underline inline-flex items-center gap-1 cursor-pointer"
                          >
                            <span>{activeDialog.senderName}</span>
                            <ExternalLink className="w-3.5 h-3.5" />
                          </button>
                          <span className="text-slate-400 text-xs">→</span>
                          <button
                            type="button"
                            onClick={() =>
                              openSenderPage(
                                activeDialog.recipientId,
                                activeDialog.recipientName
                              )
                            }
                            className="text-xs font-bold text-slate-700 hover:underline cursor-pointer"
                          >
                            {activeDialog.recipientName}
                          </button>
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {lang === 'ru' ? 'Проект:' : 'Project:'}{' '}
                          {activeDialog.projectTitle}
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() =>
                          openSenderPage(
                            activeDialog.senderId,
                            activeDialog.senderName
                          )
                        }
                        className="px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#004A8F] text-xs font-bold cursor-pointer"
                      >
                        {lang === 'ru'
                          ? 'Страница отправителя'
                          : 'View Sender Profile'}
                      </button>
                    </div>

                    {/* Message Thread History */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-3.5 max-h-[320px]">
                      {(activeDialog.thread && activeDialog.thread.length > 0
                        ? activeDialog.thread
                        : [
                            {
                              id: 'root',
                              senderId: activeDialog.senderId,
                              senderName: activeDialog.senderName,
                              text: activeDialog.content,
                              attachmentName: activeDialog.attachmentName,
                              attachmentData: activeDialog.attachmentData,
                              createdAtMs: activeDialog.createdAtMs,
                            },
                            ...(activeDialog.replyText
                              ? [
                                  {
                                    id: 'rep',
                                    senderId: activeDialog.recipientId,
                                    senderName: activeDialog.recipientName,
                                    text: activeDialog.replyText,
                                    createdAtMs: activeDialog.updatedAtMs,
                                  },
                                ]
                              : []),
                          ]
                      ).map((bubble) => {
                        const isMine =
                          bubble.senderId === currentUser.uid ||
                          bubble.senderName === currentUser.displayName;
                        return (
                          <div
                            key={bubble.id}
                            className={`flex flex-col ${
                              isMine ? 'items-end' : 'items-start'
                            }`}
                          >
                            <div
                              className={`max-w-[85%] rounded-2xl p-3.5 text-xs sm:text-sm space-y-2 shadow-xs ${
                                isMine
                                  ? 'bg-[#004A8F] text-white'
                                  : 'bg-white border border-slate-200 text-slate-800'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-4 text-[11px] opacity-80">
                                <button
                                  type="button"
                                  onClick={() =>
                                    openSenderPage(
                                      bubble.senderId,
                                      bubble.senderName
                                    )
                                  }
                                  className="font-bold hover:underline cursor-pointer"
                                >
                                  {bubble.senderName}
                                </button>
                                <span>
                                  {new Date(bubble.createdAtMs).toLocaleTimeString(
                                    'ru-RU',
                                    { hour: '2-digit', minute: '2-digit' }
                                  )}
                                </span>
                              </div>
                              <p className="leading-relaxed">{bubble.text}</p>
                              {bubble.attachmentName && (
                                <div
                                  className={`flex flex-wrap items-center gap-2 pt-1 ${
                                    isMine ? 'text-sky-100' : 'text-[#004A8F]'
                                  }`}
                                >
                                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold">
                                    <FileText className="w-3.5 h-3.5" />
                                    {bubble.attachmentName}
                                  </span>
                                  {bubble.attachmentData && (
                                    <button
                                      type="button"
                                      onClick={() =>
                                        setPreviewAttachment({
                                          name: bubble.attachmentName!,
                                          dataUrl: bubble.attachmentData!,
                                        })
                                      }
                                      className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-bold cursor-pointer ${
                                        isMine
                                          ? 'bg-white/20 hover:bg-white/30 text-white'
                                          : 'bg-sky-100 hover:bg-sky-200 text-[#004A8F]'
                                      }`}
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
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {/* Always-Available Reply Composer with File Attach/Detach */}
                    <form
                      onSubmit={handleSendChatReply}
                      className="p-4 bg-white border-t border-slate-200 space-y-2.5"
                    >
                      {replyAttachName && (
                        <div className="flex items-center justify-between px-3 py-1.5 rounded-lg bg-sky-50 border border-sky-200 text-xs">
                          <span className="font-semibold text-[#004A8F] truncate">
                            <FileText className="w-3.5 h-3.5 inline mr-1.5" />
                            {replyAttachName}
                          </span>
                          <button
                            type="button"
                            onClick={handleDetachReplyFile}
                            className="text-rose-600 font-bold hover:underline ml-2 cursor-pointer"
                          >
                            {lang === 'ru' ? 'Открепить ✕' : 'Detach ✕'}
                          </button>
                        </div>
                      )}
                      <div className="flex items-center gap-2">
                        <label
                          className="p-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-600 cursor-pointer shrink-0"
                          title={lang === 'ru' ? 'Прикрепить файл' : 'Attach file'}
                        >
                          <Paperclip className="w-4 h-4" />
                          <input
                            ref={replyFileInputRef}
                            type="file"
                            onChange={handleReplyFileChange}
                            className="hidden"
                          />
                        </label>
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder={
                            lang === 'ru'
                              ? 'Напишите ответное сообщение в переписку...'
                              : 'Write a reply message...'
                          }
                          className="flex-1 px-3.5 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm focus:outline-none focus:border-[#004A8F]"
                        />
                        <button
                          type="submit"
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#004A8F] hover:bg-[#003970] text-white text-xs font-bold cursor-pointer shrink-0"
                        >
                          <Send className="w-4 h-4" />
                          <span>{lang === 'ru' ? 'Отправить' : 'Send'}</span>
                        </button>
                      </div>
                    </form>
                  </>
                )}
              </div>
            </div>
          )}

          {/* TAB 5: SAVED FAVORITES */}
          {activeTab === 'favorites' && (
            <div className="space-y-4">
              <h3 className="text-lg font-extrabold text-slate-900">
                {lang === 'ru'
                  ? 'Сохраненные избранные карточки проектов'
                  : 'Saved Favorite Project Cards'}
              </h3>
              {favoriteProjects.length === 0 ? (
                <div className="p-8 rounded-xl border border-dashed border-slate-300 text-center text-sm text-slate-500">
                  {lang === 'ru'
                    ? 'У вас пока нет сохраненных проектов в Избранном.'
                    : 'No saved favorite projects yet.'}
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                  {favoriteProjects.map((proj) => (
                    <div
                      key={proj.id}
                      className="p-4 rounded-xl border border-slate-200 bg-white flex flex-col justify-between gap-3"
                    >
                      <div>
                        <img
                          src={proj.coverImage}
                          alt={proj.title}
                          onClick={() => {
                            onOpenProject(proj, 'favorites');
                            onClose();
                          }}
                          className="w-full h-40 object-cover rounded-lg border border-slate-200 mb-3 cursor-pointer"
                        />
                        <div className="text-xs text-slate-500">
                          {proj.authorName}
                        </div>
                        <h4
                          onClick={() => {
                            onOpenProject(proj, 'favorites');
                            onClose();
                          }}
                          className="text-sm font-bold text-slate-900 hover:text-[#004A8F] cursor-pointer mt-0.5"
                        >
                          {proj.title}
                        </h4>
                      </div>
                      <div className="flex items-center justify-between pt-2 border-t border-slate-100">
                        <button
                          onClick={() => {
                            onOpenProject(proj, 'favorites');
                            onClose();
                          }}
                          className="text-xs font-bold text-[#004A8F] hover:underline cursor-pointer"
                        >
                          {lang === 'ru' ? 'Перейти к проекту →' : 'Open Case →'}
                        </button>
                        <button
                          onClick={() => onToggleFavorite(proj.id)}
                          className="text-xs text-rose-600 hover:underline cursor-pointer"
                        >
                          {lang === 'ru' ? 'Убрать' : 'Remove'}
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB 6: MODERATION QUEUE WITH FULL STAGE & PROJECT EDITING */}
          {activeTab === 'moderation' && isStaff && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {lang === 'ru'
                      ? 'Модерация проектов: редактирование этапов, рецензирование и одобрение'
                      : 'Project Moderation: Edit Stages, Review & Approve'}
                  </h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {lang === 'ru'
                      ? 'Работы на проверке показаны первыми. Редактируйте этапы работы, фото, стиль и добавляйте рецензии комиссии.'
                      : 'Pending submissions appear first. Edit stages, photos, styling, and publish official reviews.'}
                  </p>
                </div>

                {/* Moderation Status Filter Bar */}
                <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-slate-100 text-xs">
                  {(
                    [
                      { id: 'all', ru: 'Все', en: 'All' },
                      { id: 'pending', ru: 'На проверке', en: 'Pending' },
                      { id: 'approved', ru: 'Опубликованы', en: 'Published' },
                      { id: 'rejected', ru: 'Отклонены', en: 'Rejected' },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setModStatusFilter(f.id)}
                      className={`px-3 py-1.5 rounded-lg font-bold transition-colors cursor-pointer whitespace-nowrap ${
                        modStatusFilter === f.id
                          ? 'bg-white text-[#002F6C] shadow-xs'
                          : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      {lang === 'ru' ? f.ru : f.en}
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-4">
                {sortedModProjects.length === 0 ? (
                  <div className="p-8 rounded-xl border border-dashed border-slate-300 text-center text-sm text-slate-500">
                    {lang === 'ru'
                      ? 'В этой категории пока нет проектов.'
                      : 'No projects in this status.'}
                  </div>
                ) : (
                  sortedModProjects.map((proj) => (
                    <div
                      key={proj.id}
                      className={`p-4 rounded-xl border bg-white flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 ${
                        proj.status === 'pending'
                          ? 'border-amber-300 bg-amber-50/30'
                          : 'border-slate-200'
                      }`}
                    >
                      <div className="flex items-start gap-4">
                        <img
                          src={proj.coverImage}
                          alt={proj.title}
                          className="w-20 h-24 object-cover rounded-lg border border-slate-200 shrink-0"
                        />
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2 text-xs">
                            <span className="font-bold text-slate-900">
                              {proj.authorName}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span className="text-slate-600">
                              {proj.authorGroup}
                            </span>
                            <span className="text-slate-400">·</span>
                            <span
                              className={`font-extrabold ${
                                proj.status === 'approved'
                                  ? 'text-emerald-700'
                                  : proj.status === 'pending'
                                  ? 'text-amber-700'
                                  : 'text-rose-700'
                              }`}
                            >
                              {proj.status === 'approved'
                                ? lang === 'ru'
                                  ? 'Опубликован'
                                  : 'Published'
                                : proj.status === 'pending'
                                ? lang === 'ru'
                                  ? 'На модерации'
                                  : 'Pending Review'
                                : lang === 'ru'
                                ? 'Отклонен'
                                : 'Rejected'}
                            </span>
                          </div>
                          <h4 className="text-sm font-bold text-slate-900">
                            {proj.title}
                          </h4>
                          <p className="text-xs text-slate-600 line-clamp-2 max-w-2xl">
                            {proj.concept}
                          </p>
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-2 w-full lg:w-auto">
                        <input
                          type="text"
                          value={
                            modComments[proj.id] ?? proj.moderationComment ?? ''
                          }
                          onChange={(e) =>
                            setModComments((prev) => ({
                              ...prev,
                              [proj.id]: e.target.value,
                            }))
                          }
                          placeholder={
                            lang === 'ru'
                              ? 'Заключение модератора...'
                              : 'Moderator note...'
                          }
                          className="px-3 py-1.5 rounded-lg border border-slate-300 bg-white text-xs flex-1 lg:w-44"
                        />
                        <button
                          onClick={() => onEditProject(proj, 'moderation')}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-[#004A8F] text-xs font-bold cursor-pointer"
                        >
                          <Edit3 className="w-3.5 h-3.5" />
                          <span>
                            {lang === 'ru'
                              ? 'Редактировать этапы'
                              : 'Edit Stages'}
                          </span>
                        </button>
                        <button
                          onClick={() => {
                            onOpenProject(proj, 'moderation');
                            onClose();
                          }}
                          className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold cursor-pointer"
                        >
                          {lang === 'ru' ? 'Открыть' : 'Preview'}
                        </button>
                      <button
                        onClick={() =>
                          onModerateProject(
                            proj.id,
                            'approved',
                            modComments[proj.id] ||
                              'Проверено и одобрено модератором СамГТУ'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" />
                        <span>{lang === 'ru' ? 'Одобрить' : 'Approve'}</span>
                      </button>
                      <button
                        onClick={() =>
                          onModerateProject(
                            proj.id,
                            'rejected',
                            modComments[proj.id] ||
                              'Отправлено на доработку оформления'
                          )
                        }
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold cursor-pointer"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>{lang === 'ru' ? 'Отклонить' : 'Reject'}</span>
                      </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}

          {/* TAB 7: ADMIN PANEL */}
          {activeTab === 'admin' && isAdmin && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
              <div className="lg:col-span-7 space-y-4">
                <div>
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {lang === 'ru'
                      ? 'Мониторинг всех диалогов по вводным словам'
                      : 'Admin Monitoring of All Dialogs by Keywords'}
                  </h3>
                </div>

                <div className="space-y-2">
                  <div className="relative">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={dialogKeyword}
                      onChange={(e) => setDialogKeyword(e.target.value)}
                      placeholder={
                        lang === 'ru'
                          ? 'Введите слово для мониторинга диалогов (стажировка, чертежи, конкурс)...'
                          : 'Enter keyword to monitor dialogs...'
                      }
                      className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-slate-300 text-xs sm:text-sm"
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 text-xs">
                    {[
                      'стажировка',
                      'конкурс',
                      'чертежи',
                      'диплом',
                      'САПР',
                      'Здравствуйте',
                    ].map((kw) => (
                      <button
                        key={kw}
                        onClick={() =>
                          setDialogKeyword(dialogKeyword === kw ? '' : kw)
                        }
                        className={`px-2.5 py-1 rounded-lg border text-[11px] font-bold cursor-pointer ${
                          dialogKeyword === kw
                            ? 'bg-[#004A8F] text-white border-[#004A8F]'
                            : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
                        }`}
                      >
                        {kw}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  {filteredAllDialogs.map((dlg) => (
                    <div
                      key={dlg.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50/70 space-y-2 text-xs"
                    >
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-[#004A8F]">
                          {dlg.projectTitle}
                        </span>
                        <span className="font-mono-num text-[11px] text-slate-500">
                          {dlg.status.toUpperCase()}
                        </span>
                      </div>
                      <div className="text-slate-700">
                        <button
                          type="button"
                          onClick={() =>
                            openSenderPage(dlg.senderId, dlg.senderName)
                          }
                          className="font-bold text-[#004A8F] hover:underline cursor-pointer"
                        >
                          {dlg.senderName}
                        </button>{' '}
                        → <span className="font-bold">{dlg.recipientName}</span>
                      </div>
                      <div className="p-2.5 rounded-lg bg-white border border-slate-200 text-slate-800">
                        {dlg.content}
                      </div>
                      {dlg.attachmentName && dlg.attachmentData && (
                        <button
                          type="button"
                          onClick={() =>
                            setPreviewAttachment({
                              name: dlg.attachmentName,
                              dataUrl: dlg.attachmentData,
                            })
                          }
                          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-sky-100 text-[#004A8F] font-bold cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                          <span>Просмотреть файл: {dlg.attachmentName}</span>
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 space-y-4">
                <h3 className="text-lg font-extrabold text-slate-900">
                  {lang === 'ru'
                    ? 'Управление модераторами и ролями'
                    : 'Manage Moderators & Roles'}
                </h3>
                <div className="space-y-3">
                  {allUsers.map((u) => (
                    <div
                      key={u.uid}
                      className="p-4 rounded-xl border border-slate-200 bg-white flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <UserCheck className="w-4 h-4 text-[#004A8F] shrink-0" />
                          <span className="text-xs font-bold text-slate-900 truncate">
                            {u.displayName}
                          </span>
                        </div>
                        <div className="text-[11px] text-slate-500 truncate mt-0.5">
                          {u.department} · {u.email}
                        </div>
                      </div>

                      <select
                        value={u.role}
                        onChange={(e) =>
                          onChangeUserRole(u.uid, e.target.value as UserRole)
                        }
                        className="px-2.5 py-1.5 rounded-lg border border-slate-300 text-xs font-bold bg-slate-50 cursor-pointer"
                      >
                        <option value="guest">Гость</option>
                        <option value="student">Студент</option>
                        <option value="moderator">Модератор</option>
                        <option value="admin">Админ</option>
                      </select>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Sender Profile Modal (Clicking any sender in Messages opens their page!) */}
      {viewedUser && (
        <div
          onClick={() => setViewedUser(null)}
          className="fixed inset-0 z-[60] bg-black/70 flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 rounded-2xl max-w-md w-full p-6 space-y-4 shadow-2xl"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-full bg-[#004A8F] text-white font-extrabold text-lg flex items-center justify-center overflow-hidden shrink-0">
                  {viewedUser.profile?.avatarUrl ? (
                    <img
                      src={viewedUser.profile.avatarUrl}
                      alt={viewedUser.name}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    viewedUser.name.slice(0, 2).toUpperCase()
                  )}
                </div>
                <div>
                  <h4 className="text-base font-extrabold text-slate-900">
                    {viewedUser.name}
                  </h4>
                  <p className="text-xs font-bold text-[#004A8F]">
                    {viewedUser.profile
                      ? roleLabelMap[viewedUser.profile.role][lang]
                      : lang === 'ru'
                      ? 'Посетитель / Гость'
                      : 'Guest Visitor'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setViewedUser(null)}
                className="p-1 rounded hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2 text-xs text-slate-600 border-t border-slate-200 pt-3">
              <div>
                <span className="font-bold text-slate-800">
                  {lang === 'ru' ? 'Подразделение / Группа: ' : 'Group / Org: '}
                </span>
                {viewedUser.profile?.studentGroup ||
                  'Внешний участник портала СамГТУ'}
              </div>
              <div>
                <span className="font-bold text-slate-800">
                  {lang === 'ru' ? 'Кафедра / Отдел: ' : 'Department: '}
                </span>
                {viewedUser.profile?.department || '—'}
              </div>
              {viewedUser.profile?.email && (
                <div>
                  <span className="font-bold text-slate-800">E-mail: </span>
                  {viewedUser.profile.email}
                </div>
              )}
              <div className="pt-1">
                <span className="font-bold text-slate-800 block mb-1">
                  {lang === 'ru' ? 'О пользователе:' : 'About:'}
                </span>
                <p className="p-3 rounded-xl bg-slate-50 border border-slate-200 leading-relaxed">
                  {viewedUser.profile?.bio ||
                    (lang === 'ru'
                      ? 'Описание профиля пока не заполнено.'
                      : 'No bio provided yet.')}
                </p>
              </div>
            </div>

            {/* User's Projects if they are an author */}
            {projects.filter((p) => p.authorId === viewedUser.uid).length > 0 && (
              <div className="space-y-2 pt-2 border-t border-slate-200">
                <div className="text-xs font-bold text-slate-800">
                  {lang === 'ru' ? 'Проекты пользователя:' : 'User Projects:'}
                </div>
                {projects
                  .filter((p) => p.authorId === viewedUser.uid)
                  .map((p) => (
                    <button
                      key={p.id}
                      onClick={() => {
                        setViewedUser(null);
                        onOpenProject(p, 'messages');
                        onClose();
                      }}
                      className="w-full text-left p-2.5 rounded-lg bg-sky-50 hover:bg-sky-100 text-xs font-bold text-[#004A8F] cursor-pointer block"
                    >
                      {p.title} →
                    </button>
                  ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Inline File Attachment Preview Modal */}
      <AttachmentViewerModal
        file={previewAttachment}
        onClose={() => setPreviewAttachment(null)}
        lang={lang}
      />
    </div>
  );
};
