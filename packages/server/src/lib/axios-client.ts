import axios from "axios";
import Https from "https";

const backendUrl = process.env.BACKEND_URL;

if (!backendUrl && process.env.NODE_ENV === "production") {
  throw new Error("Missing required runtime env BACKEND_URL");
}

const allowInsecureTls =
  process.env.BACKEND_TLS_INSECURE === "true" &&
  process.env.NODE_ENV !== "production";

export const axiosClient = axios.create({
  baseURL: backendUrl,
  withCredentials: true,
  ...(allowInsecureTls
    ? {
        httpsAgent: new Https.Agent({
          rejectUnauthorized: false,
          requestCert: false,
        }),
      }
    : {}),
});
