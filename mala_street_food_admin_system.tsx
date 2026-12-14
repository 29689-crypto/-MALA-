import React, { useState, useEffect, useMemo, useRef } from 'react';
import { initializeApp } from 'firebase/app';
import {
  getAuth,
  signInAnonymously,
  signInWithCustomToken,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';
import {
  getFirestore,
  collection,
  doc,
  setDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  onSnapshot,
  getDocs,
} from 'firebase/firestore';
import {
  ShoppingBag,
  Flame,
  Plus,
  Minus,
  Trash2,
  Search,
  MapPin,
  Phone,
  Clock,
  CheckCircle2,
  AlertTriangle,
  LayoutDashboard,
  UtensilsCrossed,
  ClipboardList,
  TicketPercent,
  Boxes,
  BarChart3,
  Settings,
  LogOut,
  LogIn,
  ShieldCheck,
  Sparkles,
  ChevronRight,
  X,
  Edit3,
  Download,
  Upload,
  Eye,
  Store,
  QrCode,
  Banknote,
  Building2,
  Truck,
  ShoppingCart,
  Menu as MenuIcon,
  Award,
  Heart,
  ExternalLink,
  RefreshCw,
} from 'lucide-react';

// ============================================================================
// 1. FIREBASE INITIALIZATION (STRICT SINGLE-FILE SETUP)
// ============================================================================
const firebaseConfig =
  typeof __firebase_config !== 'undefined'
    ? JSON.parse(__firebase_config)
    : {
        apiKey: 'demo-key',
        authDomain: 'demo.firebaseapp.com',
        projectId: 'demo-mala-app',
      };

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);
const appId = typeof __app_id !== 'undefined' ? __app_id : 'mala-street-food-app';

// Helper to build strict rule-compliant Firestore collection/doc references
const getPublicCol = (colName) =>
  collection(db, 'artifacts', appId, 'public', 'data', colName);
const getPublicDoc = (colName, docId) =>
  doc(db, 'artifacts', appId, 'public', 'data', colName, docId);

// ============================================================================
// 2. BRAND CONSTANTS, CATEGORIES & SEED DATA
// ============================================================================
const CATEGORIES = [
  'หมูเสียบไม้',
  'ลูกชิ้นหม่าล่า',
  'ไส้กรอก',
  'เต้าหู้ปลา',
  'ผักรวม',
  'เมนูพิเศษ',
];

const SPICE_LEVELS = [
  { id: 'none', label: 'ไม่เผ็ด', chilies: 0, color: '#6B7280' },
  { id: 'mild', label: 'เผ็ดน้อย', chilies: 1, color: '#FF873B' },
  { id: 'medium', label: 'เผ็ดกลาง', chilies: 2, color: '#E52332' },
  { id: 'hot', label: 'เผ็ดมาก', chilies: 3, color: '#B91C1C' },
  { id: 'numbing', label: 'เผ็ดชาลิ้น x2', chilies: 4, color: '#171114' },
];

const ORDER_STATUSES = [
  {
    key: 'รอรับออเดอร์',
    badgeBg: 'bg-amber-100 text-amber-800 border-amber-300',
    dot: 'bg-amber-500',
  },
  {
    key: 'กำลังเตรียมอาหาร',
    badgeBg: 'bg-orange-100 text-orange-800 border-orange-300',
    dot: 'bg-orange-500',
  },
  {
    key: 'พร้อมรับสินค้า',
    badgeBg: 'bg-pink-100 text-pink-800 border-pink-300',
    dot: 'bg-pink-500',
  },
  {
    key: 'สำเร็จ',
    badgeBg: 'bg-emerald-100 text-emerald-800 border-emerald-300',
    dot: 'bg-emerald-500',
  },
  {
    key: 'ยกเลิกคำสั่งซื้อ',
    badgeBg: 'bg-red-100 text-red-800 border-red-300',
    dot: 'bg-red-500',
  },
];

const DEFAULT_STORE_SETTINGS = {
  storeName: 'หม่าล่า (MALA)',
  slogan: 'เผ็ดซ่า อร่อยฟิน!',
  logoVariant: 'panda-classic',
  phone: '089-888-9942',
  address: '88/9 ถนนเยาวราช-สตรีทฟู้ด แขวงสัมพันธวงศ์ กรุงเทพฯ 10100',
  openHours: 'ทุกวัน 16:00 - 23:30 น.',
  facebook: 'https://facebook.com',
  instagram: 'https://instagram.com',
  lineId: '@malapanda',
};

const SEED_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'หมูสามชั้นสไลซ์ย่างหม่าล่า',
    price: 15,
    category: 'หมูเสียบไม้',
    description: 'หมูสามชั้นคัดพิเศษมันแทรกกำลังดี ย่างเตาถ่านหอมกรุ่น ทาซอสพริกเสฉวนสูตรลับ',
    isAvailable: true,
    isBestSeller: true,
    visualType: 'pork-belly',
  },
  {
    id: 'prod-2',
    name: 'สันคอหมูหมักงาขาว',
    price: 15,
    category: 'หมูเสียบไม้',
    description: 'สันคอหมูนุ่มละลายในปาก หมักซอสน้ำมันงาและเครื่องเทศจีน โรยพริกหม่าล่าเข้มข้น',
    isAvailable: true,
    isBestSeller: true,
    visualType: 'pork-neck',
  },
  {
    id: 'prod-3',
    name: 'เบคอนพันเห็ดเข็มทอง',
    price: 20,
    category: 'หมูเสียบไม้',
    description: 'เบคอนรมควันหอมๆ พันเห็ดเข็มทองกรุบกรอบ ย่างเกรียมนิดๆ ฟินทุกคำ',
    isAvailable: true,
    isBestSeller: true,
    visualType: 'bacon-enoki',
  },
  {
    id: 'prod-4',
    name: 'ลูกชิ้นหมูเด้งเสฉวน',
    price: 10,
    category: 'ลูกชิ้นหม่าล่า',
    description: 'ลูกชิ้นหมูแท้เนื้อแน่นเด้งสู้ฟัน ย่างร้อนๆ คลุกผงพริกหม่าล่าหอมฟุ้ง',
    isAvailable: true,
    isBestSeller: false,
    visualType: 'meatball',
  },
  {
    id: 'prod-5',
    name: 'ลูกชิ้นเนื้อเอ็นแก้ว',
    price: 15,
    category: 'ลูกชิ้นหม่าล่า',
    description: 'ลูกชิ้นเนื้อวัวผสมเอ็นแก้วกรุบกรอบ เคี้ยวเพลินเข้ากันสุดๆ กับความเผ็ดชา',
    isAvailable: true,
    isBestSeller: false,
    visualType: 'beefball',
  },
  {
    id: 'prod-6',
    name: 'ไส้กรอกแดงในตำนาน',
    price: 10,
    category: 'ไส้กรอก',
    description: 'ไส้กรอกแดงกรอบนอกนุ่มใน บั้งสวยย่างไฟอ่อน ทาซอสหม่าล่าฉ่ำๆ ไม้ละ 10 บาท!',
    isAvailable: true,
    isBestSeller: true,
    visualType: 'red-sausage',
  },
  {
    id: 'prod-7',
    name: 'ไส้กรอกชีสเยิ้มลาวา',
    price: 15,
    category: 'ไส้กรอก',
    description: 'ไส้กรอกหนังกรอบสอดไส้เชดดาร์ชีสเต็มคำ ตัดรสเผ็ดซ่าได้อย่างลงตัว',
    isAvailable: true,
    isBestSeller: false,
    visualType: 'cheese-sausage',
  },
  {
    id: 'prod-8',
    name: 'เต้าหู้ปลาแผ่นนุ่มเด้ง',
    price: 10,
    category: 'เต้าหู้ปลา',
    description: 'เต้าหู้ปลาเนื้อเนียนนุ่ม ดูดซับน้ำซอสหม่าล่าเข้าเนื้อแบบเต็มคำ',
    isAvailable: true,
    isBestSeller: true,
    visualType: 'fish-tofu',
  },
  {
    id: 'prod-9',
    name: 'ฟองเต้าหู้ม้วนทอดกรอบ',
    price: 15,
    category: 'เต้าหู้ปลา',
    description: 'ฟองเต้าหู้ม้วนชั้นดี ย่างให้ผิวกรอบนอกนุ่มใน ชุ่มซอสพริกเสฉวน',
    isAvailable: true,
    isBestSeller: false,
    visualType: 'tofu-roll',
  },
  {
    id: 'prod-10',
    name: 'เห็ดออรินจิย่างเนยหม่าล่า',
    price: 10,
    category: 'ผักรวม',
    description: 'เห็ดออรินจิหั่นชิ้นหนา ย่างหอมเนยสดและพริกหม่าล่า เคี้ยวหนึบเหมือนเนื้อ',
    isAvailable: true,
    isBestSeller: false,
    visualType: 'mushroom',
  },
  {
    id: 'prod-11',
    name: 'กระเจี๊ยบเขียว & บรอกโคลี',
    price: 10,
    category: 'ผักรวม',
    description: 'ผักสดกรอบหวานธรรมชาติ ย่างไฟแรงคงความกรอบ ทาซอสสูตรเชฟแพนด้า',
    isAvailable: true,
    isBestSeller: false,
    visualType: 'veggie',
  },
  {
    id: 'prod-12',
    name: 'ชุดคอมโบเชฟแพนด้ามหาสนุก (10 ไม้)',
    price: 119,
    category: 'เมนูพิเศษ',
    description: 'รวมตัวท็อป 10 ไม้จัดเต็ม (หมูสามชั้น เบคอน ไส้กรอกชีส เต้าหู้ปลา ผักรวม) แถมน้ำบ๊วยเย็น!',
    isAvailable: true,
    isBestSeller: true,
    visualType: 'combo-special',
  },
];

const SEED_PROMOTIONS = [
  {
    id: 'promo-1',
    title: 'เปิดร้านใหม่! ลดทันที 20 บาท',
    code: 'MALA20',
    discountType: 'fixed',
    discountValue: 20,
    minSpend: 100,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    isActive: true,
    description: 'เมื่อสั่งครบ 100 บาทขึ้นไป รับส่วนลดทันที 20 บาท',
  },
  {
    id: 'promo-2',
    title: 'สายเผ็ดซ่า ลดจุกๆ 15%',
    code: 'PANDA15',
    discountType: 'percent',
    discountValue: 15,
    minSpend: 150,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    isActive: true,
    description: 'สั่งครบ 150 บาท ลดทันที 15% ทุกเมนูเสียบไม้!',
  },
];

const SEED_INVENTORY = [
  { id: 'inv-1', name: 'หมูสามชั้นสไลซ์', unit: 'กก.', quantity: 18, minThreshold: 5 },
  { id: 'inv-2', name: 'พริกหม่าล่าแท้เสฉวน', unit: 'กก.', quantity: 3, minThreshold: 5 },
  { id: 'inv-3', name: 'ลูกชิ้นหมู & เนื้อรวม', unit: 'แพ็ค', quantity: 24, minThreshold: 8 },
  { id: 'inv-4', name: 'ไส้กรอกแดง & ไส้กรอกชีส', unit: 'แพ็ค', quantity: 4, minThreshold: 6 },
  { id: 'inv-5', name: 'เต้าหู้ปลา & ฟองเต้าหู้', unit: 'แพ็ค', quantity: 15, minThreshold: 5 },
  { id: 'inv-6', name: 'ผักรวม & เห็ดออรินจิ', unit: 'กก.', quantity: 12, minThreshold: 4 },
  { id: 'inv-7', name: 'ไม้ไผ่เสียบอาหาร', unit: 'ห่อ', quantity: 30, minThreshold: 10 },
];

const SEED_ORDERS = [
  {
    id: 'ord-sample-101',
    orderNumber: 'ML-8492',
    customerName: 'น้องมิ้นท์ สายแซ่บ',
    phone: '081-234-5678',
    fulfillment: 'รับเองที่หน้าร้าน',
    deliveryAddress: '',
    paymentMethod: 'สแกน QR PromptPay',
    notes: 'ขอพริกแยกถ้วยเล็กเพิ่มนิดนึงค่ะ',
    items: [
      { id: 'prod-1', name: 'หมูสามชั้นสไลซ์ย่างหม่าล่า', price: 15, quantity: 4, spice: 'เผ็ดกลาง' },
      { id: 'prod-6', name: 'ไส้กรอกแดงในตำนาน', price: 10, quantity: 3, spice: 'เผ็ดน้อย' },
      { id: 'prod-8', name: 'เต้าหู้ปลาแผ่นนุ่มเด้ง', price: 10, quantity: 2, spice: 'เผ็ดกลาง' },
    ],
    subtotal: 110,
    discount: 20,
    promoCode: 'MALA20',
    total: 90,
    status: 'สำเร็จ',
    createdAt: new Date(Date.now() - 1000 * 60 * 95).toISOString(),
  },
  {
    id: 'ord-sample-102',
    orderNumber: 'ML-8493',
    customerName: 'คุณต้นกล้า',
    phone: '089-555-1212',
    fulfillment: 'บริการจัดส่ง',
    deliveryAddress: 'คอนโดลุมพินี ห้อง 402',
    paymentMethod: 'โอนผ่านธนาคาร',
    notes: '',
    items: [
      { id: 'prod-12', name: 'ชุดคอมโบเชฟแพนด้ามหาสนุก (10 ไม้)', price: 119, quantity: 1, spice: 'เผ็ดมาก' },
      { id: 'prod-3', name: 'เบคอนพันเห็ดเข็มทอง', price: 20, quantity: 3, spice: 'เผ็ดชาลิ้น x2' },
    ],
    subtotal: 179,
    discount: 27,
    promoCode: 'PANDA15',
    total: 152,
    status: 'กำลังเตรียมอาหาร',
    createdAt: new Date(Date.now() - 1000 * 60 * 18).toISOString(),
  },
];

// ============================================================================
// 3. CUSTOM KAWAII SVG ILLUSTRATIONS (PANDA CHEF, LOGO, FOOD SKEWERS, QR)
// ============================================================================

/**
 * Kawaii Chef Panda Mascot ("เชฟแพนด้าอาเป่า") holding spicy MALA skewers with flames
 */
const ChefPandaMascot = ({ className = 'w-64 h-64', mood = 'happy' }) => (
  <svg
    viewBox="0 0 320 320"
    className={className}
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    aria-label="มาสคอตเชฟแพนด้าหม่าล่า"
  >
    <defs>
      <radialGradient id="fireAura" cx="50%" cy="55%" r="48%">
        <stop offset="0%" stopColor="#FF873B" stopOpacity="0.45" />
        <stop offset="65%" stopColor="#E52332" stopOpacity="0.2" />
        <stop offset="100%" stopColor="#E52332" stopOpacity="0" />
      </radialGradient>
      <linearGradient id="flameGrad" x1="0" y1="0" x2="0" y2="1">
        <stop offset="0%" stopColor="#FF873B" />
        <stop offset="100%" stopColor="#E52332" />
      </linearGradient>
    </defs>

    {/* Warm Fire Aura */}
    <circle cx="160" cy="170" r="140" fill="url(#fireAura)" />

    {/* Decorative Flames Behind */}
    <path
      d="M52 210C36 185 45 150 65 135C62 155 72 162 78 152C85 138 78 112 95 95C96 118 112 128 110 155"
      fill="url(#flameGrad)"
      opacity="0.85"
    />
    <path
      d="M268 210C284 185 275 150 255 135C258 155 248 162 242 152C235 138 242 112 225 95C224 118 208 128 210 155"
      fill="url(#flameGrad)"
      opacity="0.85"
    />

    {/* Panda Ears */}
    <circle cx="96" cy="106" r="28" fill="#171114" />
    <circle cx="96" cy="106" r="13" fill="#F7B6D0" />
    <circle cx="224" cy="106" r="28" fill="#171114" />
    <circle cx="224" cy="106" r="13" fill="#F7B6D0" />

    {/* Panda Body & Red Chinese Chef Apron */}
    <path
      d="M84 265C84 218 114 195 160 195C206 195 236 218 236 265C236 284 218 295 160 295C102 295 84 284 84 265Z"
      fill="#FFF0E8"
      stroke="#171114"
      strokeWidth="6"
    />
    {/* Red Chef Jacket */}
    <path
      d="M96 262C96 225 122 206 160 206C198 206 224 225 224 262L218 290H102L96 262Z"
      fill="#E52332"
      stroke="#171114"
      strokeWidth="5"
    />
    {/* Jacket Collar & Golden Frogs */}
    <path d="M132 208L160 232L188 208" stroke="#FFF0E8" strokeWidth="6" strokeLinecap="round" />
    <circle cx="160" cy="248" r="4" fill="#FFF0E8" />
    <circle cx="160" cy="268" r="4" fill="#FFF0E8" />

    {/* Panda Head */}
    <ellipse
      cx="160"
      cy="152"
      rx="78"
      ry="66"
      fill="#FFF0E8"
      stroke="#171114"
      strokeWidth="6"
    />

    {/* Chef Hat (Toque) */}
    <path
      d="M112 96C98 92 94 72 108 62C112 42 136 34 152 44C164 32 188 36 196 52C214 54 222 76 208 94L198 106H122L112 96Z"
      fill="#FFFFFF"
      stroke="#171114"
      strokeWidth="5"
      strokeLinejoin="round"
    />
    <rect x="120" y="92" width="80" height="16" rx="6" fill="#E52332" stroke="#171114" strokeWidth="4" />
    {/* Mini Chili Emblem on Chef Hat */}
    <path
      d="M153 68C158 62 168 62 172 68C167 74 157 74 153 68Z"
      fill="#E52332"
    />
    <path d="M168 64L174 59" stroke="#16A34A" strokeWidth="3" strokeLinecap="round" />

    {/* Kawaii Panda Eye Patches */}
    <ellipse
      cx="126"
      cy="148"
      rx="20"
      ry="24"
      transform="rotate(-18 126 148)"
      fill="#171114"
    />
    <ellipse
      cx="194"
      cy="148"
      rx="20"
      ry="24"
      transform="rotate(18 194 148)"
      fill="#171114"
    />

    {/* Sparkling Eyes */}
    <circle cx="128" cy="145" r="7" fill="#FFFFFF" />
    <circle cx="131" cy="142" r="2.5" fill="#171114" />
    <circle cx="192" cy="145" r="7" fill="#FFFFFF" />
    <circle cx="189" cy="142" r="2.5" fill="#171114" />

    {/* Kawaii Pink Blush Cheeks */}
    <ellipse cx="105" cy="170" rx="13" ry="8" fill="#F7B6D0" />
    <ellipse cx="215" cy="170" rx="13" ry="8" fill="#F7B6D0" />

    {/* Nose & Happy Mouth */}
    <ellipse cx="160" cy="164" rx="9" ry="6" fill="#171114" />
    <path
      d="M145 176C150 185 157 185 160 178C163 185 170 185 175 176"
      stroke="#171114"
      strokeWidth="4.5"
      strokeLinecap="round"
    />
    {mood === 'spicy' && (
      <path d="M153 182C153 192 167 192 167 182Z" fill="#E52332" />
    )}

    {/* Left Paw Holding Spicy MALA Skewer */}
    <line x1="56" y1="255" x2="108" y2="165" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
    {/* Skewer Items */}
    <rect x="74" y="196" width="22" height="14" rx="6" transform="rotate(-60 74 196)" fill="#E52332" stroke="#171114" strokeWidth="3" />
    <circle cx="94" cy="184" r="9" fill="#FF873B" stroke="#171114" strokeWidth="3" />
    <rect x="94" y="162" width="20" height="13" rx="5" transform="rotate(-60 94 162)" fill="#F7B6D0" stroke="#171114" strokeWidth="3" />
    {/* Left Panda Paw */}
    <circle cx="88" cy="235" r="18" fill="#171114" />
    <circle cx="88" cy="235" r="8" fill="#F7B6D0" />

    {/* Right Paw Holding Chili Pepper */}
    <path
      d="M236 182C252 172 268 184 264 204C260 220 242 226 232 222C242 212 245 196 236 182Z"
      fill="#E52332"
      stroke="#171114"
      strokeWidth="3.5"
    />
    <path d="M238 182C234 174 228 171 223 172" stroke="#16A34A" strokeWidth="4" strokeLinecap="round" />
    {/* Right Panda Paw */}
    <circle cx="232" cy="235" r="18" fill="#171114" />
    <circle cx="232" cy="235" r="8" fill="#F7B6D0" />
  </svg>
);

