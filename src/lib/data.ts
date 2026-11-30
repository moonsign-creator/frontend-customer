// Mock data and business rules for the customer app.
// Everything here stands in for the backend; replace with API calls later.

export type Lang = 'en' | 'hi';
export type Mode = 'chat' | 'voice';
export type Service = 'astrology' | 'tarot';

export interface Profile {
  id: string;
  name: string;
  relation: 'Self' | 'Spouse' | 'Child' | 'Parent' | 'Sibling' | 'Other';
  dob: string; // YYYY-MM-DD
  tob: string; // HH:MM (24h)
  tobApproximate: boolean;
  place: string;
}

export interface Practitioner {
  id: string;
  name: string;
  service: Service;
  gender: 'male' | 'female';
  languages: string[];
  experienceYears: number;
  rating: number;
}

export type BookingStatus =
  | 'upcoming'
  | 'completed'
  | 'no_show'
  | 'cancelled'
  | 'interrupted';

export interface Booking {
  id: string;
  profileId: string;
  service: Service;
  mode: Mode;
  slotStart: number; // epoch ms
  practitionerId?: string; // assigned at confirmation
  category?: string;
  questions: string[];
  note?: string;
  status: BookingStatus;
  rescheduleCount: number;
  lastRescheduledAt?: number;
  durationSec?: number;
  charged?: number;
  rating?: number;
  feedback?: string;
  createdAt: number;
}

export interface ChatMessage {
  id: string;
  from: 'me' | 'them' | 'system';
  text: string;
  at: number;
}

export interface WalletTxn {
  id: string;
  type: 'credit' | 'debit';
  amount: number;
  label: string;
  at: number;
  method?: string;
}

export interface ReportType {
  id: string;
  name: string;
  description: string;
  price: number;
  billing: 'one_time' | 'monthly';
  icon: string;
}

export interface ReportOrder {
  id: string;
  reportTypeId: string;
  profileId: string;
  questions: string;
  status: 'ordered' | 'in_preparation' | 'ready';
  orderedAt: number;
}

export interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  message: string;
  status: 'open' | 'in_progress' | 'resolved';
  createdAt: number;
  reply?: string;
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  at: number;
  read: boolean;
  kind: 'booking' | 'session' | 'wallet' | 'report' | 'tarot' | 'support';
}

// ---------- Admin-managed settings (UC-33) ----------
export const PRICING = {
  astrology: {
    chat: { 10: 299, 15: 399, 20: 499 },
    voice: { 10: 399, 15: 549, 20: 699 },
  },
  tarot: {
    chat: { 10: 199, 15: 279, 20: 349 },
    voice: { 10: 249, 15: 349, 20: 449 },
  },
} as const;

export const SLABS = [10, 15, 20] as const;
export type Slab = (typeof SLABS)[number];
export const MAX_MINUTES = 20;
export const MIN_TOPUP = 200;
export const NO_SHOW_CHARGE = 149;
export const NO_SHOW_GRACE_MIN = 4;
export const PREREAD_MIN = 10;
export const FREE_RESCHEDULE_CUTOFF_MIN = 30;
export const SECOND_RESCHEDULE_CUTOFF_HOURS = 12;
export const SAME_BLOCK_GRACE_MIN = 20;

export function slabPrice(service: Service, mode: Mode, slab: Slab) {
  return PRICING[service][mode][slab];
}
export function maxPrice(service: Service, mode: Mode) {
  return slabPrice(service, mode, 20);
}
/** Slab the conversation is in after `sec` seconds. */
export function slabFor(sec: number): Slab {
  const m = sec / 60;
  if (m <= 10) return 10;
  if (m <= 15) return 15;
  return 20;
}
/** Only time actually attended is charged: the price of the slab reached. */
export function chargeFor(service: Service, mode: Mode, sec: number) {
  if (sec <= 0) return 0;
  return slabPrice(service, mode, slabFor(sec));
}

