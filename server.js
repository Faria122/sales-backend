

import express from "express";
import axios from "axios";
import cors from "cors";

const app = express();
app.use(cors());
app.use(express.json());

//const PORT = 4000;
const PORT = process.env.PORT || 4000;
const BASE_URL = "https://autobizz-425913.uc.r.appspot.com";

let cachedToken = null;
let tokenExpireAt = 0;

// Helper to fetch token
async function getToken() {
  const now = Date.now();
  if (cachedToken && now < tokenExpireAt) {
    return cachedToken;
  }

  try {
    const res = await axios.post(`${BASE_URL}/getAuthorize`, {
      tokenType: "frontEndTest",
    });

    cachedToken = res.data.token;
    tokenExpireAt = now + res.data.expire * 1000; // expire is in seconds

    return cachedToken;
  } catch (err) {
    throw new Error("Token fetch failed");
  }
}

// Proxy /sales
app.get("/sales", async (req, res) => {


  try {
  

    const token = await getToken();
    const today = new Date().toISOString().slice(0, 10);
    const params = {
      startDate: req.query.startDate || today,
      endDate: req.query.endDate || today,
      sortBy: req.query.sortBy || "date",
      sortOrder: req.query.sortOrder || "asc",
      priceMin: req.query.priceMin || "",
      email: req.query.email || "",
      phone: req.query.phone || "",
      before: req.query.before || "",
      after: req.query.after || "",
    };

    const response = await axios.get(`${BASE_URL}/sales`, {
      headers: {"X-AUTOBIZZ-TOKEN": token },
      params,
    });
    res.json(response.data);
  } catch (err) {
    console.error(err.response?.data || err.message);
    res.status(err.response?.status || 500).json({
      error: err.response?.data?.error || "Server error",
      details: err.response?.data
    });
  }
});

app.listen(PORT, () => console.log(`Proxy server running on port ${PORT}`));

