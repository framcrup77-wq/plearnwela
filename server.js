import express from 'express';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const configPath = path.join(__dirname, 'firebase-applet-config.json');
const firebaseConfig = JSON.parse(fs.readFileSync(configPath, 'utf8'));

const adminApp = getApps().length
  ? getApps()[0]
  : initializeApp({ projectId: firebaseConfig.projectId });

const db = getFirestore(adminApp, firebaseConfig.firestoreDatabaseId);

const CURATED_ACTIVITIES = [
  {
    id: 'curated-01',
    title: 'สเก็ตช์ของรอบตัวแบบไม่ยกปากกา 10 นาที',
    summary: 'หยิบปากกาแล้ววาดแก้วน้ำ ต้นไม้ หรือมุมโต๊ะตรงหน้าแบบเส้นต่อเนื่อง ไม่ต้องสวยแต่สนุกและช่วยเปิดโหมดสังเกตของสมอง',
    category: 'creative',
    durationMinutes: 10,
    place: 'home',
    energy: 'low',
    cost: 'free',
    benefitTag: 'ปลุกความคิดสร้างสรรค์และฝึกการสังเกต',
    funScore: 5,
    steps: [
      'เตรียมกระดาษ A4 หรือสมุดโน้ตกับปากกา 1 ด้าม',
      'เลือกวัตถุใกล้ตัว 3 ชิ้นที่ปกติมองข้ามไป',
      'ตั้งเวลา 10 นาทีแล้ววาดโดยพยายามไม่ยกปลายปากกาออกจากกระดาษ',
      'เขียนวันที่และตั้งชื่อภาพตลกๆ ไว้ด้านล่าง',
    ],
  },
  {
    id: 'curated-02',
    title: 'เดินสำรวจซอยใกล้บ้านพร้อมถ่ายภาพตามธีมสี',
    summary: 'เปลี่ยนการเดินธรรมดาให้เป็นเกมล่าสมบัติ เลือกสีประจำวัน 1 สีแล้วออกเดินเก็บภาพมุมสวยๆ ที่ไม่เคยสังเกตมาก่อน',
    category: 'fitness',
    durationMinutes: 30,
    place: 'outside',
    energy: 'medium',
    cost: 'free',
    benefitTag: 'ได้ก้าวเดินรับแดดอ่อนและฝึกมุมมองภาพถ่าย',
    funScore: 5,
    steps: [
      'สุ่มเลือกธีมสี 1 สี เช่น สีเหลืองมัสตาร์ด หรือสีเขียวมิ้นต์',
      'ใส่รองเท้าผ้าใบแล้วเดินออกนอกบ้านแบบไม่ต้องเปิดแผนที่',
      'เก็บภาพวัตถุ ป้ายร้าน หรือดอกไม้ที่มีสีนั้นให้ครบ 7 ภาพ',
      'คัดภาพที่ชอบที่สุด 1 รูปมาแต่งโทนสีเล่นเบาๆ',
    ],
  },
  {
    id: 'curated-03',
    title: 'เรียนรู้คำศัพท์หรือประโยคภาษาใหม่ 5 ประโยคที่ใช้ได้จริง',
    summary: 'เลือกภาษาที่อยากพูดได้ เช่น ญี่ปุ่น เกาหลี สเปน หรืออังกฤษสำหรับท่องเที่ยว แล้วฝึกออกเสียงแบบสวมบทบาทในคาเฟ่',
    category: 'upskill',
    durationMinutes: 15,
    place: 'anywhere',
    energy: 'medium',
    cost: 'free',
    benefitTag: 'สะสมคลังภาษาทีละนิดแบบไม่กดดัน',
    funScore: 4,
    steps: [
      'เลือกสถานการณ์สนุกๆ 1 อย่าง เช่น สั่งกาแฟ หรือชมอาหารอร่อย',
      'ค้นหาประโยคเจ้าของภาษา 5 ประโยคพร้อมฟังเสียงอ่านจริง',
      'อัดเสียงตัวเองพูดเทียบกับสำเนียงต้นฉบับ 2 รอบ',
      'จดประโยคที่ชอบที่สุดไว้ใช้ทบทวนพรุ่งนี้เช้า',
    ],
  },
  {
    id: 'curated-04',
    title: 'ภารกิจเคลียร์คลังรูปในมือถือ 100 รูปแบบจับเวลา',
    summary: 'ลบภาพเบลอ ภาพแคปหน้าจอเก่า และไฟล์ซ้ำออกอย่างไว เหมือนเล่นเกมเก็บกวาด ได้พื้นที่มือถือคืนและความโล่งใจทันที',
    category: 'organize',
    durationMinutes: 15,
    place: 'anywhere',
    energy: 'low',
    cost: 'free',
    benefitTag: 'ลดความรกดิจิทัลและคืนพื้นที่มือถือ',
    funScore: 4,
    steps: [
      'เปิดอัลบั้มภาพหน้าจอ (Screenshots) หรือเดือนเดียวกันเมื่อปีก่อน',
      'ตั้งเป้ากดลบรูปที่ไม่จำเป็นให้ครบอย่างน้อย 50–100 รูป',
      'กดหัวใจให้ภาพความทรงจำดีๆ ที่เจอระหว่างทาง',
      'ล้างถังขยะ (Recently Deleted) เพื่อดูพื้นที่ว่างที่เพิ่มขึ้น',
    ],
  },
  {
    id: 'curated-05',
    title: 'ชงเครื่องดื่มซิกเนเจอร์สูตรลับจากของในตู้เย็น',
    summary: 'สวมบทบาริสต้าจำเป็น ลองจับคู่กาแฟ ชา โซดา น้ำผึ้ง หรือผลไม้ที่มีในบ้านให้กลายเป็นเมนูคาเฟ่แก้วใหม่สุดสดชื่น',
    category: 'creative',
    durationMinutes: 15,
    place: 'home',
    energy: 'medium',
    cost: 'low',
    benefitTag: 'ฝึกทดลองรสชาติและประหยัดค่าคาเฟ่',
    funScore: 5,
    steps: [
      'เปิดตู้เย็นสำรวจวัตถุดิบที่มี เช่น มะนาว น้ำผึ้ง ชาเย็น หรือโซดา',
      'ผสมชั้นสีของเครื่องดื่มลงในแก้วใสใส่น้ำแข็งก้อนใหญ่',
      'ชิมและปรับรสให้ลงตัว พร้อมตั้งชื่อเมนูประจำบ้าน',
      'นั่งจิบช้าๆ โดยไม่ไถหน้าจอมือถือ 5 นาที',
    ],
  },
  {
    id: 'curated-06',
    title: 'ยืดเหยียดคลายออฟฟิศซินโดรม 10 นาทีพร้อมเพลงชิล',
    summary: 'ปลดล็อกอาการตึงคอบ่าไหล่และหลังล่างแบบไม่ต้องออกแรงหนัก เหมาะมากสำหรับช่วงเบรกระหว่างวันหรือก่อนนอน',
    category: 'fitness',
    durationMinutes: 10,
    place: 'home',
    energy: 'low',
    cost: 'free',
    benefitTag: 'ลดอาการปวดตึงกล้ามเนื้อและช่วยให้เลือดไหลเวียนดี',
    funScore: 4,
    steps: [
      'เปิดเพลย์ลิสต์จังหวะผ่อนคลาย 2–3 เพลง',
      'หมุนหัวไหล่และยืดลำคอซ้าย-ขวา ค้างไว้ข้างละ 20 วินาที',
      'ทำท่ายืดหน้าอกกับขอบประตูและท่า Cat-Cow คลายหลัง',
      'หายใจเข้าลึกออกยาว 5 ครั้งแล้วสังเกตความเบาของร่างกาย',
    ],
  },
  {
    id: 'curated-07',
    title: 'ส่งข้อความสั้นๆ ทักทายเพื่อนเก่าที่นึกถึง',
    summary: 'ไม่ต้องรอโอกาสพิเศษ แค่ส่งข้อความจริงใจสั้นๆ ถามสารทุกข์สุกดิบหรือเล่าเรื่องที่ทำให้นึกถึงเขา ความสุขเล็กๆ ที่เติมใจทั้งสองฝ่าย',
    category: 'social',
    durationMinutes: 5,
    place: 'anywhere',
    energy: 'low',
    cost: 'free',
    benefitTag: 'กระชับความสัมพันธ์ดีๆ และสร้างพลังบวก',
    funScore: 5,
    steps: [
      'นึกถึงชื่อเพื่อนหรือคนรู้จักที่ไม่ได้คุยกันเกิน 3 เดือน',
      'พิมพ์ข้อความสั้นๆ ที่เฉพาะเจาะจง เช่น นึกถึงร้านที่เคยไปกินด้วยกัน',
      'กดส่งโดยไม่คาดหวังว่าจะต้องตอบทันที',
      'ยิ้มให้กับความกล้าเล็กๆ ที่รักษาความสัมพันธ์ไว้',
    ],
  },
  {
    id: 'curated-08',
    title: 'สปริ้นท์จัดโต๊ะทำงานหรือมุมโปรดให้เหมือนใหม่',
    summary: 'เก็บของที่ไม่ใช้ลงกล่อง เช็ดฝุ่น และจัดวางของให้หยิบง่ายขึ้น แค่เปลี่ยนมุมมองโต๊ะเล็กน้อยก็ช่วยให้โฟกัสดีขึ้นมาก',
    category: 'organize',
    durationMinutes: 20,
    place: 'home',
    energy: 'medium',
    cost: 'free',
    benefitTag: 'เพิ่มสมาธิและลดความเครียดจากความรก',
    funScore: 4,
    steps: [
      'กวาดของทุกอย่างออกจากพื้นโต๊ะก่อน แล้วเช็ดทำความสะอาด',
      'คัดเฉพาะของที่ใช้จริงทุกวันกลับมาวางในระยะเอื้อมมือ',
      'รวบสายชาร์จหรือสายไฟให้เป็นระเบียบด้วยคลิปหรือสายรัด',
      'เติมของสร้างบรรยากาศ 1 ชิ้น เช่น ต้นไม้เล็กหรือแก้วน้ำใบโปรด',
    ],
  },
  {
    id: 'curated-09',
    title: 'ดูสารคดีสั้นหรือวิดีโอความรู้เจาะลึก 1 เรื่องใหม่ที่ไม่เคยรู้',
    summary: 'เลือกหัวข้อที่น่าทึ่งนอกสายงานตัวเอง เช่น ชีวิตใต้ทะเล สถาปัตยกรรมญี่ปุ่น หรือวิทยาศาสตร์กาแฟ แล้วจด 3 ข้อที่ว้าวที่สุด',
    category: 'upskill',
    durationMinutes: 25,
    place: 'anywhere',
    energy: 'low',
    cost: 'free',
    benefitTag: 'เปิดโลกทัศน์และได้เรื่องเล่าสนุกๆ ไว้คุยกับเพื่อน',
    funScore: 5,
    steps: [
      'เลือกหัวข้อที่อยู่นอกความสนใจประจำวัน 1 หัวข้อ',
      'ดูวิดีโอหรือสารคดีความยาว 15–20 นาทีแบบเต็มจอไม่สลับแท็บ',
      'สรุป 3 เกร็ดความรู้ที่ชอบที่สุดลงโน้ตสั้นๆ',
      'แชร์ 1 ข้อที่น่าทึ่งให้คนใกล้ตัวฟัง',
    ],
  },
  {
    id: 'curated-10',
    title: 'เขียนจดหมายถึงตัวเองในอีก 6 เดือนข้างหน้า',
    summary: 'บันทึกความรู้สึก ความฝันเล็กๆ และสิ่งที่กำลังพยายามอยู่ในวันนี้ เก็บไว้เปิดอ่านอีกครึ่งปีเพื่อดูว่าเราเติบโตมาไกลแค่ไหน',
    category: 'mindful',
    durationMinutes: 15,
    place: 'home',
    energy: 'low',
    cost: 'free',
    benefitTag: 'ทบทวนเป้าหมายชีวิตและเข้าใจตัวเองมากขึ้น',
    funScore: 4,
    steps: [
      'เล่า 3 เรื่องที่กำลังภูมิใจหรือสนุกอยู่ในช่วงนี้',
      'เขียนคำถาม 2 ข้อที่อยากรู้คำตอบจากตัวเองในอีก 6 เดือน',
      'ให้กำลังใจตัวเองแบบเดียวกับที่พูดกับเพื่อนสนิท',
      'ตั้งแจ้งเตือนในปฏิทินอีก 6 เดือนข้างหน้าเพื่อกลับมาเปิดอ่าน',
    ],
  },
  {
    id: 'curated-11',
    title: 'ทำอาหารจานใหม่ 1 เมนูที่ไม่เคยลองทำมาก่อน',
    summary: 'เปิดสูตรอาหารง่ายๆ ที่ใช้วัตถุดิบไม่เกิน 6 อย่าง เช่น ข้าวผัดกระเทียมญี่ปุ่น พาสต้าซอสมะเขือเทศสด หรือไข่ข้นทรงเครื่อง',
    category: 'creative',
    durationMinutes: 45,
    place: 'home',
    energy: 'high',
    cost: 'low',
    benefitTag: 'ได้ทักษะทำอาหารและมื้ออร่อยฝีมือตัวเอง',
    funScore: 5,
    steps: [
      'เลือกสูตรอาหารที่อยากกินและเตรียมหั่นวัตถุดิบให้พร้อมก่อนเปิดเตา',
      'เปิดเพลงโปรดคลอเบาๆ ระหว่างปรุงอาหาร',
      'จัดจานให้สวยเหมือนร้านอาหารแล้วถ่ายรูปเก็บไว้',
      'เก็บล้างอุปกรณ์ทันทีหลังปรุงเสร็จจะได้กินอย่างสบายใจ',
    ],
  },
  {
    id: 'curated-12',
    title: 'ฝึกหายใจแบบ Box Breathing 4-4-4-4 และพักสายตา 5 นาที',
    summary: 'รีเซ็ตระบบประสาทเมื่อรู้สึกตาล้าหรือคิดอะไรไม่ออก แค่ 5 นาทีช่วยลดความตึงเครียดและดึงสมาธิกลับมาอย่างชัดเจน',
    category: 'mindful',
    durationMinutes: 5,
    place: 'anywhere',
    energy: 'low',
    cost: 'free',
    benefitTag: 'ลดความเครียดฉับไวและพักสายตาจากหน้าจอ',
    funScore: 4,
    steps: [
      'วางมือถือคว่ำหน้าและมองออกไปที่จุดไกลที่สุดนอกหน้าต่าง',
      'หายใจเข้าช้าๆ นับ 1–4 แล้วกลั้นหายใจเบาๆ นับ 1–4',
      'ผ่อนลมหายใจออกช้าๆ นับ 1–4 แล้วพักนับ 1–4',
      'ทำซ้ำทั้งหมด 6 รอบอย่างสบายๆ',
    ],
  },
  {
    id: 'curated-13',
    title: 'ลองเล่นคีย์ลัดหรือฟีเจอร์ลับของเครื่องมือที่ใช้บ่อย',
    summary: 'เลือกแอปที่ใช้ทำงานหรือเรียนทุกวัน เช่น Spreadsheet, Notion, Figma หรือเบราว์เซอร์ แล้วฝึกใช้คีย์ลัดใหม่ 5 ปุ่มให้คล่องมือ',
    category: 'upskill',
    durationMinutes: 15,
    place: 'home',
    energy: 'medium',
    cost: 'free',
    benefitTag: 'ประหยัดเวลาทำงานไปได้อีกหลายชั่วโมงในอนาคต',
    funScore: 4,
    steps: [
      'เลือกโปรแกรมที่ใช้บ่อยที่สุด 1 โปรแกรม',
      'ค้นหา 5 คีย์ลัดหรือทริกเด็ดที่ยังไม่เคยใช้',
      'ลองกดใช้งานจริงซ้ำอย่างน้อย 3 ครั้งต่อคีย์ลัด',
      'แปะโน้ตกันลืมไว้ใกล้จอ 1 สัปดาห์',
    ],
  },
  {
    id: 'curated-14',
    title: 'จัดเพลย์ลิสต์เพลงตามอารมณ์ประจำฤดูกาล',
    summary: 'คัดเพลง 10–12 เพลงที่ฟังแล้วมีพลังหรืออบอุ่นหัวใจ ตั้งชื่อเพลย์ลิสต์ให้เก๋ พร้อมอัปเดตไว้ฟังตอนเดินทางหรือทำงาน',
    category: 'creative',
    durationMinutes: 20,
    place: 'anywhere',
    energy: 'low',
    cost: 'free',
    benefitTag: 'สร้างคลังเพลงช่วยปรับอารมณ์และเพิ่มสมาธิ',
    funScore: 5,
    steps: [
      'ตั้งธีมเพลย์ลิสต์ เช่น "เช้าวันอาทิตย์แดดอุ่น" หรือ "โฟกัสแบบไม่เครียด"',
      'ใส่เพลงโปรดที่รู้ใจอยู่แล้ว 6 เพลง',
      'ลองค้นหาเพลงใหม่จากศิลปินที่ไม่เคยฟังอีก 4 เพลงมาเติมสีสัน',
      'เรียงลำดับเพลงให้จังหวะไหลลื่นตั้งแต่ต้นจนจบ',
    ],
  },
  {
    id: 'curated-15',
    title: 'มินิเวิร์กเอาต์บอดี้เวท 15 นาทีเรียกเหงื่อแบบไม่ใช้อุปกรณ์',
    summary: 'ปลุกพลังงานด้วยท่าพื้นฐานสั้นๆ อย่าง Squat, Push-up และ Plank สลับพักสั้นๆ เสร็จแล้วร่างกายกระปรี้กระเปร่าทันที',
    category: 'fitness',
    durationMinutes: 15,
    place: 'home',
    energy: 'high',
    cost: 'free',
    benefitTag: 'หลั่งสารเอ็นดอร์ฟินและเสริมความแข็งแรงของร่างกาย',
    funScore: 4,
    steps: [
      'วอร์มอัพหมุนข้อต่อและย่ำเท้าอยู่กับที่ 2 นาที',
      'ทำ Squat 15 ครั้ง + Push-up (หรือคุกเข่า) 10 ครั้ง + Plank 30 วินาที',
      'พัก 45 วินาทีแล้ววนซ้ำให้ครบ 3 รอบตามจังหวะตัวเอง',
      'คูลดาวน์ยืดขาและแขนพร้อมดื่มน้ำเปล่า 1 แก้ว',
    ],
  },
  {
    id: 'curated-16',
    title: 'ออกไปนั่งอ่านหนังสือหรือเขียนไอเดียที่คาเฟ่หรือสวนสาธารณะ',
    summary: 'เปลี่ยนบรรยากาศจากห้องเดิมๆ หยิบหนังสือที่ดองไว้หรือสมุดเปล่าออกไปรับลม สมองมักคิดอะไรใหม่ๆ ได้ดีขึ้นเมื่อเปลี่ยนสถานที่',
    category: 'mindful',
    durationMinutes: 60,
    place: 'outside',
    energy: 'medium',
    cost: 'low',
    benefitTag: 'เปลี่ยนบรรยากาศเติมแรงบันดาลใจและอ่านหนังสือได้มากขึ้น',
    funScore: 5,
    steps: [
      'เลือกหนังสือที่อยากอ่านค้างไว้ 1 เล่มและสมุดโน้ตเล็ก',
      'เปิดโหมดห้ามรบกวนบนมือถือเป็นเวลา 45 นาที',
      'อ่านให้จบอย่างน้อย 1–2 บทแล้วขีดเส้นประโยคที่โดนใจ',
      'เขียนสรุปสั้นๆ 3 บรรทัดว่าได้ข้อคิดอะไรจากวันนี้',
    ],
  },
  {
    id: 'curated-17',
    title: 'เคลียร์กล่องอีเมลและยกเลิกสมัครจดหมายข่าวที่ไม่อ่าน',
    summary: 'กด Unsubscribe อีเมลโปรโมชันรกตา 10 เจ้าแรกที่เจอ ช่วยให้กล่องจดหมายโล่งสะอาดและไม่เสียสมาธิในวันทำงาน',
    category: 'organize',
    durationMinutes: 10,
    place: 'anywhere',
    energy: 'low',
    cost: 'free',
    benefitTag: 'ลดสิ่งรบกวนรายวันและหาอีเมลสำคัญเจอง่ายขึ้น',
    funScore: 3,
    steps: [
      'พิมพ์คำว่า "unsubscribe" ในช่องค้นหาอีเมล',
      'เลือกจดหมายข่าวที่ไม่เคยเปิดอ่านเลยอย่างน้อย 10 เจ้าแล้วกดยกเลิก',
      'ลบหรือเก็บเข้าคลังอีเมลเก่าของร้านเหล่านั้นพร้อมกัน',
      'ชมกล่องข้อความที่สะอาดตาขึ้นอย่างเห็นได้ชัด',
    ],
  },
  {
    id: 'curated-18',
    title: 'ชวนคนในบ้านหรือเพื่อนเล่นบอร์ดเกมหรือเกมทายคำ 30 นาที',
    summary: 'วางหน้าจอแยกกันแล้วหันหน้ามาหัวเราะด้วยกัน เกมง่ายๆ อย่างทายคำใบ้ 20 คำถาม หรือบอร์ดเกมกล่องโปรดสร้างความทรงจำได้ดีสุดๆ',
    category: 'social',
    durationMinutes: 30,
    place: 'home',
    energy: 'medium',
    cost: 'free',
    benefitTag: 'สร้างเสียงหัวเราะและช่วงเวลาคุณภาพร่วมกัน',
    funScore: 5,
    steps: [
      'เลือกเกมที่กติกาง่าย เริ่มเล่นได้ภายใน 3 นาที',
      'ตกลงเดิมพันสนุกๆ เช่น คนแพ้เลี้ยงน้ำหรือล้างแก้ว',
      'เล่นอย่างเต็มที่ 2–3 รอบแบบไม่ก้มดูแชต',
      'คุยแลกเปลี่ยนจังหวะฮาที่สุดของเกมหลังจบ',
    ],
  },
  {
    id: 'curated-19',
    title: 'ลองวางแผนทริปในฝันฉบับ 2 วัน 1 คืน',
    summary: 'ปักหมุดร้านอร่อย คาเฟ่ลับ และที่เที่ยวธรรมชาติที่อยากไปจริงๆ ทำเป็นมินิแพลนไว้เลย พอมีวันหยุดจะได้ออกเดินทางได้ทันที',
    category: 'creative',
    durationMinutes: 30,
    place: 'anywhere',
    energy: 'low',
    cost: 'free',
    benefitTag: 'สร้างแรงบันดาลใจและมีแผนเที่ยวพร้อมใช้จริง',
    funScore: 5,
    steps: [
      'เลือกจังหวัดหรือย่านที่อยากไปแต่ยังไม่เคยไปสักที',
      'ปักหมุด 3 จุดไฮไลต์: ที่กิน ที่เดินเล่น และที่พักบรรยากาศดี',
      'ลองคำนวณงบประมาณคร่าวๆ เพื่อให้จับต้องได้จริง',
      'ส่งแพลนชวนเพื่อนหรือเก็บไว้ในลิสต์ทริปหน้า',
    ],
  },
  {
    id: 'curated-20',
    title: 'ตรวจสุขภาพการเงินฉบับเร็ว 15 นาที',
    summary: 'เปิดดูรายการสมัครสมาชิก (Subscriptions) รายเดือนและรายจ่ายสัปดาห์ที่ผ่านมา เจอค่าบริการที่ลืมยกเลิกอาจประหยัดเงินได้หลักพันต่อปี',
    category: 'organize',
    durationMinutes: 15,
    place: 'home',
    energy: 'medium',
    cost: 'free',
    benefitTag: 'อุดรูรั่วทางการเงินและวางแผนออมได้แม่นขึ้น',
    funScore: 3,
    steps: [
      'ไล่ดูรายการตัดเงินอัตโนมัติในแอปธนาคารและ App Store',
      'ยกเลิกบริการที่ไม่ได้ใช้งานจริงในรอบ 30 วันที่ผ่านมา',
      'จดหมวดที่ใช้เงินมากสุด 3 อันดับของเดือนนี้',
      'ตั้งเป้ารางวัลเล็กๆ ให้ตัวเองจากเงินที่ประหยัดได้',
    ],
  },
  {
    id: 'curated-21',
    title: 'ฝึกเล่าเรื่อง 1 นาทีหน้ากระจกหรืออัดคลิปสั้นเก็บไว้ดูเอง',
    summary: 'เลือกเรื่องที่ชอบ 1 เรื่อง เช่น รีวิวหนังหรือหนังสือเล่มโปรด แล้วลองสรุปให้จบใน 60 วินาทีอย่างน่าฟัง ช่วยอัปสกิลการสื่อสารแบบก้าวกระโดด',
    category: 'upskill',
    durationMinutes: 10,
    place: 'home',
    energy: 'medium',
    cost: 'free',
    benefitTag: 'พัฒนาความมั่นใจและการสื่อสารให้กระชับน่าฟัง',
    funScore: 4,
    steps: [
      'เลือกเรื่องที่อินมากๆ 1 เรื่อง เช่น หนังที่เพิ่งดู หรือของที่ใช้ดี',
      'วางโครงสั้นๆ 3 ส่วน: เปิดเรื่องให้น่าสนใจ + ใจความหลัก + ปิดจบ',
      'ลองอัดคลิป 60 วินาทีดูเองโดยไม่หยุดกลางคัน',
      'เปิดดูเพื่อชมจุดแข็งของตัวเอง 2 อย่างและปรับ 1 อย่างในรอบที่สอง',
    ],
  },
  {
    id: 'curated-22',
    title: 'ปั่นจักรยานหรือวิ่งจ็อกกิ้งเบาๆ รับลมเย็นช่วงบ่ายแก่',
    summary: 'เปิดเพลงจังหวะสนุกแล้วออกไปเคลื่อนไหวกลางแจ้งแบบไม่ต้องสนความเร็ว เน้นชมวิวและปล่อยความคิดให้ลื่นไหล',
    category: 'fitness',
    durationMinutes: 45,
    place: 'outside',
    energy: 'high',
    cost: 'free',
    benefitTag: 'เพิ่มความฟิตหัวใจและสลัดความเหนื่อยล้าทางความคิด',
    funScore: 5,
    steps: [
      'เตรียมน้ำดื่มและยืดเส้นยืดสายเบาๆ ก่อนออกตัว 5 นาที',
      'เลือกเส้นทางสวนสาธารณะหรือทางปั่นที่ร่มรื่น',
      'รักษาจังหวะสบายๆ ที่ยังพูดเป็นประโยคได้ไม่หอบเกินไป',
      'แวะชมพระอาทิตย์ตกหรือพักหายใจลึกๆ ก่อนกลับบ้าน',
    ],
  },
  {
    id: 'curated-23',
    title: 'จัดมุมต้นไม้หรือลองเพาะผักสวนครัวในแก้วน้ำ',
    summary: 'รดน้ำ เช็ดใบ ตัดแต่งกิ่งแห้ง หรือลองแช่โคนต้นหอม/โหระพาในแก้วน้ำใส การได้ดูแลสิ่งมีชีวิตเล็กๆ ช่วยให้ใจเย็นและสดชื่นขึ้นมาก',
    category: 'mindful',
    durationMinutes: 20,
    place: 'home',
    energy: 'low',
    cost: 'free',
    benefitTag: 'เติมพื้นที่สีเขียวและฝึกความใจเย็นอย่างอ่อนโยน',
    funScore: 5,
    steps: [
      'สำรวจต้นไม้ที่มีในบ้าน เช็ดฝุ่นบนใบด้วยผ้าชุบน้ำหมาดๆ',
      'หรือเลือกโคนต้นหอม/ผักชีจากครัวมาแช่ในแก้วน้ำสะอาดริมหน้าต่าง',
      'จัดมุมให้รับแสงแดดรำไรที่เหมาะสม',
      'ถ่ายรูปวันที่ 1 เก็บไว้รอดูการเติบโตในสัปดาห์หน้า',
    ],
  },
  {
    id: 'curated-24',
    title: 'ออกไปเดินพิพิธภัณฑ์ นิทรรศการศิลปะ หรือห้องสมุดฟรีใกล้ตัว',
    summary: 'ให้วันหยุดครึ่งวันเต็มไปด้วยแรงบันดาลใจใหม่ๆ เดินชมงานศิลปะหรือหนังสือหายากแบบไม่ต้องรีบ แล้วแวะจดสิ่งที่สะดุดตา',
    category: 'social',
    durationMinutes: 90,
    place: 'outside',
    energy: 'medium',
    cost: 'low',
    benefitTag: 'เปิดรับแรงบันดาลใจใหม่ๆ และพักใจจากโลกออนไลน์',
    funScore: 5,
    steps: [
      'เช็กนิทรรศการฟรีหรือพิพิธภัณฑ์น่าสนใจที่เปิดในสัปดาห์นี้',
      'ชวนเพื่อนไปด้วย หรือไปเดินคนเดียวแบบตามใจตัวเองเต็มที่',
      'เลือกผลงานหรือมุมที่ชอบที่สุด 1 ชิ้นแล้วยืนดูรายละเอียดให้นานขึ้น 2 นาที',
      'แวะร้านอร่อยแถวนั้นปิดท้ายก่อนกลับบ้าน',
    ],
  },
];

