import { useState } from "react";

export default function Calendar() {
  const [selected, setSelected] = useState(null);

  const days = Array.from({ length: 30 }, (_, i) => i + 1);

  return (
    <div>
      <h3>Booking Calendar</h3>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(7, 1fr)", gap: "5px" }}>
        {days.map((day) => (
          <div
            key={day}
            onClick={() => setSelected(day)}
            style={{
              padding: "10px",
              textAlign: "center",
              border: "1px solid #ccc",
              background: selected === day ? "#4CAF50" : "#fff",
              color: selected === day ? "#fff" : "#000",
              cursor: "pointer",
            }}
          >
            {day}
          </div>
        ))}
      </div>

      {selected && <p>Selected Date: April {selected}</p>}
    </div>
  );
}