import { useEffect, useRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import ReactMarkdown from "react-markdown";
import ChartArtifact from "@/components/artifacts/chart-artifact";
import DocumentArtifact from "@/components/artifacts/document-artifact";
import { EditIcon, DownloadIcon, SearchIcon } from "lucide-react";
import type { Message } from "@shared/schema";

interface MessageListProps {
  messages: Message[];
  streamingContent: string;
  isStreaming: boolean;
  onEditArtifact: (artifact: any) => void;
}

export default function MessageList({ 
  messages, 
  streamingContent, 
  isStreaming, 
  onEditArtifact 
}: MessageListProps) {
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, streamingContent]);

  const renderArtifact = (artifact: any, onEdit: () => void) => {
    const commonProps = {
      title: artifact.title,
      onEdit,
      onDownload: () => {
        // Implement download functionality
        console.log('Download artifact:', artifact);
      }
    };

    switch (artifact.type) {
      case 'chart':
        return <ChartArtifact data={artifact} {...commonProps} />;
      case 'document':
        return <DocumentArtifact content={artifact.content} {...commonProps} />;
      case 'code':
        return (
          <Card className="artifact-container bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl shadow-sm overflow-hidden">
            <div className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="text-green-500">📝</span>
                <span className="font-medium text-sm">{artifact.title}</span>
                <span className="text-xs text-neutral-medium">
                  {artifact.language || 'code'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  data-testid="button-edit-artifact"
                  size="sm"
                  className="text-xs px-2 py-1 bg-google-blue text-white hover:bg-blue-600"
                  onClick={onEdit}
                >
                  <EditIcon className="h-3 w-3 mr-1" />
                  Edit
                </Button>
                <Button
                  data-testid="button-download-artifact"
                  size="sm"
                  variant="outline"
                  className="text-xs px-2 py-1"
                  onClick={commonProps.onDownload}
                >
                  <DownloadIcon className="h-3 w-3 mr-1" />
                  Download
                </Button>
              </div>
            </div>
            <div className="p-4">
              <pre className="bg-gray-900 text-green-400 p-4 rounded-lg overflow-x-auto text-sm">
                <code>{artifact.content}</code>
              </pre>
            </div>
          </Card>
        );
      default:
        return null;
    }
  };

  const renderSearchResults = (searchResults: any[]) => {
    if (!searchResults || searchResults.length === 0) return null;

    return (
      <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
        <div className="flex items-center gap-2 text-sm text-blue-700 dark:text-blue-300 mb-2">
          <SearchIcon className="h-4 w-4" />
          <span>Used web search results</span>
        </div>
        <div className="space-y-1">
          {searchResults.slice(0, 2).map((result, index) => (
            <div key={index} className="text-xs">
              <a 
                href={result.url} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-blue-600 dark:text-blue-400 hover:underline"
              >
                {result.title}
              </a>
              <span className="text-neutral-medium ml-2">• {result.source}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  if (messages.length === 0 && !isStreaming) {
    return (
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="text-center py-12">
          <div className="text-4xl mb-4">🤖</div>
          <h3 className="text-xl font-semibold mb-2">Hello! I'm your AI assistant.</h3>
          <p className="text-neutral-medium max-w-md">
            I can help you with documents, charts, web searches, and more. What would you like to work on today?
          </p>
        </div>
      </div>
    );
  }

  return (
    <ScrollArea className="flex-1 p-6" data-testid="messages-container">
      <div className="space-y-6 max-w-4xl mx-auto">
        {messages.map((message) => (
          <div
            key={message.id}
            data-testid={`message-${message.id}`}
            className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
          >
            {message.role === 'user' ? (
              <div className="max-w-2xl bg-google-blue text-white px-4 py-3 rounded-2xl rounded-br-md">
                <div className="prose prose-sm prose-invert">
                  <ReactMarkdown>
                    {message.content}
                  </ReactMarkdown>
                </div>
              </div>
            ) : (
              <div className="max-w-4xl w-full">
                <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-md mb-4">
                  <div className="prose prose-sm dark:prose-invert">
                    <ReactMarkdown>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                  
                  {message.searchResults && renderSearchResults(message.searchResults as any[])}
                </div>

                {/* Render artifacts */}
                {message.artifacts && (message.artifacts as any[]).map((artifact, index) => (
                  <div key={index} className="mb-4">
                    {renderArtifact(artifact, () => onEditArtifact(artifact))}
                  </div>
                ))}
              </div>
            )}
          </div>
        ))}

        {/* Streaming message */}
        {isStreaming && streamingContent && (
          <div className="flex justify-start">
            <div className="max-w-4xl w-full">
              <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-md">
                <div className="prose prose-sm dark:prose-invert">
                  <ReactMarkdown>
                    {streamingContent}
                  </ReactMarkdown>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Typing indicator */}
        {isStreaming && !streamingContent && (
          <div className="flex justify-start">
            <div className="bg-gray-100 dark:bg-gray-800 px-4 py-3 rounded-2xl rounded-bl-md">
              <div className="flex items-center gap-2 text-neutral-medium">
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-neutral-medium rounded-full animate-bounce [animation-delay:-0.3s]" />
                  <div className="w-2 h-2 bg-neutral-medium rounded-full animate-bounce [animation-delay:-0.15s]" />
                  <div className="w-2 h-2 bg-neutral-medium rounded-full animate-bounce" />
                </div>
                <span className="text-sm">AI is thinking...</span>
              </div>
            </div>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>
    </ScrollArea>
  );
}
