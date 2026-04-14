import React, { createContext, useState, useEffect } from 'react';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
    // Ініціалізуємо кошик з localStorage, якщо він там є
    const [cart, setCart] = useState(() => {
        const savedCart = localStorage.getItem('cart');
        return savedCart ? JSON.parse(savedCart) : [];
    });

    // Оновлюємо localStorage при кожній зміні кошика
    useEffect(() => {
        localStorage.setItem('cart', JSON.stringify(cart));
    }, [cart]);

    const addToCart = (dish) => {
        setCart(prevCart => {
            const existing = prevCart.find(item => item.dish_id === dish.dish_id);
            if (existing) {
                return prevCart.map(item =>
                    item.dish_id === dish.dish_id ? { ...item, quantity: item.quantity + 1 } : item
                );
            }
            return [...prevCart, { ...dish, quantity: 1 }];
        });
    };

    const removeFromCart = (dishId) => {
        setCart(prevCart => prevCart.filter(item => item.dish_id !== dishId));
    };

    const clearCart = () => setCart([]);

    const getCartTotal = () => {
        return cart.reduce((total, item) => total + (item.price * item.quantity), 0);
    };

    return (
        <CartContext.Provider value={{ cart, addToCart, removeFromCart, clearCart, getCartTotal }}>
            {children}
        </CartContext.Provider>
    );
};