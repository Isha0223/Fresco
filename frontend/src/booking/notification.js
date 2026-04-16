import { useState } from "react";

export default function Notification() {
  const [notifications, setNotifications] = useState([
    "New booking confirmed 🎉",
    "Low stock: Rice ⚠️",
  ]);

  const addNotification = () => {
    setNotifications([
      ...notifications,
      "New order received 🛎️",
    ]);
  };

  return (
    <div>
      <h3>Notifications</h3>

      <div
        style={{
          border: "1px solid #ccc",
          padding: "10px",
          borderRadius: "8px",
          maxHeight: "150px",
          overflowY: "auto",
        }}
      >
        {notifications.map((note, i) => (
          <p key={i}>• {note}</p>
        ))}
      </div>

      <button onClick={addNotification}>Simulate Alert</button>
    </div>
  );
}