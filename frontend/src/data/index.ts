/* ===== LPU Bites — Campus Dataset (Auto-generated from Food Court photos) ===== */
import type { Outlet, Review, Notification, PendingAIScore, AdminAction, User } from '../types';

// LPU Campus Center
const LPU_CENTER = { lat: 31.2522, lng: 75.7055 };
export { LPU_CENTER };

// Generate score history for last 30 days
function generateHistory(base: number): { date: string; score: number; confidence: number }[] {
  const history = [];
  const now = new Date();
  for (let i = 29; i >= 0; i--) {
    const d = new Date(now);
    d.setDate(d.getDate() - i);
    const variation = Math.floor(Math.random() * 12) - 6;
    history.push({
      date: d.toISOString().split('T')[0],
      score: Math.max(10, Math.min(100, base + variation)),
      confidence: 80 + Math.floor(Math.random() * 18),
    });
  }
  return history;
}

/* ===== 5 Real LPU Campus Dining Zones (from photos) ===== */
export const CAMPUS_ZONES = [
  { id: 'fc1', name: 'Food Court 1', lat: 31.257784818353166, lng: 75.70812936277301 },
  { id: 'fc2', name: 'Food Court 2', lat: 31.252387422607082, lng: 75.70168776591501 },
  { id: 'fc3', name: 'Food Court 3', lat: 31.25062178537221,  lng: 75.70022217882948 },
  { id: 'fc4', name: 'Food Court 4', lat: 31.250687799370446, lng: 75.70458644343749 },
  { id: 'fc5', name: 'Food Court 5', lat: 31.246953389746192, lng: 75.70454432406734 },
];

function makePhotos(urls: string[], uploadedBy: string = 'vendor'): { id: string; url: string; uploadedAt: string; uploadedBy: string }[] {
  return urls.map((url, i) => ({
    id: `p${Date.now()}-${i}-${Math.random().toString(36).slice(2, 6)}`,
    url,
    uploadedAt: '2026-05-07T10:00:00Z',
    uploadedBy,
  }));
}

// Seeded random for consistent scores per outlet
function seededScore(name: string, min: number, max: number): number {
  let hash = 0;
  for (let i = 0; i < name.length; i++) hash = ((hash << 5) - hash) + name.charCodeAt(i);
  return min + Math.abs(hash) % (max - min + 1);
}

function makeOutlet(
  id: string, name: string, zone: string, zoneId: string,
  photoPath: string, lat: number, lng: number,
): Outlet {
  const score = seededScore(name, 40, 98);
  const confidence = seededScore(name + 'conf', 75, 98);
  const taste = parseFloat((3.0 + (score / 100) * 2).toFixed(1));
  const overall = parseFloat((taste * 0.9 + Math.random() * 0.3).toFixed(1));
  const totalReviews = seededScore(name + 'rev', 30, 500);
  const yesRatio = score > 70 ? 0.85 : score > 50 ? 0.6 : 0.35;
  const recommendYes = Math.round(totalReviews * yesRatio);

  return {
    id, name, zone, zoneId,
    cuisine: [], lat, lng,
    photos: makePhotos([photoPath]),
    aiScore: score, aiConfidence: confidence,
    lastScanned: '2026-05-07T10:00:00Z',
    userRating: {
      foodTaste: taste,
      staffBehavior: parseFloat((taste - 0.3 + Math.random() * 0.5).toFixed(1)),
      portionSize: parseFloat((taste - 0.2 + Math.random() * 0.4).toFixed(1)),
      valueForMoney: parseFloat((taste - 0.1 + Math.random() * 0.3).toFixed(1)),
      packagingQuality: parseFloat((taste - 0.5 + Math.random() * 0.6).toFixed(1)),
      overall,
    },
    totalReviews,
    recommendYes,
    recommendNo: totalReviews - recommendYes,
    trendingDish: name,
    isOpen: score > 30,
    hours: '8:00 AM - 10:00 PM',
    status: score < 50 ? 'flagged' : score < 65 ? 'under_review' : 'verified',
    vendorId: `v-${id}`,
    menuItems: [],
    scoreHistory: generateHistory(score),
  };
}

