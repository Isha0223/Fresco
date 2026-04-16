import { useEffect, useState } from "react";
import { getMenu } from "../services/api";
import MenuForm from "../components/MenuForm";

export default function MenuManagement() {
  const [menu, setMenu] = useState([]);

  useEffect(() => {
    getMenu().then(setMenu);
  }, []);

  return (
    <div>
      <h2>Menu Management</h2>
      <MenuForm />
      <ul>
        {menu.map((item, i) => (
          <li key={i}>{item.name} - ₹{item.price}</li>
        ))}
      </ul>
    </div>
  );
}