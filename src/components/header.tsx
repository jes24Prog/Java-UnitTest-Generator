"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Moon, Sun } from "lucide-react";
import type { FC } from "react";

interface AppHeaderProps {
  testType: 'junit' | 'mockito';
  onTestTypeChange: (value: 'junit' | 'mockito') => void;
  theme?: string;
  toggleTheme: () => void;
}

export const AppHeader: FC<AppHeaderProps> = ({ testType, onTestTypeChange, theme, toggleTheme }) => {
  return (
    <header className="sticky top-0 z-10 border-b bg-background/95 backdrop-blur">
      <div className="container mx-auto flex h-16 items-center justify-between px-4">
        <h1 className="text-xl font-bold text-primary">UnitTest Generator</h1>
        <div className="flex items-center gap-4">
          <Select value={testType} onValueChange={onTestTypeChange}>
            <SelectTrigger className="w-[180px]">
              <SelectValue placeholder="Select test type" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="junit">JUnit</SelectItem>
              <SelectItem value="mockito">Mockito</SelectItem>
            </SelectContent>
          </Select>
          <div className="flex items-center space-x-2">
            <Sun className="h-[1.2rem] w-[1.2rem]"/>
            <Switch
              checked={theme === 'dark'}
              onCheckedChange={toggleTheme}
              aria-label="Toggle theme"
            />
            <Moon className="h-[1.2rem] w-[1.2rem]"/>
          </div>
        </div>
      </div>
    </header>
  );
};
