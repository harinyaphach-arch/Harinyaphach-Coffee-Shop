## LJ-001: เริ่มต้นสร้างโครงสร้าง repo ร้านกาแฟ
- Week: 1
- Topic: git, web foundation
- Problem: ยังไม่เห็นภาพการจัดโครงสร้างโปรเจกต์ให้สะอาด
- Evidence: สร้างโฟลเดอร์ Harinyaphach-Coffee-Shop พร้อม .gitignore และ README.md
- Verification: ตรวจโครงสร้างโฟลเดอร์และใช้ git status
- Lesson: เริ่มงานด้วยการวางโครงสร้างและ .gitignore ก่อนเขียนโค้ดช่วยป้องกันไฟล์ขยะและ .env หลุดเข้า repo
- Tags: git, web-basics, repo-hygiene
- RAG ready: true

## LJ-002: แยกโครงสร้าง Frontend (React) และ Backend (Express)
- Week: 6-9
- Topic: react, express, rest-api
- Problem: ต้องการให้หน้าร้านแสดงเมนู ค้นหา สั่งซื้อ และเก็บประวัติได้จริง
- Evidence: แยกโฟลเดอร์ frontend (พอร์ต 5173) และ backend (พอร์ต 3001) เชื่อมกันผ่าน Vite proxy
- Decision: ใช้ GET /api/drinks, GET /api/orders, POST /api/orders และ DELETE /api/orders/:id
- Verification: ทดสอบเปิดทั้งสองฝั่งและเช็ก Network panel ใน DevTools
- Lesson: แยกหน้าที่ชัดเจนระหว่างหน้าจอ (React) กับการตรวจข้อมูลและคำนวณราคา (Express)
- Tags: react, express, fullstack
- RAG ready: true
