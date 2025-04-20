
export interface WordCategory {
  category: string;
  words: string[];
}

const wordCategories: WordCategory[] = [
  {
    category: 'สัตว์',
    words: [
      'สิงโต', 'เสือ', 'ช้าง', 'ยีราฟ', 'กระต่าย',
      'หมาป่า', 'แพนด้า', 'จิงโจ้', 'หมี', 'วัว',
      'ม้า', 'แกะ', 'ไก่', 'นกฮูก', 'ปลาโลมา',
      'ปลาวาฬ', 'ปลาดาว', 'ปลาหมึก', 'ปู', 'กุ้ง'
    ]
  },
  {
    category: 'อาหาร',
    words: [
      'ผัดไทย', 'ต้มยำกุ้ง', 'ส้มตำ', 'แกงเขียวหวาน', 'ข้าวผัด',
      'พิซซ่า', 'แฮมเบอร์เกอร์', 'ซูชิ', 'ราเมง', 'ก๋วยเตี๋ยว',
      'ข้าวมันไก่', 'ไอศกรีม', 'ขนมเค้ก', 'ช็อกโกแลต', 'คุกกี้'
    ]
  },
  {
    category: 'สถานที่',
    words: [
      'วัดพระแก้ว', 'ดิสนีย์แลนด์', 'หอไอเฟล', 'ทะเลสาบ', 'น้ำตก',
      'ภูเขาไฟ', 'แกรนด์แคนยอน', 'เกาะสมุย', 'วัดโพธิ์', 'ทะเลทราย',
      'ป่าดิบชื้น', 'ถ้ำ', 'โรงเรียน', 'โรงพยาบาล', 'สนามกีฬา'
    ]
  },
  {
    category: 'อาชีพ',
    words: [
      'หมอ', 'ครู', 'วิศวกร', 'นักบิน', 'ตำรวจ',
      'ทหาร', 'นักแสดง', 'นักร้อง', 'นักกีฬา', 'พ่อครัว',
      'ช่างภาพ', 'นักเขียน', 'ศิลปิน', 'นักวิทยาศาสตร์', 'เกษตรกร'
    ]
  },
  {
    category: 'ของใช้',
    words: [
      'โทรศัพท์', 'คอมพิวเตอร์', 'โทรทัศน์', 'หม้อหุงข้าว', 'ตู้เย็น',
      'กระเป๋า', 'รองเท้า', 'เสื้อผ้า', 'ร่ม', 'แว่นตา',
      'นาฬิกา', 'เครื่องซักผ้า', 'เครื่องดูดฝุ่น', 'ไดร์เป่าผม', 'กรรไกร'
    ]
  }
];

export const getAllCategories = (): string[] => {
  return wordCategories.map(category => category.category);
};

export const getRandomWord = (category?: string): { word: string, category: string } => {
  let selectedCategory: WordCategory;
  
  if (category) {
    const foundCategory = wordCategories.find(c => c.category === category);
    if (foundCategory) {
      selectedCategory = foundCategory;
    } else {
      // สุ่มหมวดหมู่หากไม่พบหมวดหมู่ที่ระบุ
      selectedCategory = wordCategories[Math.floor(Math.random() * wordCategories.length)];
    }
  } else {
    // สุ่มหมวดหมู่
    selectedCategory = wordCategories[Math.floor(Math.random() * wordCategories.length)];
  }
  
  // สุ่มคำจากหมวดหมู่ที่เลือก
  const randomWord = selectedCategory.words[Math.floor(Math.random() * selectedCategory.words.length)];
  
  return { 
    word: randomWord, 
    category: selectedCategory.category 
  };
};

export default wordCategories;
