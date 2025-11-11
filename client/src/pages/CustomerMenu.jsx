import { useEffect, useState } from 'react';
import {Link} from 'react-router-dom';
import { getMenuItems } from '../services/menuService';
import { getNextOrderId, getNextOrderItemId } from '../services/orderService';
import '../styles/menu.css';
import ItemCustomization from '../components/ItemCustomization';
import TeaSeriesGrid from '../components/TeaSeriesGrid';
import OrderItemList from '../components/OrderItemList';
import Blur from '../components/Blur';

export default function CustomerMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [itemOpen, setItemOpen] = useState(false);
  const [itemListOpen, setItemListOpen] = useState(false);  
  const [order, setOrder] = useState([]);
  const [orderId, setOrderId] = useState(-1);
  const [orderItemId, setOrderItemId] = useState(-1);
  const [orderItems, setOrderItems] = useState([]);

  useEffect(() => {
    async function loadMenu() {
      const items = await getMenuItems();
      setMenuItems(items);
    }
    loadMenu();

    async function loadOrderId() {
      const id = await getNextOrderId();
      setOrderId(id.nextId);
    }
    loadOrderId();

    async function loadOrderItemId() {
      const itemId = await getNextOrderItemId();
      setOrderItemId(itemId.nextId);
    }
    loadOrderItemId();
  }, [])

  return (
    <>
    <h1 className="title">Drink Menu</h1>
    <Link to="/" style={{display:'inline-block', margin:'0.75rem 0', padding:'0.45rem 0.75rem', background:'#6464ff', color:'white', borderRadius:8, textDecoration:'none'}}>Home</Link>
    <h2 className="series">Black Tea Series</h2>
    <TeaSeriesGrid menuItems={menuItems} teaId={1} onClick={setItemOpen} />

    <h2 className="series">Green Tea Series</h2>
    <TeaSeriesGrid menuItems={menuItems} teaId={2} onClick={setItemOpen} />

    <h2 className="series">Oolong Tea Series</h2>
    <TeaSeriesGrid menuItems={menuItems} teaId={3} onClick={setItemOpen} />

    <button className="edit-order-button" onClick={() => setItemListOpen(true)}>Edit Order</button>

    

    {(itemOpen || itemListOpen) && <Blur />}
    {itemOpen && <ItemCustomization 
        item={itemOpen} 
        orderId={orderId} 
        orderItemId={orderItemId + orderItems.length} 
        onExit={setItemOpen} 
        onSuccess={(newItem) => setOrderItems([...orderItems, newItem])} />}

    {itemListOpen && <OrderItemList orderItems={orderItems} onExit={setItemListOpen}/>}

    <br></br>
    <Link to="/customerCheckout" state={{order: order, orderItems: orderItems}} className="checkout-button">
      Checkout 
    </Link>
    </>
  );
}
