import React from "react";

export interface HookCardProps {
  title: string;
  subtitle: string;
  theme?: "dark_tech" | "warning_red" | "clean_white";
}

export function HookCard({ title, subtitle, theme = "dark_tech" }: HookCardProps) {
  // Styles based on theme
  const getThemeStyles = () => {
    switch (theme) {
      case "warning_red":
        return {
          background: "linear-gradient(135deg, #1A0B0B, #2E0B0B)",
          textColor: "#FF4444",
          accentColor: "#F59E0B",
        };
      case "clean_white":
        return {
          background: "linear-gradient(135deg, #F3F4F6, #E5E7EB)",
          textColor: "#111827",
          accentColor: "#3B82F6",
        };
      default: // dark_tech
        return {
          background: "linear-gradient(135deg, #0B0E14, #121824)",
          textColor: "#3B82F6",
          accentColor: "#8B5CF6",
        };
    }
  };

  const currentTheme = getThemeStyles();

  const containerStyle: React.CSSProperties = {
    width: "1080px",
    height: "1920px",
    background: currentTheme.background,
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "80px",
    boxSizing: "border-box",
    fontFamily: "'Outfit', sans-serif",
  };

  const boxStyle: React.CSSProperties = {
    padding: "60px 40px",
    borderRadius: "24px",
    background: "rgba(255, 255, 255, 0.03)",
    border: "1px solid rgba(255, 255, 255, 0.08)",
    boxShadow: `0 20px 50px rgba(0,0,0,0.3)`,
    width: "100%",
    maxWidth: "920px",
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: "30px",
  };

  const titleStyle: React.CSSProperties = {
    fontSize: "96px",
    fontWeight: 800,
    lineHeight: "1.2",
    color: "#FFFFFF",
    textShadow: "0 4px 10px rgba(0,0,0,0.4)",
  };

  const subtitleStyle: React.CSSProperties = {
    fontSize: "64px",
    fontWeight: 600,
    color: currentTheme.accentColor,
    textShadow: `0 0 20px ${currentTheme.accentColor}44`,
  };

  return (
    <div style={containerStyle}>
      <div style={boxStyle}>
        <div style={subtitleStyle}>WARNING</div>
        <div style={titleStyle}>{title}</div>
        <div style={{ fontSize: "42px", color: "#9CA3AF", fontWeight: 400 }}>{subtitle}</div>
      </div>
    </div>
  );
}
