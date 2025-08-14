import { apiRequest } from "./queryClient";

export interface CreateConversationRequest {
  title: string;
}

export interface SendMessageRequest {
  conversationId: string;
  message: string;
  includeSearch?: boolean;
}

export class ApiClient {
  // Conversations
  async getConversations() {
    const response = await apiRequest('GET', '/api/conversations');
    return response.json();
  }

  async createConversation(data: CreateConversationRequest) {
    const response = await apiRequest('POST', '/api/conversations', data);
    return response.json();
  }

  async getConversation(id: string) {
    const response = await apiRequest('GET', `/api/conversations/${id}`);
    return response.json();
  }

  // Messages
  async getMessages(conversationId: string) {
    const response = await apiRequest('GET', `/api/conversations/${conversationId}/messages`);
    return response.json();
  }

  async sendMessage(data: SendMessageRequest) {
    const response = await apiRequest('POST', `/api/conversations/${data.conversationId}/messages`, {
      role: 'user',
      content: data.message
    });
    return response.json();
  }

  // Streaming chat
  createChatStream(data: SendMessageRequest): EventSource {
    const params = new URLSearchParams({
      conversationId: data.conversationId,
      message: data.message,
      includeSearch: data.includeSearch?.toString() || 'false'
    });

    return new EventSource(`/api/chat/stream?${params}`, {
      withCredentials: true
    });
  }

  // Data sources
  async getDataSources() {
    const response = await apiRequest('GET', '/api/data-sources');
    return response.json();
  }

  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    
    const response = await fetch('/api/data-sources', {
      method: 'POST',
      body: formData,
      credentials: 'include'
    });

    if (!response.ok) {
      throw new Error(`Upload failed: ${response.statusText}`);
    }

    return response.json();
  }

  async deleteDataSource(id: string) {
    const response = await apiRequest('DELETE', `/api/data-sources/${id}`);
    return response.json();
  }

  // Artifacts
  async getArtifacts(conversationId: string) {
    const response = await apiRequest('GET', `/api/conversations/${conversationId}/artifacts`);
    return response.json();
  }

  async updateArtifact(id: string, updates: any) {
    const response = await apiRequest('PUT', `/api/artifacts/${id}`, updates);
    return response.json();
  }

  // Search
  async search(query: string) {
    const response = await apiRequest('POST', '/api/search', { query });
    return response.json();
  }
}

export const apiClient = new ApiClient();
