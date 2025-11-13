"use client";

import Editor from "@monaco-editor/react";
import { Skeleton } from "@/components/ui/skeleton";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

interface CodeEditorProps {
  id?: string;
  language: string;
  value: string;
  onChange?: (value: string | undefined) => void;
  readOnly?: boolean;
  theme?: string;
}

export function CodeEditor({ id, language, value, onChange, readOnly = false, theme: themeProp }: CodeEditorProps) {
  const { theme: appTheme } = useTheme();
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    setIsClient(true);
  }, []);

  const editorTheme = themeProp ? (themeProp === 'dark' ? 'vs-dark' : 'light') : (appTheme === 'dark' ? 'vs-dark' : 'light');
  
  if (!isClient) {
    return <Skeleton className="h-[65vh] w-full" />;
  }

  return (
    <div className="h-[65vh] font-code">
      <Editor
        height="100%"
        language={language}
        value={value}
        onChange={onChange}
        theme={editorTheme}
        options={{
          readOnly,
          minimap: { enabled: false },
          fontSize: 14,
          wordWrap: 'on',
          scrollBeyondLastLine: false,
          automaticLayout: true,
        }}
        loading={<Skeleton className="h-[65vh] w-full" />}
      />
    </div>
  );
}
