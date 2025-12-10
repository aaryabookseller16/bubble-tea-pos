/**
 * Item customization pane used whenever the user selects an item.
 * Allows them to modify sugar, ice, tea, notes, etc.
 *
 * Author: Henry Hoover
 */

import { useState, useEffect } from "react";
import "../styles/menu.css";
import ToggleButtonGrid from "./ToggleButtonGrid";
import TextField from "./TextField";
import Grid from "@mui/material/Grid";
import ToggleButton from "@mui/material/ToggleButton";
import { getToppings } from "../services/menuService";

//existingItem prop is used when the user is editing a drink already on the order
export default function ItemCustomization({
  item,
  orderId,
  orderItemId,
  onExit,
  onSuccess,
  existingItem = null,
  style = ""
}) {
  const [toppings, setToppings] = useState([]);
  const [selectedToppings, setSelectedToppings] = useState([]);


  //default buttons to select, ex. sugar starts selected at 100
  const [startingIndices, setStartingIndices] = useState({
    sugar: 2,
    ice: 2,
    size: 1,
    tea: item.baseteaid - 1,
    style: 1,
  });
  const [notes, setNotes] = useState("");
  const [quantity, setQuantity] = useState(1);

  //handle addition/removal of a topping
  function handleToggle(topping) {
    setSelectedToppings((prev) => {
      const isSelected = prev.some((t) => t.id === topping.id);
      return isSelected
        ? prev.filter((t) => t.id !== topping.id)
        : [...prev, topping];
    });
  }

  /*load in the order item, either from existing item or using defaults
      orderItems store extra info not in the database such as totalPrice for convenience*/
  const [orderItem, setOrderItem] = useState(() => {
    if (existingItem) {
      return { ...existingItem };
    } else {
      return {
        id: orderItemId,
        menuItem: item,
        orderId: orderId,
        size: "Medium",
        notes: "None",
        tea: "Black",
        style: "Iced",
        sugar: 100,
        ice: 100,
        toppings: [],
        totalPrice: 0.0,
      };
    }
  });

  //load all toppings on mount
  useEffect(() => {
    async function loadToppings() {
      const allToppings = await getToppings();
      setToppings(allToppings);
    }
    loadToppings();
  }, []);

  //if editing an existing item, load the customizations previously selected
  useEffect(() => {
    if (existingItem) {
      const sugarIndex =
        existingItem.sugar === 0
          ? 0
          : existingItem.sugar === 50
          ? 1
          : existingItem.sugar === 150
          ? 3
          : 2;
      const iceIndex =
        existingItem.ice === 0
          ? 0
          : existingItem.ice === 50
          ? 1
          : existingItem.ice === 125
          ? 3
          : 2;

      const sizeIndex =
        existingItem.size === "Small"
          ? 0
          : existingItem.size === "Medium"
          ? 1
          : 2;
      const teaIndex =
        existingItem.tea === "Black" ? 0 : existingItem.tea === "Green" ? 1 : 2;
      const styleIndex =
        existingItem.style === "Blended"
          ? 0
          : existingItem.style === "Iced"
          ? 1
          : 2;

      setSelectedToppings(existingItem.toppings || []);

      //indicate to select the right button in each button group
      //ex. sugarIndex 1 => sugar level 50 is selected
      setStartingIndices({
        sugar: sugarIndex,
        ice: iceIndex,
        size: sizeIndex,
        tea: teaIndex,
        style: styleIndex,
      });

      setNotes(
        existingItem.notes && existingItem.notes !== "None"
          ? existingItem.notes
          : ""
      );
      setQuantity(existingItem.quantity ?? 1);
    }
  }, [existingItem]);

  //update order item and price every time the customization is changed
  useEffect(() => {
    //pricing scales with drink sizes
    let scale = 1;
    switch (orderItem.size) {
      case "Small":
        scale = 0.8;
        break;
      case "Medium":
        scale = 1;
        break;
      case "Large":
        scale = 1.15;
        break;
    }
    const newTotal =
      scale * Number(item.price) +
      selectedToppings.reduce((sum, t) => sum + Number(t.price), 0.0);

    setOrderItem((prev) => ({
      ...prev,
      toppings: selectedToppings,
      totalPrice: newTotal,
    }));
  }, [orderItem.size, item.price, selectedToppings]);

  //simple handlers for each customizable option
  const handleIceChange = (value) =>
    setOrderItem((prev) => ({ ...prev, ice: parseInt(value) }));
  const handleSugarChange = (value) =>
    setOrderItem((prev) => ({ ...prev, sugar: parseInt(value) }));
  const handleSizeChange = (value) => {
    setOrderItem((prev) => ({ ...prev, size: value }));
  };
  const handleTeaChange = (value) =>
    setOrderItem((prev) => ({ ...prev, tea: value }));
  const handleStyleChange = (value) =>
    setOrderItem((prev) => ({ ...prev, style: value }));
  const handleQuantityChange = (newQuantity) => {
    if (newQuantity < 1) newQuantity = 1;
    setQuantity(newQuantity);
  };
  const handleNotesChange = (newNotes) => {
    setOrderItem((prev) => ({ ...prev, notes: newNotes }));
    setNotes(newNotes);
  };


  return (
    <div className="item-popup">
      <h1 className="item-name">{item.name}</h1>
      <button onClick={() => onExit(null)} className="exit-button">
        BACK
      </button>

      <div className="customization-container">
        {/*functionality for each customizable feature of the drink*/}
        <div className={`customization-section ice ${style}`}>
          <div>
            <p className="customization-label">Ice % 🧊</p>
          </div>
          <div>
            <ToggleButtonGrid
              labels={["0", "50", "100", "125"]}
              start={startingIndices.ice}
              style={`ice ${style}`}
              onChange={handleIceChange}
            />
          </div>
        </div>

        <div className="customization-section sugar">
          <p className="customization-label">Sugar % 🍚</p>
          <ToggleButtonGrid
            labels={["0", "50", "100", "150"]}
            start={startingIndices.sugar}
            style={`sugar ${style}`}
            onChange={handleSugarChange}
          />
        </div>

        <div className="customization-section size">
          <p className="customization-label">Size 📏</p>
          <div className="size-options">
            <div className="size-button-group">
              <ToggleButtonGrid
                labels={["Small", "Medium", "Large"]}
                start={startingIndices.size}
                style={`size ${style}`}
                onChange={handleSizeChange}
              />
            </div>
            <div className="size-prices">
              <span>${Number(0.8 * Number(item.price)).toFixed(2)}</span>
              <span>${Number(1.0 * Number(item.price)).toFixed(2)}</span>
              <span>${Number(1.15 * Number(item.price)).toFixed(2)}</span>
            </div>
          </div>
        </div>

        <div className="customization-section tea">
          <p className="customization-label">Tea 🍵</p>
          <ToggleButtonGrid
            labels={["Black", "Green", "Oolong"]}
            start={startingIndices.tea}
            style={`tea ${style}`}
            onChange={handleTeaChange}
          />
        </div>
      </div>

      <div className="customization-column">
        {/*creates button grid of all toppings on the menu
            this grid will have 3 columns and as many rows as necessary*/}
        <Grid
          container
          rowSpacing={0}
          columnSpacing={0}
          columns={3}
          className="topping-grid"
        >
          {toppings.map((topping) => (
            <Grid size={1} key={topping.id}>
              <ToggleButton
                selected={selectedToppings.some((t) => t.id === topping.id)}
                className="topping-button"
                onClick={() => handleToggle(topping)}
              >
                <img
                  src={`../../topping${topping.id}.webp`}
                  className="topping-image"
                />
                <br />
                <p>{`${topping.name} (+$${topping.price})`}</p>
              </ToggleButton>
            </Grid>
          ))}
        </Grid>

        <div className="customization-section style">
          <p className="customization-label">Style 🛠️</p>
          <ToggleButtonGrid
            labels={["Blended", "Iced", "Hot"]}
            start={startingIndices.style}
            style={`tea ${style}`}
            onChange={handleStyleChange}
          />
        </div>
        
        <div className="customization-section qty">
          <p className="customization-label">Quantity</p>
          <div className="quantity-wrapper">
            <button 
                className="qty-btn" 
                onClick={() => handleQuantityChange(Math.max(1, quantity - 1))}
            >
                –
            </button>

            <input
                min="1"
                value={Number(quantity)}
                onChange={(e) =>
                    handleQuantityChange(Math.max(1, parseInt(e.target.value, 10) || 1))
                }
                className="qty-input"
            />

            <button 
                className="qty-btn" 
                onClick={() => handleQuantityChange(quantity + 1)}
            >
                +
            </button>
          </div>
        </div>

      </div>

      <div className="customization-right-column">
        <img src={`drink${item.id}.png`} className="item-image" />

        <TextField
        prompt="Notes"
        onChange={handleNotesChange}
        style="notes"
        value={notes}
        />

        <button
          onClick={() => {
            onSuccess({ ...orderItem, quantity: quantity });
            onExit(null);
          }}
          className="add-item-button"
        >
          Add to Order
          <br></br>${Number(quantity * orderItem.totalPrice).toFixed(2)}
        </button>
      </div>
    </div>
  );
}
