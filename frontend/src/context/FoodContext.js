import React, { createContext, useState, useEffect } from "react";

export const FoodContext = createContext(); // ✅ IMPORTANT

export const FoodProvider = ({ children }) => {
  const [foodList, setFoodList] = useState([]);

  useEffect(() => {
    const saved = localStorage.getItem("foodList");
    if (saved) setFoodList(JSON.parse(saved));
  }, []);

  useEffect(() => {
    localStorage.setItem("foodList", JSON.stringify(foodList));
  }, [foodList]);

  const addFood = (food) => {
    setFoodList((prev) => [...prev, { ...food, id: Date.now() }]);
  };

  const deleteFood = (id) => {
    setFoodList((prev) => prev.filter((item) => item.id !== id));
  };

  return (
    <FoodContext.Provider value={{ foodList, addFood, deleteFood }}>
      {children}
    </FoodContext.Provider>
  );
};