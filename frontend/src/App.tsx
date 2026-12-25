import { useEffect, useState, type FormEvent } from 'react';

type Drink = {
  id: string;
  name: string;
  category: string;
  price: number;
  description: string;
};

type CartItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

type Order = {
  id: string;
  customerName: string;
  comment: string;
  items: { name: string; price: number; quantity: number }[];
  totalPrice: number;
  createdAt: string;
};

export default function App() {
  const [drinks, setDrinks] = useState<Drink[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [search, setSearch] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);

  const [customerName, setCustomerName] = useState('');
  const [comment, setComment] = useState('');

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');

  // โหลดเมนูและประวัติคำสั่งซื้อตอนเปิดหน้าเว็บ
  useEffect(() => {
    async function loadData() {
      try {
        setLoading(true);
        const [drinksRes, ordersRes] = await Promise.all([
          fetch('/api/drinks'),
          fetch('/api/orders'),
        ]);

        if (!drinksRes.ok || !ordersRes.ok) {
          throw new Error('ไม่สามารถโหลดข้อมูลจากเซิร์ฟเวอร์ได้');
        }

        const drinksJson = await drinksRes.json();
        const ordersJson = await ordersRes.json();

        setDrinks(drinksJson.data);
        setOrders(ordersJson.data);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการเชื่อมต่อ');
      } finally {
        setLoading(false);
      }
    }

    loadData();
  }, []);

  // กรองเมนูจากช่องค้นหา (Derived data)
  const keyword = search.trim().toLowerCase();
  const visibleDrinks = drinks.filter(
    (drink) =>
      drink.name.toLowerCase().includes(keyword) ||
      drink.category.toLowerCase().includes(keyword)
  );

  // คำนวณราคารวมในตะกร้า (Derived data)
  const totalPrice = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  // เพิ่มเครื่องดื่มลงตะกร้า
  function addToCart(drink: Drink) {
    setError('');
    setSuccessMsg('');
    setCart((prev) => {
      const existing = prev.find((item) => item.id === drink.id);
      if (existing) {
        return prev.map((item) =>
          item.id === drink.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { id: drink.id, name: drink.name, price: drink.price, quantity: 1 }];
    });
  }

  // เพิ่มหรือลดจำนวนแก้วในตะกร้า
  function changeQuantity(id: string, delta: number) {
    setCart((prev) =>
      prev
        .map((item) =>
          item.id === id ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0)
    );
  }

  // ส่งคำสั่งซื้อไปที่ Backend (POST /api/orders)
  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError('');
    setSuccessMsg('');

    if (cart.length === 0) {
      setError('กรุณาเลือกเครื่องดื่มลงตะกร้าก่อนสั่งซื้อ');
      return;
    }

    if (customerName.trim().length < 2) {
      setError('กรุณากรอกชื่อลูกค้าอย่างน้อย 2 ตัวอักษร');
      return;
    }

    try {
      const response = await fetch('/api/orders', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          customerName: customerName.trim(),
          comment: comment.trim(),
          items: cart.map((item) => ({ id: item.id, quantity: item.quantity })),
        }),
      });

      const body = await response.json();
      if (!response.ok) {
        throw new Error(body.title || 'สั่งซื้อไม่สำเร็จ');
      }

      setOrders((prev) => [body.data, ...prev]);
      setCart([]);
      setCustomerName('');
      setComment('');
      setSuccessMsg('สั่งซื้อเรียบร้อยแล้ว! ขอบคุณที่ใช้บริการครับ');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'เกิดข้อผิดพลาดในการสั่งซื้อ');
    }
  }

  // ลบประวัติคำสั่งซื้อ (DELETE /api/orders/:id)
  async function handleDeleteOrder(id: string) {
    try {
      const response = await fetch(`/api/orders/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('ลบคำสั่งซื้อไม่สำเร็จ');
      setOrders((prev) => prev.filter((order) => order.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'ลบข้อมูลไม่สำเร็จ');
    }
  }

  return (
    <div className="page">
      <header className="hero">
        <h1>☕ Harinyaphach Coffee Shop</h1>
        <p>ระบบเมนูและสั่งซื้อกาแฟออนไลน์ ชงสดใหม่ทุกแก้ว</p>
      </header>

      <main className="layout">
        {/* ฝั่งซ้าย: รายการเมนูเครื่องดื่ม */}
        <section className="panel" aria-labelledby="menu-title">
          <div className="panel-header">
            <h2 id="menu-title">เมนูเครื่องดื่ม</h2>
            <span className="count-badge">{visibleDrinks.length} เมนู</span>
          </div>

          <input
            type="text"
            className="search-input"
            placeholder="ค้นหาชื่อเครื่องดื่ม หรือประเภท (เช่น กาแฟดำ, ชาเขียว)..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="ค้นหาเครื่องดื่ม"
          />

          {loading ? (
            <p className="muted">กำลังโหลดเมนูเครื่องดื่ม...</p>
          ) : visibleDrinks.length === 0 ? (
            <p className="muted" role="status">ไม่พบเมนูที่ค้นหา</p>
          ) : (
            <div className="menu-grid">
              {visibleDrinks.map((drink) => (
                <article key={drink.id} className="drink-card">
                  <div className="drink-top">
                    <h3>{drink.name}</h3>
                    <span className="category-tag">{drink.category}</span>
                  </div>
                  <p className="price">{drink.price} บาท</p>
                  <p className="desc">{drink.description}</p>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => addToCart(drink)}
                  >
                    + เพิ่มลงตะกร้า
                  </button>
                </article>
              ))}
            </div>
          )}
        </section>

        {/* ฝั่งขวา: ตะกร้าสินค้า + ฟอร์มสั่งซื้อ + ประวัติล่าสุด */}
        <aside className="panel" aria-labelledby="cart-title">
          <h2 id="cart-title">ตะกร้า &amp; สั่งซื้อ</h2>

          {cart.length === 0 ? (
            <p className="empty-cart">ยังไม่มีสินค้าในตะกร้า</p>
          ) : (
            <div className="cart-box">
              <ul className="cart-list">
                {cart.map((item) => (
                  <li key={item.id} className="cart-item">
                    <div>
                      <strong>{item.name}</strong>
                      <div className="small-price">
                        {item.price} x {item.quantity} = {item.price * item.quantity} บาท
                      </div>
                    </div>
                    <div className="qty-controls">
                      <button type="button" onClick={() => changeQuantity(item.id, -1)}>
                        -
                      </button>
                      <span>{item.quantity}</span>
                      <button type="button" onClick={() => changeQuantity(item.id, 1)}>
                        +
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
              <div className="cart-total">
                <span>ยอดรวมทั้งหมด</span>
                <strong>{totalPrice} บาท</strong>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="order-form">
            <label htmlFor="customer-name">ชื่อลูกค้า</label>
            <input
              id="customer-name"
              type="text"
              placeholder="กรอกชื่อของคุณ..."
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />

            <label htmlFor="comment">หมายเหตุ (เช่น หวานน้อย, แยกน้ำแข็ง)</label>
            <input
              id="comment"
              type="text"
              placeholder="ระบุรายละเอียดเพิ่มเติม..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            {error && <p className="error-msg" role="alert">{error}</p>}
            {successMsg && <p className="success-msg" role="status">{successMsg}</p>}

            <button type="submit" className="btn-submit">
              ยืนยันการสั่งซื้อ
            </button>
          </form>

          <hr className="divider" />

          <h3>ประวัติการสั่งซื้อล่าสุด</h3>
          {orders.length === 0 ? (
            <p className="muted">ยังไม่มีประวัติการสั่งซื้อ</p>
          ) : (
            <ul className="order-history">
              {orders.map((order) => (
                <li key={order.id} className="order-card">
                  <div className="order-head">
                    <strong>
                      {order.customerName} — {order.totalPrice} บาท
                    </strong>
                    <button
                      type="button"
                      className="btn-delete"
                      onClick={() => handleDeleteOrder(order.id)}
                    >
                      ลบ
                    </button>
                  </div>
                  <p className="order-items">
                    {order.items.map((i) => `${i.name} x${i.quantity}`).join(', ')}
                  </p>
                  {order.comment && (
                    <p className="order-note">หมายเหตุ: {order.comment}</p>
                  )}
                </li>
              ))}
            </ul>
          )}
        </aside>
      </main>
    </div>
  );
}
