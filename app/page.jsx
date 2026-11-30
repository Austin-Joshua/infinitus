import Hero from '@/components/sections/Hero';
import {
  CtaBand,
  HomeAbout,
  HomeBlog,
  HomeEvents,
  HomeExplore,
  HomeGallery,
  HomeInstagram,
  HomeTeam,
  KeywordMarquee,
} from '@/components/sections/home/HomeSections';
import { galleryPhotos } from '@/components/sections/GallerySection';
import { getMembers } from '@/lib/members';
import { getEvents } from '@/lib/events';
import { ARTICLE_SUMMARIES } from '@/lib/blog';
import { CLUB_NAME, COPY } from '@/lib/site';
import { absoluteUrl, pageMetadata, breadcrumbJsonLd } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';

export const metadata = pageMetadata({
  title: COPY.pages.home.title,
  absoluteTitle: true,
  description: COPY.pages.home.description,
  ogTitle: `${CLUB_NAME} — Mathematics Club`,
  ogDescription: 'Official website of INFINITUS, the Mathematics Club of RIT Chennai.',
  path: '/',
});

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  name: CLUB_NAME,
  alternateName: ['INFINITUS Mathematics Club', 'INFINITUS RIT'],
  url: absoluteUrl('/'),
};

const homeBreadcrumbs = breadcrumbJsonLd([{ name: 'Home', path: '/' }]);

export const revalidate = 60;

/** Home: a tour of the club, with each section leading to its own page. */
export default async function Home() {
  const [members, events] = await Promise.all([getMembers(), getEvents()]);
  const pastEvents = events.filter((e) => e.status !== 'upcoming');

  const stats = [
    { value: pastEvents.length, label: 'Events hosted' },
    { value: members.length, label: 'Core members' },
    { value: new Set(members.map((m) => m.department).filter(Boolean)).size, label: 'Departments' },
  ];

  return (
    <>
      <JsonLd data={websiteJsonLd} />
      <JsonLd data={homeBreadcrumbs} />
      <Hero stats={stats} />
      <KeywordMarquee />
      <HomeAbout />
      <HomeExplore />
      <HomeEvents events={events} />
      <HomeTeam members={members} />
      <HomeBlog posts={ARTICLE_SUMMARIES.slice(0, 3)} />
      <HomeGallery photos={galleryPhotos(events)} />
      <HomeInstagram />
      <CtaBand />
    </>
  );
}