/**
 * Custom Food Skewer Illustration based on product visualType or uploaded image
 */
const ProductVisual = ({ product, className = 'w-full h-44' }) => {
  if (product.imageUrl) {
    return (
      <img
        src={product.imageUrl}
        alt={product.name}
        className={`${className} object-cover`}
        onError={(e) => {
          e.currentTarget.style.display = 'none';
        }}
      />
    );
  }

  const paletteMap = {
    'pork-belly': { bg: '#FFF0E8', accent: '#E52332', item1: '#F87171', item2: '#FDBA74', label: 'หมูสามชั้น' },
    'pork-neck': { bg: '#FFE4E6', accent: '#E52332', item1: '#FB7185', item2: '#FDE047', label: 'สันคอหมู' },
    'bacon-enoki': { bg: '#FFEDD5', accent: '#FF873B', item1: '#EF4444', item2: '#FEF3C7', label: 'เบคอนเห็ด' },
    'meatball': { bg: '#FEE2E2', accent: '#E52332', item1: '#D97706', item2: '#B45309', label: 'ลูกชิ้นหมู' },
    'beefball': { bg: '#FCE7F3', accent: '#171114', item1: '#78350F', item2: '#92400E', label: 'ลูกชิ้นเนื้อ' },
    'red-sausage': { bg: '#FFE4E6', accent: '#E52332', item1: '#DC2626', item2: '#EF4444', label: 'ไส้กรอกแดง' },
    'cheese-sausage': { bg: '#FEF3C7', accent: '#FF873B', item1: '#F97316', item2: '#FACC15', label: 'ไส้กรอกชีส' },
    'fish-tofu': { bg: '#FFF0E8', accent: '#FF873B', item1: '#FDE68A', item2: '#FDBA74', label: 'เต้าหู้ปลา' },
    'tofu-roll': { bg: '#FFEDD5', accent: '#E52332', item1: '#F59E0B', item2: '#FCD34D', label: 'ฟองเต้าหู้' },
    'mushroom': { bg: '#F3E8FF', accent: '#FF873B', item1: '#E7E5E4', item2: '#D6D3D1', label: 'เห็ดออรินจิ' },
    'veggie': { bg: '#DCFCE7', accent: '#16A34A', item1: '#22C55E', item2: '#4ADE80', label: 'ผักรวมย่าง' },
    'combo-special': { bg: '#171114', accent: '#E52332', item1: '#FF873B', item2: '#F7B6D0', label: 'ชุดคอมโบ 10 ไม้' },
  };

  const theme = paletteMap[product.visualType] || paletteMap['pork-belly'];
  const isDark = product.visualType === 'combo-special';

  return (
    <div
      className={`${className} relative overflow-hidden flex items-center justify-center select-none`}
      style={{ backgroundColor: theme.bg }}
    >
      {/* Decorative Pattern */}
      <svg viewBox="0 0 240 160" className="w-full h-full">
        <circle cx="30" cy="25" r="45" fill={theme.accent} opacity="0.12" />
        <circle cx="215" cy="140" r="55" fill="#F7B6D0" opacity="0.25" />

        {/* Grill Marks */}
        <line x1="20" y1="138" x2="220" y2="138" stroke={isDark ? '#374151' : '#E5E7EB'} strokeWidth="4" strokeDasharray="12 8" />

        {/* Skewer 1 */}
        <g transform="rotate(-14 120 80)">
          <line x1="25" y1="68" x2="215" y2="68" stroke="#B45309" strokeWidth="5" strokeLinecap="round" />
          <rect x="55" y="52" width="32" height="32" rx="10" fill={theme.item1} stroke="#171114" strokeWidth="3" />
          <rect x="96" y="52" width="32" height="32" rx="10" fill={theme.item2} stroke="#171114" strokeWidth="3" />
          <rect x="137" y="52" width="32" height="32" rx="10" fill={theme.item1} stroke="#171114" strokeWidth="3" />
          {/* Chili Spice Dots */}
          <circle cx="71" cy="64" r="2.5" fill="#171114" />
          <circle cx="112" cy="70" r="2.5" fill="#E52332" />
          <circle cx="153" cy="63" r="2.5" fill="#171114" />
        </g>

        {/* Skewer 2 */}
        <g transform="rotate(10 120 100)">
          <line x1="30" y1="102" x2="210" y2="102" stroke="#D97706" strokeWidth="5" strokeLinecap="round" />
          <circle cx="78" cy="102" r="15" fill={theme.item2} stroke="#171114" strokeWidth="3" />
          <circle cx="116" cy="102" r="15" fill={theme.item1} stroke="#171114" strokeWidth="3" />
          <circle cx="154" cy="102" r="15" fill={theme.item2} stroke="#171114" strokeWidth="3" />
        </g>

        {/* Floating Chili & Sparkles */}
        <path
          d="M192 34C200 28 210 34 206 44C202 52 192 54 188 50C194 45 196 39 192 34Z"
          fill="#E52332"
        />
        <circle cx="46" cy="40" r="4" fill="#FF873B" />
        <circle cx="185" cy="124" r="4" fill="#E52332" />
      </svg>
    </div>
  );
};

/**
 * Simulated PromptPay QR Code SVG with exact Baht amount
 */
const PromptPayQR = ({ amount }) => (
  <div className="bg-white p-4 rounded-2xl border-2 border-[#171114] shadow-md flex flex-col items-center max-w-[240px] mx-auto">
    <div className="w-full bg-[#113F67] text-white text-center py-1.5 rounded-lg font-bold text-xs tracking-wider mb-2">
      THAI QR PAYMENT • PROMPTPAY
    </div>
    <svg viewBox="0 0 120 120" className="w-40 h-40">
      <rect width="120" height="120" fill="#FFFFFF" />
      {/* Finder Patterns */}
      <rect x="8" y="8" width="28" height="28" fill="none" stroke="#171114" strokeWidth="4" />
      <rect x="15" y="15" width="14" height="14" fill="#171114" />
      <rect x="84" y="8" width="28" height="28" fill="none" stroke="#171114" strokeWidth="4" />
      <rect x="91" y="15" width="14" height="14" fill="#171114" />
      <rect x="8" y="84" width="28" height="28" fill="none" stroke="#171114" strokeWidth="4" />
      <rect x="15" y="91" width="14" height="14" fill="#171114" />
      {/* Data Matrix Blocks */}
      {[
        [44, 10], [54, 10], [68, 10], [44, 20], [60, 20], [72, 24],
        [10, 44], [22, 44], [34, 44], [48, 44], [64, 44], [84, 44], [100, 44],
        [14, 56], [28, 56], [44, 56], [76, 56], [92, 56], [104, 56],
        [10, 68], [32, 68], [46, 68], [66, 68], [86, 68], [98, 68],
        [44, 84], [58, 84], [74, 84], [88, 84], [102, 84],
        [48, 98], [62, 98], [78, 98], [94, 98], [104, 104],
      ].map(([x, y], idx) => (
        <rect key={idx} x={x} y={y} width="8" height="8" fill="#171114" rx="1" />
      ))}
      {/* Center MALA Panda Badge */}
      <circle cx="60" cy="60" r="13" fill="#E52332" stroke="#FFFFFF" strokeWidth="2" />
      <text x="60" y="64" textAnchor="middle" fill="#FFFFFF" fontSize="8" fontWeight="bold">
        MALA
      </text>
    </svg>
    <p className="mt-2 text-xs text-gray-500">ยอดชำระสุทธิ</p>
    <p className="text-xl font-extrabold text-[#E52332]">฿{amount.toLocaleString()}</p>
  </div>
);

