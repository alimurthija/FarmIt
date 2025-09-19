import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import express from "express";
import session from "express-session";
import { insertQuoteSchema, insertRatingSchema } from "@shared/schema";
import multer from "multer";
import * as XLSX from "xlsx";

export async function registerRoutes(app: Express): Promise<Server> {
  // Basic session for demo auth
  app.use(
    session({
      secret: "farmit-dev-secret",
      resave: false,
      saveUninitialized: false,
      cookie: { maxAge: 1000 * 60 * 60 * 24 },
    }),
  );
  app.use(express.json());

  // Seed default farmer credentials if missing
  const defaultPhone = "7569884635";
  const defaultPassword = "12345678";
  try {
    const existing = await storage.getUserByUsername(defaultPhone);
    if (!existing) {
      await storage.createUser({ username: defaultPhone, password: defaultPassword });
    }
  } catch {}

  app.post("/api/auth/signup", async (req, res) => {
    const { phone, password } = req.body || {};
    if (!phone || !password) return res.status(400).json({ message: "phone and password required" });
    const existing = await storage.getUserByUsername(phone);
    if (existing) return res.status(409).json({ message: "user exists" });
    const user = await storage.createUser({ username: phone, password });
    (req.session as any).userId = user.id;
    res.json({ id: user.id, phone: user.username });
  });

  app.post("/api/auth/login", async (req, res) => {
    const { phone, password } = req.body || {};
    if (!phone || !password) return res.status(400).json({ message: "phone and password required" });
    const user = await storage.getUserByUsername(phone);
    if (!user || user.password !== password) return res.status(401).json({ message: "invalid credentials" });
    (req.session as any).userId = user.id;
    res.json({ id: user.id, phone: user.username });
  });

  app.post("/api/auth/logout", (req, res) => {
    req.session.destroy(() => res.json({ ok: true }));
  });

  app.get("/api/me", async (req, res) => {
    const id = (req.session as any).userId as string | undefined;
    if (!id) return res.status(401).json({ message: "unauthorized" });
    const user = await storage.getUser(id);
    if (!user) return res.status(404).json({ message: "user not found" });
    res.json({ id: user.id, phone: user.username, name: "Farmer Ram", experienceYears: 5, location: "Village A, District B, State C", soil: {
      basic: { sampleId: "SOIL-123", location: "Village A, Block B", date: new Date().toISOString().slice(0,10), depth: "0-15 cm", type: "sandy loam" },
      physical: { texture: { sand: 60, silt: 25, clay: 15 }, structure: "granular", moisture: "12%", bulkDensity: "1.3 g/cm³", porosity: "50%" },
      chemical: { pH: 6.8, EC: "1.2 dS/m", organicMatter: "2.1%", CEC: "15 cmol(+)/kg" }
    }});
  });

  // Orders & Transactions (local DB)
  app.get("/api/orders", async (req, res) => {
    const id = (req.session as any).userId as string | undefined;
    if (!id) return res.status(401).json({ message: "unauthorized" });
    const orders = await storage.listOrdersByUser(id);
    res.json(orders);
  });

  app.post("/api/orders", async (req, res) => {
    const id = (req.session as any).userId as string | undefined;
    if (!id) return res.status(401).json({ message: "unauthorized" });
    const { produceId, itemName, quantityKg, slot, grade, pricePerKg, totalPrice } = req.body || {};
    if (!produceId || !itemName || !quantityKg || !slot || !grade || !pricePerKg || !totalPrice) {
      return res.status(400).json({ message: "missing fields" });
    }
    const created = await storage.createOrder({ userId: id, produceId, itemName, quantityKg, slot, grade, pricePerKg, totalPrice });
    res.status(201).json(created);
  });

  app.delete("/api/orders/:id", async (req, res) => {
    const userId = (req.session as any).userId as string | undefined;
    if (!userId) return res.status(401).json({ message: "unauthorized" });
    const ok = await storage.deleteOrder(req.params.id, userId);
    if (!ok) return res.status(404).json({ message: "order not found" });
    res.json({ ok: true });
  });

  app.get("/api/transactions", async (req, res) => {
    const id = (req.session as any).userId as string | undefined;
    if (!id) return res.status(401).json({ message: "unauthorized" });
    const txs = await storage.listTransactionsByUser(id);
    res.json(txs);
  });

  app.post("/api/transactions", async (req, res) => {
    const id = (req.session as any).userId as string | undefined;
    if (!id) return res.status(401).json({ message: "unauthorized" });
    const { orderId, amount, status } = req.body || {};
    if (!orderId || !amount || !status) return res.status(400).json({ message: "missing fields" });
    const created = await storage.createTransaction({ userId: id, orderId, amount, status });
    res.status(201).json(created);
  });

  // Ratings
  app.post("/api/ratings", async (req, res) => {
    const userId = (req.session as any).userId as string | undefined;
    if (!userId) return res.status(401).json({ message: "unauthorized" });
    const parsed = insertRatingSchema.safeParse(req.body || {});
    if (!parsed.success) {
      return res.status(400).json({ message: "invalid rating", errors: parsed.error.errors });
    }
    if (parsed.data.farmerId !== userId) {
      return res.status(403).json({ message: "cannot submit rating for different farmerId in this demo" });
    }
    const created = await storage.createRating(parsed.data);
    res.status(201).json(created);
  });

  app.get("/api/ratings/me", async (req, res) => {
    const userId = (req.session as any).userId as string | undefined;
    if (!userId) return res.status(401).json({ message: "unauthorized" });
    const ratings = await storage.listRatingsForFarmer(userId);
    res.json(ratings);
  });

  app.get("/api/ratings/:farmerId", async (req, res) => {
    const ratings = await storage.listRatingsForFarmer(req.params.farmerId);
    res.json(ratings);
  });

  // Market Data endpoints
  app.get("/api/market-data", async (req, res) => {
    try {
      const marketData = await storage.getMarketData();
      res.json(marketData);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch market data" });
    }
  });

  // Configure multer for file uploads
  const upload = multer({ 
    storage: multer.memoryStorage(),
    limits: { fileSize: 50 * 1024 * 1024 } // 50MB limit
  });

  app.post("/api/upload-market-data", upload.single('excelFile'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const workbook = XLSX.read(req.file.buffer, { type: 'buffer' });
      const sheetName = workbook.SheetNames[0];
      const worksheet = workbook.Sheets[sheetName];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);

      // Process the Excel data and store it
      const processedData = await storage.processMarketData(jsonData);
      
      res.json({ 
        message: "Market data uploaded successfully", 
        itemsProcessed: processedData.length 
      });
    } catch (error) {
      console.error("Error processing Excel file:", error);
      res.status(500).json({ message: "Failed to process Excel file" });
    }
  });

  // Chat endpoint - uses OpenAI if OPENAI_API_KEY is set; otherwise returns a local summary
  app.post("/api/chat", async (req, res) => {
    const userId = (req.session as any).userId as string | undefined;
    const { messages } = req.body || {};
    const orders = userId ? await storage.listOrdersByUser(userId) : [];
    const txs = userId ? await storage.listTransactionsByUser(userId) : [];
    const produce = await storage.getProduce();

    const systemContext = `You are FarmIt assistant, a helpful AI for farmers using the FarmIt platform. You can help with:

1. Market rates and produce information
2. Order history and tracking
3. Auction scheduling and history
4. Profile and soil information
5. General farming advice

Current user data:
- Orders: ${orders.length} total
- Recent orders: ${orders.slice(0, 3).map(o => `${o.itemName} (${o.quantityKg}kg) - ₹${o.totalPrice}`).join(', ')}
- Available produce: ${produce.slice(0, 5).map(p => `${p.name} at ₹${p.price}/kg`).join(', ')}

Answer questions based on this data and provide helpful, specific responses. Keep answers concise but informative.`;

    const apiKey = process.env.OPENAI_API_KEY || process.env.OPENAI_API_TOKEN;
    try {
      if (apiKey) {
        // Build conversation history properly
        const conversationMessages = [
          { role: "system", content: systemContext }
        ];
        
        // Add conversation history if provided
        if (Array.isArray(messages) && messages.length > 0) {
          conversationMessages.push(...messages);
        } else {
          // Fallback for single message
          conversationMessages.push({ role: "user", content: String(req.body?.prompt || "Hello") });
        }

        const payload = {
          model: "gpt-4o-mini",
          messages: conversationMessages,
          temperature: 0.7,
          max_tokens: 500
        };
        
        const r = await fetch("https://api.openai.com/v1/chat/completions", {
          method: "POST",
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        });
        if (!r.ok) {
          const t = await r.text();
          throw new Error(`OpenAI error ${r.status}: ${t}`);
        }
        const j = await r.json();
        const content = j.choices?.[0]?.message?.content || "";
        return res.json({ reply: content });
      }
    } catch (e) {
      console.error("OpenAI API error:", e);
      // fall through to local summary
    }

    // Local fallback summary/answer
    const totalOrders = orders.length;
    const totalSpent = txs.reduce((sum, t) => sum + Number(t.amount || 0), 0);
    const top3 = produce.slice(0, 3).map(p => `${p.name}: ₹${p.price}/kg`).join(", ");
    const question = (messages?.[messages.length - 1]?.content || req.body?.prompt || "").toLowerCase();
    let reply = `You have ${totalOrders} orders. Transactions total: ₹${totalSpent}. Top market items: ${top3}.`;
    if (question.includes("price") || question.includes("rate")) {
      reply += " Prices are market-based and update frequently.";
    }
    return res.json({ reply });
  });
  // Get all requirements
  app.get("/api/requirements", async (req, res) => {
    try {
      const requirements = await storage.getRequirements();
      res.json(requirements);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch requirements" });
    }
  });

  // Get specific requirement
  app.get("/api/requirements/:id", async (req, res) => {
    try {
      const requirement = await storage.getRequirement(req.params.id);
      if (!requirement) {
        return res.status(404).json({ message: "Requirement not found" });
      }
      res.json(requirement);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch requirement" });
    }
  });

  // Submit quote for requirement
  app.post("/api/requirements/:id/quotes", async (req, res) => {
    try {
      const parseResult = insertQuoteSchema.safeParse({
        ...req.body,
        requirementId: req.params.id,
      });

      if (!parseResult.success) {
        return res.status(400).json({ 
          message: "Invalid quote data",
          errors: parseResult.error.errors 
        });
      }

      const quote = await storage.createQuote(parseResult.data);

      // Also create an Order entry for the logged-in farmer so it shows under My Orders
      try {
        const userId = (req.session as any).userId as string | undefined;
        if (userId) {
          const requirement = await storage.getRequirement(req.params.id);
          const qty = Number(quote.quantity);
          const ppk = Number(quote.pricePerKg);
          const total = (isNaN(qty) || isNaN(ppk)) ? 0 : qty * ppk;
          await storage.createOrder({
            userId,
            produceId: `req-${quote.requirementId}`,
            itemName: requirement?.title || "Requirement Order",
            quantityKg: qty,
            slot: (quote.deliveryTimeline || "morning").toLowerCase(),
            grade: quote.qualityGrade,
            pricePerKg: String(ppk.toFixed ? ppk.toFixed(2) : ppk),
            totalPrice: String(total.toFixed ? total.toFixed(2) : total),
          });
        }
      } catch {}

      res.status(201).json(quote);
    } catch (error) {
      res.status(500).json({ message: "Failed to submit quote" });
    }
  });

  // Get all produce
  app.get("/api/produce", async (req, res) => {
    try {
      const category = req.query.category as string;
      const produce = category 
        ? await storage.getProduceByCategory(category)
        : await storage.getProduce();
      res.json(produce);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch produce" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
