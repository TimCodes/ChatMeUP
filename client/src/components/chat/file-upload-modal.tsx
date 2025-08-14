import { useState, useRef } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { XIcon, CloudUploadIcon } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface FileUploadModalProps {
  onClose: () => void;
  onUploadComplete: () => void;
}

export default function FileUploadModal({ onClose, onUploadComplete }: FileUploadModalProps) {
  const [dragActive, setDragActive] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);

      return apiRequest('POST', '/api/data-sources', formData);
    },
    onSuccess: () => {
      toast({
        title: "File uploaded successfully",
        description: "Your file has been processed and is ready to use.",
      });
      queryClient.invalidateQueries({ queryKey: ['/api/data-sources'] });
      onUploadComplete();
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload file",
        variant: "destructive",
      });
    },
  });

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      handleFiles(Array.from(e.dataTransfer.files));
    }
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      handleFiles(Array.from(e.target.files));
    }
  };

  const handleFiles = (files: File[]) => {
    const supportedTypes = [
      'application/pdf',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'text/csv',
      'application/json',
      'text/plain',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
    ];

    const file = files[0]; // Handle single file for now
    if (!file) return;

    if (!supportedTypes.includes(file.type)) {
      toast({
        title: "Unsupported file type",
        description: "Please upload PDF, DOCX, CSV, JSON, TXT, or Excel files.",
        variant: "destructive",
      });
      return;
    }

    if (file.size > 10 * 1024 * 1024) { // 10MB limit
      toast({
        title: "File too large",
        description: "Please upload files smaller than 10MB.",
        variant: "destructive",
      });
      return;
    }

    uploadMutation.mutate(file);
  };

  const getFileTypeIcon = () => "☁️";

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-xl max-w-md w-full mx-4">
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-semibold" data-testid="text-upload-title">
              Upload Files
            </h3>
            <Button
              data-testid="button-close-upload"
              variant="ghost"
              size="sm"
              onClick={onClose}
            >
              <XIcon className="h-4 w-4 text-neutral-medium" />
            </Button>
          </div>
          
          {/* Drag & Drop Area */}
          <div
            data-testid="drop-zone"
            className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
              dragActive 
                ? 'border-google-blue dark:border-google-blue bg-blue-50 dark:bg-blue-900/20' 
                : 'border-gray-300 dark:border-gray-600 hover:border-google-blue dark:hover:border-google-blue'
            }`}
            onDragEnter={handleDrag}
            onDragLeave={handleDrag}
            onDragOver={handleDrag}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <CloudUploadIcon className={`mx-auto h-12 w-12 mb-4 ${
              dragActive ? 'text-google-blue' : 'text-neutral-medium'
            }`} />
            <p className="font-medium mb-2">
              {dragActive ? 'Drop files here' : 'Drop files here or click to browse'}
            </p>
            <p className="text-sm text-neutral-medium">
              Supports PDF, DOCX, CSV, JSON, TXT, Excel (max 10MB)
            </p>
            <input
              ref={fileInputRef}
              type="file"
              multiple
              className="hidden"
              onChange={handleFileInput}
              accept=".pdf,.docx,.csv,.json,.txt,.xls,.xlsx"
              data-testid="input-file"
            />
          </div>
          
          {/* Upload Progress */}
          {uploadMutation.isPending && (
            <div className="mt-4" data-testid="upload-progress">
              <div className="flex items-center justify-between mb-2">
                <span className="text-sm font-medium">Uploading...</span>
                <span className="text-sm text-neutral-medium">{uploadProgress}%</span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </div>
          )}

          {/* Upload Success */}
          {uploadMutation.isSuccess && (
            <div className="mt-4 p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
              <div className="flex items-center gap-2 text-green-700 dark:text-green-300">
                <span className="text-lg">✅</span>
                <span className="text-sm font-medium">Upload completed successfully!</span>
              </div>
            </div>
          )}

          {/* Upload Error */}
          {uploadMutation.isError && (
            <div className="mt-4 p-3 bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 rounded-lg">
              <div className="flex items-center gap-2 text-red-700 dark:text-red-300">
                <span className="text-lg">❌</span>
                <span className="text-sm font-medium">Upload failed. Please try again.</span>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
