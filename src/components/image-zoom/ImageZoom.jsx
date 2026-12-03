import { useState } from 'react';
import { Box } from "@mui/material";
import { useThemeConfig } from "../../context/themeHooks.js";
import { DEFAULT_PRODUCT_IMAGE, handleImageError } from "../../utils/mediaUtils.js";

const applyProductFallback = handleImageError(DEFAULT_PRODUCT_IMAGE);

// eslint-disable-next-line react/prop-types
function ImageZoom({ image, alt }) {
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
    return (
        <Box
            sx={{
                position: "relative",
                height: "100%",
                width: "100%",
                overflow: "hidden",
                borderRadius: "8px",
                border: `0.5px solid ${themeConfig.colors.border}`,
            }}
            onMouseMove={handleMouseMove}
            onMouseEnter={handleMouseEnter}
            onMouseLeave={handleMouseLeave}
        >
            <img
                src={image || DEFAULT_PRODUCT_IMAGE}
                alt={alt || "Product image"}
                style={{
                    height: "100%",
                    width: "100%",
                    objectFit: "cover",
                    transformOrigin: `${mousePosition.x}% ${mousePosition.y}%`,
                    transform: isHovering ? "scale(3)" : "scale(1)", // Increased zoom to 3x
                    transition: "transform 0.2s ease",
                }}
                onError={applyProductFallback}
            />
        </Box>
    );
}

export default ImageZoom;
