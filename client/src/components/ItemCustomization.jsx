import '../styles/menu.css';
import ToggleButtonGrid from './ToggleButtonGrid';

export default function ItemCustomization({item, onExit}) {
    return (
    <div className="item-popup">
        <h1>{item.name}</h1>
        <button onClick={() => onExit(null)} className="exit-button">BACK</button> 
        <ToggleButtonGrid labels={["0%", "50%", "100%"]} style={"ice"}/>
        <ToggleButtonGrid labels={["0%", "50%", "100%"]} style={"sugar"}/>
        <ToggleButtonGrid labels={["Small", "Medium", "Large"]} style={"size"}/>
        <ToggleButtonGrid labels={["Black", "Green", "Oolong"]} style={"tea"}/>
    
    </div>
    );
};