import React, { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react';
import {
  AppNotification, Booking, ChatMessage, Lang, Mode, NO_SHOW_CHARGE, PRACTITIONERS, Profile,
  ReportOrder, REPORT_TYPES, Service, SupportTicket, WalletTxn, chargeFor, isSameDay, uid,
  FREE_RESCHEDULE_CUTOFF_MIN, SECOND_RESCHEDULE_CUTOFF_HOURS, fmtTime, fmtDay, inr,
} from './data';
import { translate } from './i18n';

interface State {
  lang: Lang;
  phone: string;
  loggedIn: boolean;
  consentGiven: boolean;
  profiles: Profile[];
  activeProfileId?: string;
  balance: number;
  txns: WalletTxn[];
  bookings: Booking[];
  chats: Record<string, ChatMessage[]>;
  remedies: Record<string, string>;
  reports: ReportOrder[];
  tickets: SupportTicket[];
  notifications: AppNotification[];
  tarotReadersOnline: number;
  tarotWaitlistOptOutAt?: number;
}

export interface BookingDraft {
  profileId: string;
  service: Service;
  mode: Mode;
  slotStart: number;
  practitionerId?: string;
  category?: string;
  questions: string[];
  note?: string;
}

interface Actions {
  t: (k: string) => string;
  setLang: (l: Lang) => void;
  login: (phone: string) => void;
  logout: () => void;
  loadDemo: () => void;
  setConsent: (v: boolean) => void;
  addProfile: (p: Omit<Profile, 'id'>) => Profile;
  updateProfile: (p: Profile) => void;
  removeProfile: (id: string) => void;
  setActiveProfile: (id: string) => void;
  topUp: (amount: number, method: string) => void;
  createBooking: (d: BookingDraft) => Booking;
  canReschedule: (b: Booking, now?: number) => { ok: boolean; reason: string };
  reschedule: (id: string, slotStart: number) => void;
  finishSession: (id: string, durationSec: number, endedBy: 'customer' | 'practitioner' | 'auto') => number;
  rate: (id: string, rating: number, feedback: string) => void;
  markNoShow: (id: string) => void;
  startTarot: (mode: Mode, gender: 'male' | 'female' | 'any', profileId: string) => Booking | null;
  setTarotReadersOnline: (n: number) => void;
  optOutTarotWaitlist: () => void;
  appendChat: (bookingId: string, m: Omit<ChatMessage, 'id' | 'at'>) => void;
  orderReport: (reportTypeId: string, profileId: string, questions: string) => ReportOrder;
  addTicket: (t: Pick<SupportTicket, 'subject' | 'category' | 'message'>) => void;
  markNotificationsRead: () => void;
  hasConsultationOnDay: (profileId: string, day: number) => boolean;
  toast: (msg: string) => void;
  toastMsg: string | null;
}

type Store = State & Actions;
const Ctx = createContext<Store | null>(null);

const initial: State = {
  lang: 'en',
  phone: '',
  loggedIn: false,
  consentGiven: false,
  profiles: [],
  balance: 0,
  txns: [],
  bookings: [],
  chats: {},
  remedies: {},
  reports: [],
  tickets: [],
  notifications: [],
  tarotReadersOnline: 3,
};

const H = 3600_000;
const D = 24 * H;

function demoState(lang: Lang): State {
  const now = Date.now();
  const blockNow = new Date(now);
  blockNow.setMinutes(0, 0, 0);
  const upcomingAt = blockNow.getTime() + 2 * H;
  const profiles: Profile[] = [
    { id: 'p1', name: 'Rahul Verma', relation: 'Self', dob: '1990-08-14', tob: '06:45', tobApproximate: false, place: 'Lucknow, Uttar Pradesh' },
    { id: 'p2', name: 'Priya Verma', relation: 'Spouse', dob: '1993-02-03', tob: '21:10', tobApproximate: true, place: 'Jaipur, Rajasthan' },
    { id: 'p3', name: 'Aarav Verma', relation: 'Child', dob: '2016-11-20', tob: '10:30', tobApproximate: false, place: 'New Delhi, Delhi' },
  ];
  const bookings: Booking[] = [
    { id: 'b_up', profileId: 'p1', service: 'astrology', mode: 'chat', slotStart: upcomingAt, practitionerId: 'a2', category: 'Finance', questions: ['Is this a good period to invest?'], note: 'Thinking of buying a flat next year.', status: 'upcoming', rescheduleCount: 0, createdAt: now - 3 * H },
    { id: 'b_c1', profileId: 'p1', service: 'astrology', mode: 'chat', slotStart: now - 3 * D, practitionerId: 'a1', category: 'Career', questions: ['Is this a good time to change my job?'], status: 'completed', rescheduleCount: 0, durationSec: 13 * 60 + 20, charged: 399, rating: 5, feedback: 'Very clear guidance.', createdAt: now - 4 * D },
    { id: 'b_c2', profileId: 'p2', service: 'astrology', mode: 'voice', slotStart: now - 9 * D, practitionerId: 'a3', category: 'Health', questions: ['When will my health improve?'], status: 'completed', rescheduleCount: 0, durationSec: 19 * 60, charged: 699, rating: 4, createdAt: now - 10 * D },
    { id: 'b_ns', profileId: 'p2', service: 'astrology', mode: 'chat', slotStart: now - 15 * D, practitionerId: 'a2', category: 'Marriage / Relationship', questions: ['How can we reduce conflicts at home?'], status: 'no_show', rescheduleCount: 0, charged: NO_SHOW_CHARGE, createdAt: now - 16 * D },
    { id: 'b_t1', profileId: 'p1', service: 'tarot', mode: 'chat', slotStart: now - 6 * D, practitionerId: 't1', questions: [], status: 'completed', rescheduleCount: 0, durationSec: 8 * 60, charged: 199, rating: 5, createdAt: now - 6 * D },
  ];
  const chats: Record<string, ChatMessage[]> = {
    b_c1: [
      { id: 'm1', from: 'system', text: 'Session started. This conversation is securely stored.', at: now - 3 * D },
      { id: 'm2', from: 'them', text: 'Namaste Rahul ji. I have studied your chart. Saturn is moving through your 10th house, which brings pressure but also recognition at work.', at: now - 3 * D + 60000 },
      { id: 'm3', from: 'me', text: 'Should I switch jobs this year or wait?', at: now - 3 * D + 120000 },
      { id: 'm4', from: 'them', text: 'Wait until after mid-March. Your Jupiter period begins then and offers will come with better terms. Use the next three months to upskill.', at: now - 3 * D + 200000 },
      { id: 'm5', from: 'me', text: 'Thank you, that helps a lot.', at: now - 3 * D + 260000 },
    ],
  };
  const remedies = {
    b_c1: 'Offer water to the Sun every morning before 8 AM. Chant "Om Shanaischaraya Namah" 108 times on Saturdays. Donate black sesame on Saturdays.',
    b_c2: 'Practise anulom-vilom for 15 minutes daily. Wear a white pearl in silver on the little finger, Monday morning.',
  };
  const txns: WalletTxn[] = [
    { id: 'w1', type: 'credit', amount: 2000, label: 'Added via UPI', at: now - 20 * D, method: 'UPI' },
    { id: 'w2', type: 'debit', amount: NO_SHOW_CHARGE, label: 'No-show charge · Priya Verma', at: now - 15 * D },
    { id: 'w3', type: 'debit', amount: 699, label: 'Voice consultation · 19 min', at: now - 9 * D },
    { id: 'w4', type: 'debit', amount: 199, label: 'Tarot chat · 8 min', at: now - 6 * D },
    { id: 'w5', type: 'credit', amount: 1000, label: 'Added via Card', at: now - 5 * D, method: 'Card' },
    { id: 'w6', type: 'debit', amount: 399, label: 'Chat consultation · 13 min', at: now - 3 * D },
    { id: 'w7', type: 'debit', amount: 999, label: 'Detailed Kundli Report', at: now - 2 * D },
  ];
  const balance = txns.reduce((s, x) => s + (x.type === 'credit' ? x.amount : -x.amount), 0);
  return {
    ...initial,
    lang,
    phone: '9876543210',
    loggedIn: true,
    consentGiven: true,
    profiles,
    activeProfileId: 'p1',
    balance,
    txns: txns.reverse(),
    bookings,
    chats,
    remedies,
    reports: [
      { id: 'ro1', reportTypeId: 'r1', profileId: 'p1', questions: 'Focus on career and property.', status: 'in_preparation', orderedAt: now - 2 * D },
      { id: 'ro2', reportTypeId: 'r4', profileId: 'p2', questions: '', status: 'ready', orderedAt: now - 30 * D },
    ],
    tickets: [
      { id: 'tk1', subject: 'Charged for a no-show', category: 'Billing', message: 'I could not join because of a network issue.', status: 'resolved', createdAt: now - 14 * D, reply: 'We reviewed the session log. As per policy the no-show charge applies, but we have noted your feedback.' },
    ],
    notifications: [
      { id: 'n1', kind: 'booking', title: 'Booking confirmed', body: `Chat consultation for Rahul Verma, ${fmtDay(upcomingAt, now)} at ${fmtTime(upcomingAt)}.`, at: now - 3 * H, read: false },
      { id: 'n2', kind: 'report', title: 'Your report is ready', body: 'Monthly Forecast for Priya Verma is ready to read.', at: now - 1 * D, read: false },
      { id: 'n3', kind: 'session', title: 'Session marked as no-show', body: `Priya Verma did not join the session. A no-show charge of ${inr(NO_SHOW_CHARGE)} was deducted. Please make a fresh booking to continue the discussion.`, at: now - 15 * D, read: true },
    ],
  };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [s, setS] = useState<State>(initial);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const toast = useCallback((msg: string) => {
    setToastMsg(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 2600);
  }, []);

  const notify = (st: State, n: Omit<AppNotification, 'id' | 'at' | 'read'>): State => ({
    ...st,
    notifications: [{ ...n, id: uid('n'), at: Date.now(), read: false }, ...st.notifications],
  });

  const debit = (st: State, amount: number, label: string): State => ({
    ...st,
    balance: st.balance - amount,
    txns: [{ id: uid('w'), type: 'debit', amount, label, at: Date.now() }, ...st.txns],
  });

  const actions = useMemo<Omit<Actions, 'toastMsg' | 'toast' | 't' | 'canReschedule' | 'hasConsultationOnDay'>>(() => ({
    setLang: (lang) => setS((st) => ({ ...st, lang })),
    login: (phone) => setS((st) => ({ ...st, phone, loggedIn: true })),
    logout: () => setS((st) => ({ ...initial, lang: st.lang })),
    loadDemo: () => setS((st) => demoState(st.lang)),
    setConsent: (v) => setS((st) => ({ ...st, consentGiven: v })),
    addProfile: (p) => {
      const np: Profile = { ...p, id: uid('p') };
      setS((st) => ({ ...st, profiles: [...st.profiles, np], activeProfileId: st.activeProfileId ?? np.id }));
      return np;
    },
    updateProfile: (p) => setS((st) => ({ ...st, profiles: st.profiles.map((x) => (x.id === p.id ? p : x)) })),
    removeProfile: (id) => setS((st) => ({ ...st, profiles: st.profiles.filter((x) => x.id !== id) })),
    setActiveProfile: (id) => setS((st) => ({ ...st, activeProfileId: id })),
    topUp: (amount, method) =>
      setS((st) =>
        notify(
          {
            ...st,
            balance: st.balance + amount,
            txns: [{ id: uid('w'), type: 'credit', amount, label: `Added via ${method}`, at: Date.now(), method }, ...st.txns],
          },
          { kind: 'wallet', title: 'Money added', body: `${inr(amount)} added to your wallet.` },
        ),
      ),
    createBooking: (d) => {
      // Slot is assigned to a practitioner only at confirmation (UC-03 step 6).
      const pool = PRACTITIONERS.filter((p) => p.service === d.service);
      const practitionerId = d.practitionerId ?? pool[Math.floor(Math.random() * pool.length)].id;
      const b: Booking = { ...d, practitionerId, id: uid('b'), status: 'upcoming', rescheduleCount: 0, createdAt: Date.now() };
      setS((st) => {
        const prof = st.profiles.find((p) => p.id === d.profileId);
        return notify(
          { ...st, bookings: [b, ...st.bookings] },
          { kind: 'booking', title: 'Booking confirmed', body: `${d.mode === 'chat' ? 'Chat' : 'Voice'} consultation for ${prof?.name}, ${fmtDay(d.slotStart)} at ${fmtTime(d.slotStart)}.` },
        );
      });
      return b;
    },
    reschedule: (id, slotStart) =>
      setS((st) =>
        notify(
          {
            ...st,
            bookings: st.bookings.map((b) =>
              b.id === id ? { ...b, slotStart, rescheduleCount: b.rescheduleCount + 1, lastRescheduledAt: Date.now() } : b,
            ),
          },
          { kind: 'booking', title: 'Booking rescheduled', body: `Your consultation is now on ${fmtDay(slotStart)} at ${fmtTime(slotStart)}. The old slot has been released.` },
        ),
      ),
    finishSession: (id, durationSec, endedBy) => {
      let charged = 0;
      setS((st) => {
        const b = st.bookings.find((x) => x.id === id);
        if (!b) return st;
        charged = chargeFor(b.service, b.mode, durationSec);
        const label = `${b.service === 'tarot' ? 'Tarot ' : ''}${b.mode === 'chat' ? 'chat' : 'voice'} ${b.service === 'tarot' ? '' : 'consultation '}· ${Math.max(1, Math.ceil(durationSec / 60))} min`;
        let next: State = {
          ...st,
          bookings: st.bookings.map((x) => (x.id === id ? { ...x, status: 'completed', durationSec, charged } : x)),
        };
        if (charged > 0) next = debit(next, charged, label.charAt(0).toUpperCase() + label.slice(1));
        next = notify(next, { kind: 'session', title: 'Session completed', body: `Duration ${Math.ceil(durationSec / 60)} min · ${inr(charged)} charged.${endedBy === 'auto' ? ' The session reached the 20-minute maximum.' : ''}` });
        if (b.service === 'astrology' && !next.remedies[id]) {
          next = { ...next, remedies: { ...next.remedies, [id]: 'Your astrologer is recording the remedies. They will appear here once converted to text (usually within a few hours).' } };
        }
        return next;
      });
      return charged;
    },
    rate: (id, rating, feedback) =>
      setS((st) => ({ ...st, bookings: st.bookings.map((x) => (x.id === id ? { ...x, rating, feedback } : x)) })),
    markNoShow: (id) =>
      setS((st) => {
        const b = st.bookings.find((x) => x.id === id);
        const prof = st.profiles.find((p) => p.id === b?.profileId);
        let next: State = { ...st, bookings: st.bookings.map((x) => (x.id === id ? { ...x, status: 'no_show', charged: NO_SHOW_CHARGE } : x)) };
        next = debit(next, NO_SHOW_CHARGE, `No-show charge · ${prof?.name ?? ''}`);
        return notify(next, {
          kind: 'session',
          title: 'Session marked as no-show',
          body: `${prof?.name} did not join within the grace period. A no-show charge of ${inr(NO_SHOW_CHARGE)} was deducted for the astrologer's preparation. Please make a fresh booking to continue the discussion.`,
        });
      }),
    startTarot: (mode, gender, profileId) => {
      const pool = PRACTITIONERS.filter((p) => p.service === 'tarot' && (gender === 'any' || p.gender === gender));
      if (!pool.length) return null;
      const r = pool[Math.floor(Math.random() * pool.length)];
      const b: Booking = { id: uid('b'), profileId, service: 'tarot', mode, slotStart: Date.now(), practitionerId: r.id, questions: [], status: 'upcoming', rescheduleCount: 0, createdAt: Date.now() };
      setS((st) => ({ ...st, bookings: [b, ...st.bookings] }));
      return b;
    },
    setTarotReadersOnline: (n) => setS((st) => ({ ...st, tarotReadersOnline: n })),
    optOutTarotWaitlist: () =>
      setS((st) =>
        notify({ ...st, tarotWaitlistOptOutAt: Date.now() }, {
          kind: 'tarot',
          title: 'We will let you know',
          body: 'You left the tarot waiting room. We will notify you once a day when readers are available.',
        }),
      ),
    appendChat: (bookingId, m) =>
      setS((st) => ({
        ...st,
        chats: { ...st.chats, [bookingId]: [...(st.chats[bookingId] ?? []), { ...m, id: uid('m'), at: Date.now() }] },
      })),
    orderReport: (reportTypeId, profileId, questions) => {
      const o: ReportOrder = { id: uid('ro'), reportTypeId, profileId, questions, status: 'ordered', orderedAt: Date.now() };
      const rt = REPORT_TYPES.find((r) => r.id === reportTypeId)!;
      setS((st) => {
        const prof = st.profiles.find((p) => p.id === profileId);
        let next = debit({ ...st, reports: [o, ...st.reports] }, rt.price, `${rt.name}${rt.billing === 'monthly' ? ' (monthly)' : ''}`);
        next = notify(next, { kind: 'report', title: 'Report ordered', body: `${rt.name} for ${prof?.name}. We will notify you when it is ready.` });
        return next;
      });
      return o;
    },
    addTicket: (t) =>
      setS((st) => ({ ...st, tickets: [{ ...t, id: uid('tk'), status: 'open', createdAt: Date.now() }, ...st.tickets] })),
    markNotificationsRead: () => setS((st) => ({ ...st, notifications: st.notifications.map((n) => ({ ...n, read: true })) })),
  }), []);

  const hasConsultationOnDay = useCallback(
    (profileId: string, day: number) =>
      s.bookings.some(
        (b) => b.profileId === profileId && b.service === 'astrology' && (b.status === 'upcoming' || b.status === 'completed') && isSameDay(b.slotStart, day),
      ),
    [s.bookings],
  );

  const canReschedule = useCallback((b: Booking, now = Date.now()) => {
    if (b.status !== 'upcoming' || b.service !== 'astrology') return { ok: false, reason: 'Only upcoming consultations can be rescheduled.' };
    const minsLeft = (b.slotStart - now) / 60000;
    if (b.rescheduleCount === 0) {
      if (minsLeft >= FREE_RESCHEDULE_CUTOFF_MIN) return { ok: true, reason: 'First reschedule is free.' };
      return { ok: false, reason: `Rescheduling closes ${FREE_RESCHEDULE_CUTOFF_MIN} minutes before the session.` };
    }
    if (minsLeft >= SECOND_RESCHEDULE_CUTOFF_HOURS * 60) return { ok: true, reason: `Allowed because the session is more than ${SECOND_RESCHEDULE_CUTOFF_HOURS} hours away.` };
    return { ok: false, reason: `This booking was already rescheduled once. Another reschedule is only possible more than ${SECOND_RESCHEDULE_CUTOFF_HOURS} hours before the session.` };
  }, []);

  const t = useCallback((k: string) => translate(s.lang, k), [s.lang]);

  const value: Store = { ...s, ...actions, t, toast, toastMsg, canReschedule, hasConsultationOnDay };
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useApp() {
  const c = useContext(Ctx);
  if (!c) throw new Error('useApp outside AppProvider');
  return c;
}

export function useActiveProfile() {
  const { profiles, activeProfileId } = useApp();
  return profiles.find((p) => p.id === activeProfileId) ?? profiles[0];
}