// Slight lat/lng offsets so outlets within the same zone don't stack
function offset(base: number, index: number, scale = 0.0004): number {
  const angle = (index / 8) * 2 * Math.PI;
  return base + Math.cos(angle) * scale * (index % 3 + 1);
}
function offsetLng(base: number, index: number, scale = 0.0004): number {
  const angle = (index / 8) * 2 * Math.PI;
  return base + Math.sin(angle) * scale * (index % 3 + 1);
}

// Zone centers
const Z = {
  fc1: { lat: 31.257784818353166, lng: 75.70812936277301 },
  fc2: { lat: 31.252387422607082, lng: 75.70168776591501 },
  fc3: { lat: 31.25062178537221,  lng: 75.70022217882948 },
  fc4: { lat: 31.250687799370446, lng: 75.70458644343749 },
  fc5: { lat: 31.246953389746192, lng: 75.70454432406734 },
};

/* ===================================================================
   ALL OUTLETS — derived from actual photos in the Food Court folders
   =================================================================== */
export const outlets: Outlet[] = [

  // ── Food Court 1 (8 outlets) ──
  makeOutlet('fc1-01', 'Wow Momo',          'Food Court 1', 'fc1', '/photos/fc1/Wow Momo.jpeg',          offset(Z.fc1.lat, 0), offsetLng(Z.fc1.lng, 0)),
  makeOutlet('fc1-02', 'Protien House',     'Food Court 1', 'fc1', '/photos/fc1/Protien House.jpeg',     offset(Z.fc1.lat, 1), offsetLng(Z.fc1.lng, 1)),
  makeOutlet('fc1-03', 'Radhe Radhe Food',  'Food Court 1', 'fc1', '/photos/fc1/Radhe Radhe Food.jpeg',  offset(Z.fc1.lat, 2), offsetLng(Z.fc1.lng, 2)),
  makeOutlet('fc1-04', 'The Tandoori Hub',  'Food Court 1', 'fc1', '/photos/fc1/The Tandoori Hub.jpeg',  offset(Z.fc1.lat, 3), offsetLng(Z.fc1.lng, 3)),
  makeOutlet('fc1-05', 'Amul',              'Food Court 1', 'fc1', '/photos/fc1/Amul.jpeg',              offset(Z.fc1.lat, 4), offsetLng(Z.fc1.lng, 4)),
  makeOutlet('fc1-06', 'SFC',               'Food Court 1', 'fc1', '/photos/fc1/SFC.jpeg',               offset(Z.fc1.lat, 5), offsetLng(Z.fc1.lng, 5)),
  makeOutlet('fc1-07', 'Arab',              'Food Court 1', 'fc1', '/photos/fc1/Arab.jpeg',              offset(Z.fc1.lat, 6), offsetLng(Z.fc1.lng, 6)),
  makeOutlet('fc1-08', 'BokkiTokki',        'Food Court 1', 'fc1', '/photos/fc1/BokkiTokki.jpeg',        offset(Z.fc1.lat, 7), offsetLng(Z.fc1.lng, 7)),

  // ── Food Court 2 (6 outlets) ──
  makeOutlet('fc2-01', 'Pakka Adda',        'Food Court 2', 'fc2', '/photos/fc2/Pakka adda.jpg',         offset(Z.fc2.lat, 0), offsetLng(Z.fc2.lng, 0)),
  makeOutlet('fc2-02', 'HangOuts',          'Food Court 2', 'fc2', '/photos/fc2/HangOuts.jpg',           offset(Z.fc2.lat, 1), offsetLng(Z.fc2.lng, 1)),
  makeOutlet('fc2-03', 'Nand Juice',        'Food Court 2', 'fc2', '/photos/fc2/Nand Juice.jpg',         offset(Z.fc2.lat, 2), offsetLng(Z.fc2.lng, 2)),
  makeOutlet('fc2-04', 'Chai Nagri',        'Food Court 2', 'fc2', '/photos/fc2/Chai Nagri.jpg',         offset(Z.fc2.lat, 3), offsetLng(Z.fc2.lng, 3)),
  makeOutlet('fc2-05', 'Roll Express',      'Food Court 2', 'fc2', '/photos/fc2/Roll Express.jpg',       offset(Z.fc2.lat, 4), offsetLng(Z.fc2.lng, 4)),
  makeOutlet('fc2-06', 'Crispy Eden',       'Food Court 2', 'fc2', '/photos/fc2/Crispy Eden.jpg',        offset(Z.fc2.lat, 5), offsetLng(Z.fc2.lng, 5)),

  // ── Food Court 3 (17 outlets) ──
  makeOutlet('fc3-01', 'Amritsari Kulcha',  'Food Court 3', 'fc3', '/photos/fc3/Amritsari Kulcha.jpg',   offset(Z.fc3.lat, 0),  offsetLng(Z.fc3.lng, 0)),
  makeOutlet('fc3-02', 'Daksh Juice Bar',   'Food Court 3', 'fc3', '/photos/fc3/Daksh Juice Bar.jpg',    offset(Z.fc3.lat, 1),  offsetLng(Z.fc3.lng, 1)),
  makeOutlet('fc3-03', 'Mck',               'Food Court 3', 'fc3', '/photos/fc3/Mck.jpg',                offset(Z.fc3.lat, 2),  offsetLng(Z.fc3.lng, 2)),
  makeOutlet('fc3-04', 'Chines Juice',      'Food Court 3', 'fc3', '/photos/fc3/Chines Juice.jpg',       offset(Z.fc3.lat, 3),  offsetLng(Z.fc3.lng, 3)),
  makeOutlet('fc3-05', "Kathi Roll's",      'Food Court 3', 'fc3', "/photos/fc3/Kathi Roll's.jpg",       offset(Z.fc3.lat, 4),  offsetLng(Z.fc3.lng, 4)),
  makeOutlet('fc3-06', 'Khao Piyo',         'Food Court 3', 'fc3', '/photos/fc3/Khao Piyo.jpg',          offset(Z.fc3.lat, 5),  offsetLng(Z.fc3.lng, 5)),
  makeOutlet('fc3-07', 'Govind Bakers',     'Food Court 3', 'fc3', '/photos/fc3/Govind Bakers.jpg',      offset(Z.fc3.lat, 6),  offsetLng(Z.fc3.lng, 6)),
  makeOutlet('fc3-08', 'Tripti',            'Food Court 3', 'fc3', '/photos/fc3/tripti.jpg',             offset(Z.fc3.lat, 7),  offsetLng(Z.fc3.lng, 7)),
  makeOutlet('fc3-09', 'Vrindawan Bakers',  'Food Court 3', 'fc3', '/photos/fc3/Vrindawan bakers.jpg',   offset(Z.fc3.lat, 8),  offsetLng(Z.fc3.lng, 8)),
  makeOutlet('fc3-10', 'Veggie Grill',      'Food Court 3', 'fc3', '/photos/fc3/Veggie Grill.jpg',       offset(Z.fc3.lat, 9),  offsetLng(Z.fc3.lng, 9)),
  makeOutlet('fc3-11', 'Froot Shoot',       'Food Court 3', 'fc3', '/photos/fc3/Froot Shoot.jpg',        offset(Z.fc3.lat, 10), offsetLng(Z.fc3.lng, 10)),
  makeOutlet('fc3-12', 'Amul',              'Food Court 3', 'fc3', '/photos/fc3/Amul.jpg',               offset(Z.fc3.lat, 11), offsetLng(Z.fc3.lng, 11)),
  makeOutlet('fc3-13', 'Madurai Special',   'Food Court 3', 'fc3', '/photos/fc3/Madurai Special.jpg',    offset(Z.fc3.lat, 12), offsetLng(Z.fc3.lng, 12)),
  makeOutlet('fc3-14', "Nanki's",           'Food Court 3', 'fc3', "/photos/fc3/Nanki's.jpg",            offset(Z.fc3.lat, 13), offsetLng(Z.fc3.lng, 13)),
  makeOutlet('fc3-15', 'Protien House',     'Food Court 3', 'fc3', '/photos/fc3/Protien House.jpg',      offset(Z.fc3.lat, 14), offsetLng(Z.fc3.lng, 14)),
  makeOutlet('fc3-16', 'Foodie Lover',      'Food Court 3', 'fc3', '/photos/fc3/Foodie Lover.jpg',       offset(Z.fc3.lat, 15), offsetLng(Z.fc3.lng, 15)),
  makeOutlet('fc3-17', 'Kanish Bakery',     'Food Court 3', 'fc3', '/photos/fc3/Kanish Bakery.jpg',      offset(Z.fc3.lat, 16), offsetLng(Z.fc3.lng, 16)),

  // ── Food Court 4 (6 outlets) ──
  makeOutlet('fc4-01', 'Campus Fusion',     'Food Court 4', 'fc4', '/photos/fc4/Campus fusion.jpg',      offset(Z.fc4.lat, 0), offsetLng(Z.fc4.lng, 0)),
  makeOutlet('fc4-02', 'Mh',                'Food Court 4', 'fc4', '/photos/fc4/Mh.jpg',                 offset(Z.fc4.lat, 1), offsetLng(Z.fc4.lng, 1)),
  makeOutlet('fc4-03', 'Sandy Sandwich',    'Food Court 4', 'fc4', '/photos/fc4/Sandy Sandwich.jpg',     offset(Z.fc4.lat, 2), offsetLng(Z.fc4.lng, 2)),
  makeOutlet('fc4-04', 'Duo Delights',      'Food Court 4', 'fc4', '/photos/fc4/Duo Delithts.jpg',       offset(Z.fc4.lat, 3), offsetLng(Z.fc4.lng, 3)),
  makeOutlet('fc4-05', 'Hungary Panda',     'Food Court 4', 'fc4', '/photos/fc4/Hungary panda.jpg',      offset(Z.fc4.lat, 4), offsetLng(Z.fc4.lng, 4)),
  makeOutlet('fc4-06', 'Apna Coffee Wala',  'Food Court 4', 'fc4', '/photos/fc4/Apna Coffe Wala.jpg',    offset(Z.fc4.lat, 5), offsetLng(Z.fc4.lng, 5)),

  // ── Food Court 5 (5 outlets) ──
  makeOutlet('fc5-01', 'K.Lazeez Kathi Roll','Food Court 5', 'fc5', '/photos/fc5/K.Lazeez Kathi Roll.jpeg', offset(Z.fc5.lat, 0), offsetLng(Z.fc5.lng, 0)),
  makeOutlet('fc5-02', 'KitKat Break Zone',  'Food Court 5', 'fc5', '/photos/fc5/KitKat Break Zone.jpeg',   offset(Z.fc5.lat, 1), offsetLng(Z.fc5.lng, 1)),
  makeOutlet('fc5-03', 'Nk Food Court',      'Food Court 5', 'fc5', '/photos/fc5/Nk Food Court.jpeg',       offset(Z.fc5.lat, 2), offsetLng(Z.fc5.lng, 2)),
  makeOutlet('fc5-04', 'Bir Enterprises',    'Food Court 5', 'fc5', '/photos/fc5/Bir Enterprises.jpeg',     offset(Z.fc5.lat, 3), offsetLng(Z.fc5.lng, 3)),
  makeOutlet('fc5-05', 'Nand Juice',         'Food Court 5', 'fc5', '/photos/fc5/Nand Juice.jpeg',          offset(Z.fc5.lat, 4), offsetLng(Z.fc5.lng, 4)),
];

