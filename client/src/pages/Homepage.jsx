import { Link, useNavigate } from 'react-router-dom';
import { GoogleLogin } from '@react-oauth/google';
import axios from 'axios';
import { useState } from 'react';
import '../App.css';
import '../styles/menu.css';
import '../styles/homepage.css';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export default function Homepage() {
    const navigate = useNavigate();
    const [loginError, setLoginError] = useState('');

    const handleGoogleSuccess = async (credResponse) => {
        try {
            setLoginError('');
            const { data } = await axios.post(`${API_URL}/auth/google`, {
                credential: credResponse.credential
            });

            localStorage.setItem('token', data.token);
            localStorage.setItem('role', data.role);
            localStorage.setItem('name', data.name || '');
            localStorage.setItem('email', data.email || '');

            // Route based on role
            if (data.role === 'manager') {
                navigate('/managerMenu');
            } else {
                navigate('/cashierMenu');
            }
        } catch (err) {
            setLoginError('Google login failed or you are not authorized as an employee.');
            console.error(err);
        }
    };

    const handleGoogleError = () => {
        setLoginError('Google login failed. Please try again.');
    };

    return (
        <div className="hp-root">
            <header className="hp-header">
                <div className="hp-brand">
                    <div className="hp-logo">T21</div>
                    <div className="hp-title">Team 21 Tea</div>
                </div>

                <nav className="hp-nav">
                    <Link to="/customerStart" className="hp-nav-link">Customer</Link>
                    <Link to="/cashierMenu" className="hp-nav-link">Cashier</Link>
                    <Link to="/managerMenu" className="hp-nav-link">Manager</Link>
                </nav>
            </header>

            <main className="hp-hero">
                <div className="hp-hero-card">
                    <h1 className="hp-hero-title">Fresh bubble tea made your way</h1>
                    <p className="hp-hero-sub">Fast ordering, simple customization, and a cashier flow built for teamwork.</p>

                    <div className="hp-cta-row">
                        <Link to="/customerStart" className="cta-button primary">Order as Customer</Link>
                        <Link to="/cashierMenu" className="cta-button secondary">Open Cashier</Link>
                        {/*<Link to="managerMenu"></Link>*/}
                    </div>
                    <div className="hp-auth-row" style={{ marginTop: '1rem' }}>
                        <GoogleLogin
                            onSuccess={handleGoogleSuccess}
                            onError={handleGoogleError}
                        />
                        {loginError && (
                            <p className="hp-auth-error" style={{ color: 'crimson', marginTop: '0.5rem' }}>
                                {loginError}
                            </p>
                        )}
                    </div>
                </div>

                <div className="hp-feature-cards">
                    <div className="feature-card">
                        <div className="feature-icon" style={{backgroundColor:'#ffdede'}}>BT</div>
                        <h4>Black Tea Series</h4>
                        <p className="feature-desc">Robust and classic. Add toppings or adjust sweetness.</p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon" style={{backgroundColor:'#deffd8'}}>GT</div>
                        <h4>Green Tea Series</h4>
                        <p className="feature-desc">Light and refreshing — perfect iced or hot.</p>
                    </div>

                    <div className="feature-card">
                        <div className="feature-icon" style={{backgroundColor:'#dedefd'}}>OT</div>
                        <h4>Oolong Tea Series</h4>
                        <p className="feature-desc">Smooth and balanced, a crowd favorite.</p>
                    </div>
                </div>
            </main>

            <footer className="hp-footer">
                <div>© Team 21 — CSCE331</div>
            </footer>
        </div>
    );
}
