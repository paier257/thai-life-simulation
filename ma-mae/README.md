# มาแหม๊! (MA MAE!) — Thai Night Market Survivors

เกม 2D แนว Manga Horde Survival ธีมตลาดนัดไทย เล่นผ่านเว็บเบราว์เซอร์

## เปิดเล่น
- GitHub Pages: https://paier257.github.io/thai-life-simulation/ma-mae/
- เปิดผ่าน GitHub Pages หรือเว็บเซิร์ฟเวอร์ในเครื่อง เช่น VS Code Live Server
- หลังอัปเดตเกม หากยังเห็นเวอร์ชันเดิม ให้กด Ctrl + F5 เพื่อรีโหลดไฟล์

## วิธีเล่น
- กด **เริ่มลุยตลาด!** และเลือกตัวละคร
- เดินด้วย W/A/S/D หรือปุ่มลูกศร (มือถือมีปุ่มควบคุมบนจอ)
- ตัวละครโจมตีศัตรูอัตโนมัติ
- เก็บลูกแก้ว EXP เพื่อเพิ่มเลเวลและเลือกอัปเกรด
- เก็บชิ้นส่วนจากหีบเพื่อนำไปผสมอาวุธ
- ใช้ Q หรือปุ่มไม้ตายเมื่อพร้อม
- เปลี่ยนคลาสและรวบรวมลูกน้องเพื่อช่วยต่อสู้

## เทคโนโลยี
- HTML5, CSS3, JavaScript
- Canvas 2D
- JavaScript แบบแยกไฟล์ (ordered classic scripts) เพื่อรักษาการทำงานร่วมกันของ state และฟังก์ชันเดิม

## โครงสร้างไฟล์

```
ma-mae/
├── index.html
├── style.css
├── js/
│   ├── core.js          # Canvas, state, character data, world
│   ├── world-render.js  # วาดตลาดและตัวละคร
│   ├── entities.js      # ศัตรู, EXP, หีบ, การกำจัดศัตรู
│   ├── companions.js    # ระบบลูกน้อง
│   ├── combat.js        # การโจมตีและอัปเกรด
│   ├── lifecycle.js     # HUD, เริ่มเกม, จบเกม
│   ├── simulation.js    # Game simulation / tick
│   ├── renderer.js      # วาดเฟรมเกม
│   ├── abilities.js     # ผสมอาวุธ, Ultimate, เปลี่ยนคลาส
│   ├── engine.js        # Animation loop
│   └── input.js         # คีย์บอร์ด, ทัช, ปุ่ม UI
└── README.md
```

> ไฟล์ JavaScript โหลดด้วย `defer` ตามลำดับใน `index.html` และใช้ global lexical scope ร่วมกันเพื่อรักษาโค้ดเดิมระหว่างการแยกโมดูล ขั้นถัดไปจึงค่อยย้ายไปเป็น ES Modules พร้อม dependency injection โดยไม่เปลี่ยน gameplay พร้อมกัน

## Roadmap Version 2.0
1. Phase 1: แยก HTML, CSS และ JavaScript
2. Phase 2: แบ่ง JavaScript ตามขอบเขตระบบเกม
3. Phase 3: เพิ่มบอสและระบบด่าน
4. Phase 4: เพิ่มระบบปลดล็อกและบันทึกความก้าวหน้าถาวร

## ขอบเขตการทดสอบ
ตรวจ syntax ของ JavaScript ที่นำมาต่อกันตามลำดับ, การอ้างอิงไฟล์, และ DOM IDs แบบ static แล้ว การตรวจนี้ยังไม่ใช่การทดสอบเล่นจริงใน browser หรือบนมือถือ
