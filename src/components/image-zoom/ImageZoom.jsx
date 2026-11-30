import { useState } from 'react';
import { Box } from "@mui/material";
import productImg from "../../assets/img/ShopBuddyProduct.png";
import { useThemeConfig } from "../../context/themeHooks.js";

// eslint-disable-next-line react/prop-types
function ImageZoom({ image }) {
    const { themeConfig } = useThemeConfig();
    const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 });
    const [isHovering, setIsHovering] = useState(false);

    const handleMouseMove = (e) => {
        const rect = e.target.getBoundingClientRect();
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setMousePosition({ x, y });
    };

    const handleMouseEnter = () => setIsHovering(true);
    const handleMouseLeave = () => setIsHovering(false);
    const handleImageError = (e) => {
        e.target.src = productImg;
    };

    return (
        <Box
            sx={{
                position: "relative",
                height: "400px",
                width: "400px",
                aspectRatio: "16/1",
                overflow: "hidden",
                borderRadius: "8px",
                border: `0.5px solid ${themeConfig.colors.border}`,
            }}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <img
                src={image}
                alt="hover-image"
                style={{
                    height: "100%",
                    width: "100%",
                    objectFit: "cover",
                    transformOrigin: `${mousePosition.x}% ${mousePosition.y}%`,
                    transform: isHovering ? "scale(3)" : "scale(1)", // Increased zoom to 3x
                    transition: "transform 0.2s ease",
                }}
                onError={handleImageError}
            />
        </Box>
    );
}

export default ImageZoom;
