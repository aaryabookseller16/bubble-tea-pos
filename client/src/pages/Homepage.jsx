import { Link } from 'react-router-dom';
import '../App.css';
import '../styles/menu.css';
import '../styles/homepage.css';

export default function Homepage() {
    return (
        <div className="hp-root">
            <header className="hp-header">
                <div className="hp-brand">
                    <div className="hp-logo">T21</div>
                    <div className="hp-title">Team 21 Tea</div>
                </div>

                <nav className="hp-nav">
                    <Link to="/customerMenu" className="hp-nav-link">Customer</Link>
                    <Link to="/cashierMenu" className="hp-nav-link">Cashier</Link>
                </nav>
            </header>

            <main className="hp-hero">
                <div className="hp-hero-card">
                    <h1 className="hp-hero-title">Fresh bubble tea made your way</h1>
                    <p className="hp-hero-sub">Fast ordering, simple customization, and a cashier flow built for teamwork.</p>

                    <div className="hp-cta-row">
                        <Link to="/customerMenu" className="cta-button primary">Order as Customer</Link>
                        <Link to="/cashierMenu" className="cta-button secondary">Open Cashier</Link>
                        <Link to="/manager/analytics" className="cta-button secondary" style={{ marginLeft: 12 }}>
                            Manager Analytics
                        </Link>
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
