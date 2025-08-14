export interface StreamEvent {
  content: string;
  artifacts?: any[];
  searchResults?: any[];
  complete: boolean;
  error?: string;
}

export class StreamingClient {
  private eventSource: EventSource | null = null;

  startStream(
    conversationId: string,
    message: string,
    options: {
      includeSearch?: boolean;
      onData?: (event: StreamEvent) => void;
      onError?: (error: string) => void;
      onComplete?: () => void;
    } = {}
  ) {
    this.stopStream();

    const params = new URLSearchParams();
    params.append('conversationId', conversationId);
    params.append('message', message);
    if (options.includeSearch) {
      params.append('includeSearch', 'true');
    }

    // Use POST request for streaming
    fetch('/api/chat/stream', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        conversationId,
        message,
        includeSearch: options.includeSearch
      }),
      credentials: 'include'
    })
    .then(response => {
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const reader = response.body?.getReader();
      if (!reader) {
        throw new Error('No response body');
      }

      const decoder = new TextDecoder();
      let buffer = '';

      const readStream = () => {
        reader.read().then(({ done, value }) => {
          if (done) {
            options.onComplete?.();
            return;
          }

          buffer += decoder.decode(value, { stream: true });
          const lines = buffer.split('\n');
          buffer = lines.pop() || '';

          for (const line of lines) {
            if (line.startsWith('data: ')) {
              const data = line.slice(6);
              
              if (data === '[DONE]') {
                options.onComplete?.();
                return;
              }

              try {
                const event = JSON.parse(data) as StreamEvent;
                if (event.error) {
                  options.onError?.(event.error);
                } else {
                  options.onData?.(event);
                }
              } catch (error) {
                console.error('Failed to parse streaming data:', error);
              }
            }
          }

          readStream();
        }).catch(error => {
          options.onError?.(error.message);
        });
      };

      readStream();
    })
    .catch(error => {
      options.onError?.(error.message);
    });
  }

  stopStream() {
    if (this.eventSource) {
      this.eventSource.close();
      this.eventSource = null;
    }
  }
}

export const streamingClient = new StreamingClient();
