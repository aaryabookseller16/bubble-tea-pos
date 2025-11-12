import { useState } from 'react';
import ItemCustomization from './ItemCustomization';

export default function OrderItemList({orderItems, onExit, setOrderItems}) {

    const [itemOpen, setItemOpen] = useState(null);

    const handleDeleteItem = (id) => {
        setOrderItems(prev => prev.filter(item => item.id != id));
    };

    return (
    <div className='order-item-list'>  
        <button className='list-back-button' onClick={() => onExit(false)}>Back to Order</button>
        <p>Your Order</p>

        <div className='order-items'>
            {orderItems.map(orderItem => { 
                return <div key={orderItem.id} className='order-item'>
                    <div>
                        <b>{orderItem.menuItem.name}</b>
                        <p>
                            <i> Size</i>: {orderItem.size} &nbsp;&nbsp;  | &nbsp;&nbsp; 
                            <i> Ice</i>: {orderItem.ice}% &nbsp;&nbsp;  | &nbsp;&nbsp;  
                            <i> Sweetness</i>: {orderItem.sugar}% &nbsp;&nbsp;  | &nbsp;&nbsp; 
                            <i> Tea</i>: {orderItem.tea}
                        </p>
                        <p>{orderItem.toppings.map(t => t.name).join(' | ')}</p>
                        <p><i>Notes</i>: {orderItem.notes || "None"}</p>
                        ${Number(orderItem.totalPrice).toFixed(2)}
                    </div>
                    <button className='edit-item-button' onClick={() => setItemOpen(orderItem)}>Edit</button>
                    <button className='delete-item-button' onClick={() => handleDeleteItem(orderItem.id)}>Delete</button>
                </div>
            })}
        </div>

        {itemOpen && <ItemCustomization 
            item={itemOpen.menuItem}
            orderId={itemOpen.orderId}
            orderItemId={itemOpen.id}
            onExit={setItemOpen}
            onSuccess={(updatedItem) => {
                setOrderItems(prev => prev.map(oi => oi.id === updatedItem.id ? updatedItem : oi));
                setItemOpen(null);
            }}
            existingItem={itemOpen}
        />}
    </div>
    );
}