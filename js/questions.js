/* =====================================================================
   THAI WAH GLOBAL — THIS OR THAT!
   Question configuration — edit THIS file only to change the content.
   ---------------------------------------------------------------------
   Each question:
     id           unique id (used to store the answer)
     category     BIG title on the card
     question     { en: '...', th: '...' }  — every language listed in
                  THIS_OR_THAT_CONFIG.languages is shown, in that order
     description  optional small line ("" to hide; may also be {en, th})
     choices      2 to 4 choices, shown as A, B, C, D in this order:
       text          big choice title
       sub           optional small line under it (here: the Thai text)
       illustration  an emoji, a built-in icon name, or an image path
     answer       the correct letter, e.g. 'C' — or several letters when
                  more than one choice is right, e.g. ['A', 'B']
     funFact      optional { en, th } — shown with the answer after a pick
   ===================================================================== */

window.THIS_OR_THAT_CONFIG = {
  gameId: 'twg-this-or-that-2026-v2',   // change this when the questions change
  locale: 'en',
  languages: ['en', 'th'],   // swap to ['th', 'en'] to show Thai first
  orLabel: 'OR',
  // The Home page shows a QR code so people can scan it and play on their phones.
  //   'auto' = the address of this page (e.g. on GitHub Pages: https://you.github.io/repo/)
  //   or put a full link here, e.g. 'https://you.github.io/thaiwah-do-you-know/'
  //   ''     = no QR code
  playUrl: 'auto'
};

