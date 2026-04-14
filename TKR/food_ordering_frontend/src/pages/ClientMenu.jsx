import React, { useState, useEffect, useContext } from 'react';
import api from '../api/axiosConfig';
import { CartContext } from '../context/CartContext';

const ClientMenu = () => {
    const [dishes, setDishes] = useState([]);
    const [searchQuery, setSearchQuery] = useState('');
    const { addToCart } = useContext(CartContext);

    useEffect(() => {
        const fetchMenu = async () => {
            try {
                const response = await api.get('/menu/');
                setDishes(response.data);
            } catch (error) {
                console.error("Помилка завантаження меню", error);
            }
        };
        fetchMenu();
    }, []);

    const filteredDishes = dishes.filter(dish =>
        dish.name.toLowerCase().includes(searchQuery.toLowerCase())
    );

    // Збираємо унікальні категорії
    const categories = [...new Set(filteredDishes.map(dish => dish.category || 'Різне'))];

    return (
        <div className="container">
            <div className="flex-between" style={{ marginBottom: '24px' }}>
                <h2>Наше меню</h2>
                <input
                    type="text"
                    className="input"
                    placeholder="🔍 Пошук страв..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{ width: '300px' }}
                />
            </div>

            {categories.length === 0 ? (
                <p style={{ color: 'var(--text-muted)' }}>На жаль, за вашим запитом нічого не знайдено.</p>
            ) : (
                categories.map(cat => (
                    <div key={cat} style={{ marginBottom: '40px' }}>
                        <h3 style={{ borderBottom: '2px solid var(--primary)', paddingBottom: '8px', marginBottom: '20px', display: 'inline-block' }}>{cat}</h3>

                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '24px' }}>
                            {filteredDishes.filter(d => (d.category || 'Різне') === cat).map(dish => (
                                <div key={dish.dish_id} className="card card-hover" style={{ display: 'flex', flexDirection: 'column', padding: 0, overflow: 'hidden' }}>

                                    {/* Блок з фото */}
                                    <div style={{ height: '180px', backgroundColor: '#f3f4f6' }}>
                                        <img
                                            src={dish.image_url || 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80'}
                                            alt={dish.name}
                                            style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                                            onError={(e) => { e.target.src = 'https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=500&q=80'; }}
                                        />
                                    </div>

                                    <div style={{ padding: '20px', flexGrow: 1, display: 'flex', flexDirection: 'column' }}>
                                        <div style={{ flexGrow: 1 }}>
                                            <h3 style={{ fontSize: '18px', marginBottom: '8px' }}>{dish.name}</h3>
                                            {dish.description && <p style={{ fontSize: '14px', color: 'var(--text-muted)', lineHeight: '1.5' }}>{dish.description}</p>}
                                        </div>
                                        <div className="flex-between" style={{ marginTop: '20px', paddingTop: '16px', borderTop: '1px solid var(--border)' }}>
                                            <span style={{ fontSize: '20px', fontWeight: '700', color: 'var(--text-main)' }}>{dish.price} ₴</span>
                                            <button onClick={() => addToCart(dish)} className="btn btn-primary" style={{ padding: '8px 16px' }}>
                                                У кошик
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
};

export default ClientMenu;