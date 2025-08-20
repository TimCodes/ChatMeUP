import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { openaiService } from "./services/openai";
import { searchService } from "./services/search";
import { 
  insertConversationSchema, 
  insertMessageSchema, 
  insertArtifactSchema,
  insertDataSourceSchema 
} from "@shared/schema";
import multer from "multer";
import path from "path";
import fs from "fs";

// Configure multer for file uploads
const uploadsDir = path.join(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const upload = multer({
  dest: uploadsDir,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10MB limit
  },
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/csv',
      'application/json',
      'text/plain',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];
    
    if (allowedTypes.includes(file.mimetype)) {
      cb(null, true);
    } else {
      cb(new Error('File type not supported'));
    }
  }
});

export async function registerRoutes(app: Express): Promise<Server> {
  // Ensure demo user exists (in production, use proper authentication)
  let demoUser = await storage.getUserByUsername("demo");
  if (!demoUser) {
    demoUser = await storage.createUser({
      username: "demo",
      password: "demo"
    });
  }
  const defaultUserId = demoUser.id;

  // Conversations
  app.get("/api/conversations", async (req, res) => {
    try {
      const conversations = await storage.getConversations(defaultUserId);
      res.json(conversations);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/conversations", async (req, res) => {
    try {
      const validatedData = insertConversationSchema.parse({
        ...req.body,
        userId: defaultUserId
      });
      
      const conversation = await storage.createConversation(validatedData);
      res.json(conversation);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  });

  app.get("/api/conversations/:id", async (req, res) => {
    try {
      const conversation = await storage.getConversation(req.params.id);
      if (!conversation) {
        return res.status(404).json({ message: "Conversation not found" });
      }
      res.json(conversation);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  // Messages
  app.get("/api/conversations/:id/messages", async (req, res) => {
    try {
      const messages = await storage.getMessages(req.params.id);
      res.json(messages);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/conversations/:id/messages", async (req, res) => {
    try {
      const conversationId = req.params.id;
      const validatedData = insertMessageSchema.parse({
        ...req.body,
        conversationId
      });

      const message = await storage.createMessage(validatedData);
      res.json(message);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  });

  // Chat streaming endpoint
  app.post("/api/chat/stream", async (req, res) => {
    const { conversationId, message, includeSearch = false } = req.body;

    if (!conversationId || !message) {
      return res.status(400).json({ message: "Missing conversationId or message" });
    }

    try {
      // Get conversation history
      const messages = await storage.getMessages(conversationId);
      const chatHistory = messages.map(msg => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content
      }));

      // Add current user message
      chatHistory.push({ role: 'user', content: message });

      // Get data sources context
      const dataSources = await storage.getDataSources(defaultUserId);
      const dataContext = dataSources.length > 0 
        ? `Available data sources: ${dataSources.map(ds => ds.name).join(', ')}`
        : undefined;

      // Perform web search if enabled
      let searchResults: any[] = [];
      if (includeSearch) {
        try {
          searchResults = await searchService.searchWithFallback(message, 3);
        } catch (error) {
          console.error('Search failed:', error);
        }
      }

      // Set up SSE
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
        'Access-Control-Allow-Origin': '*',
        'Access-Control-Allow-Headers': 'Content-Type',
      });

      // Stream AI response
      let fullContent = '';
      let artifacts: any[] = [];

      for await (const chunk of openaiService.streamChat(chatHistory, {
        includeSearch,
        dataContext
      })) {
        fullContent = chunk.content;
        artifacts = chunk.artifacts || [];

        const eventData = {
          content: chunk.content,
          artifacts: chunk.artifacts,
          searchResults: searchResults,
          complete: chunk.complete
        };

        res.write(`data: ${JSON.stringify(eventData)}\n\n`);

        if (chunk.complete) {
          // Save user message
          await storage.createMessage({
            conversationId,
            role: 'user',
            content: message
          });

          // Save assistant message
          const assistantMessage = await storage.createMessage({
            conversationId,
            role: 'assistant',
            content: fullContent,
            artifacts: artifacts,
            searchResults: searchResults
          });

          // Save artifacts
          for (const artifact of artifacts) {
            await storage.createArtifact({
              conversationId,
              messageId: assistantMessage.id,
              type: artifact.type,
              title: artifact.title,
              content: JSON.stringify(artifact),
              metadata: artifact.metadata || {}
            });
          }

          // Update conversation timestamp
          await storage.updateConversation(conversationId, { 
            updatedAt: new Date() 
          });

          break;
        }
      }

      res.write('data: [DONE]\n\n');
      res.end();
    } catch (error) {
      console.error('Chat streaming error:', error);
      res.write(`data: ${JSON.stringify({ error: error.message })}\n\n`);
      res.end();
    }
  });

  // Artifacts
  app.get("/api/conversations/:id/artifacts", async (req, res) => {
    try {
      const artifacts = await storage.getArtifacts(req.params.id);
      res.json(artifacts);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  app.put("/api/artifacts/:id", async (req, res) => {
    try {
      const { title, content, metadata } = req.body;
      const artifact = await storage.updateArtifact(req.params.id, {
        title,
        content,
        metadata
      });
      res.json(artifact);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  });

  // Data sources
  app.get("/api/data-sources", async (req, res) => {
    try {
      const dataSources = await storage.getDataSources(defaultUserId);
      res.json(dataSources);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  app.post("/api/data-sources", upload.single('file'), async (req, res) => {
    try {
      if (!req.file) {
        return res.status(400).json({ message: "No file uploaded" });
      }

      const dataSource = await storage.createDataSource({
        userId: defaultUserId,
        name: req.file.originalname,
        type: 'file',
        filePath: req.file.path,
        fileSize: req.file.size,
        mimeType: req.file.mimetype,
        metadata: {
          originalName: req.file.originalname,
          encoding: req.file.encoding
        }
      });

      res.json(dataSource);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  });

  app.delete("/api/data-sources/:id", async (req, res) => {
    try {
      await storage.deleteDataSource(req.params.id);
      res.json({ success: true });
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  // Web search endpoint
  app.post("/api/search", async (req, res) => {
    try {
      const { query, count = 5 } = req.body;
      
      if (!query) {
        return res.status(400).json({ message: "Query is required" });
      }

      const results = await searchService.searchWithFallback(query, count);
      res.json(results);
    } catch (error) {
      res.status(500).json({ message: error.message });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}
