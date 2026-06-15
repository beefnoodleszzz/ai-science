import React from "react";

export interface InfoCardProps {
  title: string;
  points: string[];
  type?: "pros_cons" | "bullets" | "three_points";
}

export function InfoCard({ title, points, type: _type = "bullets" }: InfoCardProps) {
  const containerStyle: React.CSSProperties = {
    width: "1080px",
    height: "1920px",
    background: "linear-gradient(135deg, #07090E, #0F131C)",
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
    padding: "80px",
    boxSizing: "border-box",
    fontFamily: "'Plus Jakarta Sans', sans-serif",
  };

  const headerStyle: React.CSSProperties = {
    fontSize: "76px",
    fontWeight: 700,
    color: "#FFFFFF",
    marginBottom: "80px",
    textAlign: "center",
    width: "100%",
  };

  const cardsContainerStyle: React.CSSProperties = {
    display: "flex",
    flexDirection: "column",
    gap: "35px",
    width: "100%",
    maxWidth: "920px",
  };

  const cardStyle = (index: number): React.CSSProperties => ({
    padding: "40px",
    borderRadius: "18px",
    background: "rgba(255, 255, 255, 0.02)",
    borderLeft: `6px solid ${index % 2 === 0 ? "#3B82F6" : "#8B5CF6"}`,
    borderTop: "1px solid rgba(255, 255, 255, 0.05)",
    borderRight: "1px solid rgba(255, 255, 255, 0.05)",
    borderBottom: "1px solid rgba(255, 255, 255, 0.05)",
    boxShadow: "0 10px 30px rgba(0,0,0,0.2)",
    display: "flex",
    flexDirection: "column",
    gap: "10px",
  });

  return (
    <div style={containerStyle}>
      <h2 style={headerStyle}>{title}</h2>
      
      <div style={cardsContainerStyle}>
        {points.map((p, idx) => (
          <div key={idx} style={cardStyle(idx)}>
            <div style={{ fontSize: "32px", color: "#9CA3AF", fontWeight: 500 }}>
              0{idx + 1} / POINT
            </div>
            <div style={{ fontSize: "48px", color: "#FFFFFF", fontWeight: 600 }}>
              {p}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