/* ===== Reviews ===== */
export const reviews: Review[] = [
  {
    id: 'r1', outletId: 'fc1-01', userId: 'u1', userName: 'Arjun Patel', userAvatar: undefined,
    ratings: { foodTaste: 5, staffBehavior: 4, portionSize: 5, valueForMoney: 4, packagingQuality: 4, overall: 4.4 },
    recommend: true, comment: 'Best momos on campus! Steamed and fried both are amazing. Highly recommended.',
    createdAt: '2026-05-05T14:30:00Z',
  },
  {
    id: 'r2', outletId: 'fc1-04', userId: 'u2', userName: 'Priya Sharma',
    ratings: { foodTaste: 4, staffBehavior: 4, portionSize: 4, valueForMoney: 5, packagingQuality: 3, overall: 4.0 },
    recommend: true, comment: 'The Tandoori Hub lives up to its name. Paneer tikka is fire!',
    createdAt: '2026-05-04T18:00:00Z',
  },
  {
    id: 'r3', outletId: 'fc2-01', userId: 'u3', userName: 'Rohit Kumar',
    ratings: { foodTaste: 4, staffBehavior: 3, portionSize: 4, valueForMoney: 4, packagingQuality: 4, overall: 3.8 },
    recommend: true, comment: 'Pakka Adda has great vibes and decent food. Try their special thali.',
    createdAt: '2026-05-05T12:00:00Z',
  },
  {
    id: 'r4', outletId: 'fc3-01', userId: 'u4', userName: 'Sneha Reddy',
    ratings: { foodTaste: 5, staffBehavior: 4, portionSize: 5, valueForMoney: 5, packagingQuality: 4, overall: 4.6 },
    recommend: true, comment: 'Amritsari Kulcha is the real deal. Authentic taste and generous portions.',
    createdAt: '2026-05-03T16:00:00Z',
  },
  {
    id: 'r5', outletId: 'fc4-01', userId: 'u5', userName: 'Vikram Singh',
    ratings: { foodTaste: 4, staffBehavior: 4, portionSize: 4, valueForMoney: 4, packagingQuality: 3, overall: 3.8 },
    recommend: true, comment: 'Campus Fusion has nice variety. Good for quick bites between classes.',
    createdAt: '2026-05-06T06:00:00Z',
  },
  {
    id: 'r6', outletId: 'fc5-01', userId: 'u6', userName: 'Amit Verma',
    ratings: { foodTaste: 4, staffBehavior: 3, portionSize: 4, valueForMoney: 4, packagingQuality: 3, overall: 3.6 },
    recommend: true, comment: 'K.Lazeez Kathi Roll is my go-to for evening snacks. Tasty and affordable.',
    createdAt: '2026-05-04T20:00:00Z',
  },
];

