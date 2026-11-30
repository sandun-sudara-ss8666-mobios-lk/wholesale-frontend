import React from "react";
import {alpha} from "@mui/material/styles";
import {useThemeConfig} from "../../context/themeHooks";

const LoadingSpinner = () => {
    const {themeConfig} = useThemeConfig();
    const main = themeConfig?.palette?.primary || themeConfig?.colors?.primary?.main || "#1976d2";
    const light = themeConfig?.palette?.secondary || themeConfig?.colors?.secondary?.main || "#63a4ff";
    const textColor = themeConfig?.colors?.text?.primary || "#1F1B18";

  return (
    <div
      style={{
        display: "flex",
        justifyContent: "center",
        alignItems: "center",
        height: "100vh",
        flexDirection: "column",
        gap: "20px",
      }}
    >
      {/* Universal Loading Animation */}
      <div
        style={{
          position: "relative",
          width: "60px",
          height: "60px",
        }}
      >
        {/* Primary spinning circle */}
        <div
          style={{
            position: "absolute",
            width: "60px",
            height: "60px",
            borderRadius: "50%",
            border: `4px solid ${alpha(textColor, 0.12)}`,
            borderTop: `4px solid ${main}`,
            animation: "spin 1s linear infinite",
          }}
        />
        
        {/* Secondary spinning circle - smaller and opposite direction */}
        <div
          style={{
            position: "absolute",
            top: "10px",
            left: "10px",
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            border: `3px solid ${alpha(textColor, 0.12)}`,
            borderBottom: `3px solid ${light}`,
            animation: "spinReverse 0.8s linear infinite",
          }}
        />
        
        {/* Center dot */}
        <div
          style={{
            position: "absolute",
            top: "50%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: "8px",
            height: "8px",
            borderRadius: "50%",
            backgroundColor: main, // Black
            animation: "pulse 1.5s ease-in-out infinite",
          }}
        />
      </div>

      {/* Loading text (optional) */}
      <div
        style={{
          color: textColor,
          fontSize: "14px",
          fontWeight: "500",
          letterSpacing: "1px",
          animation: "fadeInOut 2s ease-in-out infinite",
        }}
      >
        Loading...
      </div>

      <style jsx>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        
        @keyframes spinReverse {
          0% { transform: rotate(360deg); }
          100% { transform: rotate(0deg); }
        }
        
        @keyframes pulse {
          0%, 100% { 
            opacity: 1; 
            transform: translate(-50%, -50%) scale(1); 
          }
          50% { 
            opacity: 0.3; 
            transform: translate(-50%, -50%) scale(0.8); 
          }
        }
        
        @keyframes fadeInOut {
          0%, 100% { opacity: 0.6; }
          50% { opacity: 1; }
        }
      `}</style>
    </div>
  );

};

export default LoadingSpinner;
