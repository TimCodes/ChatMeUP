import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { XIcon } from "lucide-react";

interface ArtifactPanelProps {
  artifact: any;
  onClose: () => void;
  onSave: (artifact: any) => void;
}

export default function ArtifactPanel({ artifact, onClose, onSave }: ArtifactPanelProps) {
  const [title, setTitle] = useState(artifact?.title || "");
  const [type, setType] = useState(artifact?.type || "chart");
  const [content, setContent] = useState(
    typeof artifact?.content === 'string' 
      ? artifact.content 
      : JSON.stringify(artifact?.content || {}, null, 2)
  );

  useEffect(() => {
    if (artifact) {
      setTitle(artifact.title || "");
      setType(artifact.type || "chart");
      setContent(
        typeof artifact.content === 'string' 
          ? artifact.content 
          : JSON.stringify(artifact.content || {}, null, 2)
      );
    }
  }, [artifact]);

  const handleSave = () => {
    const updatedArtifact = {
      ...artifact,
      title,
      type,
      content: type === 'document' ? content : JSON.parse(content || '{}'),
      metadata: artifact?.metadata || {}
    };
    onSave(updatedArtifact);
  };

  const handlePreview = () => {
    // Implement preview functionality
    console.log('Preview artifact:', { title, type, content });
  };

  return (
    <div className="w-96 bg-white dark:bg-gray-900 border-l border-gray-200 dark:border-gray-700 flex flex-col h-full">
      <div className="p-4 border-b border-gray-200 dark:border-gray-700">
        <div className="flex items-center justify-between">
          <h3 className="font-semibold" data-testid="text-artifact-editor-title">
            Artifact Editor
          </h3>
          <Button
            data-testid="button-close-artifact-panel"
            variant="ghost"
            size="sm"
            onClick={onClose}
          >
            <XIcon className="h-4 w-4 text-neutral-medium" />
          </Button>
        </div>
      </div>
      
      <div className="flex-1 p-4 space-y-4">
        {/* Title */}
        <div>
          <Label htmlFor="artifact-title" className="block text-sm font-medium mb-2">
            Title
          </Label>
          <Input
            id="artifact-title"
            data-testid="input-artifact-title"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="w-full"
            placeholder="Enter artifact title"
          />
        </div>
        
        {/* Type */}
        <div>
          <Label htmlFor="artifact-type" className="block text-sm font-medium mb-2">
            Type
          </Label>
          <Select value={type} onValueChange={setType}>
            <SelectTrigger data-testid="select-artifact-type">
              <SelectValue placeholder="Select artifact type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="chart">Chart</SelectItem>
              <SelectItem value="document">Document</SelectItem>
              <SelectItem value="table">Table</SelectItem>
              <SelectItem value="code">Code</SelectItem>
            </SelectContent>
          </Select>
        </div>
        
        {/* Content */}
        <div>
          <Label htmlFor="artifact-content" className="block text-sm font-medium mb-2">
            Content
          </Label>
          <Textarea
            id="artifact-content"
            data-testid="textarea-artifact-content"
            value={content}
            onChange={(e) => setContent(e.target.value)}
            className="w-full h-32 font-mono text-sm resize-none"
            placeholder={
              type === 'document' 
                ? "Enter markdown content..." 
                : "Enter JSON configuration..."
            }
          />
        </div>
        
        {/* Actions */}
        <div className="flex gap-2">
          <Button
            data-testid="button-save-artifact"
            onClick={handleSave}
            className="flex-1 bg-google-blue text-white hover:bg-blue-600"
          >
            Save Changes
          </Button>
          <Button
            data-testid="button-preview-artifact"
            onClick={handlePreview}
            variant="outline"
          >
            Preview
          </Button>
        </div>

        {/* Artifact Info */}
        {artifact && (
          <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-600">
            <h4 className="text-sm font-medium mb-2">Artifact Information</h4>
            <div className="space-y-1 text-xs text-neutral-medium">
              <div>Type: {artifact.type}</div>
              {artifact.createdAt && (
                <div>Created: {new Date(artifact.createdAt).toLocaleString()}</div>
              )}
              {artifact.updatedAt && (
                <div>Updated: {new Date(artifact.updatedAt).toLocaleString()}</div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
