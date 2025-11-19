import { useState, useEffect } from 'react'
import { getMenuItems, getToppings } from '../services/menuService'


export default function MenuBoard() {
    const [menuItems, setMenuItems] = useState([]);
    const [toppings, setToppings] = useState([]);

    //load menu and toppings once on mount
    useEffect(() => {
        async function loadMenuAndToppings() {
            const items = await getMenuItems();
            const tops = await getToppings();
            setMenuItems(items);
            setToppings(tops);
        }

        loadMenuAndToppings();
    }, []);


    //preliminary display, lists all menu items, toppings, and prices
    return (
    <>
        <h1 className='title'>Menu</h1>
        <div className='row'>
            <div className='menu-board-list'>
                {menuItems.map(item => (
                    <div className='menu-board-item'>
                        <p>
                            {item.name} <br/>
                            ${Number(item.price).toFixed(2)}
                        </p>
                    </div>
                ))}
            </div>

            <div className='menu-board-list'>
                {toppings.map(t => (
                    <div className='menu-board-item'>
                        {t.name}
                        <br />
                        ${Number(t.price).toFixed(2)}
                    </div>
                ))}
            </div>
        </div>
    </>
    );
}