import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { PaperclipIcon, SendIcon, FileTextIcon, BarChartIcon, SearchIcon } from "lucide-react";

interface MessageInputProps {
  onSendMessage: (message: string) => void;
  onUploadFile: () => void;
  disabled?: boolean;
}

export default function MessageInput({ onSendMessage, onUploadFile, disabled }: MessageInputProps) {
  const [message, setMessage] = useState("");

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (message.trim() && !disabled) {
      onSendMessage(message);
      setMessage("");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const handleQuickAction = (action: string) => {
    const quickPrompts = {
      summarize: "Summarize the uploaded documents and highlight the key points.",
      chart: "Create a chart from the data in my files. Show the most important metrics.",
      search: "Search the web for recent information about this topic and provide insights."
    };
    
    const prompt = quickPrompts[action as keyof typeof quickPrompts];
    if (prompt) {
      setMessage(prompt);
    }
  };

  return (
    <div className="border-t border-gray-200 dark:border-gray-700 p-6">
      <div className="max-w-4xl mx-auto">
        <form onSubmit={handleSubmit}>
          <div className="relative bg-gray-50 dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-600 focus-within:border-google-blue dark:focus-within:border-google-blue transition-colors">
            {/* Message Input */}
            <div className="flex items-end gap-2 p-4">
              <Button
                data-testid="button-attach"
                type="button"
                variant="ghost"
                size="sm"
                onClick={onUploadFile}
                className="text-neutral-medium hover:text-google-blue hover:bg-blue-50 dark:hover:bg-blue-900/20"
              >
                <PaperclipIcon className="h-5 w-5" />
              </Button>
              
              <Textarea
                data-testid="input-message"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Ask me anything... I can help with documents, create charts, search the web, and more!"
                className="flex-1 min-h-0 resize-none border-none bg-transparent text-neutral-dark dark:text-white placeholder-neutral-medium focus-visible:ring-0 focus-visible:ring-offset-0"
                rows={1}
                disabled={disabled}
                style={{
                  minHeight: '24px',
                  maxHeight: '120px'
                }}
                onInput={(e) => {
                  const target = e.target as HTMLTextAreaElement;
                  target.style.height = 'auto';
                  target.style.height = Math.min(target.scrollHeight, 120) + 'px';
                }}
              />
              
              <Button
                data-testid="button-send"
                type="submit"
                size="sm"
                disabled={!message.trim() || disabled}
                className="bg-google-blue text-white hover:bg-blue-600 disabled:opacity-50"
              >
                <SendIcon className="h-4 w-4" />
              </Button>
            </div>

            {/* Quick Actions */}
            <div className="px-4 pb-3">
              <div className="flex gap-2 flex-wrap">
                <Button
                  data-testid="button-quick-summarize"
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickAction('summarize')}
                  className="text-xs h-7 border-dashed hover:border-google-blue dark:hover:border-google-blue hover:text-google-blue"
                >
                  <FileTextIcon className="h-3 w-3 mr-1" />
                  Summarize Document
                </Button>
                <Button
                  data-testid="button-quick-chart"
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickAction('chart')}
                  className="text-xs h-7 border-dashed hover:border-google-blue dark:hover:border-google-blue hover:text-google-blue"
                >
                  <BarChartIcon className="h-3 w-3 mr-1" />
                  Create Chart
                </Button>
                <Button
                  data-testid="button-quick-search"
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => handleQuickAction('search')}
                  className="text-xs h-7 border-dashed hover:border-google-blue dark:hover:border-google-blue hover:text-google-blue"
                >
                  <SearchIcon className="h-3 w-3 mr-1" />
                  Web Search
                </Button>
              </div>
            </div>
          </div>
        </form>
        
        {/* Helper Text */}
        <p className="text-xs text-neutral-medium mt-2 text-center">
          AI can make mistakes. Verify important information and check sources.
        </p>
      </div>
    </div>
  );
}