// ---------- Practitioners ----------
export const PRACTITIONERS: Practitioner[] = [
  { id: 'a1', name: 'Pt. Raghav Sharma', service: 'astrology', gender: 'male', languages: ['Hindi', 'English'], experienceYears: 18, rating: 4.8 },
  { id: 'a2', name: 'Dr. Meera Iyer', service: 'astrology', gender: 'female', languages: ['English', 'Hindi'], experienceYears: 12, rating: 4.9 },
  { id: 'a3', name: 'Acharya Vinod Joshi', service: 'astrology', gender: 'male', languages: ['Hindi'], experienceYears: 22, rating: 4.7 },
  { id: 't1', name: 'Ananya', service: 'tarot', gender: 'female', languages: ['English', 'Hindi'], experienceYears: 6, rating: 4.8 },
  { id: 't2', name: 'Kabir', service: 'tarot', gender: 'male', languages: ['Hindi', 'English'], experienceYears: 8, rating: 4.6 },
  { id: 't3', name: 'Ishita', service: 'tarot', gender: 'female', languages: ['English'], experienceYears: 4, rating: 4.7 },
];
export const practitioner = (id?: string) => PRACTITIONERS.find((p) => p.id === id);

// ---------- Question categories by age (UC-03 step 4) ----------
export function ageFrom(dob: string, now = new Date()) {
  const d = new Date(dob);
  let age = now.getFullYear() - d.getFullYear();
  const m = now.getMonth() - d.getMonth();
  if (m < 0 || (m === 0 && now.getDate() < d.getDate())) age--;
  return age;
}

export function categoriesForAge(age: number): { list: string[]; def: string } {
  if (age < 21) return { list: ['Relationship', 'Career', 'Health', 'Others'], def: 'Relationship' };
  if (age < 30) return { list: ['Career', 'Marriage / Relationship', 'Health', 'Others'], def: 'Career' };
  if (age < 40) return { list: ['Finance', 'Health', 'Marriage / Relationship', 'Children', 'Others'], def: 'Finance' };
  return { list: ['Finance', 'Health', 'Relationship', 'Others'], def: 'Finance' };
}

export const COMMON_QUESTIONS: Record<string, string[]> = {
  Relationship: [
    'Will my current relationship lead to marriage?',
    'When will I meet the right partner?',
    'How can I improve understanding with my partner?',
  ],
  'Marriage / Relationship': [
    'When is a favourable time for my marriage?',
    'Is my partner compatible with me?',
    'How can we reduce conflicts at home?',
  ],
  Career: [
    'Is this a good time to change my job?',
    'Which career field suits me best?',
    'When will I get a promotion?',
  ],
  Health: [
    'Which health areas should I take care of this year?',
    'When will my health improve?',
    'Is there a remedy for my recurring health problem?',
  ],
  Finance: [
    'Is this a good period to invest?',
    'When will my financial situation improve?',
    'Should I start my own business?',
  ],
  Children: [
    'When will we be blessed with a child?',
    "How will my child's education go?",
    "What career suits my child?",
  ],
  Others: [
    'Is this a good time to buy property?',
    'Will I travel abroad?',
    'What remedies will bring peace at home?',
  ],
};

// ---------- Slots (UC-03 step 5, UC-21) ----------
export interface Slot {
  start: number;
  available: boolean;
  sameBlock?: boolean;
}

const HOUR = 3600_000;

function seeded(n: number) {
  const x = Math.sin(n) * 10000;
  return x - Math.floor(x);
}

/**
 * Hourly blocks in the next 24 hours. The current block is offered only within
 * its first 20 minutes. Availability is mocked deterministically.
 */
export function slotsNext24h(now = Date.now(), practitionerId?: string): Slot[] {
  const d = new Date(now);
  const blockStart = new Date(d.getFullYear(), d.getMonth(), d.getDate(), d.getHours()).getTime();
  const slots: Slot[] = [];
  const minsIntoBlock = (now - blockStart) / 60000;
  const seedBase = practitionerId ? practitionerId.charCodeAt(1) * 7 : 3;
  for (let i = 0; i < 24; i++) {
    const start = blockStart + i * HOUR;
    const hour = new Date(start).getHours();
    if (hour < 7 || hour > 22) continue; // service hours 7 AM - 11 PM
    if (i === 0 && minsIntoBlock > SAME_BLOCK_GRACE_MIN) continue;
    const r = seeded(start / HOUR + seedBase);
    const available = practitionerId ? r > 0.55 : r > 0.25;
    slots.push({ start, available, sameBlock: i === 0 });
  }
  return slots;
}