/* ===== Notifications ===== */
export const notifications: Notification[] = [
  { id: 'n1', type: 'score_change', title: 'Score Update', message: 'Wow Momo score improved to 92!', read: false, createdAt: '2026-05-06T08:00:00Z', outletId: 'fc1-01' },
  { id: 'n2', type: 'flag', title: 'Outlet Flagged', message: 'An outlet has been flagged for low hygiene score.', read: false, createdAt: '2026-05-05T12:00:00Z' },
  { id: 'n3', type: 'review', title: 'New Review', message: 'You received a new review on your outlet.', read: true, createdAt: '2026-05-04T18:00:00Z' },
  { id: 'n4', type: 'system', title: 'Welcome!', message: 'Welcome to LPU Bites! Start exploring food outlets on campus.', read: true, createdAt: '2026-05-01T10:00:00Z' },
];

/* ===== Pending AI Scores ===== */
export const pendingScores: PendingAIScore[] = [
  { id: 'ps1', outletId: 'fc3-07', outletName: 'Govind Bakers', photo: '/photos/fc3/Govind Bakers.jpg', aiScore: 52, confidence: 79, submittedAt: '2026-05-06T06:00:00Z', status: 'pending' },
  { id: 'ps2', outletId: 'fc4-04', outletName: 'Duo Delights', photo: '/photos/fc4/Duo Delithts.jpg', aiScore: 48, confidence: 82, submittedAt: '2026-05-05T14:00:00Z', status: 'pending' },
];

