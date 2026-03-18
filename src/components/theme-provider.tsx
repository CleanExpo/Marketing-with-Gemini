"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";

type Theme = "light" | "dark";

type ThemeContextType = {
  theme: Theme;
  toggleTheme: () => void;
  brandColor: string | null;
  setBrandColor: (color: string) => void;
};

const ThemeContext = createContext<ThemeContextType>({
  theme: "dark",
  toggleTheme: () => {},
  brandColor: null,
  setBrandColor: () => {},
});

export function useTheme() {
  return useContext(ThemeContext);
}

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const [theme, setTheme] = useState<Theme>("dark");
  const [brandColor, setBrandColor] = useState<string | null>(null);

  // Initialize from localStorage
  useEffect(() => {
    const saved = localStorage.getItem("nb-theme") as Theme | null;
    if (saved) setTheme(saved);
    const savedColor = localStorage.getItem("nb-brand-color");
    if (savedColor) setBrandColor(savedColor);
  }, []);

  // Apply to DOM
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
    localStorage.setItem("nb-theme", theme);
  }, [theme]);

  useEffect(() => {
    if (brandColor) {
      document.documentElement.style.setProperty("--accent", brandColor);
      localStorage.setItem("nb-brand-color", brandColor);
    }
  }, [brandColor]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === "dark" ? "light" : "dark"));
  }, []);

  return (
    <ThemeContext.Provider value={{ theme, toggleTheme, brandColor, setBrandColor }}>
      {children}
    </ThemeContext.Provider>
  );
}
