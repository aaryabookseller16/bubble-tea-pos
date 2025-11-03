import '../styles/menu.css';

export default function ItemCustomization({item, onExit}) {
    return (
    <>
    <button onClick={() => onExit(null)} className="exit-button">BACK</button> 
    <h1 className="item-popup">{item.name}</h1>
    </>
    );
};