// ---------- Numerology (UC-10 step 2) ----------
export function reduceNum(n: number): number {
  while (n > 9) n = String(n).split('').reduce((s, c) => s + Number(c), 0);
  return n;
}
export function personalDay(dob: string, today = new Date()) {
  const d = new Date(dob);
  const py = reduceNum(reduceNum(d.getMonth() + 1) + reduceNum(d.getDate()) + reduceNum(today.getFullYear()));
  const pm = reduceNum(py + today.getMonth() + 1);
  const pd = reduceNum(pm + today.getDate());
  return { py, pm, pd };
}
export const PERSONAL_DAY_MEANING: Record<number, { title: string; text: string }> = {
  1: { title: 'New beginnings', text: 'Start something new. Take the lead and trust your own judgement today.' },
  2: { title: 'Cooperation', text: 'A day for patience, partnerships and listening. Avoid forcing decisions.' },
  3: { title: 'Expression', text: 'Creativity and communication flow easily. Reach out, write, share ideas.' },
  4: { title: 'Hard work', text: 'Focus on routine, planning and finishing tasks. Steady effort pays off.' },
  5: { title: 'Change', text: 'Expect the unexpected. Stay flexible and open to short trips or new people.' },
  6: { title: 'Family & care', text: 'Home, family and responsibilities need attention. Offer help where you can.' },
  7: { title: 'Reflection', text: 'Slow down, study, meditate. Good for inner work rather than big moves.' },
  8: { title: 'Achievement', text: 'Money and career matters are favoured. Make the practical decision.' },
  9: { title: 'Completion', text: 'Let go of what no longer serves you. Wrap up and forgive.' },
};

// ---------- Horoscope (UC-10 step 1) ----------
export const SIGNS = [
  'Aries', 'Taurus', 'Gemini', 'Cancer', 'Leo', 'Virgo',
  'Libra', 'Scorpio', 'Sagittarius', 'Capricorn', 'Aquarius', 'Pisces',
] as const;
export const SIGNS_HI = ['मेष', 'वृषभ', 'मिथुन', 'कर्क', 'सिंह', 'कन्या', 'तुला', 'वृश्चिक', 'धनु', 'मकर', 'कुंभ', 'मीन'];
export const SIGN_GLYPH = ['♈', '♉', '♊', '♋', '♌', '♍', '♎', '♏', '♐', '♑', '♒', '♓'];

/** Placeholder: real moon sign comes from the horoscope service using full birth details. */
export function moonSignIndex(p: Profile) {
  const d = new Date(`${p.dob}T${p.tob || '12:00'}`);
  return Math.abs(Math.floor(d.getTime() / (2.3 * 86400000))) % 12;
}

const DAILY_LINES = [
  'The Moon supports clear conversations today. A pending matter at work moves forward if you take the first step.',
  'Expect a calm, productive day. Family support lifts your mood; avoid lending money this afternoon.',
  'Your energy is high. Use it for tasks you have been postponing, but keep your words gentle at home.',
  'A good day for planning finances. An old friend may bring useful news by evening.',
  'Health needs a little attention. Rest well and choose light food. Creative work is favoured.',
  'Relationships feel warm and supportive. A small journey or outing will refresh you.',
];
export function dailyHoroscope(signIdx: number, date = new Date()) {
  return DAILY_LINES[(signIdx + date.getDate()) % DAILY_LINES.length];
}
export const WEEKLY_HOROSCOPE = {
  source: 'Written by the Moon Sign Astro team',
  text: 'This week Jupiter strengthens your house of learning. Mid-week is good for career conversations and signing documents. Keep expenses in check over the weekend, and spend time with elders for their blessings.',
};

