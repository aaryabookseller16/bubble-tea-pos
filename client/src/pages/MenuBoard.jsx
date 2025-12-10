import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { getMenuItems, getToppings } from '../services/menuService'
import '../styles/menu.css'

export default function MenuBoard() {
    const [menuItems, setMenuItems] = useState([]);
    const [toppings, setToppings] = useState([]);

    useEffect(() => {
        async function loadMenuAndToppings() {
            const items = await getMenuItems();
            const tops = await getToppings();
            setMenuItems(items);
            setToppings(tops);
        }
        loadMenuAndToppings();
    }, []);

    const series = [
      { id: 1, title: 'Black Tea Series', className: 'series series-black' },
      { id: 2, title: 'Green Tea Series', className: 'series series-green' },
      { id: 3, title: 'Oolong Tea Series', className: 'series series-oolong' },
      { id: 4, title: 'Lava Series', className: 'series series-black' }, 
    ];

    const sectionItems = (sid) => menuItems.filter(mi => mi.baseteaid === sid);
    const otherItems = menuItems.filter(mi => !series.some(s => s.id === mi.baseteaid));

    const priceBlock = (price) => (
      <div className="hp-menuboard-sizes">
        <span>Small: ${Number(0.8 * Number(price)).toFixed(2)}</span>
        <span>Medium: ${Number(price).toFixed(2)}</span>
        <span>Large: ${Number(1.15 * Number(price)).toFixed(2)}</span>
      </div>
    );

    useEffect(() => {
      document.body.classList.add('hide-widgets');
      return () => document.body.classList.remove('hide-widgets');
    }, []);

    return (
      <div className="hp-root menuboard-page">
        <div className="hp-menuboard">
          <h1 className="hp-menuboard-title">Full Menu</h1>
          <div className="hp-menuboard-header">
          </div>

          <div className="hp-menuboard-row">
            {/* Drinks grouped by base; each section boxed; grid with 3 columns */}
            <div className="hp-menuboard-drinks">
              {series.map(s => {
                const items = sectionItems(s.id);
                if (!items.length) return null;
                return (
                  <section key={s.id} className="hp-menuboard-section hp-menuboard-box">
                    <h2 className={s.className}>{s.title}</h2>
                    <div className="hp-menuboard-grid">
                      {items.map(item => (
                        <div className="hp-menuboard-card" key={item.id}>
                          <img
                            src={`/drink${item.id}.png`}
                            onError={(e) => { e.target.src = '/drink0.png'; }}
                            alt={item.name}
                            className="hp-menuboard-image drink"
                          />
                          <div className="hp-menuboard-info">
                            <p className="hp-menuboard-name">{item.name}</p>
                            {priceBlock(item.price)}
                          </div>
                        </div>
                      ))}
                    </div>
                  </section>
                );
              })}

              {otherItems.length > 0 && (
                <section className="hp-menuboard-section hp-menuboard-box">
                  <h2 className="series">Other</h2>
                  <div className="hp-menuboard-grid">
                    {otherItems.map(item => (
                      <div className="hp-menuboard-card" key={item.id}>
                        <img
                          src={`/drink${item.id}.png`}
                          onError={(e) => { e.target.src = '/drink0.png'; }}
                          alt={item.name}
                          className="hp-menuboard-image drink"
                        />
                        <div className="hp-menuboard-info">
                          <p className="hp-menuboard-name">{item.name}</p>
                          {priceBlock(item.price)}
                        </div>
                      </div>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <div className="hp-menuboard-right">
             <section className="hp-menuboard-list toppings hp-menuboard-section hp-menuboard-box">
               <h2 className="series series-green">Toppings</h2>
               {toppings.map(t => (
                 <div className="hp-menuboard-item" key={t.id}>
                   <img
                     src={`/topping${t.id}.webp`}
                    alt={t.name}
                     className="hp-menuboard-image topping"
                     onError={(e) => { e.target.style.visibility = 'hidden'; }}
                   />
                   <div className="hp-menuboard-info">
                     <p className="hp-menuboard-name">{t.name}</p>
                     <p className="hp-menuboard-price">+${Number(t.price).toFixed(2)}</p>
                   </div>
                 </div>
               ))}
             </section>

             {/* Customizations UNDER toppings, still in right column */}
             <section className="hp-menuboard-section hp-menuboard-box" style={{ marginTop: '1rem' }}>
               <h2 className="series series-oolong">Customizations</h2>
               <div className="hp-customizations">
                 <div className="hp-customizations-group">
                   <p className="customization-label">Sugar % 🍚</p>
                   <div className="hp-customizations-options">
                     <span>0</span><span>50</span><span>100</span><span>150</span>
                   </div>
                 </div>
                 <div className="hp-customizations-group">
                   <p className="customization-label">Ice % 🧊</p>
                   <div className="hp-customizations-options">
                     <span>0</span><span>50</span><span>100</span><span>125</span>
                   </div>
                 </div>
                 <div className="hp-customizations-group">
                   <p className="customization-label">Style 🛠️</p>
                   <div className="hp-customizations-options">
                     <span>Blended</span><span>Iced</span><span>Hot</span>
                   </div>
                 </div>
               </div>
             </section>
           </div>
          </div>
        </div>
      </div>
    );
}