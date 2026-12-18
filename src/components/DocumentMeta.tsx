import {useEffect} from 'react';

export interface DocumentMetaProps {
  title: string;
  description: string;
  keywords?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'product' | 'article';
  ogImage?: string;
  robots?: string;
  schema?: Record<string, unknown> | Array<Record<string, unknown>>;
}

const DEFAULT_OG_IMAGE =
  'https://images.pexels.com/photos/16211537/pexels-photo-16211537.jpeg?auto=compress&cs=tinysrgb&w=1200';

function upsertMeta(attrName: 'name' | 'property', attrValue: string, content: string) {
  let el = document.querySelector(`meta[${attrName}="${attrValue}"]`);
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attrName, attrValue);
    document.head.appendChild(el);
  }
  el.setAttribute('content', content);
}

export function DocumentMeta({
  title,
  description,
  keywords,
  canonicalPath,
  ogType = 'website',
  ogImage,
  robots = 'index, follow',
  schema,
}: DocumentMetaProps) {
  const schemaJson = schema ? JSON.stringify(schema) : '';

  useEffect(() => {
    document.title = title;

    const origin = window.location.origin;
    const resolvedPath =
      canonicalPath !== undefined ? canonicalPath : window.location.pathname || '/';
    const canonicalUrl = resolvedPath.startsWith('http')
      ? resolvedPath
      : `${origin}${resolvedPath.startsWith('/') ? resolvedPath : `/${resolvedPath}`}`;

    const resolvedImage = ogImage || DEFAULT_OG_IMAGE;

    upsertMeta('name', 'description', description);
    upsertMeta('name', 'robots', robots);
    if (keywords) {
      upsertMeta('name', 'keywords', keywords);
    }

    upsertMeta('property', 'og:type', ogType);
    upsertMeta('property', 'og:title', title);
    upsertMeta('property', 'og:description', description);
    upsertMeta('property', 'og:url', canonicalUrl);
    upsertMeta('property', 'og:image', resolvedImage);

    upsertMeta('name', 'twitter:title', title);
    upsertMeta('name', 'twitter:description', description);
    upsertMeta('name', 'twitter:image', resolvedImage);

    let canonicalLink = document.querySelector('link[rel="canonical"]') as HTMLLinkElement | null;
    if (!canonicalLink) {
      canonicalLink = document.createElement('link');
      canonicalLink.setAttribute('rel', 'canonical');
      document.head.appendChild(canonicalLink);
    }
    canonicalLink.setAttribute('href', canonicalUrl);

    const schemaScriptId = 'dynamic-seo-schema';
    const existingScript = document.getElementById(schemaScriptId);
    if (schemaJson) {
      const scriptEl = existingScript || document.createElement('script');
      scriptEl.id = schemaScriptId;
      scriptEl.setAttribute('type', 'application/ld+json');
      scriptEl.textContent = schemaJson;
      if (!existingScript) {
        document.head.appendChild(scriptEl);
      }
    } else if (existingScript) {
      existingScript.remove();
    }
  }, [title, description, keywords, canonicalPath, ogType, ogImage, robots, schemaJson]);

  return null;
}
