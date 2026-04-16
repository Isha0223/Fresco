import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
} from "recharts";

export default function RevenueChart() {
  const data = [
    { date: "Mon", revenue: 5000 },
    { date: "Tue", revenue: 7000 },
    { date: "Wed", revenue: 4000 },
    { date: "Thu", revenue: 9000 },
    { date: "Fri", revenue: 12000 },
  ];

  return (
    <div>
      <h3>Revenue Overview</h3>
      <LineChart width={400} height={250} data={data}>
        <XAxis dataKey="date" />
        <YAxis />
        <Tooltip />
        <CartesianGrid strokeDasharray="3 3" />
        <Line type="monotone" dataKey="revenue" />
      </LineChart>
    </div>
  );
}