import { notFound } from 'next/navigation';
import { getDb } from '@/lib/db';
import InvitationRenderer from '@/components/InvitationRenderer';

export default async function PublicInvitationPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const db = await getDb();
  const event = db.Events.find((e) => e.invitation_slug === slug && e.status === 'active');
  if (!event) return notFound();

  const theme = db.InvitationThemes.find((t) => t.theme_id === event.theme_id) || db.InvitationThemes[0];
  const rsvps = db.RSVP.filter((r) => r.event_id === event.event_id);

  return (
    <InvitationRenderer
      eventId={event.event_id}
      theme={theme}
      data={event.invitation_data}
      isDemo={false}
      initialRsvps={rsvps}
    />
  );
}
