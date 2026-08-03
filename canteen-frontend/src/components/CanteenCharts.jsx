import { useMemo } from "react";
import {
  Grid,
  Card,
  CardContent,
  Typography,
  Box,
  Divider,
} from "@mui/material";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Legend,
} from "recharts";
import {
  PieChart as PieChartIcon,
  BarChart as BarChartIcon,
} from "@mui/icons-material";

const STATUS_COLORS = {
  Pending: "#FF6B35", // Warm Orange
  Served: "#10B981",  // Emerald Green
};

const BAR_COLORS = ["#E23744", "#FF6B35", "#3B82F6", "#8B5CF6", "#10B981"];

function CanteenCharts({ tokens = [] }) {
  const safeTokens = Array.isArray(tokens) ? tokens : [];

  // Donut Chart Data: Pending vs Served
  const donutData = useMemo(() => {
    const pending = safeTokens.filter((t) => (t?.status || "Pending") === "Pending").length;
    const served = safeTokens.filter((t) => t?.status === "Served").length;
    return [
      { name: "Pending", value: pending, color: STATUS_COLORS.Pending },
      { name: "Served", value: served, color: STATUS_COLORS.Served },
    ];
  }, [safeTokens]);

  // Bar Chart Data: Top Ordered Items by Revenue across all tokens
  const barData = useMemo(() => {
    const itemMap = {};
    safeTokens.forEach((t) => {
      if (Array.isArray(t?.items) && t.items.length > 0) {
        t.items.forEach((it) => {
          const name = it?.itemName ? String(it.itemName).trim() : "Other";
          const price = Number(it?.price) || 0;
          const qty = Number(it?.quantity) || 1;
          const revenue = it?.subtotal !== undefined ? Number(it.subtotal) : price * qty;

          if (!itemMap[name]) {
            itemMap[name] = { name, quantity: 0, revenue: 0 };
          }
          itemMap[name].quantity += qty;
          itemMap[name].revenue += revenue;
        });
      } else {
        const name = t?.itemName ? String(t.itemName).trim() : "Other";
        const price = Number(t?.price) || 0;
        const qty = Number(t?.quantity) || 1;
        const revenue = t?.totalAmount !== undefined ? Number(t.totalAmount) : price * qty;

        if (!itemMap[name]) {
          itemMap[name] = { name, quantity: 0, revenue: 0 };
        }
        itemMap[name].quantity += qty;
        itemMap[name].revenue += revenue;
      }
    });

    return Object.values(itemMap)
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5); // Top 5 items
  }, [safeTokens]);

  const totalTokens = safeTokens.length;

  return (
    <Grid container spacing={3} sx={{ mb: 1 }}>
      {/* Donut Chart Card */}
      <Grid item xs={12} md={5}>
        <Card elevation={0} sx={{ borderRadius: "20px", border: "1px solid #FFE4DD", height: "100%", display: "flex", flexDirection: "column" }}>
          <Box sx={{ p: 2.5, pb: 1, display: "flex", alignItems: "center", gap: 1 }}>
            <PieChartIcon sx={{ color: "#E23744" }} />
            <Typography variant="h6" fontWeight="700" sx={{ color: "#1C1C1C" }}>
              Order Status Breakdown
            </Typography>
          </Box>
          <Divider sx={{ borderColor: "#FFE4DD" }} />
          <CardContent sx={{ flexGrow: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
            {totalTokens > 0 ? (
              <Box sx={{ width: "100%", height: 240, position: "relative" }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={donutData}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={85}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {donutData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip
                      formatter={(value, name) => [`${value} Orders`, name]}
                      contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 20px rgba(0,0,0,0.12)" }}
                    />
                    <Legend verticalAlign="bottom" height={36} />
                  </PieChart>
                </ResponsiveContainer>
                <Box
                  sx={{
                    position: "absolute",
                    top: "42%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    textAlign: "center",
                    pointerEvents: "none",
                  }}
                >
                  <Typography variant="h4" fontWeight="800" sx={{ color: "#E23744" }}>
                    {totalTokens}
                  </Typography>
                  <Typography variant="caption" sx={{ color: "#696969", fontWeight: "600" }}>
                    Total Tokens
                  </Typography>
                </Box>
              </Box>
            ) : (
              <Typography color="text.secondary" sx={{ py: 6 }}>
                No token data available yet
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>

      {/* Bar Chart Card */}
      <Grid item xs={12} md={7}>
        <Card elevation={0} sx={{ borderRadius: "20px", border: "1px solid #FFE4DD", height: "100%", display: "flex", flexDirection: "column" }}>
          <Box sx={{ p: 2.5, pb: 1, display: "flex", alignItems: "center", gap: 1 }}>
            <BarChartIcon sx={{ color: "#E23744" }} />
            <Typography variant="h6" fontWeight="700" sx={{ color: "#1C1C1C" }}>
              Top Selling Food Items (Revenue)
            </Typography>
          </Box>
          <Divider sx={{ borderColor: "#FFE4DD" }} />
          <CardContent sx={{ flexGrow: 1, display: "flex", alignItems: "center", justifyContent: "center" }}>
            {barData.length > 0 ? (
              <Box sx={{ width: "100%", height: 240 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={barData} margin={{ top: 10, right: 20, left: 10, bottom: 25 }}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#FFE4DD" />
                    <XAxis
                      dataKey="name"
                      tick={{ fontSize: 12, fill: "#696969" }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis tick={{ fontSize: 12, fill: "#696969" }} unit="₹" />
                    <Tooltip
                      formatter={(val) => [`₹${Number(val).toFixed(2)}`, "Revenue"]}
                      contentStyle={{ borderRadius: 12, border: "none", boxShadow: "0 8px 20px rgba(0,0,0,0.12)" }}
                    />
                    <Bar dataKey="revenue" radius={[8, 8, 0, 0]}>
                      {barData.map((entry, index) => (
                        <Cell key={`bar-${index}`} fill={BAR_COLORS[index % BAR_COLORS.length]} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </Box>
            ) : (
              <Typography color="text.secondary" sx={{ py: 6 }}>
                No item sales data available yet
              </Typography>
            )}
          </CardContent>
        </Card>
      </Grid>
    </Grid>
  );
}

export default CanteenCharts;
