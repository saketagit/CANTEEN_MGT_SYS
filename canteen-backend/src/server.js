require("dotenv").config();
const express = require("express");
const cors = require("cors");

const canteenRoutes = require("./routes/canteenRoutes");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

app.use("/api", canteenRoutes);

app.get("/", (req, res) => {
    res.send("Canteen Management Server is Running...");
});

app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});