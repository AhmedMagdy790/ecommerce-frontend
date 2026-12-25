import axios from "axios";
import { env } from "@/config/config";

const r2BaseUrl = (
  import.meta.env.VITE_R2_BASE_URL ?? ""
).replace(/\/+$/, "");

export const r2Client = axios.create({
  baseURL: r2BaseUrl,
  withCredentials: false,
  timeout: env.VITE_API_TIMEOUT ?? 15_000,
  headers: {
    Accept: "application/json",
  },
});

r2Client.interceptors.request.use((config) => {
  const currentLang =
    (typeof localStorage !== "undefined" && localStorage.getItem("app_lang")) ||
    "ar";
  config.headers["Accept-Language"] = currentLang;
  return config;
});