/* ===== Audit Log ===== */
export const auditLog: AdminAction[] = [
  { id: 'a1', adminId: 'admin1', adminName: 'Dr. Singh', action: 'Approved AI Score', target: 'Wow Momo', details: 'Score approved with high confidence', timestamp: '2026-05-06T08:30:00Z' },
  { id: 'a2', adminId: 'admin1', adminName: 'Dr. Singh', action: 'Flagged Outlet', target: 'Govind Bakers', details: 'Low hygiene score — under review', timestamp: '2026-05-05T10:00:00Z' },
  { id: 'a3', adminId: 'admin1', adminName: 'Dr. Singh', action: 'Suspended User', target: 'user_spam42', details: 'Repeated spam reviews removed', timestamp: '2026-05-04T16:00:00Z' },
];

/* ===== Mock Current User ===== */
export const mockCurrentUser: User = {
  id: 'u1',
  name: 'Arjun Patel',
  email: 'arjun.patel@lpu.in',
  role: 'student',
  avatar: undefined,
  favoriteOutlets: ['fc1-01', 'fc2-04', 'fc3-01'],
  createdAt: '2026-01-15T10:00:00Z',
};

/* ===== Platform Stats ===== */
export const STATS = {
  totalOutlets: outlets.length,
  totalReviews: outlets.reduce((s, o) => s + o.totalReviews, 0),
  hygieneChecksToday: 14,
};
