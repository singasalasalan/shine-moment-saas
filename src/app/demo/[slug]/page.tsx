import { notFound } from 'next/navigation';
import { getDb } from '@/lib/db';
import { createDefaultInvitationData } from '@/lib/seed';
import InvitationRenderer from '@/components/InvitationRenderer';

export default async function DemoPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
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
      initialRsvps={db.RSVP.filter((r) => r.event_id === 'evt-001')}
    />
  );
}
