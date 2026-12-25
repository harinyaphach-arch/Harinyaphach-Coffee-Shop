import mongoose from 'mongoose';

export let isDbConnected = false;

export async function connectDb() {
  const uri = process.env.MONGODB_URI;

  if (!uri) {
    console.log('ยังไม่ได้ตั้งค่า MONGODB_URI -> ใช้ข้อมูลในหน่วยความจำชั่วคราว');
    return;
  }

  await mongoose.connect(uri);
  isDbConnected = true;
  console.log('เชื่อมต่อ MongoDB สำเร็จ');
}
