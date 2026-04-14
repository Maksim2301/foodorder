import React, { useState, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { toast } from 'react-toastify';

const LoginPage = () => {
    const [isLoginMode, setIsLoginMode] = useState(true);
    const [username, setUsername] = useState('');
    const [password, setPassword] = useState('');
    const { login, register } = useContext(AuthContext);

    const handleSubmit = async (e) => {
        e.preventDefault();
        try {
            if (isLoginMode) {
                await login(username, password);
                toast.success("Успішний вхід!");
            } else {
                await register(username, password);
                toast.success("Реєстрація успішна! Ви увійшли.");
            }
        } catch (error) {
            const errorDetail = error.response?.data?.detail;
            if (Array.isArray(errorDetail)) {
                toast.error("Помилка валідації: " + errorDetail.map(err => err.msg).join(", "));
            } else if (typeof errorDetail === 'string') {
                toast.error(errorDetail);
            } else {
                toast.error("Сталася помилка. Перевірте дані.");
            }
        }
    };

    return (
        <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', backgroundColor: 'var(--bg-main)' }}>
            <div className="card" style={{ width: '100%', maxWidth: '420px', padding: '40px' }}>
                <div style={{ textAlign: 'center', marginBottom: '32px' }}>
                    <h2 style={{ fontSize: '28px', color: 'var(--primary)', marginBottom: '8px' }}>🍔 FoodOrder</h2>
                    <p style={{ color: 'var(--text-muted)', margin: 0 }}>
                        {isLoginMode ? 'Увійдіть до свого акаунту' : 'Створіть новий акаунт'}
                    </p>
                </div>

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
                    <div>
                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: 'var(--text-main)' }}>Логін</label>
                        <input type="text" className="input" placeholder="Введіть логін..." value={username} onChange={(e) => setUsername(e.target.value)} required />
                    </div>
                    <div>
                        <label style={{ display: 'block', marginBottom: '6px', fontSize: '14px', fontWeight: '500', color: 'var(--text-main)' }}>Пароль</label>
                        <input type="password" className="input" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} required />
                    </div>
                    <button type="submit" className="btn btn-primary" style={{ marginTop: '10px', padding: '14px' }}>
                        {isLoginMode ? 'Увійти в систему' : 'Зареєструватися'}
                    </button>
                </form>

                <p style={{ textAlign: 'center', marginTop: '24px', fontSize: '14px', color: 'var(--text-muted)' }}>
                    {isLoginMode ? 'Немає акаунту?' : 'Вже маєте акаунт?'}
                    <span onClick={() => setIsLoginMode(!isLoginMode)} style={{ color: 'var(--primary)', cursor: 'pointer', fontWeight: '600', marginLeft: '6px' }}>
                        {isLoginMode ? 'Створити' : 'Увійти'}
                    </span>
                </p>
            </div>
        </div>
    );
};

export default LoginPage;