// ---------- Reports (UC-09) ----------
export const REPORT_TYPES: ReportType[] = [
  { id: 'r1', name: 'Detailed Kundli Report', description: 'Full birth chart with planetary positions, doshas, dashas and remedies.', price: 999, billing: 'one_time', icon: 'planet' },
  { id: 'r2', name: 'Career & Finance Report', description: 'Career direction, favourable periods for change and money matters for the next 2 years.', price: 799, billing: 'one_time', icon: 'briefcase' },
  { id: 'r3', name: 'Marriage Compatibility', description: 'Guna milan and detailed compatibility analysis for two profiles.', price: 1199, billing: 'one_time', icon: 'heart' },
  { id: 'r4', name: 'Monthly Forecast', description: 'A personalised forecast delivered at the start of every month.', price: 299, billing: 'monthly', icon: 'calendar' },
  { id: 'r5', name: 'Yearly Varshphal', description: 'Your year ahead, month by month, from your solar return chart.', price: 1499, billing: 'one_time', icon: 'sunny' },
];

// ---------- Places (birth place suggestions) ----------
export const PLACES = [
  'New Delhi, Delhi', 'Mumbai, Maharashtra', 'Kolkata, West Bengal', 'Chennai, Tamil Nadu',
  'Bengaluru, Karnataka', 'Hyderabad, Telangana', 'Pune, Maharashtra', 'Ahmedabad, Gujarat',
  'Jaipur, Rajasthan', 'Lucknow, Uttar Pradesh', 'Varanasi, Uttar Pradesh', 'Patna, Bihar',
  'Bhopal, Madhya Pradesh', 'Chandigarh', 'Guwahati, Assam', 'Bhubaneswar, Odisha',
];

// ---------- Chat moderation (UC-23 step 4) ----------
const PHONE_RE = /(\+?\d[\d\s-]{8,}\d)/;
const PAY_RE = /\b(upi|gpay|google pay|phonepe|paytm|bank account|ifsc|account no|card number|cvv)\b|[\w.-]+@(ok\w+|ybl|paytm|upi|axl|ibl)\b/i;
export function blockedReason(text: string): string | null {
  if (PHONE_RE.test(text)) return 'Phone numbers cannot be shared in chat.';
  if (PAY_RE.test(text)) return 'Payment details cannot be shared in chat.';
  return null;
}

// ---------- Helpers ----------
export const uid = (p = 'id') => `${p}_${Math.random().toString(36).slice(2, 9)}`;
export const inr = (n: number) => `₹${n.toLocaleString('en-IN')}`;

export function fmtTime(ms: number) {
  const d = new Date(ms);
  let h = d.getHours();
  const m = d.getMinutes();
  const ap = h >= 12 ? 'PM' : 'AM';
  h = h % 12 || 12;
  return `${h}:${String(m).padStart(2, '0')} ${ap}`;
}
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
export function fmtDate(ms: number) {
  const d = new Date(ms);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
export function fmtDay(ms: number, now = Date.now()) {
  const a = new Date(ms);
  const b = new Date(now);
  const sameDay = (x: Date, y: Date) => x.toDateString() === y.toDateString();
  if (sameDay(a, b)) return 'Today';
  const t = new Date(now + 86400000);
  if (sameDay(a, t)) return 'Tomorrow';
  return `${a.getDate()} ${MONTHS[a.getMonth()]}`;
}
export function fmtDob(dob: string) {
  const d = new Date(dob);
  return `${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`;
}
export function fmtTob(tob: string) {
  const [h, m] = tob.split(':').map(Number);
  const ap = h >= 12 ? 'PM' : 'AM';
  return `${h % 12 || 12}:${String(m).padStart(2, '0')} ${ap}`;
}
export function fmtDuration(sec: number) {
  const m = Math.floor(sec / 60);
  const s = Math.floor(sec % 60);
  return `${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`;
}
export const isSameDay = (a: number, b: number) => new Date(a).toDateString() === new Date(b).toDateString();
