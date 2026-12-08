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

export interface InvitationData {
  groom_name: string;
  groom_parents: string;
  groom_photo: string;
  bride_name: string;
  bride_parents: string;
  bride_photo: string;
  cover_photo: string;
  akad_date: string;
  akad_time: string;
  akad_venue: string;
  resepsi_date: string;
  resepsi_time: string;
  resepsi_venue: string;
  maps_url: string;
  love_story: { year: string; title: string; story: string }[];
  gallery_photos: string[];
  bank_accounts: { bank: string; number: string; holder: string }[];
  music_url: string;
  closing_message: string;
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
  expires_at: string;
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
  created_at: string;
}

export interface RSVP {
  rsvp_id: string;
  event_id: string;
  guest_name: string;
  attendance: 'hadir' | 'tidak_hadir' | 'ragu';
  guests_count: number;
  message: string;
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
