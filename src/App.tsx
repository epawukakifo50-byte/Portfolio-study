/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import {
  onAuthStateChanged,
  signInWithPopup,
  signOut,
} from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  ArrowUpDown,
  Bell,
  Bookmark,
  CheckCircle2,
  FolderPlus,
  LayoutGrid,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Menu,
  MessageSquare,
  Phone,
  Search,
  Shield,
  SlidersHorizontal,
  User,
  X,
} from 'lucide-react';
import {
  auth,
  db,
  googleProvider,
  handleFirestoreError,
  OperationType,
} from './firebase';
import {
  FeedbackMessageItem,
  Language,
  PortfolioProjectItem,
  ProjectCategory,
  ProjectReviewCard,
  UserNotificationItem,
  UserProfileData,
  UserRole,
} from './types';
import { CATEGORY_LABELS, TRANSLATIONS } from './i18n/translations';
import {
  CAMPUS_PHOTOS,
  createBlankProjectSections,
  SEED_MESSAGES,
  SEED_NOTIFICATIONS,
  SEED_PROJECTS,
  SEED_USERS,
} from './data/seedProjects';
import { SamgtuLogo } from './components/SamgtuLogo';
import { ProjectCardView } from './components/ProjectCardView';
import { EditorTab, ProjectEditorModal } from './components/ProjectEditorModal';
import { CabinetTab, UserCabinetModal } from './components/UserCabinetModal';
import { SamgtuAuthModal } from './components/SamgtuAuthModal';
import { computeSha256Short, encryptPayload } from './utils/crypto';

const HERO_SLIDES = [
  {
    src: CAMPUS_PHOTOS.university,
    alt: 'Главный корпус Самарского государственного технического университета',
  },
  {
    src: CAMPUS_PHOTOS.designSchool,
    alt: 'Творческая мастерская Высшей школы дизайна и архитектуры СамГТУ',
  },
  {
    src: CAMPUS_PHOTOS.engineeringLab,
    alt: 'Инженерная лаборатория промышленного дизайна СамГТУ',
  },
];

