"use client";

import { useState, useEffect } from "react";
import { CodeEditor } from "@/components/code-editor";
import { AppHeader } from "@/components/header";
import { Controls } from "@/components/controls";
import { generateTest, parseJavaCode } from "@/lib/generate-test";
import { Card, CardContent } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { ThemeProvider, useTheme } from "next-themes";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";

const defaultCode = `public class Calculator {
    public int add(int a, int b) {
        return a + b;
    }

    public String getGreeting(String name) {
        return "Hello, " + name;
    }
    
    public void logMessage(String message) {
        System.out.println(message);
    }
}`;

interface MethodInfo {
  name: string;
}

function HomePageContent() {
  const [inputCode, setInputCode] = useState<string>(defaultCode);
  const [outputCode, setOutputCode] = useState<string>("");
  const [testType, setTestType] = useState<"junit" | "mockito">("junit");
  const [methods, setMethods] = useState<MethodInfo[]>([]);
  const [selectedMethod, setSelectedMethod] = useState<string>("all");
  const { theme, setTheme } = useTheme();
  const { toast } = useToast();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    try {
      const classInfo = parseJavaCode(inputCode);
      setMethods(classInfo.methods);
      setSelectedMethod("all"); // Reset selection when code changes
    } catch (error) {
      setMethods([]);
    }
  }, [inputCode]);

  const handleGenerate = () => {
    try {
      const result = generateTest(inputCode, testType, selectedMethod === "all" ? undefined : selectedMethod);
      setOutputCode(result);
    } catch (error) {
      console.error(error);
      toast({
        variant: "destructive",
        title: "Generation Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred.",
      });
      setOutputCode(`// Error: ${error instanceof Error ? error.message : "Could not generate test."}\n// Please ensure the input is a valid Java class.`);
    }
  };

  const toggleTheme = () => {
    setTheme(theme === "light" ? "dark" : "light");
  };

  if (!mounted) {
    return (
        <div className="flex min-h-screen flex-col">
            <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
                <div className="container mx-auto flex h-16 items-center justify-between px-4">
                    <h1 className="text-xl font-bold text-primary">UnitTest Generator</h1>
                    <div className="flex items-center gap-4">
                        <Skeleton className="h-10 w-[180px]" />
                        <Skeleton className="h-6 w-20" />
                    </div>
                </div>
            </header>
            <main className="flex-1 p-4 md:p-6 lg:p-8">
                <div className="grid h-full flex-1 gap-8 md:grid-cols-2">
                    <div className="flex flex-col gap-2">
                        <Skeleton className="h-10 w-full" />
                        <Skeleton className="flex-1" />
                    </div>
                    <div className="flex flex-col gap-2">
                         <Skeleton className="h-10 w-full" />
                         <Skeleton className="flex-1" />
                    </div>
                </div>
                 <Card className="mt-8">
                    <CardContent className="flex flex-col items-center justify-center gap-4 p-6 md:flex-row">
                       <Skeleton className="h-11 w-full md:w-auto md:px-8" />
                        <div className="flex w-full gap-4 md:w-auto">
                            <Skeleton className="h-10 flex-1 px-8" />
                            <Skeleton className="h-10 flex-1 px-8" />
                        </div>
                    </CardContent>
                </Card>
            </main>
        </div>
    );
  }

  return (
    <div className="flex min-h-screen flex-col">
      <AppHeader
        testType={testType}
        onTestTypeChange={(value: "junit" | "mockito") => setTestType(value)}
        theme={theme}
        toggleTheme={toggleTheme}
      />
      <main className="flex-1 p-4 md:p-6 lg:p-8">
        <div className="grid h-full flex-1 gap-8 md:grid-cols-2">
          <div className="flex flex-col gap-2">
            <div className="flex justify-between items-center">
              <Label htmlFor="java-input">Java Input</Label>
              <Select value={selectedMethod} onValueChange={setSelectedMethod} disabled={methods.length === 0}>
                <SelectTrigger className="w-[240px]">
                  <SelectValue placeholder="Select method to test" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Entire Class</SelectItem>
                  {methods.map(method => (
                    <SelectItem key={method.name} value={method.name}>
                      {method.name}()
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Card className="flex-1 overflow-hidden">
              <CardContent className="p-0">
                <CodeEditor
                  id="java-input"
                  language="java"
                  value={inputCode}
                  onChange={(value) => setInputCode(value || "")}
                />
              </CardContent>
            </Card>
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="test-output">Generated Unit Test</Label>
            <Card className="flex-1 overflow-hidden">
              <CardContent className="p-0">
                <CodeEditor
                  id="test-output"
                  language="java"
                  value={outputCode}
                  readOnly
                />
              </CardContent>
            </Card>
          </div>
        </div>
        <Controls
          onGenerate={handleGenerate}
          outputCode={outputCode}
        />
      </main>
    </div>
  );
}


export default function Home() {
  return (
    <ThemeProvider
      attribute="class"
      defaultTheme="system"
      enableSystem
      disableTransitionOnChange
    >
      <HomePageContent />
    </ThemeProvider>
  )
}
