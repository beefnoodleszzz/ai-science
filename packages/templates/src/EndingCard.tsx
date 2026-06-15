import React from "react";

export interface EndingCardProps {
  claim: string;
  cta?: string;
  logoText?: string;
}

export function EndingCard({ claim, cta = "点赞关注，带你掌握 AI 核心生产力", logoText = "AI 科普工作室" }: EndingCardProps) {
  const containerStyle: React.CSSProperties = {
    width: "1080px",
    height: "1920px",
    background: "radial-gradient(circle at center, #111827 0%, #030712 100%)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "200px 100px",
    boxSizing: "border-box",
    fontFamily: "'Outfit', sans-serif",
  };

  const logoStyle: React.CSSProperties = {
    fontSize: "56px",
    fontWeight: 700,
    color: "#FFFFFF",
    letterSpacing: "4px",
    textTransform: "uppercase",
    borderBottom: "2px solid #3B82F6",
    paddingBottom: "10px",
  };

  const mainStyle: React.CSSProperties = {
    textAlign: "center",
    display: "flex",
    flexDirection: "column",
    gap: "40px",
  };

  const claimStyle: React.CSSProperties = {
    fontSize: "82px",
    fontWeight: 800,
    color: "#FFFFFF",
    lineHeight: "1.3",
  };

  const ctaStyle: React.CSSProperties = {
    fontSize: "52px",
    fontWeight: 600,
    background: "linear-gradient(135deg, #3B82F6, #8B5CF6)",
    WebkitBackgroundClip: "text",
    WebkitTextFillColor: "transparent",
    marginTop: "20px",
  };

  const footerStyle: React.CSSProperties = {
    fontSize: "36px",
    color: "#4B5563",
    fontWeight: 500,
  };

  return (
    <div style={containerStyle}>
      <div style={logoStyle}>{logoText}</div>
      
      <div style={mainStyle}>
        <div style={claimStyle}>{claim}</div>
        <div style={ctaStyle}>{cta}</div>
      </div>
      
      <div style={footerStyle}>NEXT EPISODE COMING SOON</div>
    </div>
  );
}
