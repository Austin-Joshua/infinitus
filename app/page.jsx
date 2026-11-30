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
import { COPY } from '@/lib/site';
import { pageMetadata, breadcrumbJsonLd } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';

export const metadata = pageMetadata({
  title: COPY.pages.home.title,
  absoluteTitle: true,
  description: COPY.pages.home.description,
  path: '/',
});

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
