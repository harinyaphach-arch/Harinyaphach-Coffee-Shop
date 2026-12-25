import express from 'express';
import { randomUUID } from 'node:crypto';
import { drinks } from './drinks.js';
import { isDbConnected } from './db.js';
import { Order } from './models/Order.js';

export const app = express();
app.use(express.json());

// เก็บออเดอร์ชั่วคราวกรณีไม่ได้ต่อ MongoDB
let memoryOrders = [];

// แปลงข้อมูลจาก MongoDB ให้มีฟิลด์ id เหมือนกัน
function formatOrder(doc) {
  return {
    id: String(doc._id),
    customerName: doc.customerName,
    comment: doc.comment,
    items: doc.items,
    totalPrice: doc.totalPrice,
    createdAt: doc.createdAt,
  };
}

// 1. เช็กสถานะเซิร์ฟเวอร์
app.get('/health', (req, res) => {
  res.json({ status: 'ok', service: 'harinyaphach-coffee-api' });
});

// 2. ดึงรายการเมนูเครื่องดื่ม
app.get('/api/drinks', (req, res) => {
  res.json({ data: drinks });
});

// 3. ดึงประวัติคำสั่งซื้อล่าสุด
app.get('/api/orders', async (req, res, next) => {
  try {
    if (isDbConnected) {
      const docs = await Order.find().sort({ createdAt: -1 }).limit(10);
      return res.json({ data: docs.map(formatOrder) });
    }
    res.json({ data: memoryOrders });
  } catch (error) {
    next(error);
  }
});

// 4. สร้างคำสั่งซื้อใหม่ (ตรวจข้อมูล + คำนวณราคารวมฝั่ง Backend)
app.post('/api/orders', async (req, res, next) => {
  try {
    const customerName = String(req.body.customerName || '').trim();
    const comment = String(req.body.comment || '').trim();
    const items = Array.isArray(req.body.items) ? req.body.items : [];

    if (customerName.length < 2) {
      return res.status(422).json({ title: 'กรุณากรอกชื่อลูกค้าอย่างน้อย 2 ตัวอักษร' });
    }

    if (items.length === 0) {
      return res.status(422).json({ title: 'กรุณาเลือกเครื่องดื่มลงตะกร้าอย่างน้อย 1 รายการ' });
    }

    // ตรวจสอบราคาจริงจากเมนูฝั่งเซิร์ฟเวอร์และคำนวณยอดรวม
    const verifiedItems = [];
    let totalPrice = 0;

    for (const item of items) {
      const found = drinks.find((d) => d.id === item.id);
      const quantity = Number(item.quantity);
      if (!found || !Number.isInteger(quantity) || quantity < 1) {
        return res.status(422).json({ title: 'ข้อมูลรายการเครื่องดื่มไม่ถูกต้อง' });
      }
      verifiedItems.push({ name: found.name, price: found.price, quantity });
      totalPrice += found.price * quantity;
    }

    if (isDbConnected) {
      const created = await Order.create({
        customerName,
        comment,
        items: verifiedItems,
        totalPrice,
      });
      return res.status(201).json({ data: formatOrder(created) });
    }

    const newOrder = {
      id: randomUUID(),
      customerName,
      comment,
      items: verifiedItems,
      totalPrice,
      createdAt: new Date().toISOString(),
    };
    memoryOrders.unshift(newOrder);
    res.status(201).json({ data: newOrder });
  } catch (error) {
    next(error);
  }
});

// 5. ลบคำสั่งซื้อ
app.delete('/api/orders/:id', async (req, res, next) => {
  try {
    const { id } = req.params;
    if (isDbConnected) {
      const deleted = await Order.findByIdAndDelete(id);
      if (!deleted) return res.status(404).json({ title: 'ไม่พบคำสั่งซื้อ' });
      return res.status(204).end();
    }

    const beforeCount = memoryOrders.length;
    memoryOrders = memoryOrders.filter((order) => order.id !== id);
    if (memoryOrders.length === beforeCount) {
      return res.status(404).json({ title: 'ไม่พบคำสั่งซื้อ' });
    }
    res.status(204).end();
  } catch (error) {
    next(error);
  }
});

// จัดการเส้นทางที่ไม่พบ (404)
app.use((req, res) => {
  res.status(404).json({ title: 'ไม่พบ API ที่เรียกใช้งาน' });
});

// จัดการข้อผิดพลาดทั่วไป (400 / 500)
app.use((error, req, res, next) => {
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ title: 'รูปแบบ JSON ไม่ถูกต้อง' });
  }
  console.error(error);
  res.status(500).json({ title: 'เกิดข้อผิดพลาดในเซิร์ฟเวอร์' });
});
