import React, { createContext, useContext, useState } from 'react';

const BookingContext = createContext();

export const BookingProvider = ({ children }) => {
  // Initial state with some dummy data to see the "Admin" features immediately
  const [bookings, setBookings] = useState([
    { 
      id: 'BK-9901', 
      customer: 'Amit Sharma', 
      event: 'Wedding Reception', 
      date: '2026-05-12', 
      guests: 250, 
      status: 'Confirmed', 
      amount: 45000,
      contact: '+91 9876543210'
    },
    { 
      id: 'BK-9902', 
      customer: 'Tech Solutions Ltd', 
      event: 'Corporate Lunch', 
      date: '2026-04-20', 
      guests: 45, 
      status: 'Pending', 
      amount: 15000,
      contact: '+91 9988776655'
    }
  ]);

  // ADD BOOKING (Used by the Customer/User Page)
  const addBooking = (booking) => {
    const newBooking = {
      ...booking,
      id: `BK-${Math.floor(1000 + Math.random() * 9000)}`, // Generate unique ID
      status: 'Pending'
    };
    setBookings(prev => [...prev, newBooking]);
  };

  // UPDATE BOOKING STATUS (Used by the Caterer Admin)
  const updateStatus = (id, status) => {
    setBookings(prev =>
      prev.map(b => b.id === id ? { ...b, status } : b)
    );
  };

  // DELETE BOOKING
  const deleteBooking = (id) => {
    setBookings(prev => prev.filter(b => b.id !== id));
  };

  return (
    <BookingContext.Provider value={{ bookings, addBooking, updateStatus, deleteBooking }}>
      {children}
    </BookingContext.Provider>
  );
};

export const useBooking = () => useContext(BookingContext);