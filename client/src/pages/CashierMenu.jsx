import { useEffect, useState } from 'react';
import {Link} from 'react-router-dom';
import { getMenuItems } from '../services/menuService';
import '../styles/cashier.css';
import ItemCustomization from '../components/ItemCustomization';
import Grid from '@mui/material/Grid'
/*
format:

order = {
  orderId, price, etc. (fields in database)
}
orderItems: {
    orderItemId, orderId, etc. (fields in database)

    Except, you can also include toppings as a nested object.
    toppings: {
      toppingId, name, etc... (fields in database)
    }
}
*/
export default function CashierMenu() {
  const [menuItems, setMenuItems] = useState([]);
  const [itemIsOpen, setItemIsOpen] = useState(false);
  const [order, setOrder] = useState([]);
  const [orderItems, setOrderItems] = useState([]);

  useEffect(() => {
    async function loadMenu() {
      const items = await getMenuItems();
      setMenuItems(items);
    }
    loadMenu();
  }, [])

  function getTeaSeries(teaid) {
    return (
      <Grid container spacing={2} columns={6}>
        {menuItems.filter(function(item) { return item.baseteaid === teaid; }).map(item => (
          <Grid size={1} key={item.id}>
            <button onClick={() => setItemIsOpen(true)} className="menu-card" >
              <h4>{item.name}</h4>
              ${Number(item.price).toFixed(2)}
            </button>
          </Grid>
        ))}
      </Grid>
    );
  }

  return (
    <>
    <h2>Black Tea Series</h2>
    <Grid>
      {getTeaSeries(1)}
    </Grid>

    <h2>Green Tea Series</h2>
    <Grid>
      {getTeaSeries(2)}
    </Grid>

    <h2>Oolong Tea Series</h2>
    <Grid>
      {getTeaSeries(3)}
    </Grid>

    {itemIsOpen && <ItemCustomization />}

    <Link to="/cashierCheckout" state={{order: order, orderItems: orderItems, testString: "Hi"}} className="checkout-button">
      Checkout 
    </Link>
    </>
  );
}
