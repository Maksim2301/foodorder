import React, { useState, useEffect } from 'react';
import api from '../api/axiosConfig';
import { toast } from 'react-toastify';

const AdminDashboard = () => {
    const [orders, setOrders] = useState([]);
    const [dishes, setDishes] = useState([]);
    const [newDish, setNewDish] = useState({ name: '', price: '', description: '', category: '', image_url: '' });
    const [editingDish, setEditingDish] = useState(null);
    const [deleteDishModal, setDeleteDishModal] = useState({ isOpen: false, dishId: null });

    const [filterId, setFilterId] = useState('');
    const [filterStatus, setFilterStatus] = useState('');
    const [filterAmount, setFilterAmount] = useState('');

    useEffect(() => { fetchOrders(); fetchMenu(); }, []);

    const fetchOrders = async () => {
        try {
            const response = await api.get('/orders/all');
            setOrders(response.data);
        } catch (error) { toast.error("Помилка завантаження замовлень"); }
    };

    const fetchMenu = async () => {
        try {
            const response = await api.get('/menu/');
            setDishes(response.data);
        } catch (error) { toast.error("Помилка завантаження меню"); }
    };

    const updateOrderStatus = async (orderId, newStatus) => {
        try {
            await api.patch(`/orders/${orderId}/status?new_status=${newStatus}`);
            toast.info(`Статус №${orderId} змінено на ${newStatus}`);
            fetchOrders();
        } catch (error) { toast.error("Помилка зміни статусу"); }
    };

    const handleDeleteOrder = async (orderId) => {
        if (!window.confirm("Дійсно приховати це замовлення з вашої панелі?")) return;
        try {
            await api.delete(`/orders/${orderId}`);
            toast.success("Замовлення приховано.");
            fetchOrders();
        } catch (error) { toast.error("Помилка при видаленні."); }
    };

    const handleAddDish = async (e) => {
        e.preventDefault();
        if (newDish.price <= 0) return toast.warning("Ціна має бути більшою за 0");
        try {
            await api.post('/menu/', {
                name: newDish.name,
                price: parseFloat(newDish.price),
                description: newDish.description,
                category: newDish.category || 'Різне',
                image_url: newDish.image_url
            });
            toast.success("Страву додано!");
            setNewDish({ name: '', price: '', description: '', category: '', image_url: '' });
            fetchMenu();
        } catch (error) { toast.error("Помилка додавання страви"); }
    };

    const confirmDeleteDish = async () => {
        try {
            await api.delete(`/menu/${deleteDishModal.dishId}`);
            toast.success("Страву видалено");
            fetchMenu();
        } catch (error) { toast.error("Неможливо видалити страву, вона є у замовленнях."); }
        finally { setDeleteDishModal({ isOpen: false, dishId: null }); }
    };

    const handleUpdateDish = async (e, dishId) => {
        e.preventDefault();
        try {
            await api.patch(`/menu/${dishId}`, {
                name: editingDish.name,
                price: parseFloat(editingDish.price),
                description: editingDish.description,
                category: editingDish.category,
                image_url: editingDish.image_url
            });
            toast.success("Страву оновлено!");
            setEditingDish(null);
            fetchMenu();
        } catch (error) { toast.error("Помилка оновлення"); }
    };

    const filteredOrders = orders.filter(order => {
        const matchId = filterId ? order.order_id.toString().includes(filterId) : true;
        const matchStatus = filterStatus ? order.status === filterStatus : true;
        const matchAmount = filterAmount ? order.total_price >= parseFloat(filterAmount) : true;
        return matchId && matchStatus && matchAmount;
    });

    return (
        <div className="container" style={{ maxWidth: '1400px' }}>
            <h2 style={{ marginBottom: '24px' }}>Панель Адміністратора</h2>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '32px' }}>
                {/* --- Left Column: Menu Manager --- */}
                <div>
                    <div className="card" style={{ marginBottom: '24px' }}>
                        <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Додати нову страву</h3>
                        <form onSubmit={handleAddDish} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                            <input type="text" className="input" placeholder="Назва страви" value={newDish.name} onChange={e => setNewDish({ ...newDish, name: e.target.value })} required />
                            <input type="text" className="input" placeholder="Категорія (Піца, Напої...)" value={newDish.category} onChange={e => setNewDish({ ...newDish, category: e.target.value })} />
                            <input type="number" step="0.01" className="input" placeholder="Ціна (грн)" value={newDish.price} onChange={e => setNewDish({ ...newDish, price: e.target.value })} required />
                            <input type="text" className="input" placeholder="URL фотографії" value={newDish.image_url} onChange={e => setNewDish({ ...newDish, image_url: e.target.value })} />
                            <textarea className="input" placeholder="Опис" value={newDish.description} onChange={e => setNewDish({ ...newDish, description: e.target.value })} style={{ resize: 'vertical', minHeight: '80px' }} />
                            <button type="submit" className="btn btn-primary" style={{ width: '100%' }}>Додати в меню</button>
                        </form>
                    </div>

                    <div className="card">
                        <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Список страв</h3>
                        <ul style={{ listStyle: 'none', padding: 0, margin: 0 }}>
                            {dishes.map(dish => (
                                <li key={dish.dish_id} style={{ padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                                    {editingDish?.dish_id === dish.dish_id ? (
                                        <form onSubmit={(e) => handleUpdateDish(e, dish.dish_id)} style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                                            <input type="text" className="input" placeholder="Назва" value={editingDish.name} onChange={e => setEditingDish({...editingDish, name: e.target.value})} required />
                                            <input type="text" className="input" placeholder="Категорія" value={editingDish.category} onChange={e => setEditingDish({...editingDish, category: e.target.value})} />
                                            <input type="number" step="0.01" className="input" placeholder="Ціна" value={editingDish.price} onChange={e => setEditingDish({...editingDish, price: e.target.value})} required />
                                            <input type="text" className="input" placeholder="URL Фото" value={editingDish.image_url || ''} onChange={e => setEditingDish({...editingDish, image_url: e.target.value})} />
                                            <textarea className="input" placeholder="Опис" value={editingDish.description || ''} onChange={e => setEditingDish({...editingDish, description: e.target.value})} style={{ resize: 'vertical', minHeight: '60px' }} />
                                            <div className="flex-between gap-2">
                                                <button type="button" onClick={() => setEditingDish(null)} className="btn btn-outline" style={{ flex: 1, padding: '6px' }}>Скасувати</button>
                                                <button type="submit" className="btn btn-success" style={{ flex: 1, padding: '6px' }}>Зберегти</button>
                                            </div>
                                        </form>
                                    ) : (
                                        <div className="flex-between">
                                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                                                {dish.image_url && <img src={dish.image_url} alt="img" style={{ width: '50px', height: '50px', borderRadius: '8px', objectFit: 'cover' }} />}
                                                <div>
                                                    <div style={{ fontWeight: '500', color: 'var(--text-main)' }}>{dish.name}</div>
                                                    <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>{dish.category} | {dish.price} ₴</div>
                                                    {dish.description && <div style={{ fontSize: '12px', color: 'var(--text-muted)', marginTop: '4px', maxWidth: '200px', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{dish.description}</div>}
                                                </div>
                                            </div>
                                            <div className="flex-center gap-2">
                                                <button onClick={() => setEditingDish(dish)} className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '12px' }}>✏️</button>
                                                <button onClick={() => setDeleteDishModal({ isOpen: true, dishId: dish.dish_id })} className="btn btn-outline" style={{ padding: '4px 8px', fontSize: '12px', color: 'var(--danger)' }}>🗑️</button>
                                            </div>
                                        </div>
                                    )}
                                </li>
                            ))}
                        </ul>
                    </div>
                </div>

                {/* --- Right Column: Orders Manager --- */}
                <div>
                    <div className="card" style={{ padding: 0, overflow: 'hidden' }}>
                        <div style={{ padding: '20px 24px', borderBottom: '1px solid var(--border)', background: '#fdfdfd' }}>
                            <h3 style={{ margin: 0, fontSize: '18px', marginBottom: '16px' }}>Активні замовлення</h3>

                            <div className="flex-between gap-2">
                                <input type="text" className="input" placeholder="№" style={{ width: '80px', padding: '8px' }} value={filterId} onChange={e => setFilterId(e.target.value)} />
                                <select className="input" style={{ padding: '8px' }} value={filterStatus} onChange={e => setFilterStatus(e.target.value)}>
                                    <option value="">Всі статуси</option>
                                    <option value="New">Нове</option>
                                    <option value="Pending Payment">Очікує оплати</option>
                                    <option value="Paid">Оплачено</option>
                                    <option value="Preparing">Готується</option>
                                    <option value="In Delivery">В доставці</option>
                                    <option value="Completed">Завершено</option>
                                    <option value="Cancelled">Скасовано</option>
                                </select>
                                <input type="number" className="input" placeholder="Мін. сума" style={{ width: '120px', padding: '8px' }} value={filterAmount} onChange={e => setFilterAmount(e.target.value)} />
                            </div>
                        </div>

                        <div className="table-wrapper" style={{ boxShadow: 'none', border: 'none', borderRadius: 0 }}>
                            <table className="table">
                                <thead>
                                    <tr>
                                        <th>ID</th>
                                        <th>Контакти</th>
                                        <th>Сума</th>
                                        <th>Статус</th>
                                        <th style={{ textAlign: 'center' }}>Дії</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredOrders.length === 0 ? (
                                        <tr><td colSpan="5" style={{ textAlign: 'center', color: 'var(--text-muted)' }}>Немає замовлень</td></tr>
                                    ) : filteredOrders.map(order => (
                                        <tr key={order.order_id} style={{ opacity: order.status === 'Completed' || order.status === 'Cancelled' ? 0.6 : 1 }}>
                                            <td style={{ fontWeight: '500' }}>#{order.order_id}</td>
                                            <td style={{ fontSize: '13px' }}>
                                                <div>{order.contact_phone}</div>
                                                <div style={{ color: 'var(--text-muted)' }}>{order.delivery_address}</div>
                                            </td>
                                            <td style={{ fontWeight: '600' }}>{order.total_price} ₴</td>
                                            <td>
                                                {order.status === 'New' && <span className="badge badge-new">Нове</span>}
                                                {order.status === 'Pending Payment' && <span className="badge badge-warning" style={{ background: '#fef08a', color: '#854d0e' }}>Очікує оплати</span>}
                                                {order.status === 'Paid' && <span className="badge badge-paid">Оплачено</span>}
                                                {order.status === 'Preparing' && <span className="badge badge-process">Готується</span>}
                                                {order.status === 'In Delivery' && <span className="badge badge-process" style={{ background: '#e0e7ff', color: '#4338ca' }}>В доставці</span>}
                                                {order.status === 'Completed' && <span className="badge badge-completed">Завершено</span>}
                                                {order.status === 'Cancelled' && <span className="badge badge-cancelled">Скасовано</span>}
                                            </td>
                                            <td>
                                                <div className="flex-center gap-2">
                                                    {order.status === 'New' && <button onClick={() => updateOrderStatus(order.order_id, 'Pending Payment')} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }}>Зареєструвати</button>}
                                                    {order.status === 'Paid' && <button onClick={() => updateOrderStatus(order.order_id, 'Preparing')} className="btn btn-warning" style={{ padding: '6px 12px', fontSize: '12px' }}>Готувати</button>}
                                                    {order.status === 'Preparing' && <button onClick={() => updateOrderStatus(order.order_id, 'In Delivery')} className="btn" style={{ background: '#1d4ed8', color: 'white', padding: '6px 12px', fontSize: '12px' }}>В доставку</button>}
                                                    {order.status === 'In Delivery' && <button onClick={() => updateOrderStatus(order.order_id, 'Completed')} className="btn btn-success" style={{ padding: '6px 12px', fontSize: '12px' }}>Завершити</button>}

                                                    {/* ОНОВЛЕНО: Кнопка видалення для завершеного або скасованого */}
                                                    {['Completed', 'Cancelled'].includes(order.status) && (
                                                        <button onClick={() => handleDeleteOrder(order.order_id)} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px', color: 'var(--text-muted)' }}>Видалити</button>
                                                    )}

                                                    {['New', 'Pending Payment', 'Preparing'].includes(order.status) && (
                                                        <button onClick={() => updateOrderStatus(order.order_id, 'Cancelled')} className="btn btn-outline" style={{ padding: '6px 12px', fontSize: '12px', color: 'var(--danger)' }}>Скасувати</button>
                                                    )}
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        </div>
                    </div>
                </div>
            </div>

            {deleteDishModal.isOpen && (
                <div className="modal-overlay">
                    <div className="modal-content">
                        <h3 style={{ marginBottom: '10px' }}>Підтвердження видалення</h3>
                        <p style={{ color: 'var(--text-muted)', marginBottom: '24px' }}>Ви впевнені, що хочете видалити цю страву з меню?</p>
                        <div className="flex-between gap-3">
                            <button onClick={() => setDeleteDishModal({ isOpen: false, dishId: null })} className="btn btn-outline" style={{ flex: 1 }}>Скасувати</button>
                            <button onClick={confirmDeleteDish} className="btn btn-danger" style={{ flex: 1 }}>Видалити</button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default AdminDashboard;