export default function App() {
  const [lang, setLang] = useState<Language>('ru');
  const t = TRANSLATIONS[lang];

  // Hero subtle slow slideshow index
  const [heroSlideIdx, setHeroSlideIdx] = useState(0);

  // Auth & User State
  const [currentUser, setCurrentUser] = useState<UserProfileData | null>(null);
  const [isAuthReady, setIsAuthReady] = useState(false);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authInitialRole, setAuthInitialRole] = useState<UserRole>('student');
  const [authReasonNotice, setAuthReasonNotice] = useState<string | null>(null);
  const [pendingPublishAfterAuth, setPendingPublishAfterAuth] = useState(false);

  // App Data State
  const [projects, setProjects] = useState<PortfolioProjectItem[]>(SEED_PROJECTS);
  const [messages, setMessages] = useState<FeedbackMessageItem[]>(SEED_MESSAGES);
  const [notifications, setNotifications] =
    useState<UserNotificationItem[]>(SEED_NOTIFICATIONS);
  const [allUsers, setAllUsers] = useState<UserProfileData[]>(SEED_USERS);
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('samgtu_favorites');
      return saved ? JSON.parse(saved) : ['seed_arch_costume_01'];
    } catch {
      return ['seed_arch_costume_01'];
    }
  });

  // Navigation & Filtering State (Filter as dedicated tab!)
  const [selectedProjectId, setSelectedProjectId] = useState<string | null>(
    null
  );
  const [catalogModeTab, setCatalogModeTab] = useState<'catalog' | 'filters'>(
    'catalog'
  );
  const [selectedCategory, setSelectedCategory] =
    useState<ProjectCategory>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortOrder, setSortOrder] = useState<'newest' | 'oldest'>('newest');
  const [onlyFavorites, setOnlyFavorites] = useState(false);
  const [infoDrawer, setInfoDrawer] = useState<
    | null
    | 'about_portfolio'
    | 'about_school'
    | 'contests'
    | 'university'
    | 'contact'
  >(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Modals & Navigation Return-State Machine (Prevents windows from throwing users into unexpected states!)
  const [editorModalOpen, setEditorModalOpen] = useState(false);
  const [editorInitialTab, setEditorInitialTab] = useState<EditorTab>('basics');
  const [editingProject, setEditingProject] =
    useState<PortfolioProjectItem | null>(null);
  const [cabinetOpen, setCabinetOpen] = useState(false);
  const [cabinetTab, setCabinetTab] = useState<CabinetTab>('notifications');
  const [returnToCabinetTab, setReturnToCabinetTab] =
    useState<CabinetTab | null>(null);
  const [projectOpenedFromCabinetTab, setProjectOpenedFromCabinetTab] =
    useState<CabinetTab | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 5000);
  };

  // Escape key closes info modal cleanly
  useEffect(() => {
    if (!infoDrawer) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setInfoDrawer(null);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [infoDrawer]);

  // Gentle slow slideshow at top of landing page (every 7 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      setHeroSlideIdx((prev) => (prev + 1) % HERO_SLIDES.length);
    }, 7000);
    return () => clearInterval(timer);
  }, []);

  // Persist favorites
  useEffect(() => {
    try {
      localStorage.setItem('samgtu_favorites', JSON.stringify(favoriteIds));
    } catch {
      // ignore storage errors
    }
  }, [favoriteIds]);

  // 1. Firebase Auth Listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (fbUser) => {
      if (fbUser) {
        const isBootstrapAdmin = fbUser.email === 'epawukakifo50@gmail.com';
        const defaultRole: UserRole = isBootstrapAdmin ? 'admin' : 'student';
        const profile: UserProfileData = {
          uid: fbUser.uid,
          displayName: fbUser.displayName || 'Студент СамГТУ',
          email: fbUser.email || 'student@samgtu.ru',
          studentGroup: isBootstrapAdmin
            ? 'Проектный офис СамГТУ'
            : 'ФАиД · Группа ДИЗ-31, 3 курс',
          department: 'Факультет архитектуры и дизайна (ФАиД)',
          role: defaultRole,
          avatarUrl: fbUser.photoURL || undefined,
          bio: isBootstrapAdmin
            ? 'Системное администрирование портала портфолио СамГТУ.'
            : 'Студент Самарского государственного технического университета.',
          notifyOnFeedback: true,
          notifyOnModeration: true,
        };
        setCurrentUser(profile);
        setAllUsers((prev) =>
          prev.some((u) => u.uid === profile.uid) ? prev : [profile, ...prev]
        );

        if (fbUser.emailVerified) {
          try {
            await setDoc(
              doc(db, 'users', fbUser.uid),
              {
                uid: fbUser.uid,
                displayName: profile.displayName.slice(0, 120),
                studentGroup: profile.studentGroup.slice(0, 80),
                department: profile.department.slice(0, 120),
                role: profile.role,
                notifyOnFeedback: true,
                notifyOnModeration: true,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
              },
              { merge: true }
            );
          } catch {
            // ignore if exists
          }
        }
      }
      setIsAuthReady(true);
    });
    return () => unsub();
  }, []);

  // 2. Real-time Firestore Synchronization for Approved Public Projects
  useEffect(() => {
    if (!isAuthReady) return;
    const qProjects = query(
      collection(db, 'projects'),
      where('visibility', '==', 'public'),
      where('status', '==', 'approved')
    );
    const unsub = onSnapshot(
      qProjects,
      (snap) => {
        const remoteProjects: PortfolioProjectItem[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          remoteProjects.push({
            id: d.id,
            authorId: d.authorId,
            authorName: d.authorName,
            authorGroup: d.authorGroup,
            title: d.title,
            subtitle: d.subtitle,
            category: d.category,
            concept: d.concept,
            inspiration: d.inspiration,
            coverImage: d.coverImage,
            sectionsJson: d.sectionsJson,
            bgColor: d.bgColor || '#FFFFFF',
            textColor: d.textColor || '#111827',
            fontSize: d.fontSize || 'md',
            textAlign: d.textAlign || 'left',
            layoutMode: d.layoutMode || 'classic_split',
            status: d.status,
            moderationComment: d.moderationComment || '',
            visibility: 'public',
            createdAtMs: d.createdAt?.toMillis?.() || Date.now(),
            updatedAtMs: d.updatedAt?.toMillis?.() || Date.now(),
          });
        });

        if (remoteProjects.length > 0) {
          setProjects((prev) => {
            const map = new Map<string, PortfolioProjectItem>();
            prev.forEach((p) => map.set(p.id, p));
            remoteProjects.forEach((p) => map.set(p.id, p));
            return Array.from(map.values());
          });
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'projects');
        } catch {
          // Handled
        }
      }
    );
    return () => unsub();
  }, [isAuthReady]);

  // 3. Real-time Firestore Synchronization for Notifications
  useEffect(() => {
    if (!isAuthReady || !auth.currentUser?.emailVerified) return;
    const uid = auth.currentUser.uid;
    const qNotifs = query(
      collection(db, 'notifications'),
      where('recipientId', '==', uid)
    );
    const unsubNotifs = onSnapshot(
      qNotifs,
      (snap) => {
        const remoteNotifs: UserNotificationItem[] = [];
        snap.forEach((docSnap) => {
          const d = docSnap.data();
          remoteNotifs.push({
            id: d.id,
            recipientId: d.recipientId,
            senderId: d.senderId,
            type: d.type,
            title: d.title,
            body: d.body,
            projectId: d.projectId,
            read: Boolean(d.read),
            createdAtMs: d.createdAt?.toMillis?.() || Date.now(),
          });
        });
        if (remoteNotifs.length > 0) {
          setNotifications((prev) => {
            const map = new Map<string, UserNotificationItem>();
            prev.forEach((n) => map.set(n.id, n));
            remoteNotifs.forEach((n) => map.set(n.id, n));
            return Array.from(map.values());
          });
        }
      },
      (err) => {
        try {
          handleFirestoreError(err, OperationType.LIST, 'notifications');
        } catch {
          // Handled
        }
      }
    );
    return () => unsubNotifs();
  }, [isAuthReady, currentUser?.uid]);

  // Authentication Handlers
  const openAuthModal = (
    targetRole: UserRole = 'student',
    reason: string | null = null
  ) => {
    setAuthInitialRole(targetRole);
    setAuthReasonNotice(reason);
    setAuthModalOpen(true);
  };

  const handleGoogleLogin = async () => {
    try {
      await signInWithPopup(auth, googleProvider);
      setAuthModalOpen(false);
      setAuthReasonNotice(null);
      if (pendingPublishAfterAuth) {
        setPendingPublishAfterAuth(false);
        setEditingProject(null);
        setEditorModalOpen(true);
      }
    } catch {
      showToast(
        lang === 'ru'
          ? 'Вход через Google заблокирован браузером. Используйте вход по логину АИС СамГТУ.'
          : 'Google popup blocked. Please use SamSTU credentials login.'
      );
    }
  };

  const handleVerifiedLogin = (role: UserRole, verifiedLoginId: string) => {
    if (role === 'guest') {
      const guestUser: UserProfileData = {
        uid: 'guest_visitor',
        displayName: lang === 'ru' ? 'Гость портала СамГТУ' : 'SamSTU Guest',
        email: 'guest@samgtu.ru',
        studentGroup:
          lang === 'ru'
            ? 'Гостевой доступ (только просмотр и комментарии)'
            : 'Guest Access (View & Comment Only)',
        department: lang === 'ru' ? 'Посетитель сайта' : 'Portal Visitor',
        role: 'guest',
        bio: 'Гостевой профиль для просмотра портфолио студентов СамГТУ и отправки комментариев.',
        notifyOnFeedback: true,
        notifyOnModeration: false,
      };
      setCurrentUser(guestUser);
      setAuthModalOpen(false);
      setAuthReasonNotice(null);
      setPendingPublishAfterAuth(false);
      showToast(
        lang === 'ru'
          ? 'Вы вошли как Гость. Можно смотреть работы и оставлять комментарии.'
          : 'Entered as Guest. You can browse works and send feedback.'
      );
      return;
    }

    const matched =
      allUsers.find(
        (u) =>
          u.role === role &&
          (u.studentCardId?.toLowerCase() === verifiedLoginId ||
            u.email.toLowerCase() === verifiedLoginId)
      ) ||
      allUsers.find((u) => u.role === role) ||
      SEED_USERS[0];

    setCurrentUser({ ...matched });
    setAuthModalOpen(false);
    setAuthReasonNotice(null);
    showToast(
      lang === 'ru'
        ? `Личность подтверждена (АИС СамГТУ): ${matched.displayName}`
        : `Identity verified (SamSTU): ${matched.displayName}`
    );

    if (pendingPublishAfterAuth) {
      setPendingPublishAfterAuth(false);
      setEditingProject(null);
      setEditorModalOpen(true);
    }
  };

  const handleRequestRoleSwitch = (targetRole: UserRole) => {
    if (targetRole === 'guest') {
      handleVerifiedLogin('guest', 'guest_visitor');
      return;
    }
    openAuthModal(
      targetRole,
      lang === 'ru'
        ? `Для переключения на роль «${
            targetRole === 'student'
              ? 'Студент'
              : targetRole === 'moderator'
              ? 'Модератор'
              : 'Администратор'
          }» необходимо подтвердить личность в АИС СамГТУ.`
        : `Identity verification via SamSTU AIS is required to switch to ${targetRole}.`
    );
  };

  const handlePublishClick = () => {
    if (!currentUser || currentUser.role === 'guest') {
      setPendingPublishAfterAuth(true);
      openAuthModal(
        'student',
        currentUser?.role === 'guest'
          ? lang === 'ru'
            ? 'У роли «Гость» нет прав на публикацию работ (доступен только просмотр и комментирование). Подтвердите вход как Студент СамГТУ.'
            : 'Guest role cannot submit projects (commenting only). Please sign in as a SamSTU Student.'
          : lang === 'ru'
          ? 'Чтобы выложить свой проект, подтвердите личность через личный кабинет СамГТУ.'
          : 'Please sign in via SamSTU Student Portal to publish a project.'
      );
      return;
    }
    setEditingProject(null);
    setEditorInitialTab('basics');
    setReturnToCabinetTab(null);
    setEditorModalOpen(true);
  };

  const handleCloseEditor = () => {
    setEditorModalOpen(false);
    if (returnToCabinetTab) {
      setCabinetTab(returnToCabinetTab);
      setCabinetOpen(true);
      setReturnToCabinetTab(null);
    }
  };

  const handleToggleFavorite = (projectId: string) => {
    setFavoriteIds((prev) =>
      prev.includes(projectId)
        ? prev.filter((id) => id !== projectId)
        : [...prev, projectId]
    );
  };

  const handleSaveProject = async (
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
  ) => {
    const id =
      existingId ||
      `proj_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`;
    const isStaff =
      currentUser?.role === 'moderator' || currentUser?.role === 'admin';
    const existingProj = existingId
      ? projects.find((p) => p.id === existingId)
      : undefined;
    const nextStatus = existingProj
      ? isStaff
        ? existingProj.status
        : 'pending'
      : isStaff
      ? 'approved'
      : 'pending';
    const now = Date.now();

    const newProject: PortfolioProjectItem = {
      ...projectData,
      id,
      status: nextStatus,
      moderationComment: isStaff
        ? existingProj?.moderationComment ||
          'Опубликовано / обновлено модератором СамГТУ'
        : 'Ожидает предварительного просмотра и одобрения модератором',
      visibility: 'public',
      createdAtMs: existingProj?.createdAtMs || now,
      updatedAtMs: now,
    };

    setProjects((prev) => {
      const exists = prev.some((p) => p.id === id);
      if (exists) {
        return prev.map((p) => (p.id === id ? newProject : p));
      }
      return [newProject, ...prev];
    });

    const modNotif: UserNotificationItem = {
      id: `notif_${now}`,
      recipientId: 'moderator_staff_01',
      senderId: currentUser?.uid || 'student_alina_01',
      type: 'moderation_request',
      title: existingId
        ? 'Проект обновлен и готов к проверке'
        : 'Новый проект студента ожидает модерации',
      body: `${newProject.authorName} (${newProject.authorGroup}) сохранил(а) проект «${newProject.title}».`,
      projectId: id,
      read: false,
      createdAtMs: now,
    };
    setNotifications((prev) => [modNotif, ...prev]);

    if (auth.currentUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'projects', id), {
          id,
          authorId: auth.currentUser.uid,
          authorName: newProject.authorName.slice(0, 120),
          authorGroup: newProject.authorGroup.slice(0, 80),
          title: newProject.title.slice(0, 200),
          subtitle: newProject.subtitle.slice(0, 200),
          category: newProject.category,
          concept: newProject.concept.slice(0, 2000),
          inspiration: newProject.inspiration.slice(0, 2000),
          coverImage: newProject.coverImage.slice(0, 400000),
          sectionsJson: newProject.sectionsJson.slice(0, 450000),
          bgColor: newProject.bgColor.slice(0, 32),
          textColor: newProject.textColor.slice(0, 32),
          fontSize: newProject.fontSize,
          textAlign: newProject.textAlign,
          layoutMode: newProject.layoutMode,
          status: nextStatus,
          moderationComment: newProject.moderationComment.slice(0, 1000),
          visibility: 'public',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.WRITE, `projects/${id}`);
        } catch {
          // Logged
        }
      }
    }

    showToast(
      existingId
        ? lang === 'ru'
          ? 'Проект, этапы работы и оформление страницы сохранены!'
          : 'Project, work stages & page styling saved!'
        : isStaff
        ? lang === 'ru'
          ? 'Проект опубликован в каталоге СамГТУ!'
          : 'Project published!'
        : lang === 'ru'
        ? 'Проект отправлен модератору на проверку! Вы можете открыть его в Личном кабинете.'
        : 'Project submitted for moderation!'
    );
  };

  const handleAddExpertReview = async (
    projectId: string,
    review: ProjectReviewCard
  ) => {
    setProjects((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        let parsed = createBlankProjectSections();
        try {
          const obj = JSON.parse(p.sectionsJson);
          if (obj) parsed = { ...parsed, ...obj };
        } catch {
          // fallback
        }
        const nextSections = {
          ...parsed,
          reviews: [...(parsed.reviews || []), review],
        };
        return {
          ...p,
          sectionsJson: JSON.stringify(nextSections),
          updatedAtMs: Date.now(),
        };
      })
    );
    showToast(
      lang === 'ru'
        ? 'Официальная рецензия комиссии СамГТУ добавлена к проекту!'
        : 'Official SamSTU jury review published!'
    );
  };

  const handleDeleteProject = async (projectId: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== projectId));
    if (selectedProjectId === projectId) {
      setSelectedProjectId(null);
    }
    if (auth.currentUser?.emailVerified && !projectId.startsWith('seed_')) {
      try {
        await deleteDoc(doc(db, 'projects', projectId));
      } catch (err) {
        try {
          handleFirestoreError(
            err,
            OperationType.DELETE,
            `projects/${projectId}`
          );
        } catch {
          // Logged
        }
      }
    }
    showToast(
      lang === 'ru'
        ? 'Проект удален из портфолио.'
        : 'Project deleted from portfolio.'
    );
  };

  const handleModerateProject = async (
    projectId: string,
    status: 'approved' | 'rejected',
    comment: string
  ) => {
    const target = projects.find((p) => p.id === projectId);
    setProjects((prev) =>
      prev.map((p) =>
        p.id === projectId
          ? {
              ...p,
              status,
              moderationComment: comment,
              updatedAtMs: Date.now(),
            }
          : p
      )
    );

    if (target) {
      const notif: UserNotificationItem = {
        id: `notif_mod_${Date.now()}`,
        recipientId: target.authorId,
        senderId: currentUser?.uid || 'moderator_staff_01',
        type: 'moderation_result',
        title:
          status === 'approved'
            ? `Ваш проект «${target.title}» одобрен и выложен на сайт!`
            : `Проект «${target.title}» возвращен на доработку`,
        body: comment,
        projectId,
        read: false,
        createdAtMs: Date.now(),
      };
      setNotifications((prev) => [notif, ...prev]);
    }

    if (auth.currentUser?.emailVerified && !projectId.startsWith('seed_')) {
      try {
        await updateDoc(doc(db, 'projects', projectId), {
          status,
          moderationComment: comment.slice(0, 1000),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        try {
          handleFirestoreError(
            err,
            OperationType.UPDATE,
            `projects/${projectId}`
          );
        } catch {
          // Logged
        }
      }
    }

    showToast(
      status === 'approved'
        ? lang === 'ru'
          ? 'Проект одобрен и опубликован на главной странице!'
          : 'Project approved and published!'
        : lang === 'ru'
        ? 'Проект отклонен, уведомление отправлено студенту.'
        : 'Project rejected, student notified.'
    );
  };

  const handleSendFeedback = async (payload: {
    projectId: string;
    projectTitle: string;
    recipientId: string;
    recipientName: string;
    senderName: string;
    content: string;
    attachmentName: string;
    attachmentData: string;
  }) => {
    const msgId = `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`;
    const encrypted = await encryptPayload(
      JSON.stringify({
        content: payload.content,
        attachmentName: payload.attachmentName,
        sender: payload.senderName,
      })
    );
    const digest = await computeSha256Short(payload.content);
    const now = Date.now();
    const senderUid = currentUser?.uid || 'guest_visitor';

    const newMsg: FeedbackMessageItem = {
      id: msgId,
      projectId: payload.projectId,
      projectTitle: payload.projectTitle,
      senderId: senderUid,
      senderName: payload.senderName,
      recipientId: payload.recipientId,
      recipientName: payload.recipientName,
      content: payload.content,
      encryptedPayload: `${encrypted}#SHA256:${digest}`,
      attachmentName: payload.attachmentName,
      attachmentData: payload.attachmentData,
      status: 'delivered',
      replyText: '',
      thread: [
        {
          id: `th_${now}`,
          senderId: senderUid,
          senderName: payload.senderName,
          text: payload.content,
          attachmentName: payload.attachmentName || undefined,
          attachmentData: payload.attachmentData || undefined,
          createdAtMs: now,
        },
      ],
      visibility: 'platform',
      createdAtMs: now,
      updatedAtMs: now,
    };

    setMessages((prev) => [newMsg, ...prev]);

    const authorNotif: UserNotificationItem = {
      id: `notif_fb_${now}`,
      recipientId: payload.recipientId,
      senderId: senderUid,
      type: 'new_feedback',
      title: `Новый отклик по проекту «${payload.projectTitle}»`,
      body: `${payload.senderName}: "${payload.content.slice(0, 120)}" ${
        payload.attachmentName ? `[Файл: ${payload.attachmentName}]` : ''
      }`,
      projectId: payload.projectId,
      read: false,
      createdAtMs: now,
    };
    setNotifications((prev) => [authorNotif, ...prev]);

    if (auth.currentUser?.emailVerified) {
      try {
        await setDoc(doc(db, 'messages', msgId), {
          id: msgId,
          projectId: payload.projectId,
          projectTitle: payload.projectTitle.slice(0, 200),
          senderId: auth.currentUser.uid,
          senderName: payload.senderName.slice(0, 120),
          recipientId: payload.recipientId,
          recipientName: payload.recipientName.slice(0, 120),
          content: payload.content.slice(0, 4000),
          encryptedPayload: newMsg.encryptedPayload.slice(0, 8000),
          attachmentName: payload.attachmentName.slice(0, 200),
          attachmentData: payload.attachmentData.slice(0, 350000),
          status: 'sent',
          replyText: '',
          visibility: 'platform',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        try {
          handleFirestoreError(err, OperationType.CREATE, `messages/${msgId}`);
        } catch {
          // Logged
        }
      }
    }
  };

  // Ongoing Multi-Turn Chat Reply Handler
  const handleReplyMessage = async (
    messageId: string,
    replyText: string,
    attachment?: { name: string; data: string }
  ) => {
    const now = Date.now();
    const senderUid = currentUser?.uid || 'student_alina_01';
    const senderName = currentUser?.displayName || 'Студент СамГТУ';

    setMessages((prev) =>
      prev.map((m) => {
        if (m.id !== messageId) return m;
        const existingThread =
          m.thread && m.thread.length > 0
            ? m.thread
            : [
                {
                  id: `th_init_${m.id}`,
                  senderId: m.senderId,
                  senderName: m.senderName,
                  text: m.content,
                  attachmentName: m.attachmentName || undefined,
                  attachmentData: m.attachmentData || undefined,
                  createdAtMs: m.createdAtMs,
                },
              ];
        return {
          ...m,
          status: 'replied',
          replyText,
          thread: [
            ...existingThread,
            {
              id: `th_${now}`,
              senderId: senderUid,
              senderName,
              text: replyText,
              attachmentName: attachment?.name,
              attachmentData: attachment?.data,
              createdAtMs: now,
            },
          ],
          updatedAtMs: now,
        };
      })
    );

    const targetMsg = messages.find((m) => m.id === messageId);
    if (targetMsg) {
      const statusNotif: UserNotificationItem = {
        id: `notif_reply_${now}`,
        recipientId: targetMsg.senderId,
        senderId: senderUid,
        type: 'message_status',
        title: `Новое сообщение в диалоге по проекту «${targetMsg.projectTitle}»`,
        body: `${senderName}: "${replyText.slice(0, 120)}"`,
        projectId: targetMsg.projectId,
        read: false,
        createdAtMs: now,
      };
      setNotifications((prev) => [statusNotif, ...prev]);
    }
    showToast(
      lang === 'ru'
        ? 'Ответное сообщение отправлено в переписку!'
        : 'Reply message sent!'
    );
  };

  const handleMarkMessageRead = async (messageId: string) => {
    setMessages((prev) =>
      prev.map((m) =>
        m.id === messageId ? { ...m, status: 'read', updatedAtMs: Date.now() } : m
      )
    );
  };

  const handleUpdateProfile = async (updates: Partial<UserProfileData>) => {
    if (!currentUser) return;
    const updated = { ...currentUser, ...updates };
    setCurrentUser(updated);
    setAllUsers((prev) => {
      const exists = prev.some((u) => u.uid === updated.uid);
      if (exists) return prev.map((u) => (u.uid === updated.uid ? updated : u));
      return [updated, ...prev];
    });
  };

  const handleChangeUserRole = async (uid: string, newRole: UserRole) => {
    setAllUsers((prev) =>
      prev.map((u) => (u.uid === uid ? { ...u, role: newRole } : u))
    );
    if (currentUser?.uid === uid) {
      setCurrentUser((prev) => (prev ? { ...prev, role: newRole } : prev));
    }
    showToast(
      lang === 'ru'
        ? `Роль пользователя обновлена: ${newRole.toUpperCase()}`
        : `User role updated: ${newRole.toUpperCase()}`
    );
  };

  // Active Filter Count for the dedicated Filter Tab badge
  const activeFilterCount =
    (selectedCategory !== 'all' ? 1 : 0) +
    (searchQuery.trim() ? 1 : 0) +
    (onlyFavorites ? 1 : 0) +
    (sortOrder !== 'newest' ? 1 : 0);

  const visibleProjects = useMemo(() => {
    const isStaff =
      currentUser?.role === 'moderator' || currentUser?.role === 'admin';
    return projects
      .filter((p) => {
        if (
          p.status !== 'approved' &&
          !isStaff &&
          p.authorId !== currentUser?.uid
        ) {
          return false;
        }
        if (selectedCategory !== 'all' && p.category !== selectedCategory) {
          return false;
        }
        if (onlyFavorites && !favoriteIds.includes(p.id)) {
          return false;
        }
        if (searchQuery.trim()) {
          const q = searchQuery.toLowerCase();
          if (
            !p.title.toLowerCase().includes(q) &&
            !(p.titleEn?.toLowerCase().includes(q)) &&
            !p.authorName.toLowerCase().includes(q) &&
            !p.authorGroup.toLowerCase().includes(q) &&
            !p.concept.toLowerCase().includes(q) &&
            !p.subtitle.toLowerCase().includes(q)
          ) {
            return false;
          }
        }
        return true;
      })
      .sort((a, b) =>
        sortOrder === 'newest'
          ? b.createdAtMs - a.createdAtMs
          : a.createdAtMs - b.createdAtMs
      );
  }, [
    projects,
    currentUser,
    selectedCategory,
    onlyFavorites,
    favoriteIds,
    searchQuery,
    sortOrder,
  ]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === selectedProjectId) || null,
    [projects, selectedProjectId]
  );

  // Role-aware unread notification count matching UserCabinetModal exactly
  const unreadNotifCount = useMemo(() => {
    if (!currentUser) return 0;
    const isStaff =
      currentUser.role === 'moderator' || currentUser.role === 'admin';
    return notifications.filter((n) => {
      if (n.read) return false;
      if (isStaff) return true;
      if (currentUser.role === 'guest') {
        return n.recipientId === currentUser.uid || n.recipientId === 'guest_visitor';
      }
      return (
        n.recipientId === currentUser.uid ||
        (currentUser.studentCardId === 's23-diz-014' &&
          n.recipientId === 'student_alina_01')
      );
    }).length;
  }, [notifications, currentUser]);

  const ribbonCategories: ProjectCategory[] = [
    'all',
    'graphic_design',
    'costume_design',
    'environment_design',
    'industrial_design',
    'costume_construction',
    'engineering_lab',
  ];

  const activeAuthorProfile = activeProject
    ? allUsers.find((u) => u.uid === activeProject.authorId) || null
    : null;

  return (
    <div className="min-h-screen bg-white text-slate-900 flex flex-col">
      {activeProject ? (
        <ProjectCardView
          project={activeProject}
          authorProfile={activeAuthorProfile}
          lang={lang}
          onChangeLang={setLang}
          onBack={() => {
            setSelectedProjectId(null);
            setProjectOpenedFromCabinetTab(null);
          }}
          openedFromCabinet={Boolean(projectOpenedFromCabinetTab)}
          onReturnToCabinet={() => {
            const targetTab = projectOpenedFromCabinetTab || 'notifications';
            setSelectedProjectId(null);
            setProjectOpenedFromCabinetTab(null);
            setCabinetTab(targetTab);
            setCabinetOpen(true);
          }}
          onOpenCabinet={(tab = 'profile') => {
            setCabinetTab(tab);
            setCabinetOpen(true);
          }}
          onOpenAuth={() => openAuthModal('student', null)}
          unreadNotifCount={unreadNotifCount}
          onOpenInfo={(section) => setInfoDrawer(section)}
          onSelectCategory={(cat) => {
            setSelectedCategory(cat);
            setCatalogModeTab('catalog');
          }}
          isFavorite={favoriteIds.includes(activeProject.id)}
          onToggleFavorite={handleToggleFavorite}
          currentUser={currentUser}
          onEditProject={(proj) => {
            setEditingProject(proj);
            setEditorInitialTab('basics');
            setReturnToCabinetTab(null);
            setEditorModalOpen(true);
          }}
          onDeleteProject={handleDeleteProject}
          onModerateProject={handleModerateProject}
          onAddExpertReview={handleAddExpertReview}
          onSendFeedback={handleSendFeedback}
          projectMessages={messages.filter(
            (m) => m.projectId === activeProject.id
          )}
        />
      ) : (
        <>
          {/* TOP NAVIGATION BAR — Unified Dignified SamGTU Deep Navy Header with Crisp Typography */}
          <header className="w-full bg-[#002F6C] text-white sticky top-0 z-30 border-b border-white/10 shadow-sm">
            <div className="max-w-6xl mx-auto px-4 sm:px-8 h-16 flex items-center justify-between gap-6">
              {/* Zone 1: Official White SamGTU EPS Logo */}
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setOnlyFavorites(false);
                  setCatalogModeTab('catalog');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center shrink-0 cursor-pointer hover:opacity-90 transition-opacity"
                title="СамГТУ — На главную"
              >
                <SamgtuLogo variant="blue" size="md" />
              </button>

              {/* Zone 2: Clean, Single-Line, High-Contrast Navigation Links */}
              <nav className="hidden lg:flex items-center gap-6 text-sm font-semibold text-white/90">
                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    setOnlyFavorites(false);
                    setCatalogModeTab('catalog');
                    window.scrollTo({ top: 0, behavior: 'smooth' });
                  }}
                  className="py-1.5 border-b-2 border-[#00BFFF] text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.navPortfolio}
                </button>
                <button
                  onClick={() => setInfoDrawer('about_school')}
                  className="py-1.5 border-b-2 border-transparent hover:border-sky-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.navSchool}
                </button>
                <button
                  onClick={() => setInfoDrawer('contests')}
                  className="py-1.5 border-b-2 border-transparent hover:border-sky-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.navContests}
                </button>
                <button
                  onClick={() => {
                    setSelectedCategory('all');
                    setCatalogModeTab('catalog');
                    const el = document.getElementById('projects-catalog');
                    el?.scrollIntoView({ behavior: 'smooth' });
                  }}
                  className="py-1.5 border-b-2 border-transparent hover:border-sky-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.navAllProjects}
                </button>
                <button
                  onClick={() => setInfoDrawer('university')}
                  className="py-1.5 border-b-2 border-transparent hover:border-sky-300 hover:text-white transition-colors cursor-pointer whitespace-nowrap shrink-0"
                >
                  {t.navUniversity}
                </button>
              </nav>

              {/* Zone 3: Compact Language Toggle + Account Action */}
              <div className="flex items-center gap-2.5 shrink-0">
                <div
                  className="inline-flex items-center rounded-lg bg-white/10 p-0.5 text-[11px] font-extrabold"
                  title="Переключение языка (Русский / English)"
                >
                  <button
                    onClick={() => setLang('ru')}
                    className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                      lang === 'ru'
                        ? 'bg-white text-[#002F6C]'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    RU
                  </button>
                  <button
                    onClick={() => setLang('en')}
                    className={`px-2 py-1 rounded-md transition-colors cursor-pointer ${
                      lang === 'en'
                        ? 'bg-white text-[#002F6C]'
                        : 'text-white/80 hover:text-white'
                    }`}
                  >
                    EN
                  </button>
                </div>

                {currentUser ? (
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setCabinetTab('notifications');
                        setCabinetOpen(true);
                      }}
                      className="relative p-2 rounded-lg bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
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
                      onClick={() => {
                        setCabinetTab('profile');
                        setCabinetOpen(true);
                      }}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-white text-[#002F6C] hover:bg-sky-50 text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors"
                    >
                      {currentUser.avatarUrl ? (
                        <img
                          src={currentUser.avatarUrl}
                          alt=""
                          className="w-4 h-4 rounded-full object-cover"
                        />
                      ) : (
                        <User className="w-3.5 h-3.5" />
                      )}
                      <span className="hidden sm:inline">{t.navCabinet}</span>
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => openAuthModal('student', null)}
                    className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-white text-[#002F6C] hover:bg-sky-50 text-xs font-extrabold cursor-pointer whitespace-nowrap transition-colors"
                  >
                    <LogIn className="w-3.5 h-3.5" />
                    <span>{t.navLogin}</span>
                  </button>
                )}

                <button
                  onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                  className="lg:hidden p-2 rounded-lg hover:bg-white/15 cursor-pointer"
                  aria-label="Меню"
                >
                  {mobileMenuOpen ? (
                    <X className="w-5 h-5" />
                  ) : (
                    <Menu className="w-5 h-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Mobile Nav Drawer */}
            {mobileMenuOpen && (
              <div className="lg:hidden bg-[#002555] text-white px-4 py-3 border-t border-white/10">
                <div className="grid grid-cols-2 gap-2 text-xs font-bold">
                  <button
                    onClick={() => {
                      setSelectedCategory('all');
                      setCatalogModeTab('catalog');
                      setMobileMenuOpen(false);
                    }}
                    className="p-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-left cursor-pointer"
                  >
                    {t.navPortfolio}
                  </button>
                  <button
                    onClick={() => {
                      setInfoDrawer('about_school');
                      setMobileMenuOpen(false);
                    }}
                    className="p-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-left cursor-pointer"
                  >
                    {t.navSchool}
                  </button>
                  <button
                    onClick={() => {
                      setInfoDrawer('contests');
                      setMobileMenuOpen(false);
                    }}
                    className="p-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-left cursor-pointer"
                  >
                    {t.navContests}
                  </button>
                  <button
                    onClick={() => {
                      setInfoDrawer('university');
                      setMobileMenuOpen(false);
                    }}
                    className="p-2.5 rounded-lg bg-white/10 hover:bg-white/15 text-left cursor-pointer"
                  >
                    {t.navUniversity}
                  </button>
                </div>
              </div>
            )}
          </header>

          {/* HERO SECTION WITH SUBTLE UNIVERSITY PHOTO SLIDESHOW THAT FADES SMOOTHLY INTO PURE WHITE ABOVE PROJECTS */}
          <section className="relative w-full overflow-hidden">
            {/* Background Cross-Fade University Slideshow (Strictly Top Hero Only) */}
            <div className="absolute inset-0 pointer-events-none select-none">
              {HERO_SLIDES.map((slide, idx) => (
                <img
                  key={slide.src}
                  src={slide.src}
                  alt={slide.alt}
                  referrerPolicy="no-referrer"
                  className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-[2000ms] ease-in-out ${
                    idx === heroSlideIdx ? 'opacity-100' : 'opacity-0'
                  }`}
                />
              ))}
              {/* Measured atmospheric scrim + smooth fade to pure white (#FFFFFF) before the student works grid */}
              <div className="absolute inset-0 bg-gradient-to-r from-white/95 via-white/85 to-sky-50/45" />
              <div className="absolute inset-0 bg-gradient-to-b from-sky-950/5 via-white/20 to-white" />
              <div className="absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-white via-white/90 to-transparent" />
            </div>

            <div className="relative z-10 max-w-6xl mx-auto w-full px-4 sm:px-8 pt-12 sm:pt-16 pb-12">
              <div className="max-w-2xl">
                <div className="text-xs font-bold text-[#004A8F] mb-3">
                  {lang === 'ru'
                    ? 'Самарский государственный технический университет · Витрина проектов'
                    : 'Samara State Technical University · Student Showcase'}
                </div>

                <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.12]">
                  <span className="block">{t.heroTitleLine1}</span>
                  <span className="block mt-1 text-[#004A8F]">
                    {t.heroTitleLine2}
                  </span>
                </h1>

                <p className="mt-4 text-sm sm:text-lg font-medium text-slate-700 max-w-xl leading-relaxed">
                  {t.heroSubtitle}
                </p>

                {/* Disciplined Hero Action Hierarchy: 1 Primary CTA + Clean Secondary Controls */}
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <button
                    onClick={handlePublishClick}
                    className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#D91A32] hover:bg-[#be152a] text-white text-xs sm:text-sm font-extrabold transition-colors cursor-pointer shadow-sm whitespace-nowrap"
                  >
                    <FolderPlus className="w-4 h-4" />
                    <span>+ {t.btnPublishProject}</span>
                  </button>

                  <button
                    onClick={() => setInfoDrawer('about_portfolio')}
                    className="px-5 py-3 rounded-xl bg-[#004A8F] hover:bg-[#003970] text-white text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.btnMorePortfolio}
                  </button>

                  <button
                    onClick={() => {
                      setSelectedCategory('engineering_lab');
                      setCatalogModeTab('catalog');
                      const el = document.getElementById('projects-catalog');
                      el?.scrollIntoView({ behavior: 'smooth' });
                    }}
                    className="px-4 py-3 rounded-xl bg-white/95 border border-slate-300 hover:border-[#004A8F] hover:text-[#004A8F] text-slate-800 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.btnLabProjects}
                  </button>

                  <button
                    onClick={() => setInfoDrawer('contact')}
                    className="px-4 py-3 rounded-xl bg-white/95 border border-slate-300 hover:border-[#004A8F] hover:text-[#004A8F] text-slate-800 text-xs sm:text-sm font-bold transition-colors cursor-pointer whitespace-nowrap"
                  >
                    {t.btnContactUs}
                  </button>
                </div>

                {/* Subtle Slideshow Indicator Dots */}
                <div className="mt-7 flex items-center gap-2">
                  {HERO_SLIDES.map((_, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setHeroSlideIdx(idx)}
                      aria-label={`Slide ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === heroSlideIdx
                          ? 'w-8 bg-[#004A8F]'
                          : 'w-2.5 bg-slate-400/60 hover:bg-slate-500'
                      }`}
                    />
                  ))}
                </div>
              </div>
            </div>
          </section>

      {/* MODERN BLUE-CYAN CATEGORY BAR */}
      <div
        id="projects-catalog"
        className="w-full max-w-6xl mx-auto px-4 sm:px-8 pt-2"
      >
        <div className="w-full rounded-2xl bg-gradient-to-r from-[#002F6C] via-[#004A8F] to-[#0284C7] p-2 shadow-sm overflow-x-auto">
          <div className="flex items-center justify-between gap-1.5 min-w-max">
            {ribbonCategories.map((cat) => {
              const active = selectedCategory === cat;
              return (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`text-xs sm:text-sm font-bold transition-all cursor-pointer whitespace-nowrap px-3.5 py-2 rounded-xl ${
                    active
                      ? 'bg-white text-[#002F6C] shadow-xs'
                      : 'text-white/90 hover:bg-white/15 hover:text-white'
                  }`}
                >
                  {CATEGORY_LABELS[cat][lang]}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* DEDICATED CATALOG / FILTERS TAB BAR */}
      <section className="max-w-6xl mx-auto w-full px-4 sm:px-8 pt-6 pb-2">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
          {/* Two Distinct Mode Tabs: Projects vs Filters */}
          <div className="inline-flex items-center bg-slate-100 p-1 rounded-xl gap-1">
            <button
              onClick={() => setCatalogModeTab('catalog')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                catalogModeTab === 'catalog'
                  ? 'bg-white text-[#002F6C] shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span>
                {lang === 'ru'
                  ? `Работы студентов (${visibleProjects.length})`
                  : `Student Works (${visibleProjects.length})`}
              </span>
            </button>

            <button
              onClick={() => setCatalogModeTab('filters')}
              className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs sm:text-sm font-bold transition-all cursor-pointer ${
                catalogModeTab === 'filters'
                  ? 'bg-[#004A8F] text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{lang === 'ru' ? 'Фильтры и поиск' : 'Filters & Search'}</span>
              {activeFilterCount > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-extrabold ${
                    catalogModeTab === 'filters'
                      ? 'bg-white text-[#004A8F]'
                      : 'bg-[#004A8F] text-white'
                  }`}
                >
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          {/* Right Quick Account / Guest / Role Access Bar */}
          <div className="flex flex-wrap items-center gap-2">
            {currentUser ? (
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-600 hidden sm:inline">
                  {lang === 'ru' ? 'Активный профиль:' : 'Active:'}{' '}
                  <strong className="text-[#002F6C]">
                    {currentUser.displayName}
                  </strong>
                </span>
                <button
                  onClick={() => {
                    setCabinetTab(
                      currentUser.role === 'admin'
                        ? 'admin'
                        : currentUser.role === 'moderator'
                        ? 'moderation'
                        : 'notifications'
                    );
                    setCabinetOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#002F6C] hover:bg-[#004A8F] text-white text-xs font-bold cursor-pointer whitespace-nowrap"
                >
                  <Shield className="w-3.5 h-3.5 text-[#00BFFF]" />
                  <span>
                    {currentUser.role === 'admin'
                      ? t.adminPanelBtn
                      : currentUser.role === 'moderator'
                      ? t.moderationQueueBadge
                      : t.navCabinet}
                  </span>
                </button>
              </div>
            ) : (
              <div className="flex flex-wrap items-center gap-1.5 text-xs">
                <button
                  onClick={() => handleVerifiedLogin('guest', 'guest_visitor')}
                  className="px-3 py-2 rounded-xl bg-sky-50 border border-sky-200 hover:bg-sky-100 text-[#004A8F] font-bold cursor-pointer"
                >
                  {lang === 'ru' ? 'Войти как Гость' : 'Enter as Guest'}
                </button>
                <button
                  onClick={() => openAuthModal('student', null)}
                  className="px-3.5 py-2 rounded-xl bg-[#004A8F] hover:bg-[#003970] text-white font-bold cursor-pointer"
                >
                  {lang === 'ru'
                    ? 'Вход в АИС СамГТУ (Студент / Модератор / Админ)'
                    : 'Sign In (SamSTU AIS)'}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* DEDICATED FILTERS TAB CONTENT */}
        {catalogModeTab === 'filters' && (
          <div className="mt-4 p-5 rounded-2xl bg-sky-50/70 border border-sky-200 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <h2 className="text-base font-extrabold text-[#002F6C]">
                  {lang === 'ru'
                    ? 'Расширенная фильтрация и поиск проектов'
                    : 'Project Filters & Keyword Search'}
                </h2>
                <p className="text-xs text-slate-600">
                  {lang === 'ru'
                    ? 'Подберите работы по ключевым словам, направлению факультета, новизне или избранному.'
                    : 'Filter student case studies by keyword, department, date, or favorites.'}
                </p>
              </div>
              <button
                onClick={() => {
                  setSelectedCategory('all');
                  setSearchQuery('');
                  setOnlyFavorites(false);
                  setSortOrder('newest');
                }}
                className="text-xs font-bold text-[#004A8F] hover:underline cursor-pointer"
              >
                {lang === 'ru' ? 'Сбросить все фильтры' : 'Reset all filters'}
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              {/* Keyword Search */}
              <div className="md:col-span-6">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {lang === 'ru'
                    ? 'Поиск по ключевым словам, автору или группе'
                    : 'Search by Keyword, Student, or Group'}
                </label>
                <div className="relative">
                  <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder={t.searchPlaceholder}
                    className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-slate-300 bg-white text-xs sm:text-sm focus:outline-none focus:border-[#004A8F]"
                  />
                  {searchQuery && (
                    <button
                      onClick={() => setSearchQuery('')}
                      className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700 cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              {/* Sort Order */}
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {lang === 'ru' ? 'Сортировка по новизне' : 'Sort Order'}
                </label>
                <button
                  onClick={() =>
                    setSortOrder((prev) =>
                      prev === 'newest' ? 'oldest' : 'newest'
                    )
                  }
                  className="w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-slate-300 bg-white hover:bg-slate-50 text-xs font-bold text-slate-800 cursor-pointer"
                >
                  <ArrowUpDown className="w-3.5 h-3.5 text-[#004A8F]" />
                  <span>
                    {sortOrder === 'newest' ? t.sortNewest : t.sortOldest}
                  </span>
                </button>
              </div>

              {/* Favorites Toggle */}
              <div className="md:col-span-3">
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  {lang === 'ru' ? 'Сохраненные карточки' : 'Saved Cards'}
                </label>
                <button
                  onClick={() => setOnlyFavorites(!onlyFavorites)}
                  className={`w-full inline-flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border text-xs font-bold cursor-pointer transition-colors ${
                    onlyFavorites
                      ? 'border-[#004A8F] bg-[#004A8F] text-white'
                      : 'border-slate-300 bg-white text-slate-800 hover:bg-slate-50'
                  }`}
                >
                  <Bookmark
                    className={`w-3.5 h-3.5 ${
                      onlyFavorites ? 'fill-current' : ''
                    }`}
                  />
                  <span>
                    {t.favoritesOnly} ({favoriteIds.length})
                  </span>
                </button>
              </div>
            </div>

            {/* Category Check Pills in Filter Tab */}
            <div className="space-y-2">
              <span className="block text-xs font-bold text-slate-700">
                {lang === 'ru'
                  ? 'Категории и направления факультета:'
                  : 'Faculty Categories:'}
              </span>
              <div className="flex flex-wrap gap-2">
                {ribbonCategories.map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setSelectedCategory(cat)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      selectedCategory === cat
                        ? 'bg-[#004A8F] text-white border-[#004A8F]'
                        : 'bg-white text-slate-700 border-slate-300 hover:border-[#004A8F]'
                    }`}
                  >
                    {CATEGORY_LABELS[cat][lang]}
                  </button>
                ))}
              </div>
            </div>

            <div className="pt-2 flex items-center justify-between border-t border-sky-200">
              <span className="text-xs font-bold text-slate-700">
                {lang === 'ru'
                  ? `Найдено проектов: ${visibleProjects.length}`
                  : `Matching projects: ${visibleProjects.length}`}
              </span>
              <button
                onClick={() => setCatalogModeTab('catalog')}
                className="px-5 py-2 rounded-xl bg-[#004A8F] hover:bg-[#003970] text-white text-xs font-bold cursor-pointer"
              >
                {lang === 'ru'
                  ? 'Показать результаты в каталоге →'
                  : 'Show Matching Projects →'}
              </button>
            </div>
          </div>
        )}
      </section>

      {/* STUDENT PROJECTS GALLERY GRID (Pure White Canvas, Unobstructed Artwork + Clean Editorial Metadata Below) */}
      <main className="max-w-6xl mx-auto w-full px-4 sm:px-8 py-6 flex-1 bg-white">
        {visibleProjects.length === 0 ? (
          <div className="p-12 rounded-2xl border border-dashed border-slate-300 text-center space-y-3">
            <p className="text-sm font-bold text-slate-700">
              {lang === 'ru'
                ? 'Проекты по заданным критериям не найдены.'
                : 'No projects match your current filters.'}
            </p>
            <button
              onClick={() => {
                setSelectedCategory('all');
                setSearchQuery('');
                setOnlyFavorites(false);
              }}
              className="px-4 py-2 rounded-xl bg-[#004A8F] text-white text-xs font-bold cursor-pointer"
            >
              {lang === 'ru' ? 'Сбросить фильтры' : 'Reset Filters'}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {visibleProjects.map((proj) => {
              const isFav = favoriteIds.includes(proj.id);
              const projTitle =
                lang === 'en' && proj.titleEn ? proj.titleEn : proj.title;
              const projAuthor =
                lang === 'en' && proj.authorNameEn
                  ? proj.authorNameEn
                  : proj.authorName;
              const projGroup =
                lang === 'en' && proj.authorGroupEn
                  ? proj.authorGroupEn
                  : proj.authorGroup;
              const msgCount = messages.filter(
                (m) => m.projectId === proj.id
              ).length;

              return (
                <article
                  key={proj.id}
                  onClick={() => {
                    setProjectOpenedFromCabinetTab(null);
                    setSelectedProjectId(proj.id);
                  }}
                  className="group cursor-pointer flex flex-col rounded-2xl border border-slate-200 bg-white hover:border-[#004A8F]/60 hover:shadow-md transition-all overflow-hidden"
                >
                  {/* Unobstructed Artwork Thumbnail */}
                  <div className="relative aspect-[4/3] w-full bg-slate-100 overflow-hidden">
                    <img
                      src={proj.coverImage}
                      alt={projTitle}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                    />

                    {/* Subtle Corner Controls Only */}
                    <div className="absolute top-3 right-3 flex items-center gap-1.5 z-10">
                      {proj.status !== 'approved' && (
                        <span className="px-2.5 py-1 rounded-lg bg-amber-500 text-white text-[11px] font-bold shadow-xs">
                          {proj.status === 'pending'
                            ? t.statusPending
                            : t.statusRejected}
                        </span>
                      )}
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleToggleFavorite(proj.id);
                        }}
                        className={`p-2 rounded-full transition-colors cursor-pointer shadow-xs ${
                          isFav
                            ? 'bg-[#0284C7] text-white'
                            : 'bg-white/90 text-slate-700 hover:bg-white hover:text-[#004A8F]'
                        }`}
                        title={
                          lang === 'ru'
                            ? 'Сохранить в избранное'
                            : 'Save to favorites'
                        }
                      >
                        <Bookmark
                          className={`w-3.5 h-3.5 ${
                            isFav ? 'fill-current' : ''
                          }`}
                        />
                      </button>
                    </div>
                  </div>

                  {/* Clean Editorial Metadata Below Artwork */}
                  <div className="p-5 flex-1 flex flex-col justify-between gap-3">
                    <div className="space-y-1.5">
                      <div className="flex items-center gap-1.5 text-xs text-slate-500">
                        <span className="font-semibold text-[#004A8F] truncate">
                          {CATEGORY_LABELS[proj.category]?.[lang]}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="truncate">{projGroup}</span>
                      </div>

                      <h3 className="text-base font-extrabold text-slate-900 leading-snug line-clamp-2 group-hover:text-[#004A8F] transition-colors">
                        {projTitle}
                      </h3>

                      <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                        {lang === 'en' && proj.conceptEn
                          ? proj.conceptEn
                          : proj.concept}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
                      <span className="font-semibold text-slate-800 truncate pr-2">
                        {projAuthor}
                      </span>
                      <div className="flex items-center gap-3 shrink-0">
                        <span className="inline-flex items-center gap-1 font-mono-num">
                          <MessageSquare className="w-3.5 h-3.5 text-slate-400" />
                          {msgCount}
                        </span>
                        <span className="font-bold text-[#004A8F] group-hover:translate-x-0.5 transition-transform">
                          →
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </main>

      {/* CLEAN INSTITUTIONAL FOOTER WITH OFFICIAL WHITE EPS SAMGTU LOGO & REAL LINKS */}
      <footer className="bg-[#001F47] text-white py-10 mt-12">
        <div className="max-w-6xl mx-auto px-4 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
            <SamgtuLogo variant="dark" size="lg" />
            <div className="text-xs text-sky-100/80 space-y-1">
              <div className="font-extrabold text-white text-sm">
                {lang === 'ru'
                  ? 'Самарский государственный технический университет (СамГТУ)'
                  : 'Samara State Technical University (SamSTU)'}
              </div>
              <div>
                {lang === 'ru'
                  ? 'г. Самара, ул. Молодогвардейская, 244 (Главный корпус)'
                  : '244 Molodogvardeyskaya St., Samara (Main Campus)'}
              </div>
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-sky-200 pt-0.5">
                <a href="tel:+78462784311" className="hover:underline">
                  +7 (846) 278-43-11
                </a>
                <span>·</span>
                <a href="mailto:portfolio@samgtu.ru" className="hover:underline">
                  portfolio@samgtu.ru
                </a>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-sky-100/90 font-semibold">
            <button
              onClick={() => setInfoDrawer('about_portfolio')}
              className="hover:text-white hover:underline cursor-pointer"
            >
              {t.btnMorePortfolio}
            </button>
            <button
              onClick={() => setInfoDrawer('about_school')}
              className="hover:text-white hover:underline cursor-pointer"
            >
              {t.navSchool}
            </button>
            <button
              onClick={() => setInfoDrawer('contests')}
              className="hover:text-white hover:underline cursor-pointer"
            >
              {t.navContests}
            </button>
            <button
              onClick={() => setInfoDrawer('contact')}
              className="hover:text-white hover:underline cursor-pointer"
            >
              {t.btnContactUs}
            </button>
            {currentUser && (
              <button
                onClick={async () => {
                  try {
                    await signOut(auth);
                  } catch {
                    // ignore
                  }
                  setCabinetOpen(false);
                  setEditorModalOpen(false);
                  setReturnToCabinetTab(null);
                  setCurrentUser(null);
                }}
                className="inline-flex items-center gap-1 text-rose-300 hover:underline cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" />
                <span>{lang === 'ru' ? 'Выйти' : 'Sign Out'}</span>
              </button>
            )}
          </div>
        </div>
      </footer>
        </>
      )}

      {/* SAMGTU IDENTITY VERIFICATION & GUEST ROLE MODAL */}
      <SamgtuAuthModal
        isOpen={authModalOpen}
        initialRole={authInitialRole}
        onClose={() => {
          setAuthModalOpen(false);
          setPendingPublishAfterAuth(false);
          setAuthReasonNotice(null);
        }}
        lang={lang}
        reasonNotice={authReasonNotice}
        onGoogleLogin={handleGoogleLogin}
        onVerifiedLogin={handleVerifiedLogin}
      />

      {/* INFO MODALS (Bilingual RU/EN, Z-40) */}
      {infoDrawer && (
        <div
          onClick={() => setInfoDrawer(null)}
          className="fixed inset-0 z-40 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white text-slate-900 rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl"
          >
            {/* Photographic Banner for "Подробнее о портфолио", "О школе", and "Об университете" */}
            {(infoDrawer === 'about_portfolio' ||
              infoDrawer === 'about_school' ||
              infoDrawer === 'university') && (
              <div className="relative h-52 sm:h-60 w-full bg-slate-900 overflow-hidden">
                <img
                  src={
                    infoDrawer === 'university'
                      ? CAMPUS_PHOTOS.university
                      : infoDrawer === 'about_school'
                      ? CAMPUS_PHOTOS.designSchool
                      : CAMPUS_PHOTOS.engineeringLab
                  }
                  alt={infoDrawer}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/25 to-transparent" />
                <button
                  onClick={() => setInfoDrawer(null)}
                  className="absolute top-3 right-3 p-1.5 rounded-full bg-black/50 hover:bg-black/75 text-white cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
                <div className="absolute bottom-4 left-6 right-6 text-white">
                  <div className="text-[11px] font-bold text-sky-200">
                    {lang === 'ru'
                      ? 'Самарский государственный технический университет'
                      : 'Samara State Technical University'}
                  </div>
                  <h3 className="text-xl sm:text-2xl font-extrabold mt-0.5">
                    {infoDrawer === 'about_portfolio'
                      ? t.btnMorePortfolio
                      : infoDrawer === 'about_school'
                      ? t.navSchool
                      : t.navUniversity}
                  </h3>
                </div>
              </div>
            )}

            <div className="p-6 space-y-4">
              {infoDrawer !== 'about_portfolio' &&
                infoDrawer !== 'about_school' &&
                infoDrawer !== 'university' && (
                  <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                    <h3 className="text-lg font-extrabold text-[#002F6C]">
                      {infoDrawer === 'contests'
                        ? t.navContests
                        : t.btnContactUs}
                    </h3>
                    <button
                      onClick={() => setInfoDrawer(null)}
                      className="p-1 rounded hover:bg-slate-100 cursor-pointer"
                    >
                      <X className="w-5 h-5" />
                    </button>
                  </div>
                )}

              <div className="text-xs sm:text-sm text-slate-700 space-y-3 leading-relaxed">
                {infoDrawer === 'about_portfolio' && (
                  lang === 'ru' ? (
                    <>
                      <p>
                        <strong>Цифровое портфолио студентов СамГТУ</strong> —
                        единая университетская платформа, на которой студенты всех
                        курсов оформляют и защищают курсовые, дипломные и
                        лабораторные проекты в формате интерактивных кейсов.
                      </p>
                      <ul className="list-disc pl-5 space-y-1.5">
                        <li>
                          <strong>Индивидуальный дизайн кейса:</strong> каждый
                          студент может загрузить галерею фотографий, описать этапы
                          работы и настроить цветовую палитру, фон и декоративные
                          вставки своей страницы.
                        </li>
                        <li>
                          <strong>Экспертная модерация и рецензии:</strong> все
                          работы проходят предварительный просмотр кураторами
                          кафедр; официальные рецензии комиссии публикуются только
                          после реальной оценки экспертов.
                        </li>
                        <li>
                          <strong>Прямая связь с работодателями:</strong>{' '}
                          индустриальные партнеры и преподаватели могут напрямую
                          написать автору и прикрепить ТЗ или приглашение на
                          стажировку.
                        </li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <p>
                        <strong>SamSTU Digital Student Portfolio</strong> is the
                        university showcase where students across all years present
                        coursework, thesis, and engineering lab projects as
                        interactive case studies.
                      </p>
                      <ul className="list-disc pl-5 space-y-1.5">
                        <li>
                          <strong>Custom Case Presentation:</strong> upload multi-photo
                          galleries, document every work stage, and customize page
                          palette, patterns, and decorative framing.
                        </li>
                        <li>
                          <strong>Faculty Moderation & Jury Reviews:</strong> every
                          project is reviewed by department moderators before publication;
                          official jury reviews are authored exclusively by verified faculty.
                        </li>
                        <li>
                          <strong>Direct Employer Communication:</strong> recruiters and
                          mentors can message students directly and attach briefs or
                          internship invitations.
                        </li>
                      </ul>
                    </>
                  )
                )}

                {infoDrawer === 'about_school' && (
                  lang === 'ru' ? (
                    <>
                      <p>
                        <strong>
                          Высшая школа архитектуры, дизайна и инженерии (ФАиД)
                          СамГТУ
                        </strong>{' '}
                        объединяет мастерские промышленного, графического,
                        средового дизайна, конструирования и дизайна костюма.
                      </p>
                      <p>
                        Обучение строится на реальных проектных студиях: студенты
                        работают с макетированием, системами САПР, 3D-печатью и
                        текстильными лабораториями под руководством ведущих
                        практиков Самарской области и членов Союза дизайнеров
                        России.
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        <strong>
                          SamSTU Higher School of Architecture, Design & Engineering
                        </strong>{' '}
                        unites studios in industrial, graphic, environmental, and
                        costume design & construction.
                      </p>
                      <p>
                        Students work hands-on with physical prototyping, CAD
                        systems, 3D printing, and textile labs under the mentorship
                        of industry leaders and members of the Designers Union.
                      </p>
                    </>
                  )
                )}

                {infoDrawer === 'university' && (
                  lang === 'ru' ? (
                    <>
                      <p>
                        <strong>
                          Самарский государственный технический университет
                          (Самарский политех)
                        </strong>{' '}
                        — опорный многопрофильный вуз Поволжья, основанный в 1914
                        году. В университете обучается более 20 000 российских и
                        иностранных студентов по инженерным, архитектурным,
                        дизайнерским и IT-направлениям.
                      </p>
                      <p>
                        Кампус СамГТУ расположен в историческом центре Самары и
                        включает современные научно-исследовательские центры,
                        студенческие конструкторские бюро и открытые выставочные
                        пространства.
                      </p>
                    </>
                  ) : (
                    <>
                      <p>
                        <strong>
                          Samara State Technical University (Samara Polytech)
                        </strong>{' '}
                        is a flagship multidisciplinary engineering and design
                        university founded in 1914, training over 20,000 domestic
                        and international students.
                      </p>
                      <p>
                        Located in the historic center of Samara, the campus brings
                        together research laboratories, student engineering bureaus,
                        and open exhibition galleries.
                      </p>
                    </>
                  )
                )}

                {infoDrawer === 'contests' && (
                  lang === 'ru' ? (
                    <>
                      <p>
                        <strong>
                          Открытые конкурсы и грантовые треки СамГТУ 2026:
                        </strong>
                      </p>
                      <ul className="list-disc pl-5 space-y-1.5">
                        <li>
                          <strong>«Взмах над горизонтом»</strong> — Всероссийский
                          смотр-конкурс курсовых проектов по дизайну костюма и
                          архитектурному формообразованию.
                        </li>
                        <li>
                          <strong>«Политех-Инно 2026»</strong> — Инженерный
                          акселератор промышленного дизайна и экстремального
                          транспорта.
                        </li>
                        <li>
                          <strong>«Кампус будущего»</strong> — Конкурс проектов
                          средового дизайна и двуязычной навигации для иностранных
                          студентов.
                        </li>
                      </ul>
                    </>
                  ) : (
                    <>
                      <p>
                        <strong>Open Contests & Grant Tracks 2026:</strong>
                      </p>
                      <ul className="list-disc pl-5 space-y-1.5">
                        <li>
                          <strong>Above the Horizon</strong> — National competition
                          for costume design and architectural form-making.
                        </li>
                        <li>
                          <strong>Polytech-Inno 2026</strong> — Engineering
                          accelerator for industrial design and mobility prototypes.
                        </li>
                        <li>
                          <strong>Campus of the Future</strong> — Environmental
                          design and bilingual wayfinding challenge.
                        </li>
                      </ul>
                    </>
                  )
                )}

                {infoDrawer === 'contact' && (
                  <div className="space-y-4">
                    <p className="text-slate-600">
                      {lang === 'ru'
                        ? 'Свяжитесь с проектным офисом портфолио, приемной комиссией или деканатом ФАиД СамГТУ по указанным телефонам и адресам электронной почты:'
                        : 'Reach the SamSTU Portfolio Office, Faculty of Architecture & Design, or Admissions by phone or email:'}
                    </p>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-1.5">
                        <div className="font-extrabold text-[#002F6C] text-xs">
                          {lang === 'ru'
                            ? 'Проектный офис портфолио'
                            : 'Portfolio Project Office'}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                          <Phone className="w-3.5 h-3.5 text-[#004A8F]" />
                          <a href="tel:+78462784311" className="hover:underline">
                            +7 (846) 278-43-11
                          </a>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <Mail className="w-3.5 h-3.5 text-[#004A8F]" />
                          <a
                            href="mailto:portfolio@samgtu.ru"
                            className="hover:underline"
                          >
                            portfolio@samgtu.ru
                          </a>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="font-extrabold text-[#002F6C] text-xs">
                          {lang === 'ru'
                            ? 'Деканат ФАиД (Дизайн и Архитектура)'
                            : 'Faculty of Architecture & Design'}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                          <Phone className="w-3.5 h-3.5 text-[#004A8F]" />
                          <a href="tel:+78463391422" className="hover:underline">
                            +7 (846) 339-14-22
                          </a>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <Mail className="w-3.5 h-3.5 text-[#004A8F]" />
                          <a
                            href="mailto:faid@samgtu.ru"
                            className="hover:underline"
                          >
                            faid@samgtu.ru
                          </a>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="font-extrabold text-[#002F6C] text-xs">
                          {lang === 'ru'
                            ? 'Приёмная комиссия СамГТУ'
                            : 'SamSTU Admissions Office'}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                          <Phone className="w-3.5 h-3.5 text-[#004A8F]" />
                          <a href="tel:+78462784400" className="hover:underline">
                            +7 (846) 278-44-00
                          </a>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <Mail className="w-3.5 h-3.5 text-[#004A8F]" />
                          <a
                            href="mailto:priem@samgtu.ru"
                            className="hover:underline"
                          >
                            priem@samgtu.ru
                          </a>
                        </div>
                      </div>

                      <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-1.5">
                        <div className="font-extrabold text-[#002F6C] text-xs">
                          {lang === 'ru'
                            ? 'Техподдержка АИС и модерация'
                            : 'AIS Technical Support & Moderation'}
                        </div>
                        <div className="flex items-center gap-2 text-xs font-bold text-slate-800">
                          <Phone className="w-3.5 h-3.5 text-[#004A8F]" />
                          <a href="tel:+78462784390" className="hover:underline">
                            +7 (846) 278-43-90
                          </a>
                        </div>
                        <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                          <Mail className="w-3.5 h-3.5 text-[#004A8F]" />
                          <a
                            href="mailto:support@samgtu.ru"
                            className="hover:underline"
                          >
                            support@samgtu.ru
                          </a>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-xs text-slate-600 pt-1">
                      <MapPin className="w-4 h-4 text-[#D91A32] shrink-0" />
                      <span>
                        {lang === 'ru'
                          ? '443100, г. Самара, ул. Молодогвардейская, 244 (Главный корпус СамГТУ)'
                          : '244 Molodogvardeyskaya St., Samara 443100 (Main Campus)'}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-2 flex justify-end">
                <button
                  onClick={() => setInfoDrawer(null)}
                  className="px-5 py-2 rounded-xl bg-[#002F6C] hover:bg-[#004A8F] text-white text-xs font-bold cursor-pointer"
                >
                  {lang === 'ru' ? 'Закрыть' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* PROJECT EDITOR MODAL (Restores Cabinet tab cleanly if launched from Cabinet!) */}
      {currentUser && currentUser.role !== 'guest' && (
        <ProjectEditorModal
          isOpen={editorModalOpen}
          onClose={handleCloseEditor}
          lang={lang}
          currentUser={currentUser}
          initialProject={editingProject}
          initialTab={editorInitialTab}
          onSaveProject={handleSaveProject}
        />
      )}

      {/* PERSONAL USER CABINET MODAL (Available from BOTH Catalog and Project Pages!) */}
      {currentUser && (
        <UserCabinetModal
          isOpen={cabinetOpen}
          onClose={() => setCabinetOpen(false)}
          initialTab={cabinetTab}
          lang={lang}
          currentUser={currentUser}
          onUpdateProfile={handleUpdateProfile}
          onRequestRoleSwitch={handleRequestRoleSwitch}
          projects={projects}
          favoriteIds={favoriteIds}
          onToggleFavorite={handleToggleFavorite}
          onOpenProject={(proj, fromTab) => {
            setProjectOpenedFromCabinetTab(fromTab || cabinetTab);
            setSelectedProjectId(proj.id);
          }}
          onCreateNewProject={(fromTab) => {
            if (currentUser.role === 'guest') {
              handlePublishClick();
              return;
            }
            setReturnToCabinetTab(fromTab || 'publications');
            setCabinetOpen(false);
            setEditingProject(null);
            setEditorInitialTab('basics');
            setEditorModalOpen(true);
          }}
          onEditProject={(proj, fromTab) => {
            setReturnToCabinetTab(fromTab || 'publications');
            setCabinetOpen(false);
            setEditingProject(proj);
            setEditorInitialTab('stages');
            setEditorModalOpen(true);
          }}
          onDeleteProject={handleDeleteProject}
          onModerateProject={handleModerateProject}
          messages={messages}
          onReplyMessage={handleReplyMessage}
          onMarkMessageRead={handleMarkMessageRead}
          notifications={notifications}
          onMarkNotificationsRead={async () => {
            setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
          }}
          allUsers={allUsers}
          onChangeUserRole={handleChangeUserRole}
          isOverlayActive={authModalOpen || editorModalOpen}
        />
      )}

      {/* TOAST FEEDBACK */}
      {toastMessage && (
        <div className="fixed bottom-5 right-5 z-[80] max-w-md px-4 py-3 rounded-xl bg-slate-900 text-white text-xs font-semibold shadow-xl flex items-center gap-2.5">
          <CheckCircle2 className="w-4 h-4 text-[#00BFFF] shrink-0" />
          <span>{toastMessage}</span>
        </div>
      )}
    </div>
  );
}
