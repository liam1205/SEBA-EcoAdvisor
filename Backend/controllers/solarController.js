const axios = require('axios');

// Fetch Solar API data for a given LatLng
exports.fetchBuilding = async (req, res) => {
    try {
        const api_key = process.env.GOOGLE_API_KEY;
        const { latitude, longitude } = req.query;
        const { data } = await axios.get(
            `https://solar.googleapis.com/v1/buildingInsights:findClosest?key=${api_key}&location.latitude=${latitude}&location.longitude=${longitude}`,
        );
        res.json(data);
    } catch (e) {
        res.status(404).json({ error: 'Failed to fetch building data' });
    }
};

// Fetch Google API key
exports.apiKey = async (req, res) => {
    res.json(process.env.GOOGLE_API_KEY);
};
