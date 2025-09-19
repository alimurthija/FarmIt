import { type User, type InsertUser, type Requirement, type InsertRequirement, type Quote, type InsertQuote, type Produce, type InsertProduce, type Order, type Transaction, type Rating, type InsertRating } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  getUser(id: string): Promise<User | undefined>;
  getUserByUsername(username: string): Promise<User | undefined>;
  createUser(user: InsertUser): Promise<User>;
  listUsers(): Promise<User[]>;
  
  getRequirements(): Promise<Requirement[]>;
  getRequirement(id: string): Promise<Requirement | undefined>;
  createRequirement(requirement: InsertRequirement): Promise<Requirement>;
  
  getQuotesByRequirement(requirementId: string): Promise<Quote[]>;
  createQuote(quote: InsertQuote): Promise<Quote>;
  
  getProduce(): Promise<Produce[]>;
  getProduceByCategory(category: string): Promise<Produce[]>;
  createProduce(produce: InsertProduce): Promise<Produce>;

  // Local DB additions
  createOrder(order: Omit<Order, "id" | "createdAt"> & Partial<Pick<Order, "id" | "createdAt">>): Promise<Order>;
  listOrdersByUser(userId: string): Promise<Order[]>;
  createTransaction(tx: Omit<Transaction, "id" | "createdAt"> & Partial<Pick<Transaction, "id" | "createdAt">>): Promise<Transaction>;
  listTransactionsByUser(userId: string): Promise<Transaction[]>;
  deleteOrder(orderId: string, userId: string): Promise<boolean>;

  // Ratings
  createRating(rating: InsertRating): Promise<Rating>;
  listRatingsForFarmer(farmerId: string): Promise<Rating[]>;

  // Market Data
  getMarketData(): Promise<any[]>;
  processMarketData(excelData: any[]): Promise<any[]>;
}

export class MemStorage implements IStorage {
  private users: Map<string, User>;
  private requirements: Map<string, Requirement>;
  private quotes: Map<string, Quote>;
  private produce: Map<string, Produce>;
  private orders: Map<string, Order>;
  private transactions: Map<string, Transaction>;
  private ratings: Map<string, Rating>;
  private marketData: Map<string, any>;

  constructor() {
    this.users = new Map();
    this.requirements = new Map();
    this.quotes = new Map();
    this.produce = new Map();
    this.orders = new Map();
    this.transactions = new Map();
    this.ratings = new Map();
    this.marketData = new Map();
    
    // Initialize with sample data
    this.initializeData();
  }

