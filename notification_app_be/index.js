require("dotenv").config();

const express = require("express");
const getNotifications = require("./services/notificationService");
const sortFn = require("./utils/sorter");
const log = require("./middleware/logger");

const app = express();

app.use(express.json());
app.use((req, res, next) => {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");
  next();
});
app.use(log);

app.get("/", (req, res) => {
  res.send("Service Active");
});

app.get("/notifications", async (req, res) => {
  try {
    const data = await getNotifications();
    const sorted = data.sort(sortFn);
    res.json({
      count: sorted.length,
      data: sorted,
    });
  } catch (e) {
    console.log(e.message);
    res.status(500).json({ error: e.message });
  }
});

app.get("/notifications/top", async (req, res) => {
  try {
    const data = await getNotifications();

    const result = data.sort(sortFn).slice(0, 10);

    res.json({
      count: result.length,
      data: result,
    });
  } catch (e) {
    console.log(e.message);
    res.status(500).json({ error: e.message });
  }
});

const port = process.env.PORT || 5000;
app.listen(port, () => {
  console.log(`running on ${port}`);
});
