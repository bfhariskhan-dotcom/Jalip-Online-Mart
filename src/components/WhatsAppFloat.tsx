import {useLocation} from 'react-router-dom';
import {useStore} from '../context/StoreContext';
import {WhatsAppGlyph} from './SocialIcons';

export function WhatsAppFloat() {
  const {pathname} = useLocation();
  const {settings} = useStore();

  if (pathname.startsWith('/admin')) return null;

  const cleanPhone = settings.whatsappNumber.replace(/\D/g, '');
  const message = encodeURIComponent(
    `Assalam-o-Alaikum ${settings.brandName}, I would like to inquire about your products.`,
  );

  return (
    <a
      href={`https://wa.me/${cleanPhone}?text=${message}`}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Chat on WhatsApp"
      className="fixed bottom-5 right-5 z-40 flex h-13 w-13 items-center justify-center rounded-full bg-[#25D366] shadow-[0_8px_24px_rgba(37,211,102,0.38)] ring-2 ring-white/80 transition-transform duration-200 hover:scale-105 hover:shadow-[0_12px_30px_rgba(37,211,102,0.5)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#0B3B2E]"
    >
      <WhatsAppGlyph className="h-7 w-7" />
    </a>
  );
}