  private initializeData() {
    // Seed two test farmers (phone as username)
    const testUsers: User[] = [
      { id: randomUUID(), username: "7569884635", password: "12345678" },
      { id: randomUUID(), username: "9876543210", password: "password1" },
    ];
    testUsers.forEach(u => this.users.set(u.id, u));

    // Sample requirements
    const req1: Requirement = {
      id: "req-1",
      companyName: "AgriCorp Industries",
      location: "Mumbai, Maharashtra",
      title: "Premium Basmati Rice Required",
      description: "Looking for high-quality aged basmati rice for export purposes. Must meet international quality standards.",
      quantity: "10 Tons",
      priceRange: "₹60-65/kg",
      deliveryDate: "15 Dec 2024",
      paymentTerms: "30 Days",
      priority: "Urgent",
      postedAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
      isActive: true,
    };

    const req2: Requirement = {
      id: "req-2",
      companyName: "FoodMart Wholesale",
      location: "Delhi, India",
      title: "Mixed Pulses - Bulk Purchase",
      description: "Need various types of pulses including moong dal, toor dal, and chana dal for retail distribution.",
      quantity: "25 Tons",
      priceRange: "₹45-55/kg",
      deliveryDate: "20 Dec 2024",
      paymentTerms: "15 Days",
      priority: "Regular",
      postedAt: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
      isActive: true,
    };

    const req3: Requirement = {
      id: "req-3",
      companyName: "National Mills Ltd",
      location: "Punjab, India",
      title: "Premium Wheat Grains",
      description: "Seeking high-grade wheat for flour production. Must meet food safety standards with proper moisture content.",
      quantity: "50 Tons",
      priceRange: "₹25-30/kg",
      deliveryDate: "25 Dec 2024",
      paymentTerms: "45 Days",
      priority: "High Volume",
      postedAt: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
      isActive: true,
    };

    this.requirements.set(req1.id, req1);
    this.requirements.set(req2.id, req2);
    this.requirements.set(req3.id, req3);

    // Sample produce data
    const vegetables: Produce[] = [
      { id: "prod-1", name: "Tomato", category: "vegetables", price: "25", priceChange: "2.5", imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200&bg=white", updatedAt: new Date() },
      { id: "prod-2", name: "Potato", category: "vegetables", price: "18", priceChange: "0", imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200&bg=white", updatedAt: new Date() },
      { id: "prod-3", name: "Onion", category: "vegetables", price: "32", priceChange: "-1.2", imageUrl: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200&bg=white", updatedAt: new Date() },
      { id: "prod-4", name: "Cabbage", category: "vegetables", price: "15", priceChange: "1.8", imageUrl: "https://images.unsplash.com/photo-1594282531255-d3ba11ea2c8c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200&bg=white", updatedAt: new Date() },
      { id: "prod-5", name: "Cauliflower", category: "vegetables", price: "28", priceChange: "3.1", imageUrl: "https://images.unsplash.com/photo-1568584711271-61c57c7e2b6f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200&bg=white", updatedAt: new Date() },
      { id: "prod-6", name: "Green Beans", category: "vegetables", price: "42", priceChange: "4.2", imageUrl: "https://images.unsplash.com/photo-1576045057995-568f588f82fb?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200&bg=white", updatedAt: new Date() },
    ];

    const fruits: Produce[] = [
      { id: "prod-7", name: "Apple", category: "fruits", price: "85", priceChange: "2.8", imageUrl: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200&bg=white", updatedAt: new Date() },
      { id: "prod-8", name: "Banana", category: "fruits", price: "35", priceChange: "1.5", imageUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200&bg=white", updatedAt: new Date() },
      { id: "prod-9", name: "Orange", category: "fruits", price: "48", priceChange: "-0.8", imageUrl: "https://images.unsplash.com/photo-1557800636-894a64c1696f?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200&bg=white", updatedAt: new Date() },
      { id: "prod-10", name: "Mango", category: "fruits", price: "65", priceChange: "5.2", imageUrl: "https://images.unsplash.com/photo-1553279768-865429fd058c?ixlib=rb-4.0.3&auto=format&fit=crop&w=400&h=200&bg=white", updatedAt: new Date() },
    ];

    [...vegetables, ...fruits].forEach(item => {
      this.produce.set(item.id, item);
    });

    // Seed some past orders for first user
    const u1 = testUsers[0].id;
    const sampleOrders: Order[] = [
      {
        id: randomUUID(),
        userId: u1,
        produceId: "prod-1",
        itemName: "Tomato",
        quantityKg: 150,
        slot: "morning",
        grade: "A",
        pricePerKg: "25",
        totalPrice: "3750",
        createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
      },
      {
        id: randomUUID(),
        userId: u1,
        produceId: "prod-8",
        itemName: "Banana",
        quantityKg: 80,
        slot: "afternoon",
        grade: "B",
        pricePerKg: "35",
        totalPrice: "2800",
        createdAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
      },
    ];
    sampleOrders.forEach(o => this.orders.set(o.id, o));

    // Initialize sample market data
    this.initializeMarketData();
  }

  private initializeMarketData() {
    const sampleMarketData = [
      {
        id: "tomato",
        name: "Tomato",
        category: "vegetables",
        currentPrice: 25,
        previousPrice: 22,
        priceChange: 3,
        priceChangePercent: 13.6,
        prediction: { nextWeek: 28, nextMonth: 32, trend: "up" },
        imageUrl: "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
      },
      {
        id: "onion",
        name: "Onion",
        category: "vegetables",
        currentPrice: 32,
        previousPrice: 35,
        priceChange: -3,
        priceChangePercent: -8.6,
        prediction: { nextWeek: 30, nextMonth: 28, trend: "down" },
        imageUrl: "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
      },
      {
        id: "potato",
        name: "Potato",
        category: "vegetables",
        currentPrice: 18,
        previousPrice: 18,
        priceChange: 0,
        priceChangePercent: 0,
        prediction: { nextWeek: 19, nextMonth: 20, trend: "stable" },
        imageUrl: "https://images.unsplash.com/photo-1518977676601-b53f82aba655?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
      },
      {
        id: "apple",
        name: "Apple",
        category: "fruits",
        currentPrice: 85,
        previousPrice: 82,
        priceChange: 3,
        priceChangePercent: 3.7,
        prediction: { nextWeek: 88, nextMonth: 92, trend: "up" },
        imageUrl: "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
      },
      {
        id: "banana",
        name: "Banana",
        category: "fruits",
        currentPrice: 35,
        previousPrice: 33,
        priceChange: 2,
        priceChangePercent: 6.1,
        prediction: { nextWeek: 37, nextMonth: 40, trend: "up" },
        imageUrl: "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
      },
      {
        id: "orange",
        name: "Orange",
        category: "fruits",
        currentPrice: 48,
        previousPrice: 50,
        priceChange: -2,
        priceChangePercent: -4.0,
        prediction: { nextWeek: 46, nextMonth: 45, trend: "down" },
        imageUrl: "https://images.unsplash.com/photo-1557800636-894a64c1696f?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100"
      }
    ];

    sampleMarketData.forEach(item => {
      this.marketData.set(item.id, item);
    });
  }

  async getUser(id: string): Promise<User | undefined> {
    return this.users.get(id);
  }

  async getUserByUsername(username: string): Promise<User | undefined> {
    return Array.from(this.users.values()).find((user) => user.username === username);
  }

  async createUser(insertUser: InsertUser): Promise<User> {
    const id = randomUUID();
    const user: User = { ...insertUser, id };
    this.users.set(id, user);
    return user;
  }

  async listUsers(): Promise<User[]> {
    return Array.from(this.users.values());
  }

  async getRequirements(): Promise<Requirement[]> {
    return Array.from(this.requirements.values()).filter(req => req.isActive);
  }

  async getRequirement(id: string): Promise<Requirement | undefined> {
    return this.requirements.get(id);
  }

  async createRequirement(insertRequirement: InsertRequirement): Promise<Requirement> {
    const id = randomUUID();
    const requirement: Requirement = {
      ...insertRequirement,
      id,
      postedAt: new Date(),
      isActive: true,
      priority: insertRequirement.priority || "Regular",
    };
    this.requirements.set(id, requirement);
    return requirement;
  }

  async getQuotesByRequirement(requirementId: string): Promise<Quote[]> {
    return Array.from(this.quotes.values()).filter(quote => quote.requirementId === requirementId);
  }

  async createQuote(insertQuote: InsertQuote): Promise<Quote> {
    const id = randomUUID();
    const quote: Quote = {
      ...insertQuote,
      id,
      submittedAt: new Date(),
      additionalNotes: insertQuote.additionalNotes || null,
    };
    this.quotes.set(id, quote);
    return quote;
  }

  async getProduce(): Promise<Produce[]> {
    return Array.from(this.produce.values());
  }

  async getProduceByCategory(category: string): Promise<Produce[]> {
    return Array.from(this.produce.values()).filter(item => item.category === category);
  }

  async createProduce(insertProduce: InsertProduce): Promise<Produce> {
    const id = randomUUID();
    const produce: Produce = {
      ...insertProduce,
      id,
      updatedAt: new Date(),
      priceChange: insertProduce.priceChange || "0",
    };
    this.produce.set(id, produce);
    return produce;
  }

  async createOrder(order: Omit<Order, "id" | "createdAt"> & Partial<Pick<Order, "id" | "createdAt">>): Promise<Order> {
    const id = order.id || randomUUID();
    const created: Order = { ...order, id, createdAt: order.createdAt || new Date() } as Order;
    this.orders.set(id, created);
    return created;
  }

  async listOrdersByUser(userId: string): Promise<Order[]> {
    return Array.from(this.orders.values()).filter(o => o.userId === userId);
  }

  async createTransaction(tx: Omit<Transaction, "id" | "createdAt"> & Partial<Pick<Transaction, "id" | "createdAt">>): Promise<Transaction> {
    const id = tx.id || randomUUID();
    const created: Transaction = { ...tx, id, createdAt: tx.createdAt || new Date() } as Transaction;
    this.transactions.set(id, created);
    return created;
  }

  async listTransactionsByUser(userId: string): Promise<Transaction[]> {
    return Array.from(this.transactions.values()).filter(t => t.userId === userId);
  }

  async deleteOrder(orderId: string, userId: string): Promise<boolean> {
    const existing = this.orders.get(orderId);
    if (!existing || existing.userId !== userId) return false;
    this.orders.delete(orderId);
    return true;
  }

  async createRating(insertRating: InsertRating): Promise<Rating> {
    const id = randomUUID();
    const created: Rating = { ...insertRating, id, createdAt: new Date() } as Rating;
    this.ratings.set(id, created);
    return created;
  }

  async listRatingsForFarmer(farmerId: string): Promise<Rating[]> {
    return Array.from(this.ratings.values()).filter(r => r.farmerId === farmerId);
  }

  async getMarketData(): Promise<any[]> {
    return Array.from(this.marketData.values());
  }

  async processMarketData(excelData: any[]): Promise<any[]> {
    const processedData: any[] = [];
    
    // Define the items we want to display (case-insensitive matching)
    const targetItems = [
      'tomato', 'onion', 'potato', 'apple', 'banana', 'orange',
      'cabbage', 'cauliflower', 'green beans', 'mango'
    ];
    
    for (const row of excelData) {
      const itemName = (row.name || row.item || row.product || "").toLowerCase().trim();
      
      // Only process items that match our target list
      const isTargetItem = targetItems.some(target => 
        itemName.includes(target) || target.includes(itemName)
      );
      
      if (!isTargetItem) {
        continue; // Skip items not in our target list
      }
      
    // Extract data from Excel row - adjust column names based on your Excel structure
    const item = {
      id: itemName.replace(/\s+/g, "_"),
      name: row.name || row.item || row.product || "Unknown",
      category: (row.category || "vegetables").toLowerCase(),
      currentPrice: parseFloat(row.currentPrice || row.price || row.current_price || 0),
      previousPrice: parseFloat(row.previousPrice || row.prev_price || row.previous_price || 0),
      priceChange: 0,
      priceChangePercent: 0,
      prediction: {
        nextWeek: parseFloat(row.nextWeek || row.next_week || row.prediction_week || 0),
        nextMonth: parseFloat(row.nextMonth || row.next_month || row.prediction_month || 0),
        trend: this.calculateTrend(row)
      },
      imageUrl: row.imageUrl || row.image_url || this.getDefaultImage(row.name || row.item || row.product),
      // Additional detailed information
      season: row.season || this.getDefaultSeason(row.name || row.item || row.product),
      demand: row.demand || this.getDefaultDemand(row.name || row.item || row.product),
      supply: row.supply || this.getDefaultSupply(row.name || row.item || row.product),
      quality: row.quality || "Grade A",
      region: row.region || this.getDefaultRegion(row.name || row.item || row.product),
      lastUpdated: new Date().toISOString()
    };

      // Calculate price change
      if (item.previousPrice > 0) {
        item.priceChange = item.currentPrice - item.previousPrice;
        item.priceChangePercent = (item.priceChange / item.previousPrice) * 100;
      }

      processedData.push(item);
      this.marketData.set(item.id, item);
    }

    return processedData;
  }

  private calculateTrend(row: any): "up" | "down" | "stable" {
    const currentPrice = parseFloat(row.currentPrice || row.price || 0);
    const previousPrice = parseFloat(row.previousPrice || row.prev_price || 0);
    
    if (currentPrice > previousPrice) return "up";
    if (currentPrice < previousPrice) return "down";
    return "stable";
  }

  private getDefaultImage(itemName: string): string {
    const name = (itemName || "").toLowerCase();
    if (name.includes("tomato")) return "https://images.unsplash.com/photo-1592924357228-91a4daadcfea?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100";
    if (name.includes("onion")) return "https://images.unsplash.com/photo-1618512496248-a07fe83aa8cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100";
    if (name.includes("potato")) return "https://images.unsplash.com/photo-1518977676601-b53f82aba655?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100";
    if (name.includes("apple")) return "https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100";
    if (name.includes("banana")) return "https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100";
    if (name.includes("orange")) return "https://images.unsplash.com/photo-1557800636-894a64c1696f?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100";
    return "https://images.unsplash.com/photo-1542838132-92c53300491e?ixlib=rb-4.0.3&auto=format&fit=crop&w=100&h=100";
  }

  private getDefaultSeason(itemName: string): string {
    const name = (itemName || "").toLowerCase();
    if (name.includes("tomato")) return "Year-round";
    if (name.includes("onion")) return "Winter";
    if (name.includes("potato")) return "Year-round";
    if (name.includes("apple")) return "Autumn";
    if (name.includes("banana")) return "Year-round";
    if (name.includes("orange")) return "Winter";
    if (name.includes("cabbage")) return "Winter";
    if (name.includes("cauliflower")) return "Winter";
    if (name.includes("green beans")) return "Summer";
    if (name.includes("mango")) return "Summer";
    return "Year-round";
  }

  private getDefaultDemand(itemName: string): string {
    const name = (itemName || "").toLowerCase();
    if (name.includes("tomato")) return "High";
    if (name.includes("onion")) return "Very High";
    if (name.includes("potato")) return "High";
    if (name.includes("apple")) return "High";
    if (name.includes("banana")) return "Very High";
    if (name.includes("orange")) return "Moderate";
    if (name.includes("cabbage")) return "Moderate";
    if (name.includes("cauliflower")) return "Moderate";
    if (name.includes("green beans")) return "Moderate";
    if (name.includes("mango")) return "High";
    return "Moderate";
  }

  private getDefaultSupply(itemName: string): string {
    const name = (itemName || "").toLowerCase();
    if (name.includes("tomato")) return "Moderate";
    if (name.includes("onion")) return "High";
    if (name.includes("potato")) return "High";
    if (name.includes("apple")) return "Moderate";
    if (name.includes("banana")) return "High";
    if (name.includes("orange")) return "High";
    if (name.includes("cabbage")) return "High";
    if (name.includes("cauliflower")) return "Moderate";
    if (name.includes("green beans")) return "Moderate";
    if (name.includes("mango")) return "Moderate";
    return "Moderate";
  }

  private getDefaultRegion(itemName: string): string {
    const name = (itemName || "").toLowerCase();
    if (name.includes("tomato")) return "South India";
    if (name.includes("onion")) return "Maharashtra";
    if (name.includes("potato")) return "Uttar Pradesh";
    if (name.includes("apple")) return "Himachal Pradesh";
    if (name.includes("banana")) return "Tamil Nadu";
    if (name.includes("orange")) return "Nagpur";
    if (name.includes("cabbage")) return "North India";
    if (name.includes("cauliflower")) return "North India";
    if (name.includes("green beans")) return "South India";
    if (name.includes("mango")) return "Uttar Pradesh";
    return "India";
  }
}

export const storage = new MemStorage();
