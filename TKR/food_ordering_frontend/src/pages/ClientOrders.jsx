import React, { useState, useEffect, useRef } from 'react';
import api from '../api/axiosConfig';
import { toast } from 'react-toastify';

const ClientOrders = () => {
    const [orders, setOrders] = useState([]);
    const [paymentModal, setPaymentModal] = useState({ isOpen: false, orderId: null, method: 'Card' });
    const [cancelModal, setCancelModal] = useState({ isOpen: false, orderId: null });

    const [notifications, setNotifications] = useState([]);
    const [showNotifications, setShowNotifications] = useState(false);

    const [filterId, setFilterId] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterAmount, setFilterAmount] = useState('');

    const prevOrdersRef = useRef([]);

    const getStatusTranslation = (status) => {
        switch (status) {
            case 'New': return 'Нове (Очікує)';
            case 'Pending Payment': return 'Очікує оплати';
            case 'Paid': return 'Оплачено';
            case 'Preparing': return 'Готується на кухні';
            case 'In Delivery': return 'В дорозі / Передано кур\'єру';
            case 'Completed': return 'Успішно завершено';
            case 'Cancelled': return 'Скасовано';
            default: return status;
        }
    };

    const fetchMyOrders = async () => {
        try {
            const response = await api.get('/orders/my-orders');
            const newOrders = response.data;

            if (prevOrdersRef.current.length > 0) {
                let savedNotifs = JSON.parse(localStorage.getItem('notifications') || '[]');
                let updated = false;

                newOrders.forEach(newOrder => {
                    const oldOrder = prevOrdersRef.current.find(o => o.order_id === newOrder.order_id);
                    if (oldOrder && oldOrder.status !== newOrder.status) {
                        const text = `Статус замовлення #${newOrder.order_id} змінився: ${getStatusTranslation(newOrder.status)}`;
                        toast.info(`🔔 ${text}`);

                        savedNotifs.unshift({ id: Date.now() + Math.random(), text, date: new Date().toLocaleString() });
                        updated = true;
                    }
                });

                if (updated) {
                    localStorage.setItem('notifications', JSON.stringify(savedNotifs));
                    setNotifications(savedNotifs);
                }
            }

            prevOrdersRef.current = newOrders;
            setOrders(newOrders);
        } catch (error) {
            console.error("Помилка завантаження замовлень", error);
        }
    };

    useEffect(() => {
        setNotifications(JSON.parse(localStorage.getItem('notifications') || '[]'));
        fetchMyOrders();
        const intervalId = setInterval(() => fetchMyOrders(), 5000);
        return () => clearInterval(intervalId);
    }, []);

    const handleCompleteOrder = async (orderId) => {
        try {
            await api.patch(`/orders/${orderId}/complete`);
            toast.success("Замовлення відмічено як отримане!");
            fetchMyOrders();
        } catch (error) { toast.error("Не вдалося завершити замовлення."); }
    };

    const handleDeleteOrder = async (orderId) => {
        if (!window.confirm("Дійсно приховати замовлення з історії? Адміністратор його все ще бачитиме.")) return;
        try {
            await api.delete(`/orders/${orderId}`);
            toast.success("Замовлення приховано з вашої історії.");
            fetchMyOrders();
        } catch (error) { toast.error("Помилка при видаленні."); }
    };

    const confirmCancel = async () => {
        try {
            await api.patch(`/orders/${cancelModal.orderId}/cancel`);
            toast.success("Замовлення скасовано.");
            fetchMyOrders();
        } catch (error) { toast.error("Неможливо скасувати замовлення на цьому етапі."); }
        finally { setCancelModal({ isOpen: false, orderId: null }); }
    };

    const submitPayment = async () => {
        if (!paymentModal.method.trim()) { toast.warning("Введіть метод оплати!"); return; }
        try {
            await api.post(`/orders/${paymentModal.orderId}/pay`, { method: paymentModal.method });
            toast.success("Успішна оплата! Замовлення в обробці.");
            setPaymentModal({ isOpen: false, orderId: null, method: 'Card' });
            fetchMyOrders();
        } catch (error) { toast.error("Помилка оплати."); }
    };

    const handleQuickPay = async (orderId) => {
        try {
            await api.post(`/orders/${orderId}/pay`, { method: 'Card' });
            toast.success("Успішна оплата! Замовлення в обробці.");
            fetchMyOrders();
        } catch (error) { toast.error("Помилка оплати."); }
    };

    const getStatusBadge = (status) => {
        switch (status) {
            case 'New': return <span className="badge badge-new">Нове (Очікує)</span>;
            case 'Pending Payment': return <span className="badge badge-warning" style={{ background: '#fef08a', color: '#854d0e' }}>Очікує оплати</span>;
            case 'Paid': return <span className="badge badge-paid">Оплачено</span>;
            case 'Preparing': return <span className="badge badge-process">Готується</span>;
            case 'In Delivery': return <span className="badge badge-process" style={{ background: '#e0e7ff', color: '#4338ca' }}>В дорозі</span>;
            case 'Completed': return <span className="badge badge-completed">Завершено</span>;
            case 'Cancelled': return <span className="badge badge-cancelled">Скасовано</span>;
            default: return <span className="badge">{status}</span>;
        }
    };

    const filteredOrders = orders.filter(order => {
        const matchId = filterId ? order.order_id.toString().includes(filterId) : true;
        const matchStatus = filterStatus ? order.status === filterStatus : true;
        const matchAmount = filterAmount ? order.total_price >= parseFloat(filterAmount) : true;
        return matchId && matchStatus && matchAmount;
    });

    return (
        <div className="container-sm">
            <div className="flex-between" style={{ marginBottom: '24px' }}>
                <h2 style={{ margin: 0 }}>Історія замовлень</h2>
                <button onClick={() => setShowNotifications(true)} className="btn btn-outline">
                    🔔 Сповіщення ({notifications.length})
                </button>
            </div>

            <div className="card flex-between gap-3" style={{ marginBottom: '24px', padding: '16px' }}>
                <input type="text" className="input" placeholder="🔍 № Замовлення" value={filterId} onChange={e => setFilterId(e.target.value)} />
                <select className="input" value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                    <option value="">Всі статуси</option>
                    <option value="New">Нове</option>
                    <option value="Pending Payment">Очікує оплати</option>
                    <option value="Paid">Оплачено</option>
                    <option value="Preparing">Готується</option>
                    <option value="In Delivery">В доставці</option>
                    <option value="Completed">Завершено</option>
                    <option value="Cancelled">Скасовано</option>
                </select>
                <input type="number" className="input" placeholder="Мін. сума (₴)" value={filterAmount} onChange={e => setFilterAmount(e.target.value)} />
            </div>

            {filteredOrders.length === 0 ? (
                <div className="card" style={{ textAlign: 'center', padding: '40px' }}>
                    <p style={{ color: 'var(--text-muted)' }}>Замовлень не знайдено.</p>
                </div>
            ) : (
                <div className="table-wrapper">
                    <table className="table">
                        <thead>
                            <tr>
                                <th>№</th>
                                <th>Сума</th>
                                <th>Статус</th>
                                <th style={{ textAlign: 'right' }}>Дії</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredOrders.map(order => (
                                <tr key={order.order_id}>
                                    <td style={{ fontWeight: '500' }}>#{order.order_id}</td>
                                    <td style={{ fontWeight: '600' }}>{order.total_price} ₴</td>
                                    <td>{getStatusBadge(order.status)}</td>
                                    <td style={{ textAlign: 'right' }}>
                                        <div style={{ display: 'flex', gap: '8px', justifyContent: 'flex-end' }}>
                                            {order.status === 'Pending Payment' && (
                                               <button onClick={() => handleQuickPay(order.order_id)} className="btn btn-success" style={{ padding: '6px 12px', fontSize: '13px' }}>Оплатити</button>
                                            )}
                                            {(order.status === 'New' || order.status === 'Pending Payment') && (
                                                <button onClick={() => setCancelModal({ isOpen: true, orderId: order.order_id })} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '13px', color: 'var(--danger)' }}>Скасувати</button>
                                            )}
                                            {['Paid', 'Preparing', 'In Delivery'].includes(order.status) && (
                                                <button onClick={() => handleCompleteOrder(order.order_id)} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '13px' }}>Отримав(ла)</button>
                                            )}
                                            {/* ОНОВЛЕНО: Кнопка видалення для завершеного та скасованого */}
                                            {['Completed', 'Cancelled'].includes(order.status) && (
                                                <button onClick={() => handleDeleteOrder(order.order_id)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '13px', color: 'var(--text-muted)' }}>Видалити</button>
                                            )}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}

            {showNotifications && (
                <div className="modal-overlay" onClick={() => setShowNotifications(false)}>
                    <div className="modal-content" onClick={e => e.stopPropagation()} style={{ maxWidth: '500px' }}>
                        <div className="flex-between" style={{ marginBottom: '16px' }}>
                            <h3 style={{ margin: 0 }}>Історія повідомлень</h3>
                            <button onClick={() => setShowNotifications(false)} className="btn btn-outline" style={{ padding: '4px 8px' }}>✕</button>
                        </div>
                        <ul style={{ maxHeight: '350px', overflowY: 'auto', padding: 0, listStyle: 'none', margin: 0 }}>
                            {notifications.length === 0 ? <p style={{ color: 'var(--text-muted)' }}>Немає сповіщень.</p> : null}
                            {notifications.map(n => (
                                <li key={n.id} style={{ padding: '12px', borderBottom: '1px solid var(--border)', fontSize: '14px' }}>
                                    <div style={{ color: 'var(--text-muted)', fontSize: '12px', marginBottom: '4px' }}>{n.date}</div>
                                    <div>{n.text}</div>
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>
            )}

            {cancelModal.isOpen && (
                <div className="modal-overlay">
                    <div className="modal-content" style={{ textAlign: 'center' }}>
                        <div style={{ fontSize: '48px', marginBottom: '10px' }}>⚠️</div>
                        <h3 style={{ marginBottom: '10px' }}>Скасування замовлення</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Ви дійсно хочете скасувати замовлення #{cancelModal.orderId}? Цю дію неможливо відмінити.</p>
                        <div className="flex-between gap-3">
                            <button onClick={() => setCancelModal({ isOpen: false, orderId: null })} className="btn btn-outline" style={{ flex: 1 }}>Назад</button>
                            <button onClick={confirmCancel} className="btn btn-danger" style={{ flex: 1 }}>Скасувати</button>
                        </div>
                    </div>
                </div>
            )}

            {paymentModal.isOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 style={{ marginBottom: '8px' }}>Оплата замовлення #{paymentModal.orderId}</h3>
                        <div style={{ marginBottom: '24px' }}>
                            <label style={{ display: 'block', fontSize: '13px', color: 'var(--text-muted)', marginBottom: '6px' }}>Метод (Card, ApplePay, GooglePay)</label>
                            <input type="text" className="input" value={paymentModal.method} onChange={(e) => setPaymentModal({ ...paymentModal, method: e.target.value })} />
                        </div>
                        <div className="flex-between gap-3">
                            <button onClick={() => setPaymentModal({ isOpen: false, orderId: null, method: 'Card' })} className="btn btn-outline" style={{ flex: 1 }}>Відмінити</button>
                            <button onClick={submitPayment} className="btn btn-success" style={{ flex: 1 }}>Оплатити</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default ClientOrders;