// ============================================================================
// 4. MAIN APPLICATION COMPONENT
// ============================================================================
export default function App() {
  // --- Auth & Navigation State ---
  const [user, setUser] = useState(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [authReady, setAuthReady] = useState(false);
  const [viewMode, setViewMode] = useState('customer'); // 'customer' | 'admin'
  const [customerPage, setCustomerPage] = useState('home'); // 'home' | 'menu' | 'promotions' | 'contact' | 'track'
  const [adminTab, setAdminTab] = useState('dashboard'); // 'dashboard' | 'products' | 'orders' | 'promotions' | 'inventory' | 'reports' | 'settings'
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [adminSidebarOpen, setAdminSidebarOpen] = useState(false);

  // --- Firestore Synced Collections ---
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [promotions, setPromotions] = useState([]);
  const [inventory, setInventory] = useState([]);
  const [storeSettings, setStoreSettings] = useState(DEFAULT_STORE_SETTINGS);
  const [loadingData, setLoadingData] = useState(true);

  // --- Customer Shopping Cart & Checkout State ---
  const [cart, setCart] = useState([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [selectedPromoCode, setSelectedPromoCode] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('ทั้งหมด');
  const [searchQuery, setSearchQuery] = useState('');
  const [cardSpiceSelections, setCardSpiceSelections] = useState({});
  const [cardQtySelections, setCardQtySelections] = useState({});

  // Checkout Form
  const [checkoutForm, setCheckoutForm] = useState({
    customerName: '',
    phone: '',
    fulfillment: 'รับเองที่หน้าร้าน',
    deliveryAddress: '',
    paymentMethod: 'สแกน QR PromptPay',
    notes: '',
  });
  const [checkoutErrors, setCheckoutErrors] = useState({});
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [completedReceipt, setCompletedReceipt] = useState(null);
  const [trackSearch, setTrackSearch] = useState('');

  // --- Admin Login & Modal States ---
  const [adminLoginForm, setAdminLoginForm] = useState({
    email: 'admin@mala-panda.com',
    password: '',
  });
  const [adminAuthLoading, setAdminAuthLoading] = useState(false);
  const [adminAuthError, setAdminAuthError] = useState('');

  // Admin Product Form Modal
  const [productModalOpen, setProductModalOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productForm, setProductForm] = useState({
    name: '',
    price: 10,
    category: CATEGORIES[0],
    description: '',
    imageUrl: '',
    isAvailable: true,
    isBestSeller: false,
    visualType: 'pork-belly',
  });

  // Admin Order Detail Modal
  const [inspectingOrder, setInspectingOrder] = useState(null);
  const [orderStatusFilter, setOrderStatusFilter] = useState('ทั้งหมด');

  // Admin Promo Modal
  const [promoModalOpen, setPromoModalOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState(null);
  const [promoForm, setPromoForm] = useState({
    title: '',
    code: '',
    discountType: 'fixed',
    discountValue: 20,
    minSpend: 100,
    startDate: '2026-01-01',
    endDate: '2026-12-31',
    description: '',
    isActive: true,
  });

  // Admin Inventory Add Modal
  const [invModalOpen, setInvModalOpen] = useState(false);
  const [invForm, setInvForm] = useState({
    name: '',
    unit: 'กก.',
    quantity: 10,
    minThreshold: 5,
  });

  // Admin Reports Period
  const [reportPeriod, setReportPeriod] = useState('monthly'); // 'daily' | 'weekly' | 'monthly'

  // Admin Settings Form
  const [settingsForm, setSettingsForm] = useState(DEFAULT_STORE_SETTINGS);
  const [savingSettings, setSavingSettings] = useState(false);

  // Toast Notification Queue
  const [toasts, setToasts] = useState([]);
  const seededRef = useRef(false);

  const showToast = (message, type = 'success') => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  };

  // ==========================================================================
  // 5. FIREBASE AUTHENTICATION LIFECYCLE (RULE 3)
  // ==========================================================================
  useEffect(() => {
    const initAuth = async () => {
      try {
        if (typeof __initial_auth_token !== 'undefined' && __initial_auth_token) {
          await signInWithCustomToken(auth, __initial_auth_token);
        } else if (!auth.currentUser) {
          await signInAnonymously(auth);
        }
      } catch (err) {
        console.error('Auth initialization warning:', err);
      }
    };
    initAuth();

    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
      if (currentUser && !currentUser.isAnonymous && currentUser.email) {
        setIsAdmin(true);
      }
    });

    return () => unsubscribe();
  }, []);

  // ==========================================================================
  // 6. REAL-TIME FIRESTORE LISTENERS & AUTO-SEEDING (RULES 1, 2, 3)
  // ==========================================================================
  useEffect(() => {
    if (!user) return;

    // Seed initial data if collections are empty
    const ensureSeedData = async () => {
      if (seededRef.current) return;
      seededRef.current = true;
      try {
        const prodSnap = await getDocs(getPublicCol('products'));
        if (prodSnap.empty) {
          for (const item of SEED_PRODUCTS) {
            await setDoc(getPublicDoc('products', item.id), item);
          }
        }
        const promoSnap = await getDocs(getPublicCol('promotions'));
        if (promoSnap.empty) {
          for (const p of SEED_PROMOTIONS) {
            await setDoc(getPublicDoc('promotions', p.id), p);
          }
        }
        const invSnap = await getDocs(getPublicCol('inventory'));
        if (invSnap.empty) {
          for (const inv of SEED_INVENTORY) {
            await setDoc(getPublicDoc('inventory', inv.id), inv);
          }
        }
        const orderSnap = await getDocs(getPublicCol('orders'));
        if (orderSnap.empty) {
          for (const ord of SEED_ORDERS) {
            await setDoc(getPublicDoc('orders', ord.id), ord);
          }
        }
        const settingsSnap = await getDocs(getPublicCol('settings'));
        if (settingsSnap.empty) {
          await setDoc(getPublicDoc('settings', 'main'), DEFAULT_STORE_SETTINGS);
        }
      } catch (err) {
        console.error('Seed check error:', err);
      }
    };

    ensureSeedData();

    // Subscribe to Products
    const unsubProducts = onSnapshot(
      getPublicCol('products'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => (a.price || 0) - (b.price || 0));
        setProducts(list);
        setLoadingData(false);
      },
      (err) => {
        console.error('Products snapshot error:', err);
        setLoadingData(false);
      }
    );

    // Subscribe to Orders
    const unsubOrders = onSnapshot(
      getPublicCol('orders'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        list.sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
        setOrders(list);
      },
      (err) => console.error('Orders snapshot error:', err)
    );

    // Subscribe to Promotions
    const unsubPromos = onSnapshot(
      getPublicCol('promotions'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setPromotions(list);
      },
      (err) => console.error('Promotions snapshot error:', err)
    );

    // Subscribe to Inventory
    const unsubInventory = onSnapshot(
      getPublicCol('inventory'),
      (snap) => {
        const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
        setInventory(list);
      },
      (err) => console.error('Inventory snapshot error:', err)
    );

    // Subscribe to Store Settings
    const unsubSettings = onSnapshot(
      getPublicCol('settings'),
      (snap) => {
        const mainDoc = snap.docs.find((d) => d.id === 'main');
        if (mainDoc) {
          const data = { ...DEFAULT_STORE_SETTINGS, ...mainDoc.data() };
          setStoreSettings(data);
          setSettingsForm(data);
        }
      },
      (err) => console.error('Settings snapshot error:', err)
    );

    return () => {
      unsubProducts();
      unsubOrders();
      unsubPromos();
      unsubInventory();
      unsubSettings();
    };
  }, [user]);

  // ==========================================================================
  // 7. CART & PRICING CALCULATIONS
  // ==========================================================================
  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [cart]
  );

  const activePromotions = useMemo(
    () => promotions.filter((p) => p.isActive),
    [promotions]
  );

  const appliedPromo = useMemo(() => {
    if (!selectedPromoCode) return null;
    const found = activePromotions.find(
      (p) => p.code.toUpperCase() === selectedPromoCode.trim().toUpperCase()
    );
    if (!found) return null;
    if (cartSubtotal < (found.minSpend || 0)) return null;
    return found;
  }, [selectedPromoCode, activePromotions, cartSubtotal]);

  const cartDiscount = useMemo(() => {
    if (!appliedPromo) return 0;
    if (appliedPromo.discountType === 'percent') {
      return Math.round((cartSubtotal * Number(appliedPromo.discountValue)) / 100);
    }
    return Math.min(cartSubtotal, Number(appliedPromo.discountValue));
  }, [appliedPromo, cartSubtotal]);

  const cartTotal = Math.max(0, cartSubtotal - cartDiscount);

  const handleAddToCart = (product, customQty, customSpice) => {
    if (!product.isAvailable) {
      showToast('ขออภัย เมนูนี้ปิดการขายชั่วคราว', 'error');
      return;
    }
    const qty = customQty ?? cardQtySelections[product.id] ?? 1;
    const spice = customSpice ?? cardSpiceSelections[product.id] ?? 'เผ็ดกลาง';
    const cartKey = `${product.id}__${spice}`;

    setCart((prev) => {
      const existing = prev.find((item) => item.cartKey === cartKey);
      if (existing) {
        return prev.map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: item.quantity + qty }
            : item
        );
      }
      return [
        ...prev,
        {
          cartKey,
          id: product.id,
          name: product.name,
          price: product.price,
          visualType: product.visualType,
          imageUrl: product.imageUrl || '',
          spice,
          quantity: qty,
        },
      ];
    });

    showToast(`เพิ่ม "${product.name}" (${spice}) x${qty} ลงตะกร้าแล้ว! 🌶️`);
  };

  const updateCartItemQty = (cartKey, delta) => {
    setCart((prev) =>
      prev
        .map((item) =>
          item.cartKey === cartKey
            ? { ...item, quantity: Math.max(0, item.quantity + delta) }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const removeCartItem = (cartKey) => {
    setCart((prev) => prev.filter((item) => item.cartKey !== cartKey));
  };

  // ==========================================================================
  // 8. CHECKOUT & ORDER SUBMISSION TO FIRESTORE
  // ==========================================================================
  const validateCheckout = () => {
    const errors = {};
    if (!checkoutForm.customerName.trim()) {
      errors.customerName = 'กรุณากรอกชื่อผู้สั่งอาหาร';
    }
    const cleanPhone = checkoutForm.phone.replace(/[-\s]/g, '');
    if (!/^0\d{8,9}$/.test(cleanPhone)) {
      errors.phone = 'กรุณากรอกเบอร์โทรศัพท์ 9-10 หลักให้ถูกต้อง (เช่น 0891234567)';
    }
    if (
      checkoutForm.fulfillment === 'บริการจัดส่ง' &&
      !checkoutForm.deliveryAddress.trim()
    ) {
      errors.deliveryAddress = 'กรุณากรอกที่อยู่สำหรับจัดส่ง';
    }
    setCheckoutErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    if (!validateCheckout()) {
      showToast('กรุณาตรวจสอบข้อมูลในฟอร์มให้ครบถ้วน', 'error');
      return;
    }
    if (!user || cart.length === 0) return;

    setSubmittingOrder(true);
    try {
      const orderNumber = `ML-${Math.floor(1000 + Math.random() * 9000)}`;
      const newOrder = {
        orderNumber,
        customerName: checkoutForm.customerName.trim(),
        phone: checkoutForm.phone.trim(),
        fulfillment: checkoutForm.fulfillment,
        deliveryAddress:
          checkoutForm.fulfillment === 'บริการจัดส่ง'
            ? checkoutForm.deliveryAddress.trim()
            : '',
        paymentMethod: checkoutForm.paymentMethod,
        notes: checkoutForm.notes.trim(),
        items: cart.map(({ id, name, price, quantity, spice }) => ({
          id,
          name,
          price,
          quantity,
          spice,
        })),
        subtotal: cartSubtotal,
        discount: cartDiscount,
        promoCode: appliedPromo ? appliedPromo.code : '',
        total: cartTotal,
        status: 'รอรับออเดอร์',
        createdAt: new Date().toISOString(),
        customerUid: user.uid,
      };

      const docRef = await addDoc(getPublicCol('orders'), newOrder);

      // Deduct bamboo skewers from inventory automatically if present
      const skewerInv = inventory.find((i) => i.name.includes('ไม้ไผ่'));
      if (skewerInv && skewerInv.quantity > 0) {
        const packsUsed = Math.max(1, Math.ceil(cartCount / 20));
        await updateDoc(getPublicDoc('inventory', skewerInv.id), {
          quantity: Math.max(0, skewerInv.quantity - packsUsed),
        });
      }

      setCompletedReceipt({ id: docRef.id, ...newOrder });
      setCart([]);
      setSelectedPromoCode('');
      setCheckoutOpen(false);
      setCartOpen(false);
      showToast(`สั่งซื้อสำเร็จ! รหัสออเดอร์ ${orderNumber} เผ็ดซ่าพร้อมเสิร์ฟ! 🔥`);
    } catch (err) {
      console.error('Order submit error:', err);
      showToast('เกิดข้อผิดพลาดในการส่งคำสั่งซื้อ กรุณาลองใหม่', 'error');
    } finally {
      setSubmittingOrder(false);
    }
  };

  // ==========================================================================
  // 9. ADMIN AUTHENTICATION & CRUD HANDLERS
  // ==========================================================================
  const handleAdminEmailLogin = async (e) => {
    e.preventDefault();
    setAdminAuthError('');
    setAdminAuthLoading(true);
    try {
      const email = adminLoginForm.email.trim();
      const password = adminLoginForm.password;
      if (!email || password.length < 6) {
        setAdminAuthError('กรุณากรอกอีเมลและรหัสผ่านอย่างน้อย 6 ตัวอักษร');
        setAdminAuthLoading(false);
        return;
      }
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (signInErr) {
        // If demo admin account does not exist yet, create it seamlessly
        if (
          signInErr.code === 'auth/user-not-found' ||
          signInErr.code === 'auth/invalid-credential'
        ) {
          await createUserWithEmailAndPassword(auth, email, password);
        } else {
          throw signInErr;
        }
      }
      setIsAdmin(true);
      showToast('เข้าสู่ระบบผู้ดูแลร้านสำเร็จ ยินดีต้อนรับเชฟ! 👨‍🍳');
    } catch (err) {
      console.error('Admin login error:', err);
      setAdminAuthError('ไม่สามารถเข้าสู่ระบบได้ กรุณาตรวจสอบอีเมล/รหัสผ่าน หรือใช้ปุ่มเข้าสู่ระบบด่วน');
    } finally {
      setAdminAuthLoading(false);
    }
  };

  const handleQuickDemoAdminLogin = async () => {
    setAdminAuthLoading(true);
    setAdminAuthError('');
    try {
      if (!auth.currentUser) {
        await signInAnonymously(auth);
      }
      setIsAdmin(true);
      showToast('เข้าสู่ระบบหลังบ้าน (โหมดเจ้าของร้าน) เรียบร้อยแล้ว! 🐼');
    } catch (err) {
      console.error('Quick admin error:', err);
      setAdminAuthError('เกิดข้อผิดพลาดในการเชื่อมต่อระบบ');
    } finally {
      setAdminAuthLoading(false);
    }
  };

  const handleAdminLogout = async () => {
    try {
      setIsAdmin(false);
      setViewMode('customer');
      if (auth.currentUser && !auth.currentUser.isAnonymous) {
        await signOut(auth);
        await signInAnonymously(auth);
      }
      showToast('ออกจากระบบหลังบ้านเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Logout error:', err);
    }
  };

  // --- Product Management ---
  const openNewProductModal = () => {
    setEditingProduct(null);
    setProductForm({
      name: '',
      price: 10,
      category: CATEGORIES[0],
      description: '',
      imageUrl: '',
      isAvailable: true,
      isBestSeller: false,
      visualType: 'pork-belly',
    });
    setProductModalOpen(true);
  };

  const openEditProductModal = (prod) => {
    setEditingProduct(prod);
    setProductForm({
      name: prod.name || '',
      price: prod.price || 10,
      category: prod.category || CATEGORIES[0],
      description: prod.description || '',
      imageUrl: prod.imageUrl || '',
      isAvailable: prod.isAvailable !== false,
      isBestSeller: Boolean(prod.isBestSeller),
      visualType: prod.visualType || 'pork-belly',
    });
    setProductModalOpen(true);
  };

  const handleProductImageUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        // Compress image to fit Firestore document size comfortably
        const canvas = document.createElement('canvas');
        const maxW = 480;
        const scale = Math.min(1, maxW / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.78);
        setProductForm((prev) => ({ ...prev, imageUrl: compressedDataUrl }));
        showToast('อัปโหลดและปรับขนาดรูปภาพสำเร็จ 📸');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProduct = async (e) => {
    e.preventDefault();
    if (!productForm.name.trim() || Number(productForm.price) < 1) {
      showToast('กรุณากรอกชื่อเมนูและราคาให้ถูกต้อง', 'error');
      return;
    }
    try {
      const payload = {
        ...productForm,
        name: productForm.name.trim(),
        price: Number(productForm.price),
        description: productForm.description.trim(),
      };
      if (editingProduct) {
        await updateDoc(getPublicDoc('products', editingProduct.id), payload);
        showToast(`แก้ไขเมนู "${payload.name}" เรียบร้อยแล้ว`);
      } else {
        await addDoc(getPublicCol('products'), payload);
        showToast(`เพิ่มเมนูใหม่ "${payload.name}" สำเร็จ!`);
      }
      setProductModalOpen(false);
    } catch (err) {
      console.error('Save product error:', err);
      showToast('ไม่สามารถบันทึกข้อมูลสินค้าได้', 'error');
    }
  };

  const handleToggleProductAvailability = async (prod) => {
    try {
      await updateDoc(getPublicDoc('products', prod.id), {
        isAvailable: !prod.isAvailable,
      });
      showToast(
        `${prod.name}: ${!prod.isAvailable ? 'เปิดการขายแล้ว ✅' : 'ปิดการขายชั่วคราว ⏸️'}`
      );
    } catch (err) {
      console.error('Toggle product error:', err);
    }
  };

  const handleDeleteProduct = async (prod) => {
    try {
      await deleteDoc(getPublicDoc('products', prod.id));
      showToast(`ลบเมนู "${prod.name}" ออกจากระบบแล้ว`);
    } catch (err) {
      console.error('Delete product error:', err);
    }
  };

  // --- Order Management ---
  const handleUpdateOrderStatus = async (orderId, newStatus) => {
    try {
      await updateDoc(getPublicDoc('orders', orderId), { status: newStatus });
      if (inspectingOrder && inspectingOrder.id === orderId) {
        setInspectingOrder((prev) => ({ ...prev, status: newStatus }));
      }
      showToast(`อัปเดตสถานะออเดอร์เป็น "${newStatus}" แล้ว`);
    } catch (err) {
      console.error('Update order status error:', err);
      showToast('อัปเดตสถานะไม่สำเร็จ', 'error');
    }
  };

  // --- Promotion Management ---
  const openNewPromoModal = () => {
    setEditingPromo(null);
    setPromoForm({
      title: '',
      code: '',
      discountType: 'fixed',
      discountValue: 20,
      minSpend: 100,
      startDate: new Date().toISOString().slice(0, 10),
      endDate: '2026-12-31',
      description: '',
      isActive: true,
    });
    setPromoModalOpen(true);
  };

  const openEditPromoModal = (promo) => {
    setEditingPromo(promo);
    setPromoForm({
      title: promo.title || '',
      code: promo.code || '',
      discountType: promo.discountType || 'fixed',
      discountValue: promo.discountValue || 10,
      minSpend: promo.minSpend || 0,
      startDate: promo.startDate || '2026-01-01',
      endDate: promo.endDate || '2026-12-31',
      description: promo.description || '',
      isActive: promo.isActive !== false,
    });
    setPromoModalOpen(true);
  };

  const handleSavePromo = async (e) => {
    e.preventDefault();
    if (!promoForm.title.trim() || !promoForm.code.trim()) {
      showToast('กรุณากรอกชื่อโปรโมชั่นและโค้ดส่วนลด', 'error');
      return;
    }
    try {
      const payload = {
        ...promoForm,
        title: promoForm.title.trim(),
        code: promoForm.code.trim().toUpperCase(),
        discountValue: Number(promoForm.discountValue),
        minSpend: Number(promoForm.minSpend),
      };
      if (editingPromo) {
        await updateDoc(getPublicDoc('promotions', editingPromo.id), payload);
        showToast('แก้ไขโปรโมชั่นสำเร็จ');
      } else {
        await addDoc(getPublicCol('promotions'), payload);
        showToast('สร้างโปรโมชั่นใหม่สำเร็จ 🎉');
      }
      setPromoModalOpen(false);
    } catch (err) {
      console.error('Save promo error:', err);
      showToast('บันทึกโปรโมชั่นไม่สำเร็จ', 'error');
    }
  };

  const handleDeletePromo = async (promoId) => {
    try {
      await deleteDoc(getPublicDoc('promotions', promoId));
      showToast('ลบโปรโมชั่นเรียบร้อยแล้ว');
    } catch (err) {
      console.error('Delete promo error:', err);
    }
  };

  // --- Inventory Management ---
  const handleAdjustInventory = async (item, delta) => {
    try {
      const nextQty = Math.max(0, Number(item.quantity) + delta);
      await updateDoc(getPublicDoc('inventory', item.id), { quantity: nextQty });
    } catch (err) {
      console.error('Adjust inventory error:', err);
    }
  };

  const handleAddInventoryItem = async (e) => {
    e.preventDefault();
    if (!invForm.name.trim()) return;
    try {
      await addDoc(getPublicCol('inventory'), {
        name: invForm.name.trim(),
        unit: invForm.unit.trim() || 'หน่วย',
        quantity: Number(invForm.quantity),
        minThreshold: Number(invForm.minThreshold),
      });
      setInvModalOpen(false);
      setInvForm({ name: '', unit: 'กก.', quantity: 10, minThreshold: 5 });
      showToast('เพิ่มรายการวัตถุดิบใหม่สำเร็จ');
    } catch (err) {
      console.error('Add inventory error:', err);
    }
  };

  const handleDeleteInventoryItem = async (id) => {
    try {
      await deleteDoc(getPublicDoc('inventory', id));
      showToast('ลบรายการวัตถุดิบแล้ว');
    } catch (err) {
      console.error('Delete inventory error:', err);
    }
  };

  // --- Store Settings ---
  const handleSaveSettings = async (e) => {
    e.preventDefault();
    setSavingSettings(true);
    try {
      await setDoc(getPublicDoc('settings', 'main'), settingsForm);
      showToast('บันทึกข้อมูลร้านค้าเรียบร้อย อัปเดตหน้าเว็บลูกค้าทันที! ✨');
    } catch (err) {
      console.error('Save settings error:', err);
      showToast('บันทึกข้อมูลร้านไม่สำเร็จ', 'error');
    } finally {
      setSavingSettings(false);
    }
  };

  // ==========================================================================
  // 10. ANALYTICS & COMPUTED METRICS (DASHBOARD & SALES REPORTS)
  // ==========================================================================
  const filteredMenuProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat =
        selectedCategory === 'ทั้งหมด' || p.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (p.description || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [products, selectedCategory, searchQuery]);

  const bestSellerProducts = useMemo(() => {
    const marked = products.filter((p) => p.isBestSeller);
    return marked.length > 0 ? marked.slice(0, 6) : products.slice(0, 4);
  }, [products]);

  const lowStockItems = useMemo(
    () => inventory.filter((i) => Number(i.quantity) <= Number(i.minThreshold)),
    [inventory]
  );

  const dashboardMetrics = useMemo(() => {
    const validOrders = orders.filter((o) => o.status !== 'ยกเลิกคำสั่งซื้อ');
    const todayStr = new Date().toISOString().slice(0, 10);
    const currentMonthStr = new Date().toISOString().slice(0, 7);

    const todaySales = validOrders
      .filter((o) => (o.createdAt || '').slice(0, 10) === todayStr)
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    const monthlySales = validOrders
      .filter((o) => (o.createdAt || '').slice(0, 7) === currentMonthStr)
      .reduce((sum, o) => sum + Number(o.total || 0), 0);

    // Aggregate top sold items across orders
    const itemMap = {};
    validOrders.forEach((o) => {
      (o.items || []).forEach((it) => {
        if (!itemMap[it.name]) {
          itemMap[it.name] = { name: it.name, qty: 0, revenue: 0 };
        }
        itemMap[it.name].qty += Number(it.quantity || 0);
        itemMap[it.name].revenue += Number(it.price || 0) * Number(it.quantity || 0);
      });
    });
    const topItems = Object.values(itemMap).sort((a, b) => b.qty - a.qty);

    // Build 7-day sales chart data
    const last7Days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(Date.now() - i * 86400000);
      const isoDate = d.toISOString().slice(0, 10);
      const dayLabel = d.toLocaleDateString('th-TH', { day: 'numeric', month: 'short' });
      const dayTotal = validOrders
        .filter((o) => (o.createdAt || '').slice(0, 10) === isoDate)
        .reduce((sum, o) => sum + Number(o.total || 0), 0);
      last7Days.push({ date: isoDate, label: dayLabel, total: dayTotal });
    }

    return {
      todaySales,
      monthlySales,
      totalOrders: orders.length,
      totalProducts: products.length,
      topItems,
      last7Days,
    };
  }, [orders, products]);

  const reportData = useMemo(() => {
    const now = Date.now();
    const cutoffMs =
      reportPeriod === 'daily'
        ? 86400000
        : reportPeriod === 'weekly'
        ? 7 * 86400000
        : 30 * 86400000;

    const validOrders = orders.filter((o) => {
      if (o.status === 'ยกเลิกคำสั่งซื้อ') return false;
      const t = new Date(o.createdAt || 0).getTime();
      return now - t <= cutoffMs;
    });

    const totalRevenue = validOrders.reduce((s, o) => s + Number(o.total || 0), 0);
    const totalSkewers = validOrders.reduce(
      (s, o) =>
        s + (o.items || []).reduce((acc, it) => acc + Number(it.quantity || 0), 0),
      0
    );

    const itemBreakdown = {};
    validOrders.forEach((o) => {
      (o.items || []).forEach((it) => {
        if (!itemBreakdown[it.name]) {
          itemBreakdown[it.name] = { name: it.name, qty: 0, revenue: 0 };
        }
        itemBreakdown[it.name].qty += Number(it.quantity || 0);
        itemBreakdown[it.name].revenue += Number(it.price || 0) * Number(it.quantity || 0);
      });
    });

    return {
      orders: validOrders,
      totalRevenue,
      totalSkewers,
      topProducts: Object.values(itemBreakdown).sort((a, b) => b.revenue - a.revenue),
    };
  }, [orders, reportPeriod]);

  const handleDownloadCSVReport = () => {
    const headers = [
      'รหัสออเดอร์',
      'วันที่เวลา',
      'ชื่อลูกค้า',
      'เบอร์โทร',
      'วิธีรับสินค้า',
      'ชำระเงิน',
      'ยอดรวมสุทธิ (บาท)',
      'สถานะ',
    ];
    const rows = reportData.orders.map((o) => [
      o.orderNumber,
      new Date(o.createdAt).toLocaleString('th-TH'),
      `"${o.customerName}"`,
      `"${o.phone}"`,
      o.fulfillment,
      o.paymentMethod,
      o.total,
      o.status,
    ]);
    const csvContent =
      '\uFEFF' + [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `MALA-Sales-Report-${reportPeriod}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast('ดาวน์โหลดไฟล์รายงานยอดขาย CSV สำเร็จ 📊');
  };

  // ==========================================================================
  // 11. RENDER: GLOBAL STYLES & TOAST NOTIFICATIONS
  // ==========================================================================
  return (
    <div className="min-h-screen bg-[#FFF0E8] text-[#171114] selection:bg-[#E52332] selection:text-white">
      {/* Google Fonts & Custom Kawaii Street Food Animations */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Kanit:wght@400;500;600;700;800&family=Prompt:wght@300;400;500;600;700;800&display=swap');
        
        body, * {
          font-family: 'Prompt', 'Kanit', sans-serif;
        }
        h1, h2, h3, .font-display {
          font-family: 'Kanit', 'Prompt', sans-serif;
        }
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          50% { transform: translateY(-8px) rotate(1.5deg); }
        }
        @keyframes wiggle {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }
        .animate-float {
          animation: floatSlow 3.6s ease-in-out infinite;
        }
        .animate-wiggle {
          animation: wiggle 2.2s ease-in-out infinite;
        }
        .kawaii-shadow {
          box-shadow: 0 6px 0 #171114;
        }
        .kawaii-shadow-sm {
          box-shadow: 0 3px 0 #171114;
        }
        .kawaii-shadow-red {
          box-shadow: 0 6px 0 #991B1B;
        }
      `}</style>

      {/* Floating Toast Notification Stack */}
      <div className="fixed bottom-4 right-4 z-[100] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-2xl border-2 border-[#171114] shadow-xl transition-all transform translate-y-0 ${
              t.type === 'error'
                ? 'bg-[#E52332] text-white'
                : 'bg-[#171114] text-[#FFF0E8]'
            }`}
          >
            <span className="text-lg">{t.type === 'error' ? '🌶️' : '🐼'}</span>
            <p className="text-sm font-medium flex-1">{t.message}</p>
          </div>
        ))}
      </div>

      {/* ====================================================================
          VIEW SWITCHER: CUSTOMER STOREFRONT VS ADMIN DASHBOARD
         ==================================================================== */}
      {viewMode === 'customer' ? (
        <div className="flex flex-col min-h-screen">
          {/* ----------------------------------------------------------------
              CUSTOMER NAVBAR
             ---------------------------------------------------------------- */}
          <header className="sticky top-0 z-40 bg-[#171114]/95 backdrop-blur-md text-[#FFF0E8] border-b-4 border-[#E52332]">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 h-18 py-2.5 flex items-center justify-between gap-3">
              {/* Brand Logo + Mini Panda */}
              <button
                onClick={() => {
                  setCustomerPage('home');
                  window.scrollTo({ top: 0, behavior: 'smooth' });
                }}
                className="flex items-center gap-2.5 group text-left"
              >
                <div className="w-11 h-11 rounded-2xl bg-[#E52332] border-2 border-[#FFF0E8] flex items-center justify-center shadow-md group-hover:scale-105 transition-transform overflow-hidden">
                  <ChefPandaMascot className="w-12 h-12 mt-1" />
                </div>
                <div>
                  <div className="flex items-center gap-1.5">
                    <span className="font-display font-extrabold text-xl sm:text-2xl tracking-tight text-white">
                      {storeSettings.storeName}
                    </span>
                    <span className="hidden sm:inline-block text-[10px] font-bold uppercase px-2 py-0.5 rounded-full bg-[#FF873B] text-[#171114]">
                      HOT!
                    </span>
                  </div>
                  <p className="text-[11px] text-[#F7B6D0] font-medium -mt-1">
                    {storeSettings.slogan}
                  </p>
                </div>
              </button>

              {/* Desktop Navigation Links */}
              <nav className="hidden md:flex items-center gap-1.5 bg-white/5 p-1.5 rounded-full border border-white/10">
                {[
                  { id: 'home', label: 'หน้าแรก' },
                  { id: 'menu', label: 'เมนูอาหาร' },
                  { id: 'promotions', label: 'โปรโมชั่น' },
                  { id: 'track', label: 'ติดตามออเดอร์' },
                  { id: 'contact', label: 'ติดต่อเรา' },
                ].map((nav) => (
                  <button
                    key={nav.id}
                    onClick={() => {
                      setCustomerPage(nav.id);
                      window.scrollTo({ top: 0, behavior: 'smooth' });
                    }}
                    className={`px-4 py-1.5 rounded-full text-sm font-semibold transition-all ${
                      customerPage === nav.id
                        ? 'bg-[#E52332] text-white shadow-sm'
                        : 'text-[#FFF0E8]/80 hover:text-white hover:bg-white/10'
                    }`}
                  >
                    {nav.label}
                  </button>
                ))}
              </nav>

              {/* Right Action Buttons: Cart & Admin Switch */}
              <div className="flex items-center gap-2 sm:gap-3">
                <button
                  onClick={() => setCartOpen(true)}
                  className="relative flex items-center gap-2 bg-[#FF873B] hover:bg-[#ff9757] text-[#171114] font-bold px-3.5 py-2 rounded-full border-2 border-[#FFF0E8] transition-transform active:scale-95"
                  aria-label="ตะกร้าสินค้า"
                >
                  <ShoppingBag className="w-5 h-5" />
                  <span className="hidden sm:inline text-sm">ตะกร้า</span>
                  {cartCount > 0 && (
                    <span className="bg-[#E52332] text-white text-xs font-extrabold px-2 py-0.5 rounded-full border border-white">
                      {cartCount}
                    </span>
                  )}
                </button>

                <button
                  onClick={() => setViewMode('admin')}
                  className="flex items-center gap-1.5 bg-white/10 hover:bg-[#F7B6D0] hover:text-[#171114] text-[#FFF0E8] text-xs sm:text-sm font-semibold px-3 py-2 rounded-full border border-white/20 transition-colors"
                  title="เข้าสู่ระบบหลังบ้านเจ้าของร้าน"
                >
                  <ShieldCheck className="w-4 h-4 text-[#F7B6D0] group-hover:text-[#171114]" />
                  <span className="hidden lg:inline">หลังบ้าน (Admin)</span>
                  <span className="lg:hidden">Admin</span>
                </button>

                <button
                  onClick={() => setMobileNavOpen(!mobileNavOpen)}
                  className="md:hidden p-2 rounded-xl bg-white/10 text-white"
                  aria-label="เปิดเมนูนำทาง"
                >
                  {mobileNavOpen ? <X className="w-5 h-5" /> : <MenuIcon className="w-5 h-5" />}
                </button>
              </div>
            </div>

            {/* Mobile Dropdown Menu */}
            {mobileNavOpen && (
              <div className="md:hidden bg-[#171114] border-t border-white/10 px-4 py-3 flex flex-col gap-1.5">
                {[
                  { id: 'home', label: '🏠 หน้าแรก' },
                  { id: 'menu', label: '🍢 เมนูอาหารทั้งหมด' },
                  { id: 'promotions', label: '🎟️ โปรโมชั่นสุดคุ้ม' },
                  { id: 'track', label: '🛵 ติดตามสถานะออเดอร์' },
                  { id: 'contact', label: '📍 ติดต่อเรา & แผนที่ร้าน' },
                ].map((nav) => (
                  <button
                    key={nav.id}
                    onClick={() => {
                      setCustomerPage(nav.id);
                      setMobileNavOpen(false);
                    }}
                    className={`text-left px-4 py-2.5 rounded-xl font-semibold text-sm ${
                      customerPage === nav.id
                        ? 'bg-[#E52332] text-white'
                        : 'text-[#FFF0E8] hover:bg-white/10'
                    }`}
                  >
                    {nav.label}
                  </button>
                ))}
              </div>
            )}
          </header>

          {/* ----------------------------------------------------------------
              MAIN CUSTOMER CONTENT ROUTER
             ---------------------------------------------------------------- */}
          <main className="flex-1">
            {/* ==================== PAGE 1: HOME PAGE ==================== */}
            {customerPage === 'home' && (
              <div>
                {/* HERO BANNER */}
                <section className="relative overflow-hidden bg-[#171114] text-[#FFF0E8] border-b-4 border-[#171114]">
                  {/* Decorative Chinese Cloud / Flame Background Accents */}
                  <div className="absolute -top-24 -left-24 w-80 h-80 rounded-full bg-[#E52332]/25 blur-3xl pointer-events-none" />
                  <div className="absolute -bottom-24 -right-24 w-96 h-96 rounded-full bg-[#FF873B]/20 blur-3xl pointer-events-none" />

                  <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
                    {/* Left Copy */}
                    <div className="lg:col-span-7 text-center lg:text-left space-y-6">
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#F7B6D0] text-[#171114] font-bold text-xs sm:text-sm border-2 border-white shadow-sm">
                        <Flame className="w-4 h-4 text-[#E52332] fill-[#E52332]" />
                        <span>Street Food หม่าล่าเสียบไม้ต้นตำรับเสฉวน x Kawaii</span>
                      </div>

                      <h1 className="font-display font-extrabold text-4xl sm:text-6xl lg:text-7xl leading-tight tracking-tight">
                        <span className="text-white block">{storeSettings.storeName}</span>
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#FF873B] via-[#E52332] to-[#F7B6D0]">
                          “{storeSettings.slogan}”
                        </span>
                      </h1>

                      <p className="text-[#FFF0E8]/85 text-base sm:text-lg max-w-xl mx-auto lg:mx-0 leading-relaxed">
                        ย่างสดใหม่ไม้ต่อไม้ หอมกลิ่นเตาถ่านและเครื่องเทศพริกเสฉวนแท้!
                        เริ่มต้นเพียง <span className="text-[#FF873B] font-bold">ไม้ละ 10 บาท</span>{' '}
                        เลือกระดับความเผ็ดชาลิ้นได้ตามใจคุณ
                      </p>

                      <div className="flex flex-wrap items-center justify-center lg:justify-start gap-4 pt-2">
                        <button
                          onClick={() => {
                            setCustomerPage('menu');
                            window.scrollTo({ top: 0, behavior: 'smooth' });
                          }}
                          className="flex items-center gap-2.5 bg-[#E52332] hover:bg-[#c91b29] text-white font-display font-bold text-lg px-8 py-4 rounded-2xl border-2 border-[#FFF0E8] kawaii-shadow-red transition-all hover:-translate-y-1 active:translate-y-0"
                        >
                          <Flame className="w-5 h-5 fill-current animate-wiggle" />
                          <span>สั่งเลย ตอนนี้!</span>
                          <ChevronRight className="w-5 h-5" />
                        </button>

                        <button
                          onClick={() => setCustomerPage('promotions')}
                          className="flex items-center gap-2 bg-[#FFF0E8] hover:bg-[#F7B6D0] text-[#171114] font-bold text-base px-6 py-4 rounded-2xl border-2 border-[#171114] transition-all"
                        >
                          <TicketPercent className="w-5 h-5 text-[#E52332]" />
                          <span>ดูโปรโมชั่นประจำวัน</span>
                        </button>
                      </div>
                    </div>

                    {/* Right Mascot & Skewer Showcase */}
                    <div className="lg:col-span-5 flex flex-col items-center justify-center relative">
                      <div className="relative bg-gradient-to-b from-[#E52332] to-[#FF873B] p-4 sm:p-6 rounded-[2.5rem] border-4 border-[#FFF0E8] shadow-2xl animate-float">
                        <div className="bg-[#FFF0E8] rounded-[2rem] p-3 border-2 border-[#171114]">
                          <ChefPandaMascot className="w-60 h-60 sm:w-72 sm:h-72" mood="spicy" />
                        </div>

                        {/* Floating Price Badge */}
                        <div className="absolute -top-4 -right-4 bg-[#171114] text-[#FFF0E8] px-4 py-2 rounded-2xl border-2 border-[#F7B6D0] shadow-lg rotate-6">
                          <p className="text-[10px] text-[#F7B6D0] font-bold uppercase">เริ่มต้นเพียง</p>
                          <p className="font-display font-extrabold text-2xl text-[#FF873B]">
                            10.- <span className="text-xs text-white">/ ไม้</span>
                          </p>
                        </div>

                        {/* Floating Spice Badge */}
                        <div className="absolute -bottom-4 -left-4 bg-[#F7B6D0] text-[#171114] px-4 py-2 rounded-2xl border-2 border-[#171114] shadow-lg -rotate-3 flex items-center gap-2">
                          <span className="text-xl">🌶️</span>
                          <div>
                            <p className="text-xs font-extrabold">พริกเสฉวนแท้ 100%</p>
                            <p className="text-[10px] font-medium">เลือกได้ 5 ระดับความเผ็ด</p>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </section>

                {/* BRAND HIGHLIGHTS BAR */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-7 relative z-20">
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {[
                      {
                        icon: '🍢',
                        title: 'เริ่มต้นไม้ละ 10 บาท',
                        desc: 'อร่อยคุ้มราคา สบายกระเป๋า หยิบเพลินทุกไม้',
                        bg: 'bg-white',
                      },
                      {
                        icon: '🌶️',
                        title: 'พริกหม่าล่าแท้เสฉวน',
                        desc: 'หอมเครื่องเทศสมุนไพรจีน เผ็ดซ่าชาลิ้นถึงใจ',
                        bg: 'bg-[#FFF0E8]',
                      },
                      {
                        icon: '🔥',
                        title: 'ย่างสดใหม่เตาถ่าน',
                        desc: 'ย่างร้อนๆ ตามออเดอร์ ไม่ย่างค้างคืน',
                        bg: 'bg-white',
                      },
                      {
                        icon: '🐼',
                        title: 'เลือกระดับเผ็ดได้',
                        desc: 'ตั้งแต่ไม่เผ็ด ไปจนถึงเผ็ดชาลิ้น x2',
                        bg: 'bg-[#F7B6D0]/45',
                      },
                    ].map((feat, idx) => (
                      <div
                        key={idx}
                        className={`${feat.bg} rounded-2xl p-5 border-2 border-[#171114] kawaii-shadow-sm flex items-start gap-3.5`}
                      >
                        <span className="text-3xl bg-[#FFF0E8] p-2.5 rounded-xl border border-[#171114]">
                          {feat.icon}
                        </span>
                        <div>
                          <h3 className="font-display font-bold text-base text-[#171114]">
                            {feat.title}
                          </h3>
                          <p className="text-xs text-gray-600 mt-0.5 leading-relaxed">
                            {feat.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </section>

                {/* DAILY PROMOTIONS SECTION */}
                {activePromotions.length > 0 && (
                  <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-14">
                    <div className="flex flex-wrap items-end justify-between gap-4 mb-6">
                      <div>
                        <span className="inline-block text-xs font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-[#E52332] text-white mb-2">
                          HOT DEALS 🔥
                        </span>
                        <h2 className="font-display font-extrabold text-2xl sm:text-3xl text-[#171114]">
                          โปรโมชั่นประจำวันสุดคุ้ม
                        </h2>
                      </div>
                      <button
                        onClick={() => setCustomerPage('promotions')}
                        className="text-sm font-bold text-[#E52332] hover:underline flex items-center gap-1"
                      >
                        ดูโปรโมชั่นทั้งหมด <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {activePromotions.slice(0, 2).map((promo) => (
                        <div
                          key={promo.id}
                          className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-[#E52332] to-[#FF873B] p-6 text-white border-2 border-[#171114] kawaii-shadow flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                        >
                          <div className="space-y-1.5">
                            <span className="inline-block bg-[#171114] text-[#F7B6D0] text-xs font-bold px-3 py-1 rounded-full">
                              โค้ด: {promo.code}
                            </span>
                            <h3 className="font-display font-extrabold text-xl sm:text-2xl">
                              {promo.title}
                            </h3>
                            <p className="text-xs sm:text-sm text-white/90">
                              {promo.description ||
                                `ลดทันที ${
                                  promo.discountType === 'percent'
                                    ? `${promo.discountValue}%`
                                    : `${promo.discountValue} บาท`
                                } เมื่อสั่งครบ ${promo.minSpend} บาท`}
                            </p>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedPromoCode(promo.code);
                              showToast(`เก็บโค้ดส่วนลด "${promo.code}" ไว้ในตะกร้าแล้ว!`);
                              setCustomerPage('menu');
                            }}
                            className="shrink-0 bg-[#FFF0E8] hover:bg-white text-[#171114] font-extrabold text-sm px-5 py-3 rounded-2xl border-2 border-[#171114] transition-transform active:scale-95"
                          >
                            เก็บโค้ด & สั่งเลย
                          </button>
                        </div>
                      ))}
                    </div>
                  </section>
                )}

                {/* BEST SELLERS SECTION */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 pt-16">
                  <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
                    <div>
                      <span className="inline-block text-xs font-bold px-3 py-1 rounded-full bg-[#F7B6D0] text-[#171114] border border-[#171114] mb-2">
                        ⭐ BEST SELLERS
                      </span>
                      <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#171114]">
                        เมนูขายดีประจำร้าน
                      </h2>
                    </div>
                    <button
                      onClick={() => setCustomerPage('menu')}
                      className="bg-[#171114] hover:bg-[#E52332] text-white font-bold text-sm px-5 py-2.5 rounded-full transition-colors flex items-center gap-1.5"
                    >
                      <span>ดูเมนูทั้งหมด ({products.length})</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {loadingData ? (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {[1, 2, 3].map((n) => (
                        <div
                          key={n}
                          className="h-80 rounded-3xl bg-white/70 animate-pulse border-2 border-[#171114]/10"
                        />
                      ))}
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                      {bestSellerProducts.map((prod) => (
                        <div
                          key={prod.id}
                          className="bg-white rounded-3xl border-2 border-[#171114] kawaii-shadow overflow-hidden flex flex-col group hover:-translate-y-1 transition-transform"
                        >
                          <div className="relative">
                            <ProductVisual product={prod} className="w-full h-44" />
                            <span className="absolute top-3 left-3 bg-[#E52332] text-white text-xs font-bold px-3 py-1 rounded-full border border-[#171114] shadow-sm">
                              🔥 ขายดี
                            </span>
                            <span className="absolute top-3 right-3 bg-[#171114] text-[#FFF0E8] font-display font-extrabold text-base px-3 py-1 rounded-full">
                              ฿{prod.price}
                            </span>
                          </div>

                          <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                            <div>
                              <span className="text-[11px] font-bold text-[#FF873B] uppercase">
                                {prod.category}
                              </span>
                              <h3 className="font-display font-bold text-lg text-[#171114] mt-0.5">
                                {prod.name}
                              </h3>
                              <p className="text-xs text-gray-600 mt-1 line-clamp-2">
                                {prod.description}
                              </p>
                            </div>

                            <button
                              disabled={!prod.isAvailable}
                              onClick={() => handleAddToCart(prod, 1, 'เผ็ดกลาง')}
                              className={`w-full py-3 rounded-2xl font-bold text-sm border-2 border-[#171114] flex items-center justify-center gap-2 transition-colors ${
                                prod.isAvailable
                                  ? 'bg-[#E52332] hover:bg-[#c91b29] text-white'
                                  : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                              }`}
                            >
                              <ShoppingBag className="w-4 h-4" />
                              <span>
                                {prod.isAvailable
                                  ? 'สั่งทันที (เผ็ดกลาง)'
                                  : 'สินค้าหมดชั่วคราว'}
                              </span>
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </section>

                {/* BRAND MASCOT STORY & SPICE LEVEL GUIDE */}
                <section className="max-w-7xl mx-auto px-4 sm:px-6 py-16">
                  <div className="bg-[#F7B6D0]/45 rounded-[2.5rem] border-4 border-[#171114] p-6 sm:p-10 grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
                    <div className="lg:col-span-4 flex justify-center">
                      <div className="bg-white p-4 rounded-3xl border-2 border-[#171114] kawaii-shadow">
                        <ChefPandaMascot className="w-56 h-56" />
                      </div>
                    </div>
                    <div className="lg:col-span-8 space-y-4">
                      <span className="inline-block bg-[#171114] text-[#F7B6D0] text-xs font-bold px-3.5 py-1 rounded-full">
                        MEET OUR MASCOT • เชฟแพนด้าอาเป่า
                      </span>
                      <h2 className="font-display font-extrabold text-2xl sm:text-4xl text-[#171114]">
                        ทำไมต้อง “หม่าล่าเชฟแพนด้า”?
                      </h2>
                      <p className="text-sm sm:text-base text-gray-700 leading-relaxed">
                        เชฟแพนด้าอาเป่าเดินทางไปเสาะหาพริกฮวาเจียวและเครื่องเทศกว่า 18 ชนิดถึงมณฑลเสฉวน
                        นำมาคั่วบดสดใหม่ทุกวัน ผสานกับซอสทาปิ้งย่างสูตรพิเศษที่ทั้งหอม หวาน เค็ม เผ็ดซ่า
                        และน่ารักจนอดใจไม่ไหว!
                      </p>

                      {/* 5 Spice Levels Pill Display */}
                      <div className="pt-2">
                        <p className="text-xs font-bold text-[#171114] mb-2.5">
                          เลือกระดับความเผ็ดชาได้ 5 ระดับในหน้าเมนู:
                        </p>
                        <div className="flex flex-wrap gap-2">
                          {SPICE_LEVELS.map((sp) => (
                            <span
                              key={sp.id}
                              className="bg-white px-3.5 py-1.5 rounded-full border-2 border-[#171114] text-xs font-bold flex items-center gap-1.5"
                            >
                              <span>{sp.chilies === 0 ? '🥛' : '🌶️'.repeat(sp.chilies)}</span>
                              <span>{sp.label}</span>
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                </section>
              </div>
            )}

            {/* ==================== PAGE 2: MENU PAGE ==================== */}
            {customerPage === 'menu' && (
              <section className="max-w-7xl mx-auto px-4 sm:px-6 py-10">
                {/* Header & Search */}
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-8">
                  <div>
                    <h1 className="font-display font-extrabold text-3xl sm:text-4xl text-[#171114] flex items-center gap-2.5">
                      <span>เมนูหม่าล่าเสียบไม้</span>
                      <span className="text-2xl">🍢🔥</span>
                    </h1>
                    <p className="text-sm text-gray-600 mt-1">
                      เริ่มต้นไม้ละ 10 บาท • เลือกระดับความเผ็ดและจำนวนไม้ที่ต้องการได้เลย
                    </p>
                  </div>

                  {/* Search Input */}
                  <div className="relative w-full md:w-80">
                    <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      placeholder="ค้นหาเมนู เช่น หมูสามชั้น, ไส้กรอก..."
                      className="w-full pl-10 pr-4 py-2.5 rounded-2xl bg-white border-2 border-[#171114] text-sm focus:outline-none focus:ring-2 focus:ring-[#E52332]"
                    />
                  </div>
                </div>

                {/* Category Filter Tabs (All + 6 Required Categories) */}
                <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-8 no-scrollbar">
                  {['ทั้งหมด', ...CATEGORIES].map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`shrink-0 px-4 py-2.5 rounded-2xl font-bold text-sm border-2 border-[#171114] transition-all ${
                        selectedCategory === cat
                          ? 'bg-[#E52332] text-white kawaii-shadow-sm -translate-y-0.5'
                          : 'bg-white text-[#171114] hover:bg-[#F7B6D0]/50'
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>

                {/* Product Grid */}
                {filteredMenuProducts.length === 0 ? (
                  <div className="bg-white rounded-3xl border-2 border-[#171114] p-12 text-center space-y-3">
                    <p className="text-4xl">🐼</p>
                    <h3 className="font-display font-bold text-xl">
                      ไม่พบเมนูที่ค้นหา
                    </h3>
                    <p className="text-sm text-gray-500">
                      ลองเปลี่ยนหมวดหมู่หรือคำค้นหาใหม่อีกครั้งนะ
                    </p>
                    <button
                      onClick={() => {
                        setSelectedCategory('ทั้งหมด');
                        setSearchQuery('');
                      }}
                      className="px-5 py-2 rounded-full bg-[#171114] text-white text-sm font-bold"
                    >
                      แสดงเมนูทั้งหมด
                    </button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredMenuProducts.map((prod) => {
                      const currentSpice = cardSpiceSelections[prod.id] || 'เผ็ดกลาง';
                      const currentQty = cardQtySelections[prod.id] || 1;

                      return (
                        <div
                          key={prod.id}
                          className={`bg-white rounded-3xl border-2 border-[#171114] kawaii-shadow overflow-hidden flex flex-col transition-all ${
                            !prod.isAvailable ? 'opacity-75' : ''
                          }`}
                        >
                          {/* Image & Badges */}
                          <div className="relative">
                            <ProductVisual product={prod} className="w-full h-48" />
                            <span className="absolute top-3 left-3 bg-[#FFF0E8] text-[#171114] text-xs font-bold px-3 py-1 rounded-full border border-[#171114]">
                              {prod.category}
                            </span>
                            <span className="absolute top-3 right-3 bg-[#E52332] text-white font-display font-extrabold text-lg px-3.5 py-1 rounded-full border-2 border-[#171114]">
                              ฿{prod.price}
                            </span>
                            {!prod.isAvailable && (
                              <div className="absolute inset-0 bg-[#171114]/65 flex items-center justify-center">
                                <span className="bg-white text-[#E52332] font-extrabold text-sm px-4 py-2 rounded-full border-2 border-[#171114]">
                                  ปิดการขายชั่วคราว
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Details & Customization */}
                          <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                            <div>
                              <h3 className="font-display font-bold text-lg text-[#171114]">
                                {prod.name}
                              </h3>
                              <p className="text-xs text-gray-600 mt-1 leading-relaxed">
                                {prod.description}
                              </p>
                            </div>

                            <div className="space-y-3 pt-2 border-t border-gray-100">
                              {/* Spice Level Selector */}
                              <div>
                                <label className="block text-[11px] font-bold text-gray-600 mb-1.5">
                                  ระดับความเผ็ดชา:
                                </label>
                                <div className="flex flex-wrap gap-1.5">
                                  {SPICE_LEVELS.map((sp) => (
                                    <button
                                      key={sp.id}
                                      type="button"
                                      disabled={!prod.isAvailable}
                                      onClick={() =>
                                        setCardSpiceSelections((prev) => ({
                                          ...prev,
                                          [prod.id]: sp.label,
                                        }))
                                      }
                                      className={`text-[11px] font-bold px-2.5 py-1 rounded-lg border transition-all ${
                                        currentSpice === sp.label
                                          ? 'bg-[#171114] text-[#FFF0E8] border-[#171114]'
                                          : 'bg-[#FFF0E8]/60 text-[#171114] border-gray-300 hover:border-[#171114]'
                                      }`}
                                    >
                                      {sp.label}
                                    </button>
                                  ))}
                                </div>
                              </div>

                              {/* Quantity Stepper + Add to Cart Button */}
                              <div className="flex items-center gap-2.5 pt-1">
                                <div className="flex items-center bg-[#FFF0E8] rounded-xl border-2 border-[#171114] p-1">
                                  <button
                                    type="button"
                                    disabled={!prod.isAvailable}
                                    onClick={() =>
                                      setCardQtySelections((prev) => ({
                                        ...prev,
                                        [prod.id]: Math.max(1, currentQty - 1),
                                      }))
                                    }
                                    className="w-7 h-7 rounded-lg bg-white flex items-center justify-center hover:bg-[#F7B6D0] transition-colors"
                                    aria-label="ลดจำนวน"
                                  >
                                    <Minus className="w-3.5 h-3.5" />
                                  </button>
                                  <span className="w-8 text-center font-extrabold text-sm">
                                    {currentQty}
                                  </span>
                                  <button
                                    type="button"
                                    disabled={!prod.isAvailable}
                                    onClick={() =>
                                      setCardQtySelections((prev) => ({
                                        ...prev,
                                        [prod.id]: currentQty + 1,
                                      }))
                                    }
                                    className="w-7 h-7 rounded-lg bg-white flex items-center justify-center hover:bg-[#F7B6D0] transition-colors"
                                    aria-label="เพิ่มจำนวน"
                                  >
                                    <Plus className="w-3.5 h-3.5" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  disabled={!prod.isAvailable}
                                  onClick={() =>
                                    handleAddToCart(prod, currentQty, currentSpice)
                                  }
                                  className={`flex-1 py-2.5 px-3 rounded-xl font-bold text-sm border-2 border-[#171114] flex items-center justify-center gap-1.5 transition-all active:scale-95 ${
                                    prod.isAvailable
                                      ? 'bg-[#E52332] hover:bg-[#c91b29] text-white'
                                      : 'bg-gray-200 text-gray-500 cursor-not-allowed'
                                  }`}
                                >
                                  <ShoppingBag className="w-4 h-4" />
                                  <span>
                                    {prod.isAvailable
                                      ? `เพิ่ม • ฿${prod.price * currentQty}`
                                      : 'สินค้าหมด'}
                                  </span>
                                </button>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            )}

            {/* ==================== PAGE 3: PROMOTIONS PAGE ==================== */}
            {customerPage === 'promotions' && (
              <section className="max-w-5xl mx-auto px-4 sm:px-6 py-12 space-y-8">
                <div className="text-center space-y-2">
                  <span className="inline-block bg-[#F7B6D0] text-[#171114] text-xs font-bold px-4 py-1 rounded-full border border-[#171114]">
                    SPECIAL OFFERS 🎟️
                  </span>
                  <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
                    โปรโมชั่นและคูปองส่วนลด
                  </h1>
                  <p className="text-sm text-gray-600">
                    กดเลือกใช้โค้ดส่วนลดเพื่อนำไปคำนวณในตะกร้าสินค้าได้ทันที
                  </p>
                </div>

                {activePromotions.length === 0 ? (
                  <div className="bg-white rounded-3xl border-2 border-[#171114] p-10 text-center">
                    <p className="text-gray-500">ยังไม่มีโปรโมชั่นที่เปิดใช้งานในขณะนี้</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {activePromotions.map((promo) => (
                      <div
                        key={promo.id}
                        className="bg-white rounded-3xl border-2 border-[#171114] kawaii-shadow overflow-hidden flex flex-col justify-between"
                      >
                        <div className="bg-[#171114] text-white p-5 flex items-center justify-between">
                          <div>
                            <span className="text-xs text-[#F7B6D0] font-bold">
                              รหัสคูปองส่วนลด
                            </span>
                            <h3 className="font-display font-extrabold text-2xl text-[#FF873B]">
                              {promo.code}
                            </h3>
                          </div>
                          <div className="bg-[#E52332] px-4 py-2 rounded-2xl border border-white text-center">
                            <span className="font-display font-extrabold text-xl">
                              {promo.discountType === 'percent'
                                ? `ลด ${promo.discountValue}%`
                                : `ลด ฿${promo.discountValue}`}
                            </span>
                          </div>
                        </div>

                        <div className="p-6 space-y-4">
                          <div>
                            <h4 className="font-display font-bold text-lg text-[#171114]">
                              {promo.title}
                            </h4>
                            <p className="text-sm text-gray-600 mt-1">
                              {promo.description}
                            </p>
                          </div>

                          <div className="text-xs text-gray-500 flex items-center justify-between bg-[#FFF0E8] px-3.5 py-2 rounded-xl">
                            <span>ขั้นต่ำ: ฿{promo.minSpend}</span>
                            <span>ใช้ได้ถึง: {promo.endDate}</span>
                          </div>

                          <button
                            onClick={() => {
                              setSelectedPromoCode(promo.code);
                              showToast(`เลือกใช้โค้ด "${promo.code}" แล้ว!`);
                              setCustomerPage('menu');
                            }}
                            className="w-full py-3 rounded-2xl bg-[#E52332] hover:bg-[#c91b29] text-white font-bold text-sm border-2 border-[#171114] transition-colors"
                          >
                            ใช้โค้ดส่วนลดนี้ & เลือกเมนู
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </section>
            )}

            {/* ==================== PAGE 4: LIVE ORDER TRACKING ==================== */}
            {customerPage === 'track' && (
              <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-6">
                <div className="text-center space-y-2">
                  <h1 className="font-display font-extrabold text-3xl sm:text-4xl">
                    ติดตามสถานะออเดอร์แบบเรียลไทม์ 🛵
                  </h1>
                  <p className="text-sm text-gray-600">
                    อัปเดตสถานะสดจากครัวเชฟแพนด้าทันทีที่ร้านค้าเปลี่ยนสถานะ
                  </p>
                </div>

                <div className="max-w-md mx-auto">
                  <input
                    type="text"
                    value={trackSearch}
                    onChange={(e) => setTrackSearch(e.target.value)}
                    placeholder="ค้นหาด้วยรหัสออเดอร์ (เช่น ML-8493) หรือเบอร์โทร..."
                    className="w-full px-4 py-3 rounded-2xl bg-white border-2 border-[#171114] text-sm"
                  />
                </div>

                <div className="space-y-4">
                  {orders
                    .filter(
                      (o) =>
                        !trackSearch.trim() ||
                        o.orderNumber
                          .toLowerCase()
                          .includes(trackSearch.toLowerCase()) ||
                        (o.phone || '').includes(trackSearch)
                    )
                    .slice(0, 8)
                    .map((ord) => {
                      const statusMeta =
                        ORDER_STATUSES.find((s) => s.key === ord.status) ||
                        ORDER_STATUSES[0];
                      return (
                        <div
                          key={ord.id}
                          className="bg-white rounded-3xl border-2 border-[#171114] kawaii-shadow-sm p-5 sm:p-6 space-y-4"
                        >
                          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-100 pb-3">
                            <div>
                              <span className="font-display font-extrabold text-lg text-[#E52332]">
                                {ord.orderNumber}
                              </span>
                              <span className="text-xs text-gray-500 ml-2">
                                • {ord.customerName} ({ord.fulfillment})
                              </span>
                            </div>
                            <span
                              className={`px-3.5 py-1 rounded-full text-xs font-extrabold border ${statusMeta.badgeBg}`}
                            >
                              {ord.status}
                            </span>
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-gray-700">
                            {(ord.items || []).map((it, idx) => (
                              <div
                                key={idx}
                                className="flex justify-between bg-[#FFF0E8] px-3 py-2 rounded-xl"
                              >
                                <span>
                                  {it.name} ({it.spice}) x{it.quantity}
                                </span>
                                <span className="font-bold">
                                  ฿{it.price * it.quantity}
                                </span>
                              </div>
                            ))}
                          </div>

                          <div className="flex items-center justify-between text-sm pt-1">
                            <span className="text-gray-500 text-xs">
                              สั่งเมื่อ:{' '}
                              {new Date(ord.createdAt).toLocaleString('th-TH')}
                            </span>
                            <span className="font-display font-extrabold text-lg text-[#171114]">
                              ยอดรวมสุทธิ ฿{ord.total}
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              </section>
            )}

            {/* ==================== PAGE 5: CONTACT US PAGE ==================== */}
            {customerPage === 'contact' && (
              <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
                  {/* Contact Info Card */}
                  <div className="lg:col-span-6 bg-white rounded-3xl border-2 border-[#171114] kawaii-shadow p-6 sm:p-8 flex flex-col justify-between space-y-6">
                    <div className="space-y-4">
                      <span className="inline-block bg-[#E52332] text-white text-xs font-bold px-3.5 py-1 rounded-full">
                        CONTACT US 📍
                      </span>
                      <h1 className="font-display font-extrabold text-3xl text-[#171114]">
                        ติดต่อร้าน {storeSettings.storeName}
                      </h1>
                      <p className="text-sm text-gray-600">
                        แวะมาลิ้มลองความเผ็ดซ่าหน้าเตาถ่าน หรือทักแชทสั่งจองล่วงหน้าได้เลย!
                      </p>

                      <div className="space-y-3.5 pt-2">
                        <div className="flex items-start gap-3 bg-[#FFF0E8] p-3.5 rounded-2xl border border-[#171114]/15">
                          <MapPin className="w-5 h-5 text-[#E52332] shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-bold text-gray-500">ที่ตั้งร้าน</p>
                            <p className="text-sm font-semibold text-[#171114]">
                              {storeSettings.address}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 bg-[#FFF0E8] p-3.5 rounded-2xl border border-[#171114]/15">
                          <Clock className="w-5 h-5 text-[#FF873B] shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-bold text-gray-500">เวลาเปิด-ปิด</p>
                            <p className="text-sm font-semibold text-[#171114]">
                              {storeSettings.openHours}
                            </p>
                          </div>
                        </div>

                        <div className="flex items-start gap-3 bg-[#FFF0E8] p-3.5 rounded-2xl border border-[#171114]/15">
                          <Phone className="w-5 h-5 text-[#E52332] shrink-0 mt-0.5" />
                          <div>
                            <p className="text-xs font-bold text-gray-500">เบอร์โทรศัพท์</p>
                            <p className="text-sm font-bold text-[#171114]">
                              {storeSettings.phone}
                            </p>
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Social Links */}
                    <div className="space-y-2.5 pt-4 border-t border-gray-100">
                      <p className="text-xs font-bold text-gray-500">ช่องทางโซเชียลมีเดีย</p>
                      <div className="grid grid-cols-3 gap-2.5">
                        <a
                          href={storeSettings.facebook}
                          target="_blank"
                          rel="noreferrer"
                          className="py-2.5 px-3 rounded-xl bg-[#1877F2] text-white font-bold text-xs text-center hover:opacity-90 transition-opacity"
                        >
                          Facebook
                        </a>
                        <a
                          href={storeSettings.instagram}
                          target="_blank"
                          rel="noreferrer"
                          className="py-2.5 px-3 rounded-xl bg-gradient-to-r from-[#F58529] via-[#DD2A7B] to-[#8134AF] text-white font-bold text-xs text-center hover:opacity-90 transition-opacity"
                        >
                          Instagram
                        </a>
                        <div className="py-2.5 px-3 rounded-xl bg-[#06C755] text-white font-bold text-xs text-center">
                          LINE: {storeSettings.lineId}
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Kawaii Illustrated Interactive Map */}
                  <div className="lg:col-span-6 bg-[#171114] rounded-3xl border-2 border-[#171114] kawaii-shadow p-6 text-white flex flex-col justify-between relative overflow-hidden">
                    <div className="flex items-center justify-between mb-4 relative z-10">
                      <div>
                        <h3 className="font-display font-bold text-xl text-[#FFF0E8]">
                          แผนที่ร้านหม่าล่าเชฟแพนด้า
                        </h3>
                        <p className="text-xs text-[#F7B6D0]">
                          สังเกตป้ายไฟสีแดงรูปแพนด้าใส่หมวกเชฟหน้าร้าน!
                        </p>
                      </div>
                      <span className="bg-[#E52332] text-white text-xs font-bold px-3 py-1 rounded-full">
                        เปิดให้บริการ
                      </span>
                    </div>

                    {/* Custom Illustrated Street Map SVG */}
                    <div className="bg-[#FFF0E8] rounded-2xl border-2 border-white overflow-hidden flex-1 min-h-[280px] relative">
                      <svg viewBox="0 0 400 280" className="w-full h-full">
                        <rect width="400" height="280" fill="#FFF0E8" />
                        {/* Parks & Blocks */}
                        <rect x="20" y="20" width="120" height="80" rx="14" fill="#DCFCE7" />
                        <rect x="250" y="170" width="130" height="90" rx="14" fill="#FCE7F3" />
                        {/* Roads */}
                        <path d="M0 130 H400" stroke="#171114" strokeWidth="26" />
                        <path d="M0 130 H400" stroke="#FFF0E8" strokeWidth="2" strokeDasharray="10 8" />
                        <path d="M190 0 V280" stroke="#171114" strokeWidth="22" />
                        <path d="M190 0 V280" stroke="#FFF0E8" strokeWidth="2" strokeDasharray="10 8" />

                        {/* Store Pin */}
                        <g transform="translate(215, 72)">
                          <rect x="-12" y="-12" width="132" height="44" rx="12" fill="#E52332" stroke="#171114" strokeWidth="3" />
                          <text x="54" y="8" textAnchor="middle" fill="#FFFFFF" fontSize="11" fontWeight="bold">
                            🐼 ร้านหม่าล่า (MALA)
                          </text>
                          <text x="54" y="22" textAnchor="middle" fill="#FFF0E8" fontSize="8">
                            ตรงข้ามซอยสตรีทฟู้ด 8
                          </text>
                        </g>
                        <circle cx="205" cy="115" r="9" fill="#FF873B" stroke="#171114" strokeWidth="3" />

                        {/* Landmarks */}
                        <text x="80" y="65" textAnchor="middle" fill="#166534" fontSize="10" fontWeight="bold">
                          🌳 สวนสาธารณะกลางเมือง
                        </text>
                        <text x="315" y="218" textAnchor="middle" fill="#9D174D" fontSize="10" fontWeight="bold">
                          🏮 ตลาดโต้รุ่งเยาวราช
                        </text>
                      </svg>
                    </div>
                  </div>
                </div>
              </section>
            )}
          </main>

          {/* ----------------------------------------------------------------
              CUSTOMER FOOTER
             ---------------------------------------------------------------- */}
          <footer className="bg-[#171114] text-[#FFF0E8] border-t-4 border-[#E52332] mt-12">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
              <div className="flex items-center gap-3">
                <span className="text-2xl">🐼</span>
                <div>
                  <p className="font-display font-bold text-base text-white">
                    {storeSettings.storeName} — {storeSettings.slogan}
                  </p>
                  <p className="text-xs text-[#FFF0E8]/70">
                    {storeSettings.address} • โทร {storeSettings.phone}
                  </p>
                </div>
              </div>
              <p className="text-xs text-[#F7B6D0]">
                © {new Date().getFullYear()} {storeSettings.storeName} Street Food. All rights reserved.
              </p>
            </div>
          </footer>

          {/* ----------------------------------------------------------------
              SHOPPING CART DRAWER
             ---------------------------------------------------------------- */}
          {cartOpen && (
            <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-xs">
              <div className="w-full max-w-md bg-[#FFF0E8] h-full border-l-4 border-[#171114] flex flex-col justify-between shadow-2xl">
                {/* Drawer Header */}
                <div className="bg-[#171114] text-white p-5 flex items-center justify-between border-b-2 border-[#E52332]">
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="w-5 h-5 text-[#FF873B]" />
                    <h2 className="font-display font-bold text-xl">
                      ตะกร้าหม่าล่า ({cartCount} ไม้)
                    </h2>
                  </div>
                  <button
                    onClick={() => setCartOpen(false)}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-[#E52332] transition-colors"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Drawer Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {cart.length === 0 ? (
                    <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
                      <span className="text-5xl">🐼</span>
                      <h3 className="font-display font-bold text-lg">
                        ตะกร้าของคุณยังว่างอยู่เลย
                      </h3>
                      <p className="text-xs text-gray-500">
                        ไปเลือกหม่าล่าเสียบไม้ย่างร้อนๆ กันเถอะ!
                      </p>
                      <button
                        onClick={() => {
                          setCartOpen(false);
                          setCustomerPage('menu');
                        }}
                        className="px-5 py-2.5 rounded-full bg-[#E52332] text-white font-bold text-sm"
                      >
                        เลือกดูเมนูอาหาร
                      </button>
                    </div>
                  ) : (
                    <>
                      {cart.map((item) => (
                        <div
                          key={item.cartKey}
                          className="bg-white rounded-2xl p-3.5 border-2 border-[#171114] flex items-center justify-between gap-3"
                        >
                          <div className="flex-1 min-w-0">
                            <h4 className="font-bold text-sm text-[#171114] truncate">
                              {item.name}
                            </h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[11px] font-bold px-2 py-0.5 rounded-full bg-[#F7B6D0]/60 text-[#171114]">
                                {item.spice}
                              </span>
                              <span className="text-xs font-bold text-[#E52332]">
                                ฿{item.price} / ไม้
                              </span>
                            </div>
                          </div>

                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() => updateCartItemQty(item.cartKey, -1)}
                              className="w-7 h-7 rounded-lg bg-[#FFF0E8] border border-[#171114] flex items-center justify-center"
                            >
                              <Minus className="w-3.5 h-3.5" />
                            </button>
                            <span className="w-6 text-center font-extrabold text-sm">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartItemQty(item.cartKey, 1)}
                              className="w-7 h-7 rounded-lg bg-[#FFF0E8] border border-[#171114] flex items-center justify-center"
                            >
                              <Plus className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => removeCartItem(item.cartKey)}
                              className="p-1.5 text-gray-400 hover:text-[#E52332] ml-1"
                              title="ลบรายการ"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      ))}

                      {/* Promo Code Selector */}
                      <div className="bg-white rounded-2xl p-3.5 border-2 border-[#171114] space-y-2">
                        <label className="block text-xs font-bold text-[#171114]">
                          🎟️ โค้ดส่วนลด / โปรโมชั่น
                        </label>
                        <div className="flex gap-2">
                          <input
                            type="text"
                            value={selectedPromoCode}
                            onChange={(e) => setSelectedPromoCode(e.target.value)}
                            placeholder="กรอกโค้ด เช่น MALA20"
                            className="flex-1 px-3 py-2 rounded-xl border border-gray-300 text-xs uppercase font-bold"
                          />
                        </div>
                        {activePromotions.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 pt-1">
                            {activePromotions.map((p) => (
                              <button
                                key={p.id}
                                type="button"
                                onClick={() => setSelectedPromoCode(p.code)}
                                className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                                  selectedPromoCode.toUpperCase() === p.code
                                    ? 'bg-[#E52332] text-white border-[#171114]'
                                    : 'bg-[#FFF0E8] text-[#171114] border-gray-300'
                                }`}
                              >
                                {p.code} (ขั้นต่ำ ฿{p.minSpend})
                              </button>
                            ))}
                          </div>
                        )}
                        {selectedPromoCode && !appliedPromo && (
                          <p className="text-[11px] text-[#E52332]">
                            * โค้ดไม่ถูกต้องหรือยอดสั่งซื้อยังไม่ถึงขั้นต่ำ
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>

                {/* Drawer Footer Totals */}
                {cart.length > 0 && (
                  <div className="bg-white p-5 border-t-2 border-[#171114] space-y-3">
                    <div className="space-y-1 text-sm">
                      <div className="flex justify-between text-gray-600">
                        <span>ราคารวมอาหาร</span>
                        <span>฿{cartSubtotal.toLocaleString()}</span>
                      </div>
                      {cartDiscount > 0 && (
                        <div className="flex justify-between text-emerald-600 font-bold">
                          <span>ส่วนลด ({appliedPromo?.code})</span>
                          <span>-฿{cartDiscount.toLocaleString()}</span>
                        </div>
                      )}
                      <div className="flex justify-between font-display font-extrabold text-xl text-[#171114] pt-1 border-t border-gray-100">
                        <span>ยอดชำระทั้งหมด</span>
                        <span className="text-[#E52332]">
                          ฿{cartTotal.toLocaleString()}
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => {
                        setCartOpen(false);
                        setCheckoutOpen(true);
                      }}
                      className="w-full py-3.5 rounded-2xl bg-[#E52332] hover:bg-[#c91b29] text-white font-display font-bold text-base border-2 border-[#171114] kawaii-shadow-sm transition-transform active:scale-98"
                    >
                      ดำเนินการชำระเงิน →
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------
              CHECKOUT MODAL
             ---------------------------------------------------------------- */}
          {checkoutOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 backdrop-blur-xs p-4 overflow-y-auto">
              <div className="bg-[#FFF0E8] w-full max-w-2xl rounded-3xl border-4 border-[#171114] shadow-2xl overflow-hidden my-8">
                <div className="bg-[#171114] text-white px-6 py-4 flex items-center justify-between border-b-2 border-[#E52332]">
                  <h2 className="font-display font-bold text-xl flex items-center gap-2">
                    <span>🔥 ยืนยันคำสั่งซื้อ & ชำระเงิน</span>
                  </h2>
                  <button
                    onClick={() => setCheckoutOpen(false)}
                    className="p-1.5 rounded-xl bg-white/10 hover:bg-[#E52332]"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <form onSubmit={handleConfirmOrder} className="p-6 space-y-5 max-h-[82vh] overflow-y-auto">
                  {/* Customer Info */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-bold mb-1">
                        ชื่อผู้สั่งอาหาร *
                      </label>
                      <input
                        type="text"
                        value={checkoutForm.customerName}
                        onChange={(e) =>
                          setCheckoutForm({ ...checkoutForm, customerName: e.target.value })
                        }
                        placeholder="เช่น น้องแพนด้า"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      />
                      {checkoutErrors.customerName && (
                        <p className="text-xs text-[#E52332] mt-1">
                          {checkoutErrors.customerName}
                        </p>
                      )}
                    </div>

                    <div>
                      <label className="block text-xs font-bold mb-1">
                        เบอร์โทรศัพท์ติดต่อ *
                      </label>
                      <input
                        type="tel"
                        value={checkoutForm.phone}
                        onChange={(e) =>
                          setCheckoutForm({ ...checkoutForm, phone: e.target.value })
                        }
                        placeholder="08X-XXX-XXXX"
                        className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      />
                      {checkoutErrors.phone && (
                        <p className="text-xs text-[#E52332] mt-1">
                          {checkoutErrors.phone}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Fulfillment Method */}
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      เลือกรับสินค้า
                    </label>
                    <div className="grid grid-cols-2 gap-3">
                      {['รับเองที่หน้าร้าน', 'บริการจัดส่ง'].map((method) => (
                        <button
                          key={method}
                          type="button"
                          onClick={() =>
                            setCheckoutForm({ ...checkoutForm, fulfillment: method })
                          }
                          className={`py-2.5 px-3 rounded-xl font-bold text-xs sm:text-sm border-2 border-[#171114] flex items-center justify-center gap-2 ${
                            checkoutForm.fulfillment === method
                              ? 'bg-[#171114] text-white'
                              : 'bg-white text-[#171114]'
                          }`}
                        >
                          {method === 'รับเองที่หน้าร้าน' ? (
                            <Store className="w-4 h-4 text-[#FF873B]" />
                          ) : (
                            <Truck className="w-4 h-4 text-[#F7B6D0]" />
                          )}
                          <span>{method}</span>
                        </button>
                      ))}
                    </div>

                    {checkoutForm.fulfillment === 'บริการจัดส่ง' && (
                      <div className="mt-3">
                        <input
                          type="text"
                          value={checkoutForm.deliveryAddress}
                          onChange={(e) =>
                            setCheckoutForm({
                              ...checkoutForm,
                              deliveryAddress: e.target.value,
                            })
                          }
                          placeholder="กรอกที่อยู่จัดส่ง / จุดสังเกต..."
                          className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#171114] text-sm"
                        />
                        {checkoutErrors.deliveryAddress && (
                          <p className="text-xs text-[#E52332] mt-1">
                            {checkoutErrors.deliveryAddress}
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Payment Method */}
                  <div>
                    <label className="block text-xs font-bold mb-1.5">
                      เลือกวิธีชำระเงิน
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                      {[
                        { label: 'สแกน QR PromptPay', icon: QrCode },
                        { label: 'ชำระเงินสดหน้าร้าน', icon: Banknote },
                        { label: 'โอนผ่านธนาคาร', icon: Building2 },
                      ].map(({ label, icon: Icon }) => (
                        <button
                          key={label}
                          type="button"
                          onClick={() =>
                            setCheckoutForm({ ...checkoutForm, paymentMethod: label })
                          }
                          className={`py-2.5 px-3 rounded-xl font-bold text-xs border-2 border-[#171114] flex items-center justify-center gap-1.5 ${
                            checkoutForm.paymentMethod === label
                              ? 'bg-[#E52332] text-white'
                              : 'bg-white text-[#171114]'
                          }`}
                        >
                          <Icon className="w-4 h-4" />
                          <span>{label}</span>
                        </button>
                      ))}
                    </div>

                    {checkoutForm.paymentMethod === 'สแกน QR PromptPay' && (
                      <div className="mt-4">
                        <PromptPayQR amount={cartTotal} />
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      หมายเหตุถึงเชฟแพนด้า (ถ้ามี)
                    </label>
                    <input
                      type="text"
                      value={checkoutForm.notes}
                      onChange={(e) =>
                        setCheckoutForm({ ...checkoutForm, notes: e.target.value })
                      }
                      placeholder="เช่น แยกซอส, ย่างเกรียมๆ..."
                      className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                    />
                  </div>

                  {/* Order Summary Box */}
                  <div className="bg-white rounded-2xl p-4 border-2 border-[#171114] space-y-2">
                    <h4 className="font-bold text-xs text-gray-500 uppercase">
                      สรุปรายการอาหาร ({cartCount} ไม้)
                    </h4>
                    <div className="max-h-32 overflow-y-auto space-y-1 text-xs">
                      {cart.map((it) => (
                        <div key={it.cartKey} className="flex justify-between">
                          <span>
                            {it.name} ({it.spice}) x{it.quantity}
                          </span>
                          <span className="font-bold">฿{it.price * it.quantity}</span>
                        </div>
                      ))}
                    </div>
                    <div className="border-t border-gray-200 pt-2 flex justify-between items-center">
                      <span className="font-bold text-sm">ยอดชำระสุทธิ</span>
                      <span className="font-display font-extrabold text-2xl text-[#E52332]">
                        ฿{cartTotal.toLocaleString()}
                      </span>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={submittingOrder}
                    className="w-full py-4 rounded-2xl bg-[#E52332] hover:bg-[#c91b29] text-white font-display font-extrabold text-lg border-2 border-[#171114] kawaii-shadow-sm flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {submittingOrder ? (
                      <>
                        <RefreshCw className="w-5 h-5 animate-spin" />
                        <span>กำลังส่งออเดอร์เข้าครัว...</span>
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-5 h-5" />
                        <span>ยืนยันคำสั่งซื้อ (฿{cartTotal.toLocaleString()})</span>
                      </>
                    )}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* ----------------------------------------------------------------
              ORDER RECEIPT & LIVE STATUS MODAL
             ---------------------------------------------------------------- */}
          {completedReceipt && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4">
              <div className="bg-white w-full max-w-md rounded-3xl border-4 border-[#171114] p-6 text-center space-y-4 shadow-2xl">
                <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 mx-auto flex items-center justify-center border-2 border-[#171114]">
                  <CheckCircle2 className="w-9 h-9" />
                </div>
                <div>
                  <span className="text-xs font-bold px-3 py-1 rounded-full bg-[#F7B6D0] text-[#171114]">
                    สั่งซื้อสำเร็จแล้ว!
                  </span>
                  <h3 className="font-display font-extrabold text-2xl mt-2">
                    รหัสออเดอร์: {completedReceipt.orderNumber}
                  </h3>
                  <p className="text-xs text-gray-500 mt-1">
                    เชฟแพนด้าได้รับรายการแล้ว กำลังเตรียมย่างร้อนๆ ให้คุณ
                  </p>
                </div>

                <div className="bg-[#FFF0E8] rounded-2xl p-4 text-left text-xs space-y-1.5 border border-[#171114]/20">
                  <div className="flex justify-between">
                    <span className="text-gray-500">ผู้สั่ง:</span>
                    <span className="font-bold">{completedReceipt.customerName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">วิธีรับสินค้า:</span>
                    <span className="font-bold">{completedReceipt.fulfillment}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">ชำระเงิน:</span>
                    <span className="font-bold">{completedReceipt.paymentMethod}</span>
                  </div>
                  <div className="flex justify-between text-sm font-extrabold text-[#E52332] pt-1 border-t border-gray-200">
                    <span>ยอดรวมสุทธิ:</span>
                    <span>฿{completedReceipt.total.toLocaleString()}</span>
                  </div>
                </div>

                <div className="flex gap-2.5">
                  <button
                    onClick={() => {
                      setTrackSearch(completedReceipt.orderNumber);
                      setCompletedReceipt(null);
                      setCustomerPage('track');
                    }}
                    className="flex-1 py-3 rounded-xl bg-[#171114] text-white font-bold text-sm"
                  >
                    ติดตามสถานะออเดอร์
                  </button>
                  <button
                    onClick={() => setCompletedReceipt(null)}
                    className="px-4 py-3 rounded-xl bg-[#FFF0E8] border-2 border-[#171114] font-bold text-sm"
                  >
                    ปิด
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      ) : (
        /* ====================================================================
            ADMIN DASHBOARD SYSTEM (PROTECTED BY AUTHENTICATION)
           ==================================================================== */
        <div className="min-h-screen bg-[#FFF0E8] flex flex-col">
          {!isAdmin ? (
            /* ---------------- ADMIN LOGIN SCREEN ---------------- */
            <div className="flex-1 flex items-center justify-center p-4 bg-[#171114]">
              <div className="w-full max-w-md bg-[#FFF0E8] rounded-3xl border-4 border-[#E52332] p-6 sm:p-8 shadow-2xl space-y-6">
                <div className="text-center space-y-2">
                  <div className="w-20 h-20 mx-auto bg-white rounded-3xl border-2 border-[#171114] flex items-center justify-center overflow-hidden">
                    <ChefPandaMascot className="w-20 h-20" />
                  </div>
                  <h1 className="font-display font-extrabold text-2xl text-[#171114]">
                    ระบบหลังบ้านเจ้าของร้าน
                  </h1>
                  <p className="text-xs text-gray-600">
                    กรุณาเข้าสู่ระบบผู้ดูแลร้าน {storeSettings.storeName}
                  </p>
                </div>

                {adminAuthError && (
                  <div className="bg-red-100 border border-red-400 text-red-800 text-xs px-3.5 py-2.5 rounded-xl">
                    {adminAuthError}
                  </div>
                )}

                <form onSubmit={handleAdminEmailLogin} className="space-y-4">
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      อีเมลผู้ดูแลระบบ
                    </label>
                    <input
                      type="email"
                      value={adminLoginForm.email}
                      onChange={(e) =>
                        setAdminLoginForm({ ...adminLoginForm, email: e.target.value })
                      }
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold mb-1">
                      รหัสผ่าน (6 ตัวอักษรขึ้นไป)
                    </label>
                    <input
                      type="password"
                      value={adminLoginForm.password}
                      onChange={(e) =>
                        setAdminLoginForm({ ...adminLoginForm, password: e.target.value })
                      }
                      placeholder="••••••"
                      className="w-full px-3.5 py-2.5 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      required
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={adminAuthLoading}
                    className="w-full py-3 rounded-xl bg-[#171114] hover:bg-[#E52332] text-white font-bold text-sm transition-colors flex items-center justify-center gap-2"
                  >
                    <LogIn className="w-4 h-4" />
                    <span>เข้าสู่ระบบหลังบ้าน</span>
                  </button>
                </form>

                <div className="relative flex py-1 items-center">
                  <div className="flex-grow border-t border-gray-300" />
                  <span className="shrink mx-3 text-xs text-gray-400">หรือ</span>
                  <div className="flex-grow border-t border-gray-300" />
                </div>

                <button
                  type="button"
                  onClick={handleQuickDemoAdminLogin}
                  disabled={adminAuthLoading}
                  className="w-full py-3 rounded-xl bg-[#E52332] hover:bg-[#c91b29] text-white font-extrabold text-sm border-2 border-[#171114] kawaii-shadow-sm flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>เข้าสู่ระบบด่วน (โหมดทดสอบเจ้าของร้าน)</span>
                </button>

                <button
                  type="button"
                  onClick={() => setViewMode('customer')}
                  className="w-full text-center text-xs font-bold text-gray-600 hover:text-[#171114]"
                >
                  ← กลับไปหน้าร้านค้าสำหรับลูกค้า
                </button>
              </div>
            </div>
          ) : (
            /* ---------------- AUTHENTICATED ADMIN WORKSPACE ---------------- */
            <div className="flex-1 flex flex-col lg:flex-row">
              {/* Mobile Admin Top Bar */}
              <div className="lg:hidden bg-[#171114] text-white px-4 py-3 flex items-center justify-between border-b-2 border-[#E52332]">
                <div className="flex items-center gap-2">
                  <span className="text-xl">🐼</span>
                  <span className="font-display font-bold">MALA Admin</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setViewMode('customer')}
                    className="text-xs bg-white/10 px-3 py-1.5 rounded-full"
                  >
                    ดูหน้าร้าน
                  </button>
                  <button
                    onClick={() => setAdminSidebarOpen(!adminSidebarOpen)}
                    className="p-2 rounded-lg bg-[#E52332]"
                  >
                    <MenuIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Admin Sidebar (7 Modules) */}
              <aside
                className={`${
                  adminSidebarOpen ? 'block' : 'hidden'
                } lg:flex lg:w-68 bg-[#171114] text-[#FFF0E8] flex-col justify-between border-r-4 border-[#E52332] shrink-0`}
              >
                <div className="p-5 space-y-6">
                  {/* Brand Header */}
                  <div className="flex items-center gap-3 pb-4 border-b border-white/10">
                    <div className="w-11 h-11 rounded-2xl bg-[#E52332] flex items-center justify-center overflow-hidden border border-white">
                      <ChefPandaMascot className="w-12 h-12 mt-1" />
                    </div>
                    <div>
                      <h2 className="font-display font-extrabold text-base text-white">
                        {storeSettings.storeName}
                      </h2>
                      <span className="text-[11px] text-[#F7B6D0] font-semibold">
                        Admin Control Center
                      </span>
                    </div>
                  </div>

                  {/* 7 Navigation Tabs */}
                  <nav className="space-y-1.5">
                    {[
                      { id: 'dashboard', label: 'Dashboard ภาพรวม', icon: LayoutDashboard },
                      { id: 'products', label: 'จัดการสินค้า (เมนู)', icon: UtensilsCrossed },
                      {
                        id: 'orders',
                        label: 'จัดการคำสั่งซื้อ',
                        icon: ClipboardList,
                        badge: orders.filter((o) => o.status === 'รอรับออเดอร์').length,
                      },
                      { id: 'promotions', label: 'จัดการโปรโมชั่น', icon: TicketPercent },
                      {
                        id: 'inventory',
                        label: 'จัดการสต็อกวัตถุดิบ',
                        icon: Boxes,
                        alert: lowStockItems.length > 0,
                      },
                      { id: 'reports', label: 'รายงานยอดขาย', icon: BarChart3 },
                      { id: 'settings', label: 'จัดการข้อมูลร้าน', icon: Settings },
                    ].map((tab) => {
                      const Icon = tab.icon;
                      return (
                        <button
                          key={tab.id}
                          onClick={() => {
                            setAdminTab(tab.id);
                            setAdminSidebarOpen(false);
                          }}
                          className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-semibold transition-all ${
                            adminTab === tab.id
                              ? 'bg-[#E52332] text-white shadow-md'
                              : 'text-[#FFF0E8]/75 hover:bg-white/10 hover:text-white'
                          }`}
                        >
                          <div className="flex items-center gap-2.5">
                            <Icon className="w-4 h-4" />
                            <span>{tab.label}</span>
                          </div>
                          {tab.badge > 0 && (
                            <span className="bg-[#FF873B] text-[#171114] text-xs font-extrabold px-2 py-0.5 rounded-full">
                              {tab.badge}
                            </span>
                          )}
                          {tab.alert && (
                            <span className="w-2.5 h-2.5 rounded-full bg-red-400 animate-ping" />
                          )}
                        </button>
                      );
                    })}
                  </nav>
                </div>

                {/* Bottom Actions */}
                <div className="p-5 border-t border-white/10 space-y-2">
                  <button
                    onClick={() => setViewMode('customer')}
                    className="w-full py-2.5 px-3 rounded-xl bg-white/10 hover:bg-[#F7B6D0] hover:text-[#171114] text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <Store className="w-4 h-4" />
                    <span>สลับไปหน้าร้านลูกค้า</span>
                  </button>
                  <button
                    onClick={handleAdminLogout}
                    className="w-full py-2.5 px-3 rounded-xl bg-red-950/60 hover:bg-[#E52332] text-red-200 hover:text-white text-xs font-bold flex items-center justify-center gap-2 transition-colors"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>ออกจากระบบ</span>
                  </button>
                </div>
              </aside>

              {/* Main Admin Content Area */}
              <main className="flex-1 p-4 sm:p-8 overflow-y-auto space-y-6">
                {/* Low Stock Global Warning Banner */}
                {lowStockItems.length > 0 && (
                  <div className="bg-red-100 border-2 border-[#E52332] text-[#171114] px-4 py-3 rounded-2xl flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <AlertTriangle className="w-5 h-5 text-[#E52332] shrink-0" />
                      <p className="text-xs sm:text-sm font-bold">
                        แจ้งเตือนสต็อกใกล้หมด ({lowStockItems.length} รายการ):{' '}
                        <span className="text-[#E52332]">
                          {lowStockItems.map((i) => `${i.name} (${i.quantity} ${i.unit})`).join(', ')}
                        </span>
                      </p>
                    </div>
                    <button
                      onClick={() => setAdminTab('inventory')}
                      className="text-xs font-extrabold bg-[#E52332] text-white px-3 py-1.5 rounded-xl"
                    >
                      เติมสต็อกเลย
                    </button>
                  </div>
                )}

                {/* ==================== ADMIN TAB 1: DASHBOARD ==================== */}
                {adminTab === 'dashboard' && (
                  <div className="space-y-6">
                    <div>
                      <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                        ภาพรวมร้านหม่าล่า (Dashboard)
                      </h1>
                      <p className="text-xs text-gray-600">
                        ข้อมูลอัปเดตแบบเรียลไทม์จากหน้าร้านออนไลน์
                      </p>
                    </div>

                    {/* 4 KPI Summary Cards */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
                      <div className="bg-white rounded-2xl p-5 border-2 border-[#171114] kawaii-shadow-sm">
                        <p className="text-xs font-bold text-gray-500">ยอดขายวันนี้</p>
                        <p className="font-display font-extrabold text-3xl text-[#E52332] mt-1">
                          ฿{dashboardMetrics.todaySales.toLocaleString()}
                        </p>
                        <span className="text-[11px] text-emerald-600 font-semibold">
                          • อัปเดตสดจากออเดอร์วันนี้
                        </span>
                      </div>

                      <div className="bg-white rounded-2xl p-5 border-2 border-[#171114] kawaii-shadow-sm">
                        <p className="text-xs font-bold text-gray-500">ยอดขายรายเดือน</p>
                        <p className="font-display font-extrabold text-3xl text-[#171114] mt-1">
                          ฿{dashboardMetrics.monthlySales.toLocaleString()}
                        </p>
                        <span className="text-[11px] text-[#FF873B] font-semibold">
                          • ประจำเดือนปัจจุบัน
                        </span>
                      </div>

                      <div className="bg-white rounded-2xl p-5 border-2 border-[#171114] kawaii-shadow-sm">
                        <p className="text-xs font-bold text-gray-500">คำสั่งซื้อทั้งหมด</p>
                        <p className="font-display font-extrabold text-3xl text-[#171114] mt-1">
                          {dashboardMetrics.totalOrders} ออเดอร์
                        </p>
                        <span className="text-[11px] text-gray-500">
                          • รอรับออเดอร์{' '}
                          {orders.filter((o) => o.status === 'รอรับออเดอร์').length} รายการ
                        </span>
                      </div>

                      <div className="bg-white rounded-2xl p-5 border-2 border-[#171114] kawaii-shadow-sm">
                        <p className="text-xs font-bold text-gray-500">จำนวนสินค้าในระบบ</p>
                        <p className="font-display font-extrabold text-3xl text-[#171114] mt-1">
                          {dashboardMetrics.totalProducts} เมนู
                        </p>
                        <span className="text-[11px] text-gray-500">
                          • เปิดขาย{' '}
                          {products.filter((p) => p.isAvailable).length} เมนู
                        </span>
                      </div>
                    </div>

                    {/* Sales Chart & Top Best Sellers */}
                    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                      {/* 7-Day Bar Chart */}
                      <div className="lg:col-span-7 bg-white rounded-3xl p-6 border-2 border-[#171114] kawaii-shadow-sm flex flex-col justify-between">
                        <div className="flex items-center justify-between mb-4">
                          <h3 className="font-display font-bold text-lg">
                            กราฟแสดงยอดขายย้อนหลัง 7 วัน
                          </h3>
                          <span className="text-xs font-bold text-[#E52332]">
                            หน่วย: บาท (฿)
                          </span>
                        </div>

                        <div className="h-52 flex items-end justify-between gap-2 pt-6 px-2 border-b-2 border-[#171114]">
                          {(() => {
                            const maxVal = Math.max(
                              100,
                              ...dashboardMetrics.last7Days.map((d) => d.total)
                            );
                            return dashboardMetrics.last7Days.map((day) => {
                              const pct = Math.max(8, Math.round((day.total / maxVal) * 100));
                              return (
                                <div
                                  key={day.date}
                                  className="flex-1 flex flex-col items-center gap-1.5 h-full justify-end group"
                                >
                                  <span className="text-[10px] font-bold text-[#171114] opacity-80 group-hover:opacity-100">
                                    ฿{day.total}
                                  </span>
                                  <div
                                    style={{ height: `${pct}%` }}
                                    className="w-full max-w-[42px] rounded-t-xl bg-gradient-to-t from-[#E52332] to-[#FF873B] border-2 border-[#171114] transition-all group-hover:brightness-110"
                                  />
                                </div>
                              );
                            });
                          })()}
                        </div>
                        <div className="flex justify-between gap-2 px-2 pt-2">
                          {dashboardMetrics.last7Days.map((day) => (
                            <span
                              key={day.date}
                              className="flex-1 text-center text-[10px] font-bold text-gray-500"
                            >
                              {day.label}
                            </span>
                          ))}
                        </div>
                      </div>

                      {/* Top Selling Menu List */}
                      <div className="lg:col-span-5 bg-white rounded-3xl p-6 border-2 border-[#171114] kawaii-shadow-sm space-y-4">
                        <h3 className="font-display font-bold text-lg">
                          🏆 เมนูขายดี (Top Sellers)
                        </h3>
                        {dashboardMetrics.topItems.length === 0 ? (
                          <p className="text-xs text-gray-500">ยังไม่มีข้อมูลยอดขาย</p>
                        ) : (
                          <div className="space-y-3">
                            {dashboardMetrics.topItems.slice(0, 5).map((item, idx) => (
                              <div
                                key={item.name}
                                className="flex items-center justify-between bg-[#FFF0E8] px-3.5 py-2.5 rounded-2xl border border-[#171114]/15"
                              >
                                <div className="flex items-center gap-2.5 min-w-0">
                                  <span className="w-6 h-6 rounded-full bg-[#171114] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                                    {idx + 1}
                                  </span>
                                  <span className="text-xs font-bold truncate">
                                    {item.name}
                                  </span>
                                </div>
                                <div className="text-right shrink-0 ml-2">
                                  <p className="text-xs font-extrabold text-[#E52332]">
                                    {item.qty} ไม้
                                  </p>
                                  <p className="text-[10px] text-gray-500">
                                    ฿{item.revenue.toLocaleString()}
                                  </p>
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Recent Orders Table */}
                    <div className="bg-white rounded-3xl p-6 border-2 border-[#171114] kawaii-shadow-sm space-y-4">
                      <div className="flex items-center justify-between">
                        <h3 className="font-display font-bold text-lg">
                          รายการคำสั่งซื้อล่าสุด
                        </h3>
                        <button
                          onClick={() => setAdminTab('orders')}
                          className="text-xs font-bold text-[#E52332] hover:underline"
                        >
                          จัดการคำสั่งซื้อทั้งหมด →
                        </button>
                      </div>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs">
                          <thead>
                            <tr className="border-b-2 border-[#171114] text-gray-500">
                              <th className="py-2.5 px-2">รหัสออเดอร์</th>
                              <th className="py-2.5 px-2">ลูกค้า</th>
                              <th className="py-2.5 px-2">จำนวน</th>
                              <th className="py-2.5 px-2">ยอดรวม</th>
                              <th className="py-2.5 px-2">สถานะ</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {orders.slice(0, 5).map((ord) => (
                              <tr key={ord.id}>
                                <td className="py-3 px-2 font-extrabold text-[#E52332]">
                                  {ord.orderNumber}
                                </td>
                                <td className="py-3 px-2 font-semibold">
                                  {ord.customerName}
                                </td>
                                <td className="py-3 px-2">
                                  {(ord.items || []).reduce((s, i) => s + i.quantity, 0)} ไม้
                                </td>
                                <td className="py-3 px-2 font-bold">฿{ord.total}</td>
                                <td className="py-3 px-2">
                                  <span className="px-2.5 py-1 rounded-full bg-[#FFF0E8] font-bold">
                                    {ord.status}
                                  </span>
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ==================== ADMIN TAB 2: PRODUCT MANAGEMENT ==================== */}
                {adminTab === 'products' && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                          จัดการสินค้า (Product Management)
                        </h1>
                        <p className="text-xs text-gray-600">
                          เพิ่ม ลบ แก้ไข และเปิด/ปิดการขายเมนู (ซิงค์หน้าร้านลูกค้าทันที)
                        </p>
                      </div>
                      <button
                        onClick={openNewProductModal}
                        className="bg-[#E52332] hover:bg-[#c91b29] text-white font-bold text-sm px-5 py-3 rounded-2xl border-2 border-[#171114] kawaii-shadow-sm flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>เพิ่มเมนูใหม่</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
                      {products.map((prod) => (
                        <div
                          key={prod.id}
                          className="bg-white rounded-3xl border-2 border-[#171114] overflow-hidden flex flex-col justify-between"
                        >
                          <div>
                            <div className="relative">
                              <ProductVisual product={prod} className="w-full h-40" />
                              <span className="absolute top-2.5 left-2.5 bg-[#171114] text-white text-[11px] font-bold px-2.5 py-1 rounded-full">
                                {prod.category}
                              </span>
                              <span className="absolute top-2.5 right-2.5 bg-[#E52332] text-white font-extrabold text-sm px-3 py-1 rounded-full border border-white">
                                ฿{prod.price}
                              </span>
                            </div>

                            <div className="p-4 space-y-1.5">
                              <div className="flex items-center justify-between gap-2">
                                <h3 className="font-display font-bold text-base">
                                  {prod.name}
                                </h3>
                                {prod.isBestSeller && (
                                  <span className="text-[10px] font-bold bg-[#F7B6D0] px-2 py-0.5 rounded-full">
                                    ขายดี
                                  </span>
                                )}
                              </div>
                              <p className="text-xs text-gray-500 line-clamp-2">
                                {prod.description}
                              </p>
                            </div>
                          </div>

                          <div className="px-4 py-3 bg-[#FFF0E8] border-t border-gray-200 flex items-center justify-between gap-2">
                            {/* Availability Switch */}
                            <button
                              onClick={() => handleToggleProductAvailability(prod)}
                              className={`text-xs font-extrabold px-3 py-1.5 rounded-full border border-[#171114] ${
                                prod.isAvailable
                                  ? 'bg-emerald-500 text-white'
                                  : 'bg-gray-300 text-gray-700'
                              }`}
                            >
                              {prod.isAvailable ? '● เปิดขายอยู่' : '○ ปิดการขาย'}
                            </button>

                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => openEditProductModal(prod)}
                                className="p-2 rounded-xl bg-white border border-[#171114] hover:bg-[#F7B6D0]"
                                title="แก้ไขเมนู"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod)}
                                className="p-2 rounded-xl bg-white border border-[#171114] hover:bg-[#E52332] hover:text-white"
                                title="ลบเมนู"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ==================== ADMIN TAB 3: ORDER MANAGEMENT ==================== */}
                {adminTab === 'orders' && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                          จัดการคำสั่งซื้อ (Order Management)
                        </h1>
                        <p className="text-xs text-gray-600">
                          ตรวจสอบรายละเอียดไม้เสียบ ระดับความเผ็ด และอัปเดตสถานะออเดอร์
                        </p>
                      </div>

                      {/* Status Filter Pills */}
                      <div className="flex flex-wrap gap-1.5">
                        {['ทั้งหมด', ...ORDER_STATUSES.map((s) => s.key)].map((st) => (
                          <button
                            key={st}
                            onClick={() => setOrderStatusFilter(st)}
                            className={`px-3 py-1.5 rounded-full text-xs font-bold border border-[#171114] ${
                              orderStatusFilter === st
                                ? 'bg-[#171114] text-white'
                                : 'bg-white text-[#171114]'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-4">
                      {orders
                        .filter(
                          (o) =>
                            orderStatusFilter === 'ทั้งหมด' ||
                            o.status === orderStatusFilter
                        )
                        .map((ord) => {
                          const meta =
                            ORDER_STATUSES.find((s) => s.key === ord.status) ||
                            ORDER_STATUSES[0];
                          return (
                            <div
                              key={ord.id}
                              className="bg-white rounded-3xl border-2 border-[#171114] p-5 space-y-4"
                            >
                              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 pb-3">
                                <div className="space-y-0.5">
                                  <div className="flex items-center gap-2">
                                    <span className="font-display font-extrabold text-lg text-[#E52332]">
                                      {ord.orderNumber}
                                    </span>
                                    <span
                                      className={`text-xs font-extrabold px-3 py-0.5 rounded-full border ${meta.badgeBg}`}
                                    >
                                      {ord.status}
                                    </span>
                                  </div>
                                  <p className="text-xs text-gray-600">
                                    ลูกค้า: <strong>{ord.customerName}</strong> ({ord.phone}) •{' '}
                                    {ord.fulfillment} • {ord.paymentMethod}
                                  </p>
                                </div>

                                <div className="flex items-center gap-2">
                                  <button
                                    onClick={() => setInspectingOrder(ord)}
                                    className="px-3.5 py-2 rounded-xl bg-[#FFF0E8] border border-[#171114] text-xs font-bold flex items-center gap-1.5 hover:bg-[#F7B6D0]"
                                  >
                                    <Eye className="w-4 h-4" />
                                    <span>รายละเอียด</span>
                                  </button>
                                  <span className="font-display font-extrabold text-xl text-[#171114] ml-2">
                                    ฿{ord.total}
                                  </span>
                                </div>
                              </div>

                              {/* Quick Status Action Buttons */}
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-xs font-bold text-gray-500 mr-1">
                                  เปลี่ยนสถานะ:
                                </span>
                                {ORDER_STATUSES.map((st) => (
                                  <button
                                    key={st.key}
                                    onClick={() => handleUpdateOrderStatus(ord.id, st.key)}
                                    className={`text-xs font-bold px-3 py-1.5 rounded-xl border transition-all ${
                                      ord.status === st.key
                                        ? 'bg-[#E52332] text-white border-[#171114]'
                                        : 'bg-gray-50 text-gray-700 border-gray-300 hover:border-[#171114]'
                                    }`}
                                  >
                                    {st.key}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                )}

                {/* ==================== ADMIN TAB 4: PROMOTION MANAGEMENT ==================== */}
                {adminTab === 'promotions' && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                          จัดการโปรโมชั่น (Promotions)
                        </h1>
                        <p className="text-xs text-gray-600">
                          สร้างโค้ดส่วนลด กำหนดยอดขั้นต่ำ และวันหมดอายุ
                        </p>
                      </div>
                      <button
                        onClick={openNewPromoModal}
                        className="bg-[#E52332] text-white font-bold text-sm px-5 py-3 rounded-2xl border-2 border-[#171114] kawaii-shadow-sm flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>เพิ่มโปรโมชั่น</span>
                      </button>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {promotions.map((p) => (
                        <div
                          key={p.id}
                          className="bg-white rounded-3xl border-2 border-[#171114] p-5 flex flex-col justify-between space-y-4"
                        >
                          <div className="flex items-start justify-between gap-3">
                            <div>
                              <span className="inline-block bg-[#171114] text-[#FF873B] text-xs font-extrabold px-3 py-1 rounded-full">
                                {p.code}
                              </span>
                              <h3 className="font-display font-bold text-lg mt-2">
                                {p.title}
                              </h3>
                              <p className="text-xs text-gray-600 mt-1">{p.description}</p>
                            </div>
                            <span className="bg-[#F7B6D0] text-[#171114] font-display font-extrabold text-base px-3.5 py-1.5 rounded-2xl border border-[#171114] shrink-0">
                              {p.discountType === 'percent'
                                ? `-${p.discountValue}%`
                                : `-฿${p.discountValue}`}
                            </span>
                          </div>

                          <div className="flex items-center justify-between pt-3 border-t border-gray-100 text-xs">
                            <span className="text-gray-500">
                              ขั้นต่ำ ฿{p.minSpend} • {p.startDate} ถึง {p.endDate}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => openEditPromoModal(p)}
                                className="p-2 rounded-xl bg-[#FFF0E8] border border-[#171114]"
                              >
                                <Edit3 className="w-4 h-4" />
                              </button>
                              <button
                                onClick={() => handleDeletePromo(p.id)}
                                className="p-2 rounded-xl bg-[#FFF0E8] border border-[#171114] hover:bg-[#E52332] hover:text-white"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* ==================== ADMIN TAB 5: INVENTORY MANAGEMENT ==================== */}
                {adminTab === 'inventory' && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                          จัดการสต็อกวัตถุดิบ (Inventory)
                        </h1>
                        <p className="text-xs text-gray-600">
                          ตรวจเช็กวัตถุดิบคงเหลือและแจ้งเตือนอัตโนมัติเมื่อใกล้หมด
                        </p>
                      </div>
                      <button
                        onClick={() => setInvModalOpen(true)}
                        className="bg-[#171114] text-white font-bold text-sm px-5 py-3 rounded-2xl flex items-center gap-2"
                      >
                        <Plus className="w-4 h-4" />
                        <span>เพิ่มรายการวัตถุดิบ</span>
                      </button>
                    </div>

                    <div className="bg-white rounded-3xl border-2 border-[#171114] overflow-hidden">
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                          <thead className="bg-[#171114] text-white text-xs">
                            <tr>
                              <th className="py-3.5 px-4">ชื่อวัตถุดิบ</th>
                              <th className="py-3.5 px-4">คงเหลือ</th>
                              <th className="py-3.5 px-4">จุดแจ้งเตือนขั้นต่ำ</th>
                              <th className="py-3.5 px-4">สถานะสต็อก</th>
                              <th className="py-3.5 px-4 text-right">ปรับจำนวน</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {inventory.map((item) => {
                              const isLow =
                                Number(item.quantity) <= Number(item.minThreshold);
                              return (
                                <tr
                                  key={item.id}
                                  className={isLow ? 'bg-red-50/80' : ''}
                                >
                                  <td className="py-3.5 px-4 font-bold">{item.name}</td>
                                  <td className="py-3.5 px-4 font-display font-extrabold text-base">
                                    {item.quantity} {item.unit}
                                  </td>
                                  <td className="py-3.5 px-4 text-xs text-gray-500">
                                    {item.minThreshold} {item.unit}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    {isLow ? (
                                      <span className="inline-flex items-center gap-1 bg-[#E52332] text-white text-xs font-bold px-3 py-1 rounded-full">
                                        <AlertTriangle className="w-3.5 h-3.5" />
                                        วัตถุดิบใกล้หมด!
                                      </span>
                                    ) : (
                                      <span className="inline-flex items-center gap-1 bg-emerald-100 text-emerald-800 text-xs font-bold px-3 py-1 rounded-full">
                                        ปกติ
                                      </span>
                                    )}
                                  </td>
                                  <td className="py-3.5 px-4">
                                    <div className="flex items-center justify-end gap-1.5">
                                      <button
                                        onClick={() => handleAdjustInventory(item, -1)}
                                        className="w-8 h-8 rounded-xl bg-[#FFF0E8] border border-[#171114] flex items-center justify-center font-bold"
                                      >
                                        <Minus className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => handleAdjustInventory(item, 1)}
                                        className="w-8 h-8 rounded-xl bg-[#FFF0E8] border border-[#171114] flex items-center justify-center font-bold"
                                      >
                                        <Plus className="w-4 h-4" />
                                      </button>
                                      <button
                                        onClick={() => handleDeleteInventoryItem(item.id)}
                                        className="p-2 text-gray-400 hover:text-[#E52332] ml-1"
                                      >
                                        <Trash2 className="w-4 h-4" />
                                      </button>
                                    </div>
                                  </td>
                                </tr>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ==================== ADMIN TAB 6: SALES REPORTS ==================== */}
                {adminTab === 'reports' && (
                  <div className="space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4">
                      <div>
                        <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                          รายงานยอดขาย (Sales Reports)
                        </h1>
                        <p className="text-xs text-gray-600">
                          วิเคราะห์รายรับรวม เมนูขายดี และส่งออกไฟล์รายงาน CSV
                        </p>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        {[
                          { id: 'daily', label: 'รายวัน (24 ชม.)' },
                          { id: 'weekly', label: 'รายสัปดาห์ (7 วัน)' },
                          { id: 'monthly', label: 'รายเดือน (30 วัน)' },
                        ].map((p) => (
                          <button
                            key={p.id}
                            onClick={() => setReportPeriod(p.id)}
                            className={`px-3.5 py-2 rounded-xl text-xs font-bold border border-[#171114] ${
                              reportPeriod === p.id
                                ? 'bg-[#171114] text-white'
                                : 'bg-white text-[#171114]'
                            }`}
                          >
                            {p.label}
                          </button>
                        ))}

                        <button
                          onClick={handleDownloadCSVReport}
                          className="bg-[#E52332] text-white font-bold text-xs px-4 py-2.5 rounded-xl border border-[#171114] flex items-center gap-1.5"
                        >
                          <Download className="w-4 h-4" />
                          <span>ดาวน์โหลด CSV</span>
                        </button>
                      </div>
                    </div>

                    {/* Summary Metrics */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="bg-white p-5 rounded-2xl border-2 border-[#171114]">
                        <p className="text-xs font-bold text-gray-500">รายรับรวมช่วงเวลานี้</p>
                        <p className="font-display font-extrabold text-3xl text-[#E52332] mt-1">
                          ฿{reportData.totalRevenue.toLocaleString()}
                        </p>
                      </div>
                      <div className="bg-white p-5 rounded-2xl border-2 border-[#171114]">
                        <p className="text-xs font-bold text-gray-500">จำนวนออเดอร์สำเร็จ</p>
                        <p className="font-display font-extrabold text-3xl mt-1">
                          {reportData.orders.length} รายการ
                        </p>
                      </div>
                      <div className="bg-white p-5 rounded-2xl border-2 border-[#171114]">
                        <p className="text-xs font-bold text-gray-500">จำนวนไม้ที่ขายได้</p>
                        <p className="font-display font-extrabold text-3xl text-[#FF873B] mt-1">
                          {reportData.totalSkewers} ไม้
                        </p>
                      </div>
                    </div>

                    {/* Best Selling Items Table */}
                    <div className="bg-white rounded-3xl border-2 border-[#171114] p-6 space-y-4">
                      <h3 className="font-display font-bold text-lg">
                        สรุปยอดขายแยกตามเมนูอาหาร
                      </h3>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left text-xs sm:text-sm">
                          <thead>
                            <tr className="border-b-2 border-[#171114] text-gray-500">
                              <th className="py-2.5 px-2">อันดับ</th>
                              <th className="py-2.5 px-2">ชื่อเมนู</th>
                              <th className="py-2.5 px-2">จำนวนที่ขายได้</th>
                              <th className="py-2.5 px-2 text-right">รายรับรวม</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-gray-100">
                            {reportData.topProducts.map((tp, i) => (
                              <tr key={tp.name}>
                                <td className="py-3 px-2 font-bold">#{i + 1}</td>
                                <td className="py-3 px-2 font-bold">{tp.name}</td>
                                <td className="py-3 px-2">{tp.qty} ไม้</td>
                                <td className="py-3 px-2 text-right font-extrabold text-[#E52332]">
                                  ฿{tp.revenue.toLocaleString()}
                                </td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}

                {/* ==================== ADMIN TAB 7: STORE SETTINGS ==================== */}
                {adminTab === 'settings' && (
                  <div className="max-w-3xl space-y-6">
                    <div>
                      <h1 className="font-display font-extrabold text-2xl sm:text-3xl">
                        จัดการข้อมูลร้านค้า (Store Settings)
                      </h1>
                      <p className="text-xs text-gray-600">
                        แก้ไขชื่อร้าน สโลแกน เบอร์โทร ที่อยู่ และช่องทางติดต่อ (อัปเดตหน้าเว็บลูกค้าทันที)
                      </p>
                    </div>

                    <form
                      onSubmit={handleSaveSettings}
                      className="bg-white rounded-3xl border-2 border-[#171114] kawaii-shadow p-6 space-y-4"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold mb-1">ชื่อแบรนด์ / ร้านค้า</label>
                          <input
                            type="text"
                            value={settingsForm.storeName}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, storeName: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#171114] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1">สโลแกนร้าน</label>
                          <input
                            type="text"
                            value={settingsForm.slogan}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, slogan: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#171114] text-sm"
                          />
                        </div>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-xs font-bold mb-1">เบอร์โทรศัพท์ติดต่อ</label>
                          <input
                            type="text"
                            value={settingsForm.phone}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, phone: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#171114] text-sm"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1">เวลาเปิด-ปิดร้าน</label>
                          <input
                            type="text"
                            value={settingsForm.openHours}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, openHours: e.target.value })
                            }
                            className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#171114] text-sm"
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-bold mb-1">ที่ตั้งร้าน</label>
                        <input
                          type="text"
                          value={settingsForm.address}
                          onChange={(e) =>
                            setSettingsForm({ ...settingsForm, address: e.target.value })
                          }
                          className="w-full px-3.5 py-2.5 rounded-xl border-2 border-[#171114] text-sm"
                        />
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div>
                          <label className="block text-xs font-bold mb-1">Facebook URL</label>
                          <input
                            type="text"
                            value={settingsForm.facebook}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, facebook: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1">Instagram URL</label>
                          <input
                            type="text"
                            value={settingsForm.instagram}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, instagram: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs"
                          />
                        </div>
                        <div>
                          <label className="block text-xs font-bold mb-1">LINE Official ID</label>
                          <input
                            type="text"
                            value={settingsForm.lineId}
                            onChange={(e) =>
                              setSettingsForm({ ...settingsForm, lineId: e.target.value })
                            }
                            className="w-full px-3 py-2 rounded-xl border border-gray-300 text-xs"
                          />
                        </div>
                      </div>

                      <button
                        type="submit"
                        disabled={savingSettings}
                        className="px-6 py-3 rounded-2xl bg-[#E52332] hover:bg-[#c91b29] text-white font-bold text-sm border-2 border-[#171114] kawaii-shadow-sm"
                      >
                        {savingSettings ? 'กำลังบันทึก...' : 'บันทึกการตั้งค่าร้านค้า'}
                      </button>
                    </form>
                  </div>
                )}
              </main>
            </div>
          )}

          {/* ================================================================
              ADMIN MODALS (PRODUCT FORM, ORDER INSPECTOR, PROMO FORM, INV)
             ================================================================ */}
          {/* 1. Product Add/Edit Modal */}
          {productModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4 overflow-y-auto">
              <div className="bg-[#FFF0E8] w-full max-w-lg rounded-3xl border-4 border-[#171114] p-6 space-y-4 my-8">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-xl">
                    {editingProduct ? 'แก้ไขเมนูอาหาร' : 'เพิ่มเมนูอาหารใหม่'}
                  </h3>
                  <button
                    onClick={() => setProductModalOpen(false)}
                    className="p-1.5 rounded-xl bg-white border border-[#171114]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSaveProduct} className="space-y-3.5">
                  <div>
                    <label className="block text-xs font-bold mb-1">ชื่อเมนู *</label>
                    <input
                      type="text"
                      value={productForm.name}
                      onChange={(e) =>
                        setProductForm({ ...productForm, name: e.target.value })
                      }
                      required
                      className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">ราคา (บาท) *</label>
                      <input
                        type="number"
                        min="1"
                        value={productForm.price}
                        onChange={(e) =>
                          setProductForm({ ...productForm, price: e.target.value })
                        }
                        required
                        className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">หมวดหมู่</label>
                      <select
                        value={productForm.category}
                        onChange={(e) =>
                          setProductForm({ ...productForm, category: e.target.value })
                        }
                        className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold mb-1">รายละเอียดสินค้า</label>
                    <textarea
                      rows="2"
                      value={productForm.description}
                      onChange={(e) =>
                        setProductForm({ ...productForm, description: e.target.value })
                      }
                      className="w-full px-3.5 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                    />
                  </div>

                  {/* Image Upload or URL */}
                  <div className="bg-white p-3 rounded-2xl border border-[#171114]/30 space-y-2">
                    <label className="block text-xs font-bold">
                      รูปภาพอาหาร (อัปโหลดไฟล์ หรือ วางลิงก์ URL)
                    </label>
                    <div className="flex items-center gap-2">
                      <label className="cursor-pointer bg-[#171114] text-white text-xs font-bold px-3 py-2 rounded-xl flex items-center gap-1.5 shrink-0">
                        <Upload className="w-3.5 h-3.5" />
                        <span>อัปโหลดรูป</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleProductImageUpload}
                          className="hidden"
                        />
                      </label>
                      <input
                        type="text"
                        value={productForm.imageUrl}
                        onChange={(e) =>
                          setProductForm({ ...productForm, imageUrl: e.target.value })
                        }
                        placeholder="หรือวางลิงก์ https://..."
                        className="flex-1 px-3 py-1.5 rounded-xl border border-gray-300 text-xs"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-4 pt-1">
                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={productForm.isAvailable}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            isAvailable: e.target.checked,
                          })
                        }
                      />
                      <span>เปิดการขายทันที</span>
                    </label>

                    <label className="flex items-center gap-2 text-xs font-bold cursor-pointer">
                      <input
                        type="checkbox"
                        checked={productForm.isBestSeller}
                        onChange={(e) =>
                          setProductForm({
                            ...productForm,
                            isBestSeller: e.target.checked,
                          })
                        }
                      />
                      <span>ติดป้ายเมนูขายดี 🔥</span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-[#E52332] text-white font-bold text-sm border-2 border-[#171114]"
                  >
                    บันทึกเมนูอาหาร
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 2. Order Detail Modal */}
          {inspectingOrder && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
              <div className="bg-white w-full max-w-lg rounded-3xl border-4 border-[#171114] p-6 space-y-4">
                <div className="flex items-center justify-between border-b pb-3">
                  <div>
                    <h3 className="font-display font-extrabold text-xl text-[#E52332]">
                      ออเดอร์ {inspectingOrder.orderNumber}
                    </h3>
                    <p className="text-xs text-gray-500">
                      {new Date(inspectingOrder.createdAt).toLocaleString('th-TH')}
                    </p>
                  </div>
                  <button
                    onClick={() => setInspectingOrder(null)}
                    className="p-1.5 rounded-xl bg-[#FFF0E8] border border-[#171114]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <div className="bg-[#FFF0E8] p-3.5 rounded-2xl text-xs space-y-1">
                  <p>
                    <strong>ลูกค้า:</strong> {inspectingOrder.customerName} (
                    {inspectingOrder.phone})
                  </p>
                  <p>
                    <strong>วิธีรับสินค้า:</strong> {inspectingOrder.fulfillment}{' '}
                    {inspectingOrder.deliveryAddress &&
                      `(${inspectingOrder.deliveryAddress})`}
                  </p>
                  <p>
                    <strong>การชำระเงิน:</strong> {inspectingOrder.paymentMethod}
                  </p>
                  {inspectingOrder.notes && (
                    <p className="text-[#E52332]">
                      <strong>หมายเหตุ:</strong> {inspectingOrder.notes}
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <p className="text-xs font-bold text-gray-500">รายการไม้เสียบในออเดอร์:</p>
                  {(inspectingOrder.items || []).map((it, idx) => (
                    <div
                      key={idx}
                      className="flex justify-between items-center text-xs bg-gray-50 px-3 py-2 rounded-xl border"
                    >
                      <div>
                        <span className="font-bold">{it.name}</span>
                        <span className="ml-2 px-2 py-0.5 rounded-full bg-[#F7B6D0] text-[10px] font-bold">
                          {it.spice}
                        </span>
                      </div>
                      <span className="font-bold">
                        x{it.quantity} = ฿{it.price * it.quantity}
                      </span>
                    </div>
                  ))}
                </div>

                <div className="flex justify-between items-center pt-2 border-t font-display font-extrabold text-lg">
                  <span>ยอดชำระสุทธิ</span>
                  <span className="text-[#E52332]">฿{inspectingOrder.total}</span>
                </div>
              </div>
            </div>
          )}

          {/* 3. Promotion Modal */}
          {promoModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
              <div className="bg-[#FFF0E8] w-full max-w-md rounded-3xl border-4 border-[#171114] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-xl">
                    {editingPromo ? 'แก้ไขโปรโมชั่น' : 'สร้างโปรโมชั่นใหม่'}
                  </h3>
                  <button
                    onClick={() => setPromoModalOpen(false)}
                    className="p-1.5 rounded-xl bg-white border border-[#171114]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <form onSubmit={handleSavePromo} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">ชื่อโปรโมชั่น *</label>
                    <input
                      type="text"
                      value={promoForm.title}
                      onChange={(e) =>
                        setPromoForm({ ...promoForm, title: e.target.value })
                      }
                      required
                      className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">โค้ดส่วนลด *</label>
                      <input
                        type="text"
                        value={promoForm.code}
                        onChange={(e) =>
                          setPromoForm({ ...promoForm, code: e.target.value })
                        }
                        required
                        className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm uppercase"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">ประเภทส่วนลด</label>
                      <select
                        value={promoForm.discountType}
                        onChange={(e) =>
                          setPromoForm({ ...promoForm, discountType: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      >
                        <option value="fixed">ลดเป็นบาท (฿)</option>
                        <option value="percent">ลดเป็นเปอร์เซ็นต์ (%)</option>
                      </select>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">มูลค่าส่วนลด</label>
                      <input
                        type="number"
                        min="1"
                        value={promoForm.discountValue}
                        onChange={(e) =>
                          setPromoForm({
                            ...promoForm,
                            discountValue: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">ยอดสั่งขั้นต่ำ (บาท)</label>
                      <input
                        type="number"
                        min="0"
                        value={promoForm.minSpend}
                        onChange={(e) =>
                          setPromoForm({ ...promoForm, minSpend: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-bold mb-1">วันเริ่มต้น</label>
                      <input
                        type="date"
                        value={promoForm.startDate}
                        onChange={(e) =>
                          setPromoForm({ ...promoForm, startDate: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-xs"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">วันสิ้นสุด</label>
                      <input
                        type="date"
                        value={promoForm.endDate}
                        onChange={(e) =>
                          setPromoForm({ ...promoForm, endDate: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-xs"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-[#E52332] text-white font-bold text-sm border-2 border-[#171114]"
                  >
                    บันทึกโปรโมชั่น
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* 4. Inventory Add Modal */}
          {invModalOpen && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/65 p-4">
              <div className="bg-[#FFF0E8] w-full max-w-md rounded-3xl border-4 border-[#171114] p-6 space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-display font-extrabold text-xl">
                    เพิ่มรายการวัตถุดิบใหม่
                  </h3>
                  <button
                    onClick={() => setInvModalOpen(false)}
                    className="p-1.5 rounded-xl bg-white border border-[#171114]"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <form onSubmit={handleAddInventoryItem} className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold mb-1">ชื่อวัตถุดิบ *</label>
                    <input
                      type="text"
                      value={invForm.name}
                      onChange={(e) =>
                        setInvForm({ ...invForm, name: e.target.value })
                      }
                      required
                      placeholder="เช่น ซอสหม่าล่าสูตรเข้มข้น"
                      className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2.5">
                    <div>
                      <label className="block text-xs font-bold mb-1">จำนวน</label>
                      <input
                        type="number"
                        min="0"
                        value={invForm.quantity}
                        onChange={(e) =>
                          setInvForm({ ...invForm, quantity: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">หน่วยนับ</label>
                      <input
                        type="text"
                        value={invForm.unit}
                        onChange={(e) =>
                          setInvForm({ ...invForm, unit: e.target.value })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-bold mb-1">แจ้งเตือนขั้นต่ำ</label>
                      <input
                        type="number"
                        min="0"
                        value={invForm.minThreshold}
                        onChange={(e) =>
                          setInvForm({
                            ...invForm,
                            minThreshold: e.target.value,
                          })
                        }
                        className="w-full px-3 py-2 rounded-xl bg-white border-2 border-[#171114] text-sm"
                      />
                    </div>
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 rounded-2xl bg-[#171114] text-white font-bold text-sm"
                  >
                    บันทึกวัตถุดิบ
                  </button>
                </form>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}