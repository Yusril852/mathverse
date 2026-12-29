import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { App } from "@/app/App";
import { showPaymentsSandbox } from "@/config/env";
import { SandboxShop } from "@/marketplace/SandboxShop";
import "@/styles/global.css";

const root = document.getElementById("root");
if (!root) throw new Error("Elemen #root tidak ditemukan di index.html");

createRoot(root).render(<StrictMode>{showPaymentsSandbox ? <SandboxShop /> : <App />}</StrictMode>);

if (!showPaymentsSandbox && import.meta.env.PROD && "serviceWorker" in navigator)
  void navigator.serviceWorker.register("/sw.js").catch(() => undefined);
