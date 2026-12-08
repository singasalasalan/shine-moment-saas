import { notFound } from 'next/navigation';
import { getDb } from '@/lib/db';
import { createDefaultInvitationData } from '@/lib/seed';
import InvitationRenderer from '@/components/InvitationRenderer';

export default async function DemoPage({
  params,
  searchParams,
}: {
  params: Promise<{ slug: string }>;
  searchParams: Promise<{ to?: string }>;
}) {
  const { slug } = await params;
  const { to } = await searchParams;
  const db = await getDb();
  const theme = db.InvitationThemes.find((t) => t.demo_slug === slug || t.adat_category === slug);
  if (!theme) return notFound();

  const sampleData = createDefaultInvitationData(
    'Raden Bagus Pratama',
    'Putri Ayu Lestari',
    '2027-06-14'
  );

  return (
    <InvitationRenderer
      eventId="evt-001"
      theme={theme}
      data={sampleData}
      isDemo={true}
      guestTitle={to}
      initialRsvps={db.RSVP.filter((r) => r.event_id === 'evt-001')}
    />
  );
}
