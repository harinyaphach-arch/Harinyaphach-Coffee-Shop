import mongoose from 'mongoose';

const orderSchema = new mongoose.Schema(
  {
    customerName: { type: String, required: true },
    comment: { type: String, default: '' },
    items: [
      {
        name: String,
        price: Number,
        quantity: Number,
      },
    ],
    totalPrice: { type: Number, required: true },
  },
  { timestamps: true }
);

export const Order = mongoose.model('Order', orderSchema);
