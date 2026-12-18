import {ImagePlus, Loader2, X} from 'lucide-react';
import {ChangeEvent, useRef, useState} from 'react';
import {useStore} from '../../context/StoreContext';
import {isVideoMedia} from '../../data/products';

interface ImageUploaderFieldProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
  acceptVideo?: boolean;
}

export function ImageUploaderField({
  label,
  value,
  onChange,
  placeholder,
  acceptVideo = false,
}: ImageUploaderFieldProps) {
  const {uploadMedia} = useStore();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const resolvedPlaceholder =
    placeholder ??
    (acceptVideo ? 'https://... or upload photo/video' : 'https://... or upload an image file');

  const handleFileChange = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isImg = file.type.startsWith('image/');
    const isVid = file.type.startsWith('video/');

    if (acceptVideo) {
      if (!isImg && !isVid) {
        setError('Please select a valid image or video file.');
        return;
      }
      if (isVid && file.size > 60 * 1024 * 1024) {
        setError('Video size must be under 60 MB.');
        return;
      }
      if (isImg && file.size > 20 * 1024 * 1024) {
        setError('Image size must be under 20 MB.');
        return;
      }
    } else {
      if (!isImg) {
        setError('Please select a valid image file (JPG, PNG, WEBP).');
        return;
      }
      if (file.size > 20 * 1024 * 1024) {
        setError('Image size must be under 20 MB.');
        return;
      }
    }

    setUploading(true);
    setError('');
    try {
      const {url} = await uploadMedia(file);
      onChange(url);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Media upload failed.';
      setError(msg);
    } finally {
      setUploading(false);
      if (inputRef.current) {
        inputRef.current.value = '';
      }
    }
  };

  const previewIsVideo = isVideoMedia(value);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-semibold text-[#141A18]">{label}</label>
      <div className="flex flex-col sm:flex-row gap-2">
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          placeholder={resolvedPlaceholder}
          className="flex-1 min-w-0 rounded-md border border-[#0B3B2E]/20 bg-[#FAF8F4] px-3 py-2 text-xs text-[#141A18] focus:border-[#0B3B2E] focus:bg-white focus:outline-none"
        />
        <div className="flex items-center gap-2 shrink-0">
          <input
            ref={inputRef}
            type="file"
            accept={acceptVideo ? 'image/*,video/*' : 'image/*'}
            onChange={handleFileChange}
            className="hidden"
          />
          <button
            type="button"
            disabled={uploading}
            onClick={() => inputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md bg-[#0B3B2E] px-3 py-2 text-xs font-semibold text-[#FAF8F4] hover:bg-[#135342] disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
          >
            {uploading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                <span>Uploading...</span>
              </>
            ) : (
              <>
                <ImagePlus className="h-3.5 w-3.5 text-[#D4A84B]" />
                <span>{acceptVideo ? 'Upload Media' : 'Upload Photo'}</span>
              </>
            )}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('')}
              aria-label="Clear media URL"
              className="rounded-md border border-[#0B3B2E]/20 bg-white p-2 text-[#55615C] hover:text-red-700 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {error && (
        <p className="rounded border border-red-200 bg-red-50 px-2.5 py-1.5 text-[11px] font-medium text-red-700">
          {error}
        </p>
      )}

      {value && (
        <div className="h-20 w-28 overflow-hidden rounded border border-[#0B3B2E]/15 bg-[#F2EDE3]">
          {previewIsVideo ? (
            <video
              src={value}
              controls
              muted
              playsInline
              preload="metadata"
              className="h-full w-full object-cover bg-black"
            />
          ) : (
            <img
              src={value}
              alt={label}
              referrerPolicy="no-referrer"
              className="h-full w-full object-cover"
            />
          )}
        </div>
      )}
    </div>
  );
}
