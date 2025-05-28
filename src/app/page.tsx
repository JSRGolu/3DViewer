
"use client";

import React, { useState, useCallback } from 'react';
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import ModelViewer from '@/components/model-viewer';
import { Upload, Loader2, AlertCircle, FileJson, MousePointer2 } from 'lucide-react';

export default function HomePage() {
  const [modelData, setModelData] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fileName, setFileName] = useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = useCallback(async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) {
      setError("No file selected.");
      return;
    }

    if (!file.name.toLowerCase().endsWith('.obj')) {
      setError("Invalid file type. Please upload an .OBJ file.");
      setModelData(null);
      setFileName(null);
      setIsLoading(false);
      // Reset file input value so the same file can be re-selected after an error
      if (fileInputRef.current) {
        fileInputRef.current.value = "";
      }
      return;
    }

    setIsLoading(true);
    setError(null);
    setFileName(file.name);

    try {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setModelData(text);
        // setIsLoading(false); // onLoadComplete from ModelViewer will handle this
      };
      reader.onerror = () => {
        setError("Failed to read file.");
        setIsLoading(false);
        setModelData(null);
        setFileName(null);
      };
      reader.readAsText(file);
    } catch (err) {
      setError("Error processing file.");
      setIsLoading(false);
      setModelData(null);
      setFileName(null);
    }
  }, []);

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const onLoadComplete = useCallback(() => {
    setIsLoading(false);
    setError(null); // Clear any previous error on successful load
  }, []);

  const onLoadError = useCallback((errMsg: string) => {
    setIsLoading(false);
    setError(errMsg);
    setModelData(null); // Clear model data on error
    setFileName(null); // Clear filename on error
    // Reset file input value so the same file can be re-selected after an error
    if (fileInputRef.current) {
        fileInputRef.current.value = "";
    }
  }, []);

  return (
    <div className="flex flex-col h-screen bg-background text-foreground overflow-hidden antialiased">
      <div className="flex-1 relative min-h-0"> {/* Ensure flex-1 content can shrink */}
        <ModelViewer
          modelData={modelData}
          onLoadComplete={onLoadComplete}
          onLoadError={onLoadError}
          className="rounded-lg shadow-inner"
        />
         <div className="absolute top-4 left-4 p-3 bg-card/70 backdrop-blur-sm rounded-lg shadow-md">
            <h1 className="text-xl font-semibold text-card-foreground flex items-center">
              <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="mr-2 text-primary"><path d="m12 2-7.071 7.071a1 1 0 0 0 0 1.414L12 17.536l7.071-7.051a1 1 0 0 0 0-1.414Z"/><path d="m5.004 9.025 6.979 6.978 6.978-6.978"/><path d="m12 22 7-7"/><path d="m5 15 7 7"/></svg>
              3DModelVision
            </h1>
        </div>
      </div>

      <footer className="flex-shrink-0 p-4 border-t border-border bg-background shadow-top z-10">
        <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Input
              id="objFile"
              type="file"
              accept=".obj"
              onChange={handleFileChange}
              ref={fileInputRef}
              className="hidden"
              aria-labelledby="upload-button-label"
            />
            <Button onClick={triggerFileInput} size="lg" variant="default" className="shadow-md hover:shadow-lg transition-shadow">
              <Upload className="mr-2 h-5 w-5" />
              <span id="upload-button-label">Upload .OBJ Model</span>
            </Button>
             {fileName && !isLoading && !error && (
              <div className="flex items-center text-sm text-muted-foreground p-2 bg-muted/50 rounded-md">
                <FileJson className="h-4 w-4 mr-2 text-primary" />
                <span>{fileName}</span>
              </div>
            )}
          </div>

          <div className="flex items-center justify-center min-h-[40px] sm:min-w-[200px] flex-grow sm:flex-grow-0"> {/* Fixed height for status area */}
            {isLoading && (
              <div className="flex items-center text-primary animate-pulse">
                <Loader2 className="h-6 w-6 mr-2 animate-spin" />
                <span className="font-medium">Loading model...</span>
              </div>
            )}
            {error && (
              <Alert variant="destructive" className="py-2 px-3 text-sm max-w-xs shadow-md">
                <AlertCircle className="h-5 w-5" />
                <AlertTitle className="font-semibold">Error</AlertTitle>
                <AlertDescription>{error}</AlertDescription>
              </Alert>
            )}
          </div>
          
          <div className="text-xs text-muted-foreground flex items-center gap-2 p-2 bg-muted/30 rounded-md shadow-sm">
            <MousePointer2 className="h-4 w-4 text-primary shrink-0" />
            <div>
              <strong>Orbit:</strong> LMB Drag &nbsp;&nbsp;
              <strong>Zoom:</strong> Scroll &nbsp;&nbsp;
              <strong>Pan:</strong> RMB Drag
            </div>
          </div>

        </div>
      </footer>
    </div>
  );
}

    