export type UserRole = 'admin' | 'client';
export type AccountStatus = 'active' | 'inactive' | 'suspended';

export interface User {
  user_id: string;
  name: string;
  email: string;
  password_hash: string;
  role: UserRole;
  status: AccountStatus;
  created_at: string;
}

export type SafeUser = Omit<User, 'password_hash'>;

export interface InvitationSectionsConfig {
  show_greeting: boolean;
  show_ayah: boolean;
  show_couple: boolean;
  show_love_story: boolean;
  show_quote: boolean;
  show_schedule: boolean;
  show_countdown: boolean;
  show_location: boolean;
  show_gallery: boolean;
  show_dress_code: boolean;
  show_gift: boolean;
  show_rsvp: boolean;
  show_wishes: boolean;
  show_trivia?: boolean;
}

export interface InvitationData {
  // Greetings & Religion
  religion_mode?: 'islam' | 'general';
  greeting_title?: string;
  greeting_body?: string;
  ayah_id?: 'ar-rum-21' | 'an-nisa-1' | 'al-furqan-74';

  // Couple
  groom_name: string;
  groom_nickname?: string;
  groom_bio?: string;
  groom_parents: string;
  groom_photo: string;
  bride_name: string;
  bride_nickname?: string;
  bride_bio?: string;
  bride_parents: string;
  bride_photo: string;
  cover_photo: string;

  // Story & Quote
  love_story: { year: string; title: string; story: string; photo?: string }[];
  quote_text?: string;
  quote_author?: string;

  // Personal Letters & Stories
  groom_letter?: string;
  bride_letter?: string;
  parents_message?: string;
  proposal_moment?: string;
  journey_to_wedding?: string;
  future_hopes?: string;

  // Cultural Traditions (ordered list of enabled tradition IDs)
  traditions_enabled?: string[];

  // Schedule & Separate Venues
  akad_date: string;
  akad_time: string;
  akad_venue: string;
  akad_address?: string;
  akad_photo?: string;
  akad_lat?: string;
  akad_lng?: string;
  akad_maps_url?: string;
  resepsi_date: string;
  resepsi_time: string;
  resepsi_venue: string;
  resepsi_address?: string;
  resepsi_photo?: string;
  resepsi_lat?: string;
  resepsi_lng?: string;
  resepsi_maps_url?: string;

  // Fallback Location & Maps
  venue_name?: string;
  venue_address?: string;
  venue_description?: string;
  venue_photo?: string;
  venue_lat?: string;
  venue_lng?: string;
  maps_url: string;

  // Gallery, Video, FAQ, Trivia & Dress Code
  gallery_photos: string[];
  video_url?: string;
  guest_faqs?: { q: string; a: string }[];
  wedding_trivia?: { question: string; options: string[]; answerIdx: number }[];
  dress_code?: {
    title: string;
    description: string;
    colors: string[];
  };

  // Gift
  bank_accounts: { bank: string; number: string; holder: string }[];
  gift_address?: string;
  qris_url?: string;

  // Music & Closing
  music_url: string;
  closing_message: string;

  // Section Toggles
  sections_config?: InvitationSectionsConfig;

  photobooth_config: {
    frame_id: string;
    event_logo: string;
    event_title: string;
    accent_color: string;
    bg_color: string;
    photo_count: 1 | 3 | 4;
  };
}

export interface EventRecord {
  event_id: string;
  owner_id: string;
  event_name: string;
  event_type: 'wedding' | 'engagement' | 'birthday' | 'corporate' | 'other';
  theme_id: string;
  event_date: string;
  invitation_slug: string;
  status: 'active' | 'draft' | 'expired';
  drive_folder_id: string;
  google_drive_folder_url?: string;
  expires_at: string;
  views_count?: number;
  invitation_data: InvitationData;
  created_at: string;
}

export interface Order {
  order_id: string;
  user_id: string;
  customer_name: string;
  customer_email: string;
  customer_phone: string;
  package_id: string;
  theme_id: string;
  event_name: string;
  event_date: string;
  amount: number;
  payment_status: 'pending' | 'paid' | 'failed';
  order_status: 'pending' | 'approved' | 'rejected';
  created_at: string;
}

export interface InvitationTheme {
  theme_id: string;
  name: string;
  adat_category:
    | 'jawa'
    | 'sunda'
    | 'minangkabau'
    | 'lampung'
    | 'melayu'
    | 'batak'
    | 'makassar'
    | 'bugis'
    | 'bali'
    | 'betawi';
  adat_label: string;
  description: string;
  thumbnail_url: string;
  price: number;
  demo_slug: string;
  is_active: boolean;
  package_ids: string[];
  palette: {
    primary: string;
    secondary: string;
    accent: string;
    bg: string;
  };
}

export interface PhotoboothTheme {
  pb_theme_id: string;
  name: string;
  adat_category: string;
  frame_style: string;
  accent_color: string;
  is_active: boolean;
}

export interface Package {
  package_id: string;
  name: string;
  price: number;
  duration_days: number;
  features: string[];
  is_active: boolean;
  is_popular?: boolean;
}

export interface Guest {
  guest_id: string;
  event_id: string;
  name: string;
  phone: string;
  group: string;
  qr_token?: string;
  checked_in?: boolean;
  checked_in_at?: string;
  created_at: string;
}

export interface RSVP {
  rsvp_id: string;
  event_id: string;
  guest_name: string;
  attendance: 'hadir' | 'tidak_hadir' | 'ragu';
  guests_count: number;
  message: string;
  is_hidden?: boolean;
  created_at: string;
}

export interface GalleryItem {
  media_id: string;
  event_id: string;
  owner_id: string;
  type: 'photo' | 'photobooth' | 'video';
  url: string;
  drive_file_id: string;
  caption: string;
  created_at: string;
}

export interface Payment {
  payment_id: string;
  order_id: string;
  user_id: string;
  amount: number;
  method: string;
  status: 'pending' | 'verified' | 'rejected';
  created_at: string;
}

export interface ActivityLog {
  log_id: string;
  user_id: string;
  action: string;
  details: string;
  created_at: string;
}

export interface SiteSettings {
  brand_name: string;
  tagline: string;
  hero_title: string;
  hero_subtitle: string;
  contact_email: string;
  contact_whatsapp: string;
  faqs: { q: string; a: string }[];
}

export interface DatabaseSchema {
  Users: User[];
  Events: EventRecord[];
  Orders: Order[];
  InvitationThemes: InvitationTheme[];
  PhotoboothThemes: PhotoboothTheme[];
  Packages: Package[];
  Guests: Guest[];
  RSVP: RSVP[];
  Gallery: GalleryItem[];
  Payments: Payment[];
  ActivityLogs: ActivityLog[];
  Settings: SiteSettings;
}
