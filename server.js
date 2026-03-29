require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const axios = require("axios");

const app = express();
app.use(express.json());
const cors = require("cors");
app.use(cors());

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
.then(() => console.log("MongoDB Connected ✅"))
.catch(err => console.log("DB Error:", err));

// Schema
const WeatherSchema = new mongoose.Schema({
    city: String,
    temperature: Number,
    condition: String
}, { timestamps: true });

const Weather = mongoose.model("Weather", WeatherSchema);

// Home route
app.get("/", (req, res) => {
    res.send("Weather API Running 🚀");
});

// Fetch weather and save
app.get("/weather/:city", async (req, res) => {
    const city = req.params.city;

    try {
        const response = await axios.get(
            `https://api.weatherapi.com/v1/current.json?key=${process.env.WEATHER_API_KEY}&q=${city}`
        );

        const data = {
            city: response.data.location.name,
            temperature: response.data.current.temp_c,
            condition: response.data.current.condition.text
        };

        const saved = await Weather.create(data);

        res.json(saved);

    } catch (error) {
        res.status(500).json({ error: "Error fetching weather" });
    }
});

// Get all data
app.get("/weather", async (req, res) => {
    const data = await Weather.find();
    res.json(data);
});

// Delete data
app.delete("/weather/:id", async (req, res) => {
    await Weather.findByIdAndDelete(req.params.id);
    res.send("Deleted");
});

// Start server
app.listen(process.env.PORT, () => {
    console.log(`Server running on port ${process.env.PORT}`);
});