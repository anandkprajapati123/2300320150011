const axios = require("axios");
require("dotenv").config();

const NOTIFICATION_API_URL = process.env.NOTIFICATION_API_URL || "http://4.224.186.213/evaluation-service/register";
const AUTH_URL = process.env.AUTH_URL || "";
const AUTH_METHOD = (process.env.AUTH_METHOD || "none").toLowerCase();
const CLIENT_ID_HEADER = process.env.CLIENT_ID_HEADER || "Client-Id";
const CLIENT_SECRET_HEADER = process.env.CLIENT_SECRET_HEADER || "Client-Secret";
const TOKEN_HEADER = process.env.AUTH_TOKEN_HEADER || "Authorization";
const TOKEN_PREFIX = process.env.AUTH_TOKEN_PREFIX || "Bearer";
const AUTH_TOKEN = process.env.AUTH_TOKEN || "";
const FALLBACK_TO_SAMPLE = process.env.FALLBACK_TO_SAMPLE !== "false";

const clientId = process.env.CLIENT_ID;
const clientSecret = process.env.CLIENT_SECRET;

const SAMPLE_NOTIFICATIONS = [
  {
    Type: "Placement",
    Title: "Engine Temperature Alert",
    Description: "Vehicle FL-102 reported high engine temperature.",
    Timestamp: "2026-06-03T14:00:00Z",
    Status: "Critical",
  },
  {
    Type: "Result",
    Title: "Scheduled Maintenance",
    Description: "Vehicle FL-205 is due for maintenance tomorrow.",
    Timestamp: "2026-06-03T11:20:00Z",
    Status: "Pending",
  },
  {
    Type: "Event",
    Title: "Trip Started",
    Description: "Vehicle FL-310 has started its assigned route.",
    Timestamp: "2026-06-03T09:45:00Z",
    Status: "Active",
  },
  {
    Type: "Placement",
    Title: "Fuel Level Warning",
    Description: "Fuel level dropped below 15% for Vehicle FL-108.",
    Timestamp: "2026-06-03T08:30:00Z",
    Status: "Warning",
  },
  {
    Type: "Result",
    Title: "Service Completed",
    Description: "Maintenance completed successfully for Vehicle FL-205.",
    Timestamp: "2026-06-03T07:15:00Z",
    Status: "Completed",
  },
];

async function requestAuthToken() {
  if (!AUTH_URL || !clientId || !clientSecret) return null;

  try {
    const response = await axios.post(
      AUTH_URL,
      {
        client_id: clientId,
        client_secret: clientSecret,
        grant_type: "client_credentials",
      },
      {
        headers: {
          "Content-Type": "application/json",
        },
        timeout: 10000,
      }
    );

    return response.data?.access_token || null;
  } catch (error) {
    console.error("Auth token request failed:", error.response?.data || error.message);
    return null;
  }
}

function buildHeaders(token) {
  const headers = {
    Accept: "application/json",
  };

  const effectiveToken = AUTH_METHOD === "token" ? AUTH_TOKEN : token;
  if (effectiveToken) {
    headers[TOKEN_HEADER] = `${TOKEN_PREFIX} ${effectiveToken}`;
    return headers;
  }

  if (AUTH_METHOD === "headers" && clientId && clientSecret) {
    headers[CLIENT_ID_HEADER] = clientId;
    headers[CLIENT_SECRET_HEADER] = clientSecret;
    return headers;
  }

  if (clientId && clientSecret) {
    const basic = Buffer.from(`${clientId}:${clientSecret}`).toString("base64");
    headers.Authorization = `Basic ${basic}`;
  }

  return headers;
}

async function getNotifications() {
  if (AUTH_METHOD === "none") {
    return SAMPLE_NOTIFICATIONS;
  }

  let token = null;
  if (AUTH_METHOD === "client_credentials") {
    token = await requestAuthToken();
  }

  let headers = buildHeaders(token);

  try {
    const res = await axios.get(NOTIFICATION_API_URL, {
      headers,
      timeout: 10000,
    });

    if (Array.isArray(res.data)) return res.data;
    if (Array.isArray(res.data?.notifications)) return res.data.notifications;
    return res.data?.data || [];
  } catch (err) {
    const status = err.response?.status;
    const data = err.response?.data;

    if (status === 401 && AUTH_METHOD !== "headers") {
      const fallbackHeaders = {
        Accept: "application/json",
        [CLIENT_ID_HEADER]: clientId,
        [CLIENT_SECRET_HEADER]: clientSecret,
      };
      try {
        const retry = await axios.get(NOTIFICATION_API_URL, {
          headers: fallbackHeaders,
          timeout: 10000,
        });
        if (Array.isArray(retry.data)) return retry.data;
        if (Array.isArray(retry.data?.notifications)) return retry.data.notifications;
        return retry.data?.data || [];
      } catch (_retryErr) {
      }
    }

    if (FALLBACK_TO_SAMPLE) {
      return SAMPLE_NOTIFICATIONS;
    }

    console.error("Notification fetch failed:", status, data || err.message);
    return [];
  }
}

module.exports = getNotifications;