const CURATED_MEDIA_ITEMS = [
  // มังงะ & มังฮวา (8 เรื่อง)
  {
    id: 'media-01',
    mediaType: 'manga',
    genre: 'action',
    title: 'Solo Leveling (โซโล เลเวลลิ่ง)',
    originLabel: 'มังฮวาเกาหลี',
    summary: 'ฮันเตอร์แรงก์ E ที่อ่อนแอที่สุดได้รับระบบลึกลับให้พัฒนาเลเวลได้ไร้ขีดจำกัด ภาพสีเต็มอลังการ ฉากต่อสู้ดุดัน อ่านลื่นแบบหยุดไม่อยู่',
    highlight: 'ลายเส้นสีจัดเต็ม จังหวะเร่งเร้าสะใจ เหมาะกับวันที่อยากได้ความมันส์',
    lengthLabel: '200 ตอน (จบแล้ว)',
    durationMinutes: 30,
    funScore: 5,
  },
  {
    id: 'media-02',
    mediaType: 'manga',
    genre: 'scifi_fantasy',
    title: 'Omniscient Reader (อ่านชะตาวันสิ้นโลก)',
    originLabel: 'มังฮวาเกาหลี',
    summary: 'พนักงานออฟฟิศธรรมดาที่เป็นผู้อ่านคนเดียวจนจบของนิยายวันสิ้นโลก ต้องเอาตัวรอดเมื่อโลกจริงกลายเป็นฉากในนิยายเรื่องนั้น',
    highlight: 'วางแผนชิงไหวชิงพริบฉลาดล้ำ พล็อตซับซ้อนชวนวิเคราะห์ทุกตอน',
    lengthLabel: '220+ ตอน (กำลังตีพิมพ์)',
    durationMinutes: 30,
    funScore: 5,
  },
  {
    id: 'media-03',
    mediaType: 'manga',
    genre: 'feelgood',
    title: 'Yotsuba&! (โยทสึบะ หนูเด๋อจอมป่วน)',
    originLabel: 'มังงะญี่ปุ่น',
    summary: 'ชีวิตประจำวันสุดสดใสของเด็กหญิงวัย 5 ขวบที่มองทุกเรื่องธรรมดาบนโลกให้กลายเป็นเรื่องมหัศจรรย์ อ่านแล้วหัวเราะและใจฟูทันที',
    highlight: 'ช่วยรีเซ็ตใจให้มองเห็นความสุขเล็กๆ รอบตัวอีกครั้ง',
    lengthLabel: '15+ เล่ม (อ่านจบในตอน)',
    durationMinutes: 20,
    funScore: 5,
  },
  {
    id: 'media-04',
    mediaType: 'manga',
    genre: 'thriller',
    title: 'Monster (คนปีศาจ)',
    originLabel: 'มังงะญี่ปุ่น',
    summary: 'ศัลยแพทย์หนุ่มตัดสินใจช่วยชีวิตเด็กชายคนหนึ่งแทนนักการเมืองใหญ่ โดยไม่รู้ว่าในอีก 9 ปีต่อมาเขาต้องออกตามล่าความจริงอันดำมืด',
    highlight: 'มังงะสืบสวนจิตวิทยาระดับตำนาน เล่าเรื่องลึกซึ้งเหมือนนิยายชั้นครู',
    lengthLabel: '18 เล่ม (จบแล้ว)',
    durationMinutes: 40,
    funScore: 5,
  },
  {
    id: 'media-05',
    mediaType: 'manga',
    genre: 'drama_inspire',
    title: 'Blue Period (บลูพีเรียด)',
    originLabel: 'มังงะญี่ปุ่น',
    summary: 'เด็กหนุ่มเรียนเก่งที่ใช้ชีวิตไปวันๆ ค้นพบความหลงใหลในภาพวาดและทุ่มสุดตัวเพื่อสอบเข้ามหาวิทยาลัยศิลปะอันดับหนึ่งของญี่ปุ่น',
    highlight: 'ได้ความรู้ศิลปะจริงและจุดไฟความกล้าในการเริ่มทำสิ่งที่รัก',
    lengthLabel: '15+ เล่ม',
    durationMinutes: 30,
    funScore: 5,
  },
  {
    id: 'media-06',
    mediaType: 'manga',
    genre: 'romcom',
    title: 'Skip and Loafer (จังหวะวัยรุ่น ว้าวุ่นหัวใจ)',
    originLabel: 'มังงะญี่ปุ่น',
    summary: 'สาวน้อยต่างจังหวัดผู้มุ่งมั่นย้ายมาเรียนมัธยมปลายในโตเกียวและค่อยๆ เติมความสดใสให้กลุ่มเพื่อนใหม่รอบตัวอย่างเป็นธรรมชาติ',
    highlight: 'ความสัมพันธ์ตัวละครอบอุ่น ละเมียดละไม ไม่มีดราม่าเกินจริง',
    lengthLabel: '10+ เล่ม',
    durationMinutes: 25,
    funScore: 5,
  },
  {
    id: 'media-07',
    mediaType: 'manga',
    genre: 'action',
    title: 'Eleceed (เอเลซีด)',
    originLabel: 'มังฮวาเกาหลี',
    summary: 'เด็กหนุ่มใจดีผู้มีพลังความเร็วต้องมาดูแลแมวอ้วนสุดกวนที่แท้จริงแล้วคือสุดยอดผู้มีพลังพิเศษอันดับต้นๆ ของโลก',
    highlight: 'ผสมฉากบู๊สุดเท่กับความน่ารักของแมวและมิตรภาพได้อย่างลงตัว',
    lengthLabel: '300+ ตอน (กำลังตีพิมพ์)',
    durationMinutes: 25,
    funScore: 5,
  },
  {
    id: 'media-08',
    mediaType: 'manga',
    genre: 'scifi_fantasy',
    title: 'Dungeon Meshi (สูตรลับตำรับดันเจียน)',
    originLabel: 'มังงะญี่ปุ่น',
    summary: 'ปาร์ตี้นักผจญภัยถังแตกที่ต้องลุยดันเจียนไปพร้อมกับปรุงอาหารจากมอนสเตอร์ เพื่อช่วยเพื่อนร่วมทีมกลับคืนมา',
    highlight: 'เวิลด์บิลดิ้งระบบนิเวศล้ำมาก ผสมความรู้การทำอาหารและอารมณ์ขันสุดเนียน',
    lengthLabel: '14 เล่ม (จบแล้ว)',
    durationMinutes: 30,
    funScore: 5,
  },

  // อนิเมะ (8 เรื่อง)
  {
    id: 'media-09',
    mediaType: 'anime',
    genre: 'scifi_fantasy',
    title: 'Frieren: คำอธิษฐานในวันที่จากลา',
    originLabel: 'อนิเมะญี่ปุ่น',
    summary: 'หลังปราบจอมมารสำเร็จ เอลฟ์จอมเวทผู้อายุยืนออกเดินทางอีกครั้งเพื่อเรียนรู้ความหมายของเวลาและผู้คนที่เธอเคยร่วมทาง',
    highlight: 'งานภาพและดนตรีระดับมาสเตอร์พีซ อบอุ่น ซึ้ง และชวนให้เห็นคุณค่าของทุกวัน',
    lengthLabel: '28 ตอน (ซีซัน 1)',
    durationMinutes: 25,
    funScore: 5,
  },
  {
    id: 'media-10',
    mediaType: 'anime',
    genre: 'romcom',
    title: 'SPY x FAMILY',
    originLabel: 'อนิเมะญี่ปุ่น',
    summary: 'สายลับ นักฆ่า และเด็กหญิงอ่านใจต้องมาสร้างครอบครัวปลอมๆ เพื่อภารกิจลับระดับชาติ แต่กลับเต็มไปด้วยความวุ่นวายสุดน่ารัก',
    highlight: 'ดูง่าย ผ่อนคลาย หัวเราะได้ทั้งครอบครัว เหมาะเปิดดูตอนกินข้าว',
    lengthLabel: '37 ตอน (2 ซีซัน)',
    durationMinutes: 25,
    funScore: 5,
  },
  {
    id: 'media-11',
    mediaType: 'anime',
    genre: 'action',
    title: 'Attack on Titan (ผ่าพิภพไททัน)',
    originLabel: 'อนิเมะญี่ปุ่น',
    summary: 'มนุษยชาติที่อาศัยอยู่หลังกำแพงสูงใหญ่ต้องลุกขึ้นต่อสู้กับไททันยักษ์และเปิดโปงความลับสะเทือนโลกที่ซ่อนอยู่เบื้องหลัง',
    highlight: 'พล็อตหักมุมระดับตำนาน ดนตรีประกอบทรงพลัง ดูจบแล้วติดตราตรึงใจ',
    lengthLabel: '4 ซีซัน (จบสมบูรณ์)',
    durationMinutes: 30,
    funScore: 5,
  },
  {
    id: 'media-12',
    mediaType: 'anime',
    genre: 'drama_inspire',
    title: 'Haikyu!! (ไฮคิว!! คู่ตบฟ้าประทาน)',
    originLabel: 'อนิเมะญี่ปุ่น',
    summary: 'เด็กหนุ่มร่างเล็กที่หลงใหลวอลเลย์บอลร่วมมือกับเซ็ตเตอร์คู่ปรับเพื่อพาทีมโรงเรียนกลับขึ้นสู่เวทีระดับประเทศอีกครั้ง',
    highlight: 'เติมไฟในการพัฒนาตัวเองและเข้าใจพลังของการทำงานเป็นทีมอย่างแท้จริง',
    lengthLabel: '4 ซีซัน + เดอะมูฟวี่',
    durationMinutes: 25,
    funScore: 5,
  },
  {
    id: 'media-13',
    mediaType: 'anime',
    genre: 'thriller',
    title: 'Odd Taxi (อ็อดด์ แท็กซี่)',
    originLabel: 'อนิเมะญี่ปุ่น',
    summary: 'คนขับแท็กซี่พูดน้อยค่อยๆ เชื่อมโยงบทสนทนาของเหล่าผู้โดยสารประหลาดจนกลายเป็นคดีคนหายสุดซับซ้อนกลางกรุงโตเกียว',
    highlight: 'บทสนทนาเฉียบคม หักมุมขั้นสุด จบกระชับใน 13 ตอนไม่มีน้ำ',
    lengthLabel: '13 ตอน (จบแล้ว)',
    durationMinutes: 25,
    funScore: 5,
  },
  {
    id: 'media-14',
    mediaType: 'anime',
    genre: 'feelgood',
    title: 'Yuru Camp (แคมป์สบายสไตล์สาวๆ)',
    originLabel: 'อนิเมะญี่ปุ่น',
    summary: 'กลุ่มนักเรียนสาวชมรมกิจกรรมกลางแจ้งออกกางเต็นท์ ต้มบะหมี่ร้อนๆ และชมวิวภูเขาไฟฟูจิในฤดูหนาวอย่างสบายใจ',
    highlight: 'อนิเมะฮีลใจอันดับหนึ่ง ดูแล้วหายเหนื่อยและอยากจัดทริปเที่ยวธรรมชาติ',
    lengthLabel: '3 ซีซัน',
    durationMinutes: 25,
    funScore: 5,
  },
  {
    id: 'media-15',
    mediaType: 'anime',
    genre: 'thriller',
    title: 'สืบคดีปริศนา หมอยาตำรับโคมแดง',
    originLabel: 'อนิเมะญี่ปุ่น',
    summary: 'เมาเมา สาวน้อยคลั่งสมุนไพรและพิษถูกดึงเข้าวังหลังและใช้ความรู้ทางเภสัชวิทยาคลี่คลายปริศนาลึกลับทีละคดี',
    highlight: 'นางเอกฉลาดมีเสน่ห์ ได้เกร็ดความรู้สมุนไพรและไขคดีสนุกทุกตอน',
    lengthLabel: '24+ ตอน',
    durationMinutes: 25,
    funScore: 5,
  },
  {
    id: 'media-16',
    mediaType: 'anime',
    genre: 'drama_inspire',
    title: 'Bocchi the Rock! (บจจิ เดอะ ร็อก!)',
    originLabel: 'อนิเมะญี่ปุ่น',
    summary: 'สาวขี้อายขั้นสุดที่ฝึกกีตาร์คนเดียวในตู้เสื้อผ้าได้ถูกชวนเข้าวงดนตรีร็อกและต้องฝ่าความกลัวเพื่อขึ้นเวทีแสดงสดจริง',
    highlight: 'ตลกสร้างสรรค์ เพลงร็อกเพราะมาก และให้กำลังใจชาวอินโทรเวิร์ตสุดๆ',
    lengthLabel: '12 ตอน (จบซีซัน 1)',
    durationMinutes: 25,
    funScore: 5,
  },

  // หนัง (8 เรื่อง)
  {
    id: 'media-17',
    mediaType: 'movie',
    genre: 'drama_inspire',
    title: 'The Secret Life of Walter Mitty',
    originLabel: 'หนังฮอลลีวูด',
    summary: 'พนักงานจัดเก็บฟิล์มภาพถ่ายขี้ฝันตัดสินใจออกเดินทางข้ามโลกจริงเพื่อตามหาฟิล์มหมายเลข 25 สำหรับขึ้นปกนิตยสารฉบับสุดท้าย',
    highlight: 'ภาพสวยระดับโปสการ์ด ดูจบแล้วอยากลุกออกไปใช้ชีวิตให้เต็มที่',
    lengthLabel: '1 ชม. 54 นาที',
    durationMinutes: 115,
    funScore: 5,
  },
  {
    id: 'media-18',
    mediaType: 'movie',
    genre: 'thriller',
    title: 'Knives Out (ฆาตกรรมหรรษา ใครฆ่าคุณปู่)',
    originLabel: 'หนังฮอลลีวูด',
    summary: 'นักสืบยอดฝีมือถูกเรียกมาสืบคดีการเสียชีวิตของนักเขียนนิยายอาชญากรรมมหาเศรษฐี ท่ามกลางครอบครัวที่ทุกคนดูมีพิรุธไปหมด',
    highlight: 'สืบสวนสนุก ลุ้นเพลิน มีอารมณ์ขันแสบๆ ชวนเดาตัวคนร้ายจนนาทีสุดท้าย',
    lengthLabel: '2 ชม. 10 นาที',
    durationMinutes: 130,
    funScore: 5,
  },
  {
    id: 'media-19',
    mediaType: 'movie',
    genre: 'scifi_fantasy',
    title: 'Interstellar (ทะยานดาวกู้โลก)',
    originLabel: 'หนังไซไฟ',
    summary: 'อดีตนักบินอวกาศต้องออกเดินทางผ่านรูหนอนข้ามกาแล็กซีเพื่อหาดาวบ้านใหม่ให้มนุษยชาติ พร้อมความผูกพันระหว่างพ่อและลูกสาว',
    highlight: 'วิทยาศาสตร์อวกาศสุดยิ่งใหญ่ ผสานดราม่าซึ้งกินใจและดนตรี Hans Zimmer',
    lengthLabel: '2 ชม. 49 นาที',
    durationMinutes: 170,
    funScore: 5,
  },
  {
    id: 'media-20',
    mediaType: 'movie',
    genre: 'feelgood',
    title: 'Chef (เชฟจงเจริญ)',
    originLabel: 'หนังคอมเมดี้-อาหาร',
    summary: 'เชฟฝีมือดีลาออกจากร้านหรูเพื่อซื้อรถฟู้ดทรักขายแซนด์วิชคิวบา ออกเดินทางทั่วอเมริกากับลูกชายเพื่อตามหาความสุขในการทำอาหารอีกครั้ง',
    highlight: 'ดูเพลินไร้พิษภัย ภาพอาหารน่ากินสุดๆ และเต็มไปด้วยพลังบวกของครอบครัว',
    lengthLabel: '1 ชม. 54 นาที',
    durationMinutes: 115,
    funScore: 5,
  },
  {
    id: 'media-21',
    mediaType: 'movie',
    genre: 'romcom',
    title: 'About Time (ย้อนเวลาให้เธอปิ๊งรัก)',
    originLabel: 'หนังโรแมนติกอังกฤษ',
    summary: 'ชายหนุ่มวัย 21 รู้ความลับว่าผู้ชายในตระกูลย้อนเวลาได้ เขาจึงใช้พลังนี้ตามหาความรักและเรียนรู้การใช้ชีวิตในทุกวันให้คุ้มค่า',
    highlight: 'มากกว่าหนังรัก แต่สอนให้เราซึมซับความสุขในวันธรรมดาอย่างลึกซึ้ง',
    lengthLabel: '2 ชม. 3 นาที',
    durationMinutes: 125,
    funScore: 5,
  },
  {
    id: 'media-22',
    mediaType: 'movie',
    genre: 'action',
    title: 'Spider-Man: Into the Spider-Verse',
    originLabel: 'แอนิเมชันแอ็กชัน',
    summary: 'ไมล์ส มอราเลส วัยรุ่นบรู๊กลินได้รับพลังแมงมุมและต้องร่วมทีมกับสไปเดอร์แมนจากหลากมิติเพื่อหยุดเครื่องเปิดประตูจักรวาล',
    highlight: 'งานศิลป์สไตล์คอมิกส์สุดล้ำ จังหวะมันส์ เพลงประกอบเท่จัดเต็มทุกฉาก',
    lengthLabel: '1 ชม. 57 นาที',
    durationMinutes: 120,
    funScore: 5,
  },
  {
    id: 'media-23',
    mediaType: 'movie',
    genre: 'scifi_fantasy',
    title: 'Everything Everywhere All at Once',
    originLabel: 'หนังไซไฟ-ดราม่า',
    summary: 'แม่เจ้าของร้านซักรีดที่ชีวิตวุ่นวายสุดขีดต้องกระโดดข้ามมัลติเวิร์สไปดึงทักษะของตัวเองในโลกคู่ขนานมาช่วยโลกและครอบครัว',
    highlight: 'จินตนาการหลุดกรอบสุดขั้ว ทั้งฮา มันส์ และซึ้งเรื่องความสัมพันธ์แม่ลูก',
    lengthLabel: '2 ชม. 19 นาที',
    durationMinutes: 140,
    funScore: 5,
  },
  {
    id: 'media-24',
    mediaType: 'movie',
    genre: 'feelgood',
    title: 'หลานม่า (How to Make Millions Before Grandma Dies)',
    originLabel: 'หนังไทย',
    summary: 'หลานชายวัยรุ่นลาออกจากเกมแคสเตอร์มาดูแลอาม่าที่ป่วยหวังมรดก แต่ช่วงเวลาที่ได้อยู่ด้วยกันกลับเปลี่ยนหัวใจของทั้งคู่ไปตลอดกาล',
    highlight: 'เล่าเรื่องครอบครัวไทยได้สมจริง อบอุ่นปนน้ำตา และทำให้คิดถึงคนที่บ้าน',
    lengthLabel: '2 ชม. 5 นาที',
    durationMinutes: 125,
    funScore: 5,
  },

  // ซีรีส์ (8 เรื่อง)
  {
    id: 'media-25',
    mediaType: 'series',
    genre: 'feelgood',
    title: 'Hospital Playlist (เพลย์ลิสต์ชุดกาวน์)',
    originLabel: 'ซีรีส์เกาหลี',
    summary: 'เรื่องราวอบอุ่นหัวใจของแก๊งคุณหมอเพื่อนซี้ 5 คนที่ทำงานในโรงพยาบาลเดียวกันและรวมตัวซ้อมวงดนตรีหลังเลิกเวร',
    highlight: 'ครบรสทั้งเสียงหัวเราะ น้ำตา เพลงเพราะ และมิตรภาพวัยทำงานที่ดูแล้วสบายใจ',
    lengthLabel: '2 ซีซัน (24 ตอน)',
    durationMinutes: 75,
    funScore: 5,
  },
  {
    id: 'media-26',
    mediaType: 'series',
    genre: 'action',
    title: 'Moving (มูฟวิ่ง)',
    originLabel: 'ซีรีส์เกาหลี',
    summary: 'เด็กมัธยมปลายที่ซ่อนพลังเหนือมนุษย์กับพ่อแม่ที่ปกปิดอดีตสายลับ ต้องลุกขึ้นปกป้องกันและกันเมื่อภัยร้ายเริ่มคืบคลานเข้ามา',
    highlight: 'ซูเปอร์ฮีโร่สายเอเชียที่เขียนบทครอบครัวและแอ็กชันได้เข้มข้นสุดยอด',
    lengthLabel: '20 ตอน (จบแล้ว)',
    durationMinutes: 50,
    funScore: 5,
  },
  {
    id: 'media-27',
    mediaType: 'series',
    genre: 'thriller',
    title: 'Signal (สัญญาณลับ ล่าข้ามเวลา)',
    originLabel: 'ซีรีส์เกาหลี',
    summary: 'นักวิเคราะห์พฤติกรรมอาชญากรในยุคปัจจุบันติดต่อกับนักสืบจากอดีตผ่านวิทยุสื่อสารเก่า เพื่อร่วมกันไขคดีเย็นที่ปิดไม่ลง',
    highlight: 'ซีรีส์สืบสวนระดับขึ้นหิ้ง ลุ้นระทึกทุกตอนและสะท้อนประเด็นสังคมได้คมคาย',
    lengthLabel: '16 ตอน (จบแล้ว)',
    durationMinutes: 65,
    funScore: 5,
  },
  {
    id: 'media-28',
    mediaType: 'series',
    genre: 'drama_inspire',
    title: 'Ted Lasso (เท็ด แลสโซ)',
    originLabel: 'ซีรีส์ฝรั่ง',
    summary: 'โค้ชอเมริกันฟุตบอลสุดมองโลกในแง่ดีถูกจ้างมาคุมทีมฟุตบอลพรีเมียร์ลีกอังกฤษทั้งที่ไม่รู้กติกา แต่กลับเปลี่ยนใจทุกคนด้วยความจริงใจ',
    highlight: 'ตลกฉลาด อบอุ่นใจ และให้บทเรียนภาวะผู้นำกับสุขภาพจิตแบบไม่ยัดเยียด',
    lengthLabel: '3 ซีซัน (จบแล้ว)',
    durationMinutes: 35,
    funScore: 5,
  },
  {
    id: 'media-29',
    mediaType: 'series',
    genre: 'romcom',
    title: 'Hometown Cha-Cha-Cha',
    originLabel: 'ซีรีส์เกาหลี',
    summary: 'ทันตแพทย์สาวเมืองกรุงย้ายมาเปิดคลินิกในหมู่บ้านริมทะเลสุดน่ารักและได้พบกับหัวหน้าฮง ชายหนุ่มสารพัดช่างขวัญใจชาวบ้าน',
    highlight: 'วิวทะเลฮีลสายตา เคมีพระนางละมุน และเรื่องราวชาวบ้านที่ชวนยิ้มทุกตอน',
    lengthLabel: '16 ตอน (จบแล้ว)',
    durationMinutes: 75,
    funScore: 5,
  },
  {
    id: 'media-30',
    mediaType: 'series',
    genre: 'thriller',
    title: 'Alice in Borderland (อลิสในแดนมรณะ)',
    originLabel: 'ซีรีส์ญี่ปุ่น',
    summary: 'เกมเมอร์หนุ่มและเพื่อนหลุดเข้าไปในโตเกียวร้างที่บังคับให้ผู้คนต้องเล่นเกมเอาชีวิตรอดตามหน้าไพ่เพื่อต่ออายุวีซ่า',
    highlight: 'เกมวัดกึ๋นและไหวพริบสุดระทึก งานสร้างอลังการ ลุ้นจนนั่งไม่ติดเก้าอี้',
    lengthLabel: '2 ซีซัน (16 ตอน)',
    durationMinutes: 50,
    funScore: 5,
  },
  {
    id: 'media-31',
    mediaType: 'series',
    genre: 'scifi_fantasy',
    title: 'Dark (ดาร์ก)',
    originLabel: 'ซีรีส์เยอรมัน',
    summary: 'การหายตัวไปของเด็กในเมืองเล็กๆ เปิดโปงความลับข้ามรุ่นของ 4 ครอบครัวที่พันเกี่ยวกันผ่านวังวนแห่งกาลเวลา',
    highlight: 'ซีรีส์ไซไฟย้อนเวลาที่ผูกปมเนียนและสมบูรณ์แบบที่สุดเรื่องหนึ่งของโลก',
    lengthLabel: '3 ซีซัน (26 ตอน จบแล้ว)',
    durationMinutes: 55,
    funScore: 5,
  },
  {
    id: 'media-32',
    mediaType: 'series',
    genre: 'thriller',
    title: 'สาธุ (The Believers)',
    originLabel: 'ซีรีส์ไทย',
    summary: 'สามเพื่อนสตาร์ตอัปที่ติดหนี้ก้อนโตตัดสินใจใช้กลยุทธ์การตลาดสมัยใหม่เข้าไปบริหารจัดการวัดเพื่อปลดหนี้ ก่อนเรื่องจะบานปลายเกินควบคุม',
    highlight: 'ซีรีส์ไทยบทเฉียบคม จังหวะตื่นเต้น และชวนขบคิดเรื่องศรัทธากับธุรกิจ',
    lengthLabel: '9 ตอน (ซีซัน 1)',
    durationMinutes: 45,
    funScore: 5,
  },
];