window.THIS_OR_THAT_QUESTIONS = [
  // ---------- Vietnam ----------
  {
    id: 'q01',
    category: 'VIETNAMESE COFFEE',
    question: {
      en: 'Which of these are classic, popular ways to enjoy coffee in Vietnam?',
      th: 'ข้อใดเป็นวิธีดื่มกาแฟยอดนิยมแบบคลาสสิกของเวียดนาม?'
    },
    choices: [
      { text: 'With sweetened condensed milk and ice', sub: 'ใส่นมข้นหวานและน้ำแข็ง', illustration: '🧊' },
      { text: 'Vietnamese phin coffee', sub: 'กาแฟดริปแบบ “ฟิน” ของเวียดนาม', illustration: '☕' },
      { text: 'With salt', sub: 'ใส่เกลือ', illustration: '🧂' }
    ],
    answer: ['A', 'B']
  },
  {
    id: 'q02',
    category: 'SALES LIFE',
    question: {
      en: 'What do salespeople and cassava roots have in common?',
      th: 'พนักงานขายกับหัวมันสำปะหลังมีอะไรเหมือนกัน?'
    },
    choices: [
      { text: 'Both are good-looking', sub: 'หน้าตาดีทั้งคู่', illustration: '😎' },
      { text: 'Both face price pressure', sub: 'โดนกดดันเรื่องราคาทั้งคู่', illustration: '💸' },
      { text: 'Both are hard to predict', sub: 'คาดเดายากทั้งคู่', illustration: '🎲' }
    ],
    answer: 'B'
  },
  // ---------- Indonesia ----------
  {
    id: 'q03',
    category: 'INDONESIA',
    question: {
      en: 'How many islands does Indonesia have?',
      th: 'ประเทศอินโดนีเซียมีเกาะประมาณกี่เกาะ?'
    },
    choices: [
      { text: '7 islands', sub: '7 เกาะ', illustration: '🏝️' },
      { text: '70 islands', sub: '70 เกาะ', illustration: '🗺️' },
      { text: '700 islands', sub: '700 เกาะ', illustration: '🌊' },
      { text: '17,000 islands', sub: '17,000 เกาะ', illustration: '🌏' }
    ],
    answer: 'D'
  },
  {
    id: 'q04',
    category: 'THAI WAH INDONESIA',
    question: {
      en: 'What was the first product TWIN sold when it started business in 2020?',
      th: 'สินค้าแรกที่ TWIN ขายเมื่อเริ่มธุรกิจในปี 2020 คืออะไร?'
    },
    description: { en: 'TWIN = Thai Wah Indonesia', th: 'TWIN = ไทยวา อินโดนีเซีย' },
    choices: [
      { text: 'Modified starch', sub: 'แป้งดัดแปร', illustration: '🧪' },
      { text: 'Food products', sub: 'ผลิตภัณฑ์อาหาร', illustration: '🍜' },
      { text: 'Native tapioca', sub: 'แป้งมันสำปะหลังดิบ', illustration: '🌱' },
      { text: 'Premix products', sub: 'ผลิตภัณฑ์พรีมิกซ์', illustration: '🥣' }
    ],
    answer: 'C'
  },
  // ---------- China ----------
  {
    id: 'q05',
    category: 'THAI WAH CHINA',
    question: {
      en: 'How many people work at Thai Wah China?',
      th: 'ไทยวา ประเทศจีน มีพนักงานกี่คน?'
    },
    choices: [
      { text: '28 people', sub: '28 คน', illustration: '🧑‍💼' },
      { text: '2 people', sub: '2 คน', illustration: '🧑‍💼' },
      { text: '21 people', sub: '21 คน', illustration: '🧑‍💼' },
      { text: '16 people', sub: '16 คน', illustration: '🧑‍💼' }
    ],
    answer: 'B',
    funFact: {
      en: "It's a play on words! 😄 There are 2 genders at Thai Wah China — men and women.",
      th: 'เป็นการเล่นคำ! 😄 ที่ไทยวา ประเทศจีน มีคน 2 เพศ คือ ผู้ชายและผู้หญิง'
    }
  },
  {
    id: 'q06',
    category: 'CHINA IMPORTS',
    question: {
      en: "Which product is NOT on Thai Wah China's import list?",
      th: 'สินค้าใดไม่อยู่ในรายการนำเข้าของไทยวา ประเทศจีน?'
    },
    choices: [
      { text: 'Native tapioca starch', sub: 'แป้งมันสำปะหลังดิบ', illustration: '🌱' },
      { text: 'Casstex 33', sub: 'แคสเท็กซ์ 33', illustration: '📦' },
      { text: 'Mochi premix', sub: 'พรีมิกซ์โมจิ', illustration: '🍡' },
      { text: 'Guar gum', sub: 'กัวร์กัม', illustration: '🫘' }
    ],
    answer: 'C'
  },
  // ---------- Philippines ----------
  {
    id: 'q07',
    category: 'PHILIPPINES MARKET',
    question: {
      en: 'Which food segment presents one of the most promising growth opportunities for modified tapioca starch in the Philippines for 2027–2029?',
      th: 'กลุ่มอาหารใดเป็นหนึ่งในโอกาสเติบโตที่น่าสนใจที่สุดของแป้งมันสำปะหลังดัดแปรในฟิลิปปินส์ ช่วงปี 2027–2029?'
    },
    choices: [
      { text: 'Bakery and confectionery', sub: 'เบเกอรี่และขนมหวาน', illustration: '🧁' },
      { text: 'Dairy and cheese products', sub: 'ผลิตภัณฑ์นมและชีส', illustration: '🧀' },
      { text: 'Meat processing', sub: 'การแปรรูปเนื้อสัตว์', illustration: '🥩' },
      { text: 'Savory snacks', sub: 'ขนมขบเคี้ยว', illustration: '🍿' }
    ],
    answer: 'B'
  },
  {
    id: 'q08',
    category: 'PHILIPPINES RETAIL',
    question: {
      en: 'Which Philippine food category had the highest projected retail value growth (CAGR) from 2025–2029 among these options?',
      th: 'ในกลุ่มอาหารเหล่านี้ของฟิลิปปินส์ กลุ่มใดคาดว่ามูลค่าค้าปลีกจะเติบโตเฉลี่ยต่อปี (CAGR) สูงสุดในปี 2025–2029?'
    },
    choices: [
      { text: 'Dairy', sub: 'ผลิตภัณฑ์นม', illustration: '🥛' },
      { text: 'Savory snacks', sub: 'ขนมขบเคี้ยว', illustration: '🍿' },
      { text: 'Ice cream', sub: 'ไอศกรีม', illustration: '🍦' },
      { text: 'Processed meat', sub: 'เนื้อสัตว์แปรรูป', illustration: '🌭' }
    ],
    answer: 'C',
    funFact: {
      en: 'Ice cream is projected to grow 11.5% a year (CAGR).',
      th: 'ไอศกรีมคาดว่าจะเติบโตเฉลี่ย 11.5% ต่อปี (CAGR)'
    }
  },
  // ---------- India ----------
  {
    id: 'q09',
    category: 'INDIA',
    question: {
      en: 'How many languages are officially recognized in the Indian Constitution?',
      th: 'รัฐธรรมนูญอินเดียรับรองภาษาอย่างเป็นทางการกี่ภาษา?'
    },
    choices: [
      { text: '14 languages', sub: '14 ภาษา', illustration: '💬' },
      { text: '18 languages', sub: '18 ภาษา', illustration: '💬' },
      { text: '22 languages', sub: '22 ภาษา', illustration: '💬' },
      { text: '29 languages', sub: '29 ภาษา', illustration: '💬' }
    ],
    answer: 'C'
  },
  {
    id: 'q10',
    category: 'INDIA MARKET',
    question: {
      en: "What is the ultimate competitive advantage in India's modified starch market?",
      th: 'อะไรคือความได้เปรียบทางการแข่งขันสูงสุดในตลาดแป้งดัดแปรของอินเดีย?'
    },
    choices: [
      { text: 'Cheapest product', sub: 'สินค้าราคาถูกที่สุด', illustration: '🏷️' },
      { text: 'Strongest technical team alone', sub: 'มีทีมเทคนิคที่แข็งแกร่งที่สุดเพียงอย่างเดียว', illustration: '🧑‍🔬' },
      { text: 'Reliable quality + application expertise + customer relationships + competitive cost-in-use', sub: 'คุณภาพที่เชื่อถือได้ + ความเชี่ยวชาญด้านการใช้งาน + ความสัมพันธ์กับลูกค้า + ต้นทุนการใช้งานที่แข่งขันได้', illustration: '🏆' },
      { text: 'Largest catalogue', sub: 'มีรายการสินค้ามากที่สุด', illustration: '📚' }
    ],
    answer: 'C',
    funFact: {
      en: '…but only until Procurement calls you for a 10% price reduction! 😅',
      th: '…แต่ก็จนกว่าฝ่ายจัดซื้อจะโทรมาขอลดราคา 10%! 😅'
    }
  }
];
