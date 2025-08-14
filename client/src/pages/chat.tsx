import { useState, useEffect } from "react";
import { useParams } from "wouter";
import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/chat/sidebar";
import MessageList from "@/components/chat/message-list";
import MessageInput from "@/components/chat/message-input";
import ArtifactPanel from "@/components/chat/artifact-panel";
import FileUploadModal from "@/components/chat/file-upload-modal";
import { useChat } from "@/hooks/use-chat";
import { Button } from "@/components/ui/button";
import { MenuIcon, SearchIcon, ShareIcon, MoreVerticalIcon } from "lucide-react";

export default function ChatPage() {
  const { conversationId } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [artifactPanelOpen, setArtifactPanelOpen] = useState(false);
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [webSearchEnabled, setWebSearchEnabled] = useState(true);
  const [selectedArtifact, setSelectedArtifact] = useState(null);

  const {
    currentConversation,
    messages,
    sendMessage,
    isStreaming,
    streamingContent,
    createNewConversation,
  } = useChat(conversationId);

  const handleSendMessage = async (content: string) => {
    await sendMessage(content, { includeSearch: webSearchEnabled });
  };

  const handleNewChat = async () => {
    await createNewConversation("New Chat");
  };

  const handleEditArtifact = (artifact: any) => {
    setSelectedArtifact(artifact);
    setArtifactPanelOpen(true);
  };

  return (
    <div className="flex h-screen overflow-hidden bg-white dark:bg-neutral-dark text-neutral-dark dark:text-white">
      {/* Sidebar */}
      <div 
        className={`${
          sidebarOpen ? 'w-80' : 'w-0'
        } transition-all duration-300 overflow-hidden`}
      >
        <Sidebar
          data-testid="sidebar"
          onNewChat={handleNewChat}
          onUploadFile={() => setUploadModalOpen(true)}
          currentConversationId={conversationId}
        />
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col">
        {/* Chat Header */}
        <div className="bg-white dark:bg-neutral-dark border-b border-gray-200 dark:border-gray-700 px-6 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <Button
                data-testid="button-toggle-sidebar"
                variant="ghost"
                size="sm"
                className="lg:hidden"
                onClick={() => setSidebarOpen(!sidebarOpen)}
              >
                <MenuIcon className="h-5 w-5" />
              </Button>
              <h2 className="text-lg font-semibold" data-testid="text-conversation-title">
                {currentConversation?.title || "New Chat"}
              </h2>
            </div>
            
            <div className="flex items-center gap-2">
              {/* Web Search Toggle */}
              <div className={`flex items-center gap-2 px-3 py-1 rounded-full text-sm ${
                webSearchEnabled 
                  ? 'bg-google-blue/10 text-google-blue' 
                  : 'bg-gray-100 dark:bg-gray-800 text-neutral-medium'
              }`}>
                <SearchIcon className="h-4 w-4" />
                <span>Web Search</span>
                <Button
                  data-testid="button-toggle-search"
                  variant="ghost"
                  size="sm"
                  className="ml-1 h-auto p-0 text-xs"
                  onClick={() => setWebSearchEnabled(!webSearchEnabled)}
                >
                  <div className={`w-8 h-4 rounded-full transition-colors ${
                    webSearchEnabled ? 'bg-google-blue' : 'bg-gray-300'
                  }`}>
                    <div className={`w-3 h-3 bg-white rounded-full mt-0.5 transition-transform ${
                      webSearchEnabled ? 'translate-x-4' : 'translate-x-0.5'
                    }`} />
                  </div>
                </Button>
              </div>
              
              <Button
                data-testid="button-share"
                variant="ghost"
                size="sm"
              >
                <ShareIcon className="h-5 w-5 text-neutral-medium" />
              </Button>
              
              <Button
                data-testid="button-more"
                variant="ghost"
                size="sm"
              >
                <MoreVerticalIcon className="h-5 w-5 text-neutral-medium" />
              </Button>
            </div>
          </div>
        </div>

        <div className="flex-1 flex">
          {/* Messages Area */}
          <div className="flex-1 flex flex-col">
            <MessageList
              data-testid="message-list"
              messages={messages}
              streamingContent={streamingContent}
              isStreaming={isStreaming}
              onEditArtifact={handleEditArtifact}
            />
            
            <MessageInput
              data-testid="message-input"
              onSendMessage={handleSendMessage}
              onUploadFile={() => setUploadModalOpen(true)}
              disabled={isStreaming}
            />
          </div>

          {/* Artifact Panel */}
          {artifactPanelOpen && (
            <ArtifactPanel
              data-testid="artifact-panel"
              artifact={selectedArtifact}
              onClose={() => setArtifactPanelOpen(false)}
              onSave={(updatedArtifact) => {
                // Handle artifact save
                setSelectedArtifact(updatedArtifact);
              }}
            />
          )}
        </div>
      </div>

      {/* File Upload Modal */}
      {uploadModalOpen && (
        <FileUploadModal
          data-testid="file-upload-modal"
          onClose={() => setUploadModalOpen(false)}
          onUploadComplete={() => {
            setUploadModalOpen(false);
            // Refresh data sources
          }}
        />
      )}
    </div>
  );
}
