export default function OrderItemList({orderItems, onExit, setOrderItems}) {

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
                            <i> Size</i>: {orderItem.size} | 
                            <i> Sweetness</i>: {orderItem.sugar}% |
                            <i> Ice</i>: {orderItem.ice}%</p>
                        <p>{orderItem.toppings.map(t => t.name).join(' | ')}</p>
                        ${Number(orderItem.totalPrice).toFixed(2)}
                    </div>
                    <button className='edit-item-button' >Edit</button>
                    <button className='delete-item-button' onClick={() => handleDeleteItem(orderItem.id)}>Delete</button>
                </div>
            })}
        </div>
    </div>
    );
}