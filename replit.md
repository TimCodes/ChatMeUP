# Overview

This is a Google Gemini Chat Clone - a modern web-based conversational AI platform that provides document generation, chart creation, web search capabilities, and integration with multiple data sources. The application allows users to chat with an AI assistant, upload and analyze documents, create visualizations, and manage conversation history. Built as a full-stack TypeScript application with real-time streaming responses and artifact generation.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18+ with TypeScript and Vite for development
- **UI Components**: shadcn/ui component library built on Radix UI primitives
- **Styling**: Tailwind CSS with custom Google brand colors and design tokens
- **State Management**: TanStack Query (React Query) for server state management
- **Routing**: Wouter for lightweight client-side routing
- **Real-time Communication**: Custom streaming client for Server-Sent Events (SSE)
- **Charts**: Recharts library for data visualization artifacts
- **Document Rendering**: ReactMarkdown for document artifacts

## Backend Architecture
- **Runtime**: Node.js with Express.js server
- **Database**: PostgreSQL with Drizzle ORM for type-safe database operations
- **File Handling**: Multer middleware for file uploads with support for PDF, Word, CSV, Excel, and JSON files
- **AI Integration**: OpenAI GPT-4o for chat completions with streaming responses
- **Search Integration**: Bing Search API for web search capabilities
- **Session Management**: Express sessions with PostgreSQL session store

## Database Schema
- **Users**: Basic user authentication and profile management
- **Conversations**: Chat session management with titles and timestamps
- **Messages**: Individual chat messages with role (user/assistant) and content
- **Artifacts**: Generated content like documents, charts, and code snippets
- **Data Sources**: Uploaded files and external data integrations

## Key Features
- **Chat Interface**: Real-time streaming chat with conversation history
- **Artifact System**: Dynamic generation and editing of documents, charts, and code
- **File Upload**: Support for multiple file types with drag-and-drop interface
- **Web Search**: Integration with search APIs for real-time information
- **Responsive Design**: Mobile-first design with collapsible sidebar
- **Theme Support**: Light/dark mode with Google Material Design colors

## Development Setup
- **Build System**: Vite with TypeScript support and hot module replacement
- **Database Migrations**: Drizzle Kit for schema management and migrations
- **Development Tools**: tsx for TypeScript execution and Replit integration
- **Code Quality**: Strict TypeScript configuration with path aliases

# External Dependencies

## Database & Storage
- **Neon Database**: Serverless PostgreSQL database with WebSocket connection pooling
- **Drizzle ORM**: Type-safe database toolkit with automatic migrations
- **Redis**: Caching layer and session storage (connect-pg-simple for PostgreSQL sessions)

## AI & Search Services
- **OpenAI API**: GPT-4o model for chat completions and streaming responses
- **Bing Search API**: Web search functionality for real-time information retrieval

## UI & Visualization
- **Radix UI**: Headless component primitives for accessibility and customization
- **Recharts**: Chart library for data visualization artifacts
- **Tailwind CSS**: Utility-first CSS framework with custom design system
- **Lucide React**: Icon library for consistent iconography

## Development & Deployment
- **Vite**: Fast build tool and development server
- **TanStack Query**: Server state management and caching
- **Wouter**: Lightweight routing library
- **Multer**: File upload middleware
- **date-fns**: Date manipulation utilities

## Authentication & Security
- **Express Sessions**: Server-side session management
- **CORS**: Cross-origin resource sharing configuration
- **File Type Validation**: Restricted file upload types for security

## Real-time Features
- **Server-Sent Events**: Streaming chat responses
- **WebSocket Support**: Real-time updates and notifications