let seedPromise = null;
let catalogSeeded = false;

async function ensureCuratedCatalog() {
  if (catalogSeeded) {
    return {
      seeded: true,
      activitiesCount: CURATED_ACTIVITIES.length,
      mediaCount: CURATED_MEDIA_ITEMS.length,
    };
  }
  if (!seedPromise) {
    seedPromise = (async () => {
      const actCol = db.collection('activities');
      const mediaCol = db.collection('mediaItems');

      const [existingActs, existingMedia] = await Promise.all([
        actCol.where('isCurated', '==', true).select().get(),
        mediaCol.where('isCurated', '==', true).select().get(),
      ]);

      let insertedActs = 0;
      if (existingActs.size < CURATED_ACTIVITIES.length) {
        const batch = db.batch();
        for (const item of CURATED_ACTIVITIES) {
          const docRef = actCol.doc(item.id);
          const snap = await docRef.get();
          if (!snap.exists) {
            batch.set(docRef, {
              ownerId: 'system',
              isCurated: true,
              isPublic: true,
              title: item.title,
              summary: item.summary,
              category: item.category,
              durationMinutes: item.durationMinutes,
              place: item.place,
              energy: item.energy,
              cost: item.cost,
              benefitTag: item.benefitTag,
              funScore: item.funScore,
              steps: item.steps,
              createdAt: FieldValue.serverTimestamp(),
              updatedAt: FieldValue.serverTimestamp(),
            });
            insertedActs += 1;
          }
        }
        if (insertedActs > 0) {
          await batch.commit();
        }
      }

      let insertedMedia = 0;
      if (existingMedia.size < CURATED_MEDIA_ITEMS.length) {
        const batch = db.batch();
        for (const item of CURATED_MEDIA_ITEMS) {
          const docRef = mediaCol.doc(item.id);
          const snap = await docRef.get();
          if (!snap.exists) {
            batch.set(docRef, {
              ownerId: 'system',
              isCurated: true,
              isPublic: true,
              mediaType: item.mediaType,
              genre: item.genre,
              title: item.title,
              originLabel: item.originLabel,
              summary: item.summary,
              highlight: item.highlight,
              lengthLabel: item.lengthLabel,
              durationMinutes: item.durationMinutes,
              funScore: item.funScore,
              createdAt: FieldValue.serverTimestamp(),
              updatedAt: FieldValue.serverTimestamp(),
            });
            insertedMedia += 1;
          }
        }
        if (insertedMedia > 0) {
          await batch.commit();
        }
      }

      catalogSeeded = true;
      return {
        seeded: true,
        activitiesCount: CURATED_ACTIVITIES.length,
        mediaCount: CURATED_MEDIA_ITEMS.length,
        insertedActs,
        insertedMedia,
      };
    })().catch((err) => {
      seedPromise = null;
      throw err;
    });
  }
  return seedPromise;
}

const app = express();
app.use(express.json());

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', service: 'plearnwela' });
});

app.get('/api/catalog/ensure', async (_req, res) => {
  try {
    const result = await ensureCuratedCatalog();
    res.json(result);
  } catch (err) {
    console.error('Catalog seed error:', err);
    res.status(500).json({ error: 'Unable to initialize activity catalog' });
  }
});

const distDir = path.join(__dirname, 'dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir, { index: 'index.html' }));
  app.get('*', (_req, res) => {
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

const PORT = Number(process.env.PORT) || 8080;
const HOST = process.env.K_SERVICE ? '0.0.0.0' : '127.0.0.1';

app.listen(PORT, HOST, () => {
  console.log(`PlearnWela listening on http://localhost:${PORT}`);
  ensureCuratedCatalog()
    .then((info) => console.log('Curated catalog ready in Firestore:', info))
    .catch((err) => console.warn('Deferred catalog seed (will retry on request):', err.message));
});
