import { useState } from "react";

export default function MenuForm() {
  const [items, setItems] = useState([
    { name: "Paneer Butter Masala", price: 250 },
    { name: "Chicken Biryani", price: 300 },
  ]);

  const addItem = () => {
    const newItem = {
      name: "New Dish",
      price: Math.floor(Math.random() * 500),
    };
    setItems([...items, newItem]);
  };

  return (
    <div>
      <h3>Menu Items</h3>

      <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
        {items.map((item, index) => (
          <div
            key={index}
            style={{
              border: "1px solid #ccc",
              padding: "10px",
              borderRadius: "10px",
              width: "150px",
            }}
          >
            <h4>{item.name}</h4>
            <p>₹{item.price}</p>
          </div>
        ))}
      </div>

      <button onClick={addItem}>+ Add Random Item</button>
    </div>
  );
}