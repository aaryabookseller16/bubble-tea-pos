import { useEffect, useState } from 'react';
import {Link} from 'react-router-dom';
import { getMenuItems } from '../services/menuService';
import '../styles/menu.css';
import ItemCustomization from '../components/ItemCustomization';
import TeaSeriesGrid from '../components/TeaSeriesGrid';
import Blur from '../components/Blur';

/*
intended format for props passed to checkout

order = {
  orderId, price, etc. (fields in database)
}
orderItems: {
    orderItemId, orderId, etc. (fields in database)
    toppings: {
      toppingId, name, etc... (fields in database)
    }
}
*/
export default function CustomerMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [itemOpen, setItemOpen] = useState(null);
  const [order, setOrder] = useState([]);
  const [orderItems, setOrderItems] = useState([]);

  useEffect(() => {
    async function loadMenu() {
      const items = await getMenuItems();
      setMenuItems(items);
    }
    loadMenu();
  }, [])

  return (
    <>
    <h1>Drink Menu</h1>
    <h2>Black Tea Series</h2>
    <TeaSeriesGrid menuItems={menuItems} teaId={1} onClick={setItemOpen} />

    <h2>Green Tea Series</h2>
    <TeaSeriesGrid menuItems={menuItems} teaId={2} onClick={setItemOpen} />

    <h2>Oolong Tea Series</h2>
    <TeaSeriesGrid menuItems={menuItems} teaId={3} onClick={setItemOpen} />

    {itemOpen && <Blur />}
    {itemOpen && <ItemCustomization item={itemOpen} onExit={setItemOpen} />}

    <br></br>
    <Link to="/customerCheckout" state={{order: order, orderItems: orderItems}} className="checkout-button">
      Checkout 
    </Link>
    </>
  );
}
