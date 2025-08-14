import { useState, useEffect, useRef } from "react";
import { streamingClient, type StreamEvent } from "@/lib/streaming";

interface UseStreamingOptions {
  onData?: (event: StreamEvent) => void;
  onError?: (error: string) => void;
  onComplete?: () => void;
}

export function useStreaming() {
  const [isStreaming, setIsStreaming] = useState(false);
  const [content, setContent] = useState("");
  const [error, setError] = useState<string | null>(null);
  const optionsRef = useRef<UseStreamingOptions>({});

  const startStream = (
    conversationId: string,
    message: string,
    options: UseStreamingOptions & { includeSearch?: boolean } = {}
  ) => {
    optionsRef.current = options;
    setIsStreaming(true);
    setContent("");
    setError(null);

    streamingClient.startStream(conversationId, message, {
      includeSearch: options.includeSearch,
      onData: (event) => {
        setContent(event.content);
        options.onData?.(event);
      },
      onError: (errorMessage) => {
        setError(errorMessage);
        setIsStreaming(false);
        options.onError?.(errorMessage);
      },
      onComplete: () => {
        setIsStreaming(false);
        options.onComplete?();
      }
    });
  };

  const stopStream = () => {
    streamingClient.stopStream();
    setIsStreaming(false);
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopStream();
    };
  }, []);

  return {
    isStreaming,
    content,
    error,
    startStream,
    stopStream,
  };
}
