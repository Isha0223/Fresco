import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function OrdersChart() {
  const data = [
    { day: "Mon", orders: 5 },
    { day: "Tue", orders: 8 },
    { day: "Wed", orders: 4 },
    { day: "Thu", orders: 10 },
    { day: "Fri", orders: 12 },
  ];

  return (
    <div>
      <h3>Orders Overview</h3>
      <BarChart width={400} height={250} data={data}>
        <XAxis dataKey="day" />
        <YAxis />
        <Tooltip />
        <CartesianGrid strokeDasharray="3 3" />
        <Bar dataKey="orders" />
      </BarChart>
    </div>
  );
}