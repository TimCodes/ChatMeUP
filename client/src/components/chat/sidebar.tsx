import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { PlusIcon, SettingsIcon, FileIcon, UploadIcon, MoreVerticalIcon } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import type { Conversation, DataSource } from "@shared/schema";

interface SidebarProps {
  onNewChat: () => void;
  onUploadFile: () => void;
  currentConversationId?: string;
}

export default function Sidebar({ onNewChat, onUploadFile, currentConversationId }: SidebarProps) {
  const { data: conversations = [] } = useQuery<Conversation[]>({
    queryKey: ["/api/conversations"],
  });

  const { data: dataSources = [] } = useQuery<DataSource[]>({
    queryKey: ["/api/data-sources"],
  });

  const getFileIcon = (mimeType: string) => {
    if (mimeType?.includes('pdf')) return '📄';
    if (mimeType?.includes('csv') || mimeType?.includes('excel')) return '📊';
    if (mimeType?.includes('word')) return '📝';
    if (mimeType?.includes('json')) return '🔧';
    return '📁';
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <div className="w-80 bg-neutral-light dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 flex flex-col h-full">
      {/* Sidebar Header */}
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-xl font-semibold text-neutral-dark dark:text-white">
            Gemini Clone
          </h1>
          <Button
            data-testid="button-settings"
            variant="ghost"
            size="sm"
          >
            <SettingsIcon className="h-5 w-5 text-neutral-medium" />
          </Button>
        </div>
        
        {/* New Chat Button */}
        <Button
          data-testid="button-new-chat"
          onClick={onNewChat}
          className="w-full bg-google-blue hover:bg-blue-600 text-white font-medium"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          New Chat
        </Button>
      </div>

      {/* Chat History */}
      <div className="flex-1 overflow-hidden">
        <ScrollArea className="h-full p-4">
          <h3 className="text-sm font-medium text-neutral-medium mb-3">
            Recent Conversations
          </h3>
          
          <div className="space-y-2" data-testid="conversation-list">
            {conversations.map((conversation) => (
              <div
                key={conversation.id}
                data-testid={`conversation-${conversation.id}`}
                className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                  conversation.id === currentConversationId
                    ? 'bg-white dark:bg-gray-800 border-google-blue dark:border-google-blue'
                    : 'hover:bg-gray-100 dark:hover:bg-gray-800 border-gray-200 dark:border-gray-600'
                }`}
              >
                <div className="font-medium text-sm truncate" title={conversation.title}>
                  {conversation.title}
                </div>
                <div className="text-xs text-neutral-medium mt-1">
                  {formatDistanceToNow(new Date(conversation.updatedAt), { addSuffix: true })}
                </div>
              </div>
            ))}
            
            {conversations.length === 0 && (
              <div className="text-center py-8 text-neutral-medium">
                <div className="text-4xl mb-2">💬</div>
                <p className="text-sm">No conversations yet</p>
                <p className="text-xs mt-1">Start a new chat to begin</p>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Data Sources */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <h3 className="text-sm font-medium text-neutral-medium mb-3">
          Data Sources
        </h3>
        
        <ScrollArea className="max-h-40 mb-3">
          <div className="space-y-2" data-testid="data-sources-list">
            {dataSources.map((source) => (
              <div
                key={source.id}
                data-testid={`data-source-${source.id}`}
                className="flex items-center gap-3 p-2 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg cursor-pointer transition-colors"
              >
                <span className="text-lg">
                  {getFileIcon(source.mimeType || '')}
                </span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium truncate" title={source.name}>
                    {source.name}
                  </div>
                  {source.fileSize && (
                    <div className="text-xs text-neutral-medium">
                      {formatFileSize(source.fileSize)}
                    </div>
                  )}
                </div>
                <Button
                  data-testid={`button-data-source-menu-${source.id}`}
                  variant="ghost"
                  size="sm"
                  className="p-1 h-auto"
                >
                  <MoreVerticalIcon className="h-3 w-3" />
                </Button>
              </div>
            ))}
          </div>
        </ScrollArea>
        
        {/* Upload Button */}
        <Button
          data-testid="button-upload"
          onClick={onUploadFile}
          variant="outline"
          className="w-full border-dashed border-2 hover:border-google-blue dark:hover:border-google-blue text-neutral-medium hover:text-google-blue"
        >
          <UploadIcon className="h-4 w-4 mr-2" />
          Upload Files
        </Button>
      </div>
    </div>
  );
}
