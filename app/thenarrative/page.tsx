import TheNarrativeClient from '@/components/TheNarrativeClient';
import { Metadata } from 'next';
import ReactDOM from 'react-dom';


export const metadata: Metadata = {
  title: 'The Narrative',
  description:
    'The story behind JUDAION — the pillars and vision that shape our creative strategy.',
  alternates: { canonical: '/thenarrative' },
};

// Fonts the hero paints on first screen — preloaded so the 15vw headline doesn't swap from a fallback.
const HERO_FONTS = [
  '/fonts/Khand-Bold.woff2',
  '/fonts/HelveticaNowDisplay-Cn.woff2',
  '/fonts/AvenirLTProHeavy.woff2',
];

export default function TheNarrativePage() {
  for (const href of HERO_FONTS) {
    ReactDOM.preload(href, { as: 'font', type: 'font/woff2', crossOrigin: 'anonymous' });
  }

  // Hero preload, one per breakpoint so each device fetches only its own plate.
  // ReactDOM.preload has no `media`, hence raw links (React hoists them to <head>).
  return (
    <>
      <link
        rel="preload"
        as="image"
        type="image/avif"
        href="/section-1-bg.avif"
        media="(min-width: 1024px)"
        fetchPriority="high"
      />
      <link
        rel="preload"
        as="image"
        type="image/avif"
        href="/section-1-bg-mobile.avif"
        media="(max-width: 1023px)"
        fetchPriority="high"
      />
      <TheNarrativeClient />
    </>
  );
}
