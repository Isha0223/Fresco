export default function BookingForm() {
  const bookings = [
    { event: "Wedding", date: "2026-04-10", guests: 200 },
    { event: "Birthday", date: "2026-04-15", guests: 50 },
  ];

  return (
    <div>
      <h3>Upcoming Bookings</h3>

      {bookings.map((b, i) => (
        <div
          key={i}
          style={{
            marginBottom: "10px",
            padding: "10px",
            border: "1px solid #ddd",
            borderRadius: "8px",
          }}
        >
          <h4>{b.event}</h4>
          <p>Date: {b.date}</p>
          <p>Guests: {b.guests}</p>
        </div>
      ))}
    </div>
  );
}