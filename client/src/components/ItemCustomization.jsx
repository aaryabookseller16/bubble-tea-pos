import { useState, useEffect } from 'react';
import '../styles/menu.css';
import ToggleButtonGrid from './ToggleButtonGrid';
import TextField from './TextField';
import Grid from '@mui/material/Grid';
import ToggleButton from '@mui/material/ToggleButton';
import { getToppings } from '../services/menuService';

export default function ItemCustomization({item, orderId, orderItemId, onExit, onSuccess}) {
    const [toppings, setToppings] = useState([]);
    const [selectedToppings, setSelectedToppings] = useState([]);
    
    function handleToggle(topping) {
        setSelectedToppings(prev => {
          const isSelected = prev.includes(topping);
          const newSelection = isSelected ? prev.filter(t => t !== topping) : [...prev, topping];
    
          return newSelection;
        });
    }

    const [orderItem, setOrderItem] = useState({
        id: orderItemId,
        menuItemId: item.id,
        orderId: orderId,
        size: 'M',
        notes: 'None',
        tea: 'Black',
        sugar: 100,
        ice: 100,
        toppings: []
    });

    useEffect(() => {
        async function loadToppings() {
            const allToppings = await getToppings();
            setToppings(allToppings);
        }
        loadToppings();
    }, []);

    useEffect(() => {
        setOrderItem(prev => ({ ...prev, toppings: selectedToppings }));
    }, [selectedToppings]);
    
    const handleIceChange = (value) => setOrderItem(prev => ({ ...prev, ice: parseInt(value) }));
    const handleSugarChange = (value) => setOrderItem(prev => ({ ...prev, sugar: parseInt(value) }));
    const handleSizeChange = (value) => setOrderItem(prev => ({ ...prev, size: value }));
    const handleTeaChange = (value) => setOrderItem(prev => ({ ...prev, tea: value }));
    const handleNotesChange = (newNotes) => {setOrderItem(prev => ({ ...prev, notes: newNotes }));};

    console.log(selectedToppings);

    return (
    <div className="item-popup">
        <h1 className="item-name">{item.name}</h1>
        <button onClick={() => onExit(null)} className="exit-button">BACK</button> 
        
        <p className="customization-label ice">Ice</p>
        <ToggleButtonGrid labels={["0", "50", "100"]} start={2} style="ice" onChange={handleIceChange} />
        <p className="customization-label sugar">Sugar</p>
        <ToggleButtonGrid labels={["0", "50", "100"]} start={2} style="sugar" onChange={handleSugarChange} />
        <p className="customization-label size">Size</p>
        <ToggleButtonGrid labels={["S", "M", "L"]} start={1} style="size" onChange={handleSizeChange} />
        <p className="customization-label tea">Tea</p>
        <ToggleButtonGrid labels={["Black", "Green", "Oolong"]} start={item.baseteaid - 1} style="tea" onChange={handleTeaChange} />

        <TextField prompt="Notes" onChange={handleNotesChange} style="notes"/>
        
        <Grid container rowSpacing={0} columnSpacing={0} columns={3} className="topping-grid">
            {toppings.map(topping => (
                <Grid size={1} key={topping.id}>
                    <ToggleButton selected={selectedToppings.includes(topping)} className="topping-button" onClick={() => handleToggle(topping)}>
                        {topping.name}
                    </ToggleButton>     
                </Grid>
            ))}
        </Grid>
        
        <button onClick={() => {onSuccess(orderItem); onExit(null)}} className="add-item-button">Add to Order</button>
    </div>
    );
};