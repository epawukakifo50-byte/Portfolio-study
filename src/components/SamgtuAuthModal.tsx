import React, { useEffect, useState } from 'react';
import {
  AlertCircle,
  Eye,
  EyeOff,
  GraduationCap,
  KeyRound,
  Lock,
  LogIn,
  Shield,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import { Language, UserRole } from '../types';
import { SamgtuLogo } from './SamgtuLogo';

interface SamgtuAuthModalProps {
  isOpen: boolean;
  initialRole?: UserRole;
  onClose: () => void;
  lang: Language;
  reasonNotice?: string | null;
  onGoogleLogin: () => Promise<void>;
  onVerifiedLogin: (role: UserRole, verifiedLoginId: string) => void;
}

const VALID_CREDENTIALS = {
  student: {
    logins: ['s23-diz-014', 'vorontsova.alina@samgtu.ru', 's22-pd-042', 'kovalev.artem@samgtu.ru'],
    password: 'samgtu2026',
    hintLogin: 's23-diz-014',
    hintPass: 'samgtu2026',
  },
  moderator: {
    logins: ['emp-faid-108', 'orlova.moderator@samgtu.ru'],
    deptCode: 'FAID-2026',
    password: 'mod2026',
    hintLogin: 'emp-faid-108',
    hintCode: 'FAID-2026',
    hintPass: 'mod2026',
  },
  admin: {
    logins: ['adm-samgtu-001', 'epawukakifo50@gmail.com'],
    securityKey: 'ROOT-POLYTECH',
    password: 'admin2026',
    hintLogin: 'adm-samgtu-001',
    hintCode: 'ROOT-POLYTECH',
    hintPass: 'admin2026',
  },
};

export const SamgtuAuthModal: React.FC<SamgtuAuthModalProps> = ({
  isOpen,
  initialRole = 'student',
  onClose,
  lang,
  reasonNotice,
  onGoogleLogin,
  onVerifiedLogin,
}) => {
  const [selectedRole, setSelectedRole] = useState<UserRole>(initialRole);
  const [loginInput, setLoginInput] = useState('');
  const [passwordInput, setPasswordInput] = useState('');
  const [extraCodeInput, setExtraCodeInput] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    if (isOpen) {
      setSelectedRole(initialRole);
      setLoginInput('');
      setPasswordInput('');
      setExtraCodeInput('');
      setShowPassword(false);
      setErrorMsg(null);
    }
  }, [isOpen, initialRole]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const handleSelectRoleTab = (role: UserRole) => {
    setSelectedRole(role);
    setLoginInput('');
    setPasswordInput('');
    setExtraCodeInput('');
    setErrorMsg(null);
  };

  const handleFillTestCredentials = () => {
    setErrorMsg(null);
    if (selectedRole === 'student') {
      setLoginInput(VALID_CREDENTIALS.student.hintLogin);
      setPasswordInput(VALID_CREDENTIALS.student.hintPass);
    } else if (selectedRole === 'moderator') {
      setLoginInput(VALID_CREDENTIALS.moderator.hintLogin);
      setExtraCodeInput(VALID_CREDENTIALS.moderator.hintCode);
      setPasswordInput(VALID_CREDENTIALS.moderator.hintPass);
    } else if (selectedRole === 'admin') {
      setLoginInput(VALID_CREDENTIALS.admin.hintLogin);
      setExtraCodeInput(VALID_CREDENTIALS.admin.hintCode);
      setPasswordInput(VALID_CREDENTIALS.admin.hintPass);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);

    if (selectedRole === 'guest') {
      onVerifiedLogin('guest', 'guest_visitor');
      return;
    }

    const cleanLogin = loginInput.trim().toLowerCase();
    const cleanPass = passwordInput.trim();
    const cleanCode = extraCodeInput.trim().toUpperCase();

    if (selectedRole === 'student') {
      if (
        !VALID_CREDENTIALS.student.logins.includes(cleanLogin) ||
        cleanPass !== VALID_CREDENTIALS.student.password
      ) {
        setErrorMsg(
          lang === 'ru'
            ? 'Неверный номер студенческого билета (логин АИС СамГТУ) или пароль. Проверьте введенные данные.'
            : 'Invalid SamSTU student ID / login or password.'
        );
        return;
      }
      onVerifiedLogin('student', cleanLogin);
      return;
    }

    if (selectedRole === 'moderator') {
      if (
        !VALID_CREDENTIALS.moderator.logins.includes(cleanLogin) ||
        cleanCode !== VALID_CREDENTIALS.moderator.deptCode ||
        cleanPass !== VALID_CREDENTIALS.moderator.password
      ) {
        setErrorMsg(
          lang === 'ru'
            ? 'Ошибка проверки личности модератора: неверный табельный номер, код кафедры или пароль.'
            : 'Moderator verification failed: invalid staff ID, department code, or password.'
        );
        return;
      }
      onVerifiedLogin('moderator', cleanLogin);
      return;
    }

    if (selectedRole === 'admin') {
      if (
        !VALID_CREDENTIALS.admin.logins.includes(cleanLogin) ||
        cleanCode !== VALID_CREDENTIALS.admin.securityKey ||
        cleanPass !== VALID_CREDENTIALS.admin.password
      ) {
        setErrorMsg(
          lang === 'ru'
            ? 'Доступ администратора отклонен: проверьте логин, служебный ключ безопасности и пароль.'
            : 'Administrator verification failed: check login, security key, and password.'
        );
        return;
      }
      onVerifiedLogin('admin', cleanLogin);
    }
  };

  const roleTabs: {
    id: UserRole;
    labelRu: string;
    labelEn: string;
    icon: React.FC<{ className?: string }>;
  }[] = [
    { id: 'guest', labelRu: 'Гость', labelEn: 'Guest', icon: Eye },
    { id: 'student', labelRu: 'Студент', labelEn: 'Student', icon: GraduationCap },
    { id: 'moderator', labelRu: 'Модератор', labelEn: 'Moderator', icon: Shield },
    { id: 'admin', labelRu: 'Админ', labelEn: 'Admin', icon: ShieldAlert },
  ];

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[60] bg-black/75 flex items-center justify-center p-4 overflow-y-auto"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-slate-900 rounded-2xl max-w-lg w-full shadow-2xl overflow-hidden"
      >
        {/* SamGTU Unified Auth Header */}
        <div className="bg-gradient-to-r from-[#002F6C] via-[#004A8F] to-[#0066B3] px-6 py-5 text-white flex items-center justify-between">
          <div className="space-y-1">
            <SamgtuLogo variant="blue" size="sm" />
            <div className="text-xs text-sky-200 font-medium pt-1">
              {lang === 'ru'
                ? 'Единая система аутентификации АИС СамГТУ'
                : 'SamSTU Unified Identity & Portal Login'}
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer self-start"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 space-y-5">
          {reasonNotice && (
            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-amber-900 text-xs flex items-start gap-2">
              <Lock className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
              <span>{reasonNotice}</span>
            </div>
          )}

          {/* Role Selector Tabs */}
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-2">
              {lang === 'ru' ? 'Выберите тип учетной записи' : 'Select Account Type'}
            </label>
            <div className="grid grid-cols-4 gap-1.5 bg-slate-100 p-1 rounded-xl">
              {roleTabs.map(({ id, labelRu, labelEn, icon: Icon }) => {
                const active = selectedRole === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => handleSelectRoleTab(id)}
                    className={`flex flex-col items-center justify-center gap-1 py-2 px-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-[#004A8F] text-white shadow-xs'
                        : 'text-slate-600 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{lang === 'ru' ? labelRu : labelEn}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {selectedRole === 'guest' ? (
              <div className="p-4 rounded-xl bg-sky-50 border border-sky-200 space-y-2.5 text-xs text-slate-700">
                <div className="font-bold text-[#004A8F] text-sm flex items-center gap-1.5">
                  <UserCheck className="w-4 h-4" />
                  <span>
                    {lang === 'ru'
                      ? 'Свободный вход для Гостей (без пароля)'
                      : 'Open Guest Access (No Credentials Required)'}
                  </span>
                </div>
                <p className="leading-relaxed">
                  {lang === 'ru'
                    ? 'Роль «Гость» предназначена для работодателей, абитуриентов и посетителей. Ввод логина и пароля не требуется.'
                    : 'Guest mode is designed for employers, applicants, and visitors without registration.'}
                </p>
                <ul className="space-y-1 text-slate-600 list-disc pl-4">
                  <li>
                    {lang === 'ru'
                      ? 'Доступно: просмотр всех работ, фильтры, избранное, комментирование и отправка сообщений авторам.'
                      : 'Allowed: browse projects, filter, save favorites, comment & message authors.'}
                  </li>
                  <li className="text-rose-700 font-semibold">
                    {lang === 'ru'
                      ? 'Ограничение: выкладывать и редактировать проекты на сайте могут только авторизованные студенты СамГТУ.'
                      : 'Restricted: uploading and publishing projects is disabled for Guests.'}
                  </li>
                </ul>
              </div>
            ) : (
              <>
                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {selectedRole === 'student'
                        ? lang === 'ru'
                          ? 'Номер студенческого билета / Логин АИС СамГТУ *'
                          : 'Student Card ID / SamSTU Login *'
                        : selectedRole === 'moderator'
                        ? lang === 'ru'
                          ? 'Табельный номер сотрудника / Почта @samgtu.ru *'
                          : 'Staff ID / Corporate Email *'
                        : lang === 'ru'
                        ? 'Логин администратора системы *'
                        : 'System Administrator Login *'}
                    </label>
                    <input
                      type="text"
                      required
                      value={loginInput}
                      onChange={(e) => setLoginInput(e.target.value)}
                      placeholder={
                        selectedRole === 'student'
                          ? 'Например: s23-diz-014'
                          : selectedRole === 'moderator'
                          ? 'Например: emp-faid-108'
                          : 'Например: adm-samgtu-001'
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#004A8F]"
                    />
                  </div>

                  {(selectedRole === 'moderator' || selectedRole === 'admin') && (
                    <div>
                      <label className="block text-xs font-bold text-slate-700 mb-1">
                        {selectedRole === 'moderator'
                          ? lang === 'ru'
                            ? 'Код подтверждения кафедры (ФАиД / СамГТУ) *'
                            : 'Department Verification Code *'
                          : lang === 'ru'
                          ? 'Служебный ключ доступа администратора *'
                          : 'Administrator Security Key *'}
                      </label>
                      <input
                        type="text"
                        required
                        value={extraCodeInput}
                        onChange={(e) => setExtraCodeInput(e.target.value)}
                        placeholder={
                          selectedRole === 'moderator'
                            ? 'Например: FAID-2026'
                            : 'Например: ROOT-POLYTECH'
                        }
                        className="w-full px-3.5 py-2.5 rounded-xl border border-slate-300 text-sm font-mono-num focus:outline-none focus:border-[#004A8F]"
                      />
                    </div>
                  )}

                  <div>
                    <label className="block text-xs font-bold text-slate-700 mb-1">
                      {lang === 'ru' ? 'Пароль от личного кабинета СамГТУ *' : 'SamSTU Account Password *'}
                    </label>
                    <div className="relative">
                      <input
                        type={showPassword ? 'text' : 'password'}
                        required
                        value={passwordInput}
                        onChange={(e) => setPasswordInput(e.target.value)}
                        placeholder="••••••••"
                        className="w-full pl-3.5 pr-10 py-2.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#004A8F]"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
                        aria-label={showPassword ? 'Скрыть пароль' : 'Показать пароль'}
                      >
                        {showPassword ? (
                          <EyeOff className="w-4 h-4" />
                        ) : (
                          <Eye className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>

                {/* Test credential helper box so reviewers/teachers can verify the credential gate easily */}
                <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between gap-3 text-[11px] text-slate-600">
                  <div>
                    <div className="font-bold text-slate-800 flex items-center gap-1">
                      <KeyRound className="w-3.5 h-3.5 text-[#004A8F]" />
                      <span>
                        {lang === 'ru'
                          ? 'Тестовые данные для проверки роли:'
                          : 'Test credentials for verification:'}
                      </span>
                    </div>
                    <div className="font-mono-num mt-0.5">
                      {selectedRole === 'student' &&
                        `Логин: ${VALID_CREDENTIALS.student.hintLogin} · Пароль: ${VALID_CREDENTIALS.student.hintPass}`}
                      {selectedRole === 'moderator' &&
                        `ID: ${VALID_CREDENTIALS.moderator.hintLogin} · Код: ${VALID_CREDENTIALS.moderator.hintCode} · Пароль: ${VALID_CREDENTIALS.moderator.hintPass}`}
                      {selectedRole === 'admin' &&
                        `Логин: ${VALID_CREDENTIALS.admin.hintLogin} · Ключ: ${VALID_CREDENTIALS.admin.hintCode} · Пароль: ${VALID_CREDENTIALS.admin.hintPass}`}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={handleFillTestCredentials}
                    className="px-2.5 py-1.5 rounded-lg bg-sky-100 hover:bg-sky-200 text-[#004A8F] font-bold shrink-0 cursor-pointer"
                  >
                    {lang === 'ru' ? 'Подставить' : 'Auto-fill'}
                  </button>
                </div>
              </>
            )}

            {errorMsg && (
              <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2 font-semibold">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            <button
              type="submit"
              className="w-full py-3 px-4 rounded-xl bg-[#004A8F] hover:bg-[#003970] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 transition-colors cursor-pointer shadow-xs"
            >
              <LogIn className="w-4 h-4" />
              <span>
                {selectedRole === 'guest'
                  ? lang === 'ru'
                    ? 'Войти как Гость (без ввода данных)'
                    : 'Continue as Guest'
                  : lang === 'ru'
                  ? 'Подтвердить личность и войти в кабинет'
                  : 'Verify Identity & Sign In'}
              </span>
            </button>
          </form>

          {selectedRole !== 'guest' && (
            <div className="pt-3 border-t border-slate-200">
              <button
                type="button"
                onClick={onGoogleLogin}
                className="w-full py-2.5 px-4 rounded-xl border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold flex items-center justify-center gap-2 transition-colors cursor-pointer"
              >
                <span>
                  {lang === 'ru'
                    ? 'Или войти через корпоративный аккаунт Google'
                    : 'Or sign in with Google Account'}
                </span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
