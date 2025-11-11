export default function OrderItemList({orderItems, onExit}) {
    return (
    <div className='order-item-list'>  
        <button className='list-back-button' onClick={() => onExit(false)}>Back to Order</button>
        <p>Your Order</p>
        <div className='order-items'>
            {orderItems.map(orderItem => { 
                return <div key={orderItem.id} className='order-item'>
                    {orderItem.menuItem.name}
                    <br/> 
                    <p>{orderItem.toppings.map(t => t.name).join(' | ')}</p>
                    ${orderItem.totalPrice}
                </div>
            })}
        </div>
    </div>
    );
}