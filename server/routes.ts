import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";

export async function registerRoutes(app: Express): Promise<Server> {
  // This is a Web3 application - all blockchain interactions
  // happen client-side through ethers.js and MetaMask
  // Local data storage is handled via browser localStorage
  
  // Health check endpoint
  app.get("/api/health", (_req, res) => {
    res.json({ status: "ok", message: "Web3 Veterinary License System" });
  });

  const httpServer = createServer(app);

  return httpServer;
}
