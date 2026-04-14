import React, { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api/axiosConfig';
import { CartContext } from '../context/CartContext';
import { toast } from 'react-toastify';

const ClientCart = () => {
    const { cart, removeFromCart, clearCart, getCartTotal } = useContext(CartContext);
    const [isOrdering, setIsOrdering] = useState(false);
    const [address, setAddress] = useState('');
    const [phone, setPhone] = useState('');
    const navigate = useNavigate();

    // Стан для автоматичного вікна оплати
    const [paymentModal, setPaymentModal] = useState({ isOpen: false, orderId: null });
    const [paymentMethod, setPaymentMethod] = useState('Card');

    const handleCheckout = async () => {
        if (cart.length === 0) return;
        if (!address || !phone) {
            toast.warning("Будь ласка, заповніть контактні дані!");
            return;
        }
        setIsOrdering(true);
        try {
            // Тепер передаємо адресу та телефон
            const orderPayload = {
                items: cart.map(item => ({ dish_id: item.dish_id, quantity: item.quantity })),
                delivery_address: address,
                contact_phone: phone
            };
            const response = await api.post('/orders/', orderPayload);
            toast.success(`Замовлення №${response.data.order_id} створено!`);
            clearCart();

            // Запускаємо прецедент "Онлайн-оплата" автоматично
            setPaymentModal({ isOpen: true, orderId: response.data.order_id });

        } catch (error) {
            toast.error("Помилка при створенні замовлення.");
        } finally {
            setIsOrdering(false);
        }
    };

    const handlePaymentSubmit = async () => {
        if (!paymentMethod.trim()) { toast.warning("Введіть метод оплати!"); return; }
        try {
            await api.post(`/orders/${paymentModal.orderId}/pay`, { method: paymentMethod });
            toast.success("Успішна оплата! Замовлення передано в обробку.");
        } catch (error) {
            toast.error("Помилка оплати.");
        } finally {
            setPaymentModal({ isOpen: false, orderId: null });
            navigate('/my-orders'); // Йдемо до замовлень у будь-якому випадку
        }
    };

    const handleSkipPayment = () => {
        setPaymentModal({ isOpen: false, orderId: null });
        toast.info("Оплату відкладено. Ви можете сплатити пізніше.");
        navigate('/my-orders');
    };

    if (cart.length === 0 && !paymentModal.isOpen) return (
        <div className="container-sm" style={{ textAlign: 'center', marginTop: '60px' }}>
            <div style={{ fontSize: '48px', marginBottom: '20px' }}>🛒</div>
            <h2>Ваш кошик порожній</h2>
            <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Схоже, ви ще не обрали жодної страви.</p>
            <button onClick={() => navigate('/menu')} className="btn btn-primary">Перейти до меню</button>
        </div>
    );

    return (
        <div className="container-sm">
            <h2 style={{ marginBottom: '24px' }}>Оформлення замовлення</h2>

            <div className="card" style={{ padding: 0, overflow: 'hidden', marginBottom: '24px' }}>
                <ul style={{ listStyle: 'none', margin: 0, padding: 0 }}>
                    {cart.map((item, index) => (
                        <li key={item.dish_id} className="flex-between" style={{ padding: '20px', borderBottom: index !== cart.length - 1 ? '1px solid var(--border)' : 'none' }}>
                            <div>
                                <h4 style={{ margin: '0 0 4px 0' }}>{item.name}</h4>
                                <span style={{ color: 'var(--text-muted)', fontSize: '14px' }}>Кількість: {item.quantity} шт.</span>
                            </div>
                            <div className="flex-center gap-4">
                                <span style={{ fontWeight: '600', fontSize: '16px' }}>{item.price * item.quantity} ₴</span>
                                <button onClick={() => removeFromCart(item.dish_id)} className="btn btn-outline" style={{ color: 'var(--danger)', padding: '6px 12px' }}>✕</button>
                            </div>
                        </li>
                    ))}
                </ul>
            </div>

            <div className="card" style={{ backgroundColor: '#f8fafc' }}>
                <h3 style={{ marginBottom: '16px', fontSize: '18px' }}>Дані доставки</h3>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Адреса</label>
                        <input type="text" className="input" placeholder="Вул. Шевченка, 10, кв. 5" value={address} onChange={(e) => setAddress(e.target.value)} required />
                    </div>
                    <div>
                        <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Телефон</label>
                        <input type="tel" className="input" placeholder="+380..." value={phone} onChange={(e) => setPhone(e.target.value)} required />
                    </div>
                </div>

                <div className="flex-between" style={{ borderTop: '1px solid var(--border)', paddingTop: '20px' }}>
                    <div>
                        <span style={{ display: 'block', color: 'var(--text-muted)', fontSize: '14px' }}>Разом до сплати:</span>
                        <span style={{ fontSize: '28px', fontWeight: '700', color: 'var(--primary)' }}>{getCartTotal()} ₴</span>
                    </div>
                    <button onClick={handleCheckout} disabled={isOrdering} className="btn btn-primary" style={{ padding: '14px 28px', fontSize: '16px' }}>
                        {isOrdering ? 'Відправка...' : 'Підтвердити замовлення'}
                    </button>
                </div>
            </div>

            {/* Автоматичне модальне вікно оплати (Крок 6 прецеденту) */}
            {paymentModal.isOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 style={{ marginBottom: '8px' }}>Перехід до оплати...</h3>
                        <p style={{ color: 'var(--text-muted)', fontSize: '14px', marginBottom: '20px' }}>Система інтеграції з платіжним шлюзом.</p>

                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Платіжний метод (симуляція)</label>
                            <input type="text" className="input" value={paymentMethod} onChange={(e) => setPaymentMethod(e.target.value)} />
                        </div>

                        <div className="flex-between gap-3">
                            <button onClick={handleSkipPayment} className="btn btn-outline" style={{ flex: 1 }}>Сплатити пізніше</button>
                            <button onClick={handlePaymentSubmit} className="btn btn-success" style={{ flex: 1 }}>Оплатити зараз</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientCart;