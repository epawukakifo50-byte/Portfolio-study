import React, { useEffect } from 'react';
import { Download, FileText, X } from 'lucide-react';
import { Language } from '../types';

interface AttachmentViewerModalProps {
  file: { name: string; dataUrl: string } | null;
  onClose: () => void;
  lang: Language;
}

export const AttachmentViewerModal: React.FC<AttachmentViewerModalProps> = ({
  file,
  onClose,
  lang,
}) => {
  useEffect(() => {
    if (!file) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown, true);
    return () => window.removeEventListener('keydown', onKeyDown, true);
  }, [file, onClose]);

  if (!file) return null;

  const isImage =
    file.dataUrl.startsWith('data:image/') ||
    /\.(png|jpe?g|gif|webp|svg)$/i.test(file.name);
  const isPdf =
    file.dataUrl.startsWith('data:application/pdf') ||
    /\.pdf$/i.test(file.name);
  const isText =
    file.dataUrl.startsWith('data:text/') ||
    /\.(txt|md|csv|json|xml)$/i.test(file.name);

  let decodedText: string | null = null;
  if (isText && file.dataUrl.startsWith('data:')) {
    try {
      const commaIdx = file.dataUrl.indexOf(',');
      if (commaIdx !== -1) {
        const meta = file.dataUrl.slice(0, commaIdx);
        const payload = file.dataUrl.slice(commaIdx + 1);
        if (meta.includes(';base64')) {
          const binary = atob(payload);
          const bytes = Uint8Array.from(binary, (c) => c.charCodeAt(0));
          decodedText = new TextDecoder('utf-8').decode(bytes);
        } else {
          decodedText = decodeURIComponent(payload);
        }
      }
    } catch {
      decodedText = null;
    }
  }

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-[70] bg-black/80 flex items-center justify-center p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white text-slate-900 rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col shadow-2xl overflow-hidden"
      >
        <div className="px-5 py-3.5 bg-[#002F6C] text-white flex items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-2 min-w-0">
            <FileText className="w-4 h-4 text-[#00BFFF] shrink-0" />
            <span className="text-xs sm:text-sm font-bold truncate">
              {file.name}
            </span>
          </div>
          <div className="flex items-center gap-2 shrink-0">
            <a
              href={file.dataUrl}
              download={file.name}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#00BFFF] hover:bg-sky-400 text-white text-xs font-bold transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              <span>{lang === 'ru' ? 'Скачать файл' : 'Download File'}</span>
            </a>
            <button
              onClick={onClose}
              className="p-1.5 rounded-lg hover:bg-white/15 cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        <div className="flex-1 overflow-auto p-5 bg-slate-50 flex items-center justify-center min-h-[320px]">
          {isImage ? (
            <img
              src={file.dataUrl}
              alt={file.name}
              className="max-w-full max-h-[72vh] object-contain rounded-lg border border-slate-200 bg-white shadow-xs"
            />
          ) : isPdf ? (
            <iframe
              src={file.dataUrl}
              title={file.name}
              className="w-full h-[70vh] rounded-lg border border-slate-200 bg-white"
            />
          ) : decodedText !== null ? (
            <pre className="w-full max-h-[70vh] overflow-auto p-5 rounded-xl bg-white border border-slate-200 text-xs sm:text-sm text-slate-800 whitespace-pre-wrap font-mono leading-relaxed">
              {decodedText}
            </pre>
          ) : (
            <div className="text-center space-y-3 p-8 bg-white rounded-xl border border-slate-200 max-w-md">
              <FileText className="w-12 h-12 text-[#004A8F] mx-auto" />
              <div className="text-sm font-bold text-slate-900">{file.name}</div>
              <p className="text-xs text-slate-500">
                {lang === 'ru'
                  ? 'Предпросмотр этого бинарного формата в браузере ограничен. Вы можете скачать файл для просмотра на устройстве.'
                  : 'Inline browser preview is limited for this binary format. Download the file to inspect it locally.'}
              </p>
              <a
                href={file.dataUrl}
                download={file.name}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-lg bg-[#002F6C] text-white text-xs font-bold"
              >
                <Download className="w-4 h-4" />
                <span>{lang === 'ru' ? 'Скачать документ' : 'Download Document'}</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
