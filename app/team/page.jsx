import PageHeader from '@/components/layout/PageHeader';
import Breadcrumbs from '@/components/ui/Breadcrumbs';
import MembersGrid from '@/components/sections/MembersGrid';
import { getMembers } from '@/lib/members';
import { COPY, pageById, COLLEGE_NAME } from '@/lib/site';
import { pageMetadata, breadcrumbJsonLd, absoluteUrl } from '@/lib/seo';
import JsonLd from '@/components/seo/JsonLd';

export const revalidate = 60;

export const metadata = pageMetadata({
  title: COPY.pages.team.title,
  absoluteTitle: true,
  description: COPY.pages.team.description,
  path: '/team',
});

const breadcrumbs = breadcrumbJsonLd([
  { name: 'Home', path: '/' },
  { name: 'Team', path: '/team' },
]);

export default async function TeamPage() {
  const members = await getMembers();
  const page = pageById('team');

  const teamJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: 'INFINITUS Core Team 2026–2027',
    description: 'Executive committee and student domain coordinators of INFINITUS Mathematics Club.',
    itemListElement: members.map((m, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: {
        '@type': 'Person',
        name: m.name,
        jobTitle: m.role,
        ...(m.posterUrl ? { image: absoluteUrl(m.posterUrl) } : {}),
        ...(m.instagramUrl || m.linkedinUrl
          ? { sameAs: [m.instagramUrl, m.linkedinUrl].filter(Boolean) }
          : {}),
        affiliation: {
          '@type': 'Organization',
          name: `INFINITUS — ${COLLEGE_NAME}`,
        },
        worksFor: {
          '@type': 'Organization',
          name: 'INFINITUS',
        },
      },
    })),
  };

  return (
    <>
      <JsonLd data={breadcrumbs} />
      <JsonLd data={teamJsonLd} />
      <PageHeader
        label={page.navLabel}
        title={COPY.members.heading}
        intro="Meet the 29 office bearers, domain coordinators, developers, and faculty mentors leading INFINITUS Mathematics Club 2026–27 across CSE, ECE, and AI&DS at RIT Chennai."
      >
        <Breadcrumbs
          className="mt-2"
          items={[
            { name: 'Home', href: '/' },
            { name: 'Team' },
          ]}
        />
      </PageHeader>
      <MembersGrid members={members} />
    </>
  );
}
