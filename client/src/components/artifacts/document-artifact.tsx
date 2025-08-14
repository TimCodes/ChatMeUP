import ReactMarkdown from "react-markdown";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { EditIcon, DownloadIcon, FileTextIcon } from "lucide-react";

interface DocumentArtifactProps {
  content: string;
  title: string;
  onEdit: () => void;
  onDownload: () => void;
}

export default function DocumentArtifact({ content, title, onEdit, onDownload }: DocumentArtifactProps) {
  return (
    <Card className="artifact-container bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-600 rounded-xl shadow-sm overflow-hidden hover:shadow-md transition-shadow">
      <CardHeader className="px-4 py-3 bg-gray-50 dark:bg-gray-700 border-b border-gray-200 dark:border-gray-600">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FileTextIcon className="h-5 w-5 text-google-blue" />
            <span className="font-medium text-sm" data-testid="text-document-title">
              {title}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              data-testid="button-edit-document"
              size="sm"
              className="text-xs px-2 py-1 bg-google-blue text-white hover:bg-blue-600"
              onClick={onEdit}
            >
              <EditIcon className="h-3 w-3 mr-1" />
              Edit
            </Button>
            <Button
              data-testid="button-download-document"
              size="sm"
              variant="outline"
              className="text-xs px-2 py-1"
              onClick={onDownload}
            >
              <DownloadIcon className="h-3 w-3 mr-1" />
              Download
            </Button>
          </div>
        </div>
      </CardHeader>
      
      <CardContent className="p-6">
        <div 
          data-testid="document-content"
          className="prose prose-sm max-w-none dark:prose-invert"
        >
          <ReactMarkdown>
            {content || "# Document Content\n\nThis is a sample document artifact. The content would be rendered here as markdown."}
          </ReactMarkdown>
        </div>
      </CardContent>
    </Card>
  );
}
