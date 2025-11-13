"use client";

import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { Copy, Download, Wand2 } from "lucide-react";
import type { FC } from "react";
import { Card, CardContent } from "@/components/ui/card";


interface ControlsProps {
  onGenerate: () => void;
  outputCode: string;
}

export const Controls: FC<ControlsProps> = ({ onGenerate, outputCode }) => {
  const { toast } = useToast();

  const handleCopy = () => {
    if (!outputCode) {
      toast({
        variant: "destructive",
        title: "Nothing to Copy",
        description: "Generate a test first before copying.",
      });
      return;
    }
    navigator.clipboard.writeText(outputCode);
    toast({
      title: "Copied to Clipboard!",
      description: "The generated test code has been copied.",
    });
  };

  const handleDownload = () => {
    if (!outputCode) {
       toast({
        variant: "destructive",
        title: "Nothing to Download",
        description: "Generate a test first before downloading.",
      });
      return;
    }
    try {
        const classRegex = /class\s+(\w+)/;
        const match = outputCode.match(classRegex);
        const fileName = match ? `${match[1]}.java` : 'Test.java';

        const blob = new Blob([outputCode], { type: "text/java" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = fileName;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    } catch(e) {
        toast({
            variant: "destructive",
            title: "Download failed",
            description: "Could not prepare the file for download.",
        });
    }
  };

  return (
    <Card className="mt-8">
        <CardContent className="flex flex-col items-center justify-center gap-4 p-6 md:flex-row">
            <Button size="lg" onClick={onGenerate} className="w-full md:w-auto">
                <Wand2 className="mr-2 h-4 w-4" />
                Generate Test
            </Button>
            <div className="flex w-full gap-4 md:w-auto">
                <Button variant="secondary" onClick={handleCopy} className="flex-1">
                    <Copy className="mr-2 h-4 w-4" />
                    Copy Code
                </Button>
                <Button variant="secondary" onClick={handleDownload} className="flex-1">
                    <Download className="mr-2 h-4 w-4" />
                    Download File
                </Button>
            </div>
        </CardContent>
    </Card>
  );
};
