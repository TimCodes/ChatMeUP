import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { apiClient } from "@/lib/api";
import { streamingClient, type StreamEvent } from "@/lib/streaming";
import { useToast } from "@/hooks/use-toast";
import type { Conversation, Message } from "@shared/schema";

export function useChat(conversationId?: string) {
  const [location, setLocation] = useLocation();
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamingContent, setStreamingContent] = useState("");
  const queryClient = useQueryClient();
  const { toast } = useToast();

  // Get current conversation
  const { data: currentConversation } = useQuery<Conversation>({
    queryKey: ["/api/conversations", conversationId],
    enabled: !!conversationId,
  });

  // Get messages for current conversation
  const { data: messages = [] } = useQuery<Message[]>({
    queryKey: ["/api/conversations", conversationId, "messages"],
    enabled: !!conversationId,
  });

  // Create new conversation
  const createConversationMutation = useMutation({
    mutationFn: apiClient.createConversation.bind(apiClient),
    onSuccess: (conversation) => {
      queryClient.invalidateQueries({ queryKey: ["/api/conversations"] });
      setLocation(`/chat/${conversation.id}`);
    },
    onError: (error: any) => {
      toast({
        title: "Failed to create conversation",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const createNewConversation = async (title: string = "New Chat") => {
    await createConversationMutation.mutateAsync({ title });
  };

  const sendMessage = async (message: string, options: { includeSearch?: boolean } = {}) => {
    if (!conversationId) {
      // Create new conversation first
      const newConversation = await createConversationMutation.mutateAsync({
        title: message.slice(0, 50) + (message.length > 50 ? "..." : "")
      });
      
      // Continue with the new conversation ID
      return sendMessageToConversation(newConversation.id, message, options);
    }

    return sendMessageToConversation(conversationId, message, options);
  };

  const sendMessageToConversation = (convId: string, message: string, options: { includeSearch?: boolean } = {}) => {
    setIsStreaming(true);
    setStreamingContent("");

    streamingClient.startStream(convId, message, {
      includeSearch: options.includeSearch,
      onData: (event: StreamEvent) => {
        setStreamingContent(event.content);
        
        if (event.complete) {
          setIsStreaming(false);
          setStreamingContent("");
          
          // Refresh messages after completion
          queryClient.invalidateQueries({ 
            queryKey: ["/api/conversations", convId, "messages"] 
          });
          queryClient.invalidateQueries({ 
            queryKey: ["/api/conversations", convId] 
          });
          queryClient.invalidateQueries({ 
            queryKey: ["/api/conversations"] 
          });
        }
      },
      onError: (error: string) => {
        setIsStreaming(false);
        setStreamingContent("");
        toast({
          title: "Chat error",
          description: error,
          variant: "destructive",
        });
      },
      onComplete: () => {
        setIsStreaming(false);
        setStreamingContent("");
      }
    });
  };

  return {
    currentConversation,
    messages,
    isStreaming,
    streamingContent,
    sendMessage,
    createNewConversation,
    isCreatingConversation: createConversationMutation.isPending,
  };
}
