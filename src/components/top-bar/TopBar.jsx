import { Box, Typography } from "@mui/material";
import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "@mui/material/styles";
import { useThemeConfig } from "../../context/themeHooks.js";

function TopBar({ messages = [] }) {
    const theme = useTheme();
    const { themeConfig } = useThemeConfig();
    const [repeatCount, setRepeatCount] = useState(1);
    const trackRef = useRef(null);

    useEffect(() => {
        const track = trackRef.current;
        const container = track?.parentElement;
        if (!track || !container) return;
        const contentWidth = track.scrollWidth;           // width with current repeats
        const singleWidth = contentWidth / repeatCount;   // width of one iteration
        if (singleWidth === 0) return;
        const needed = Math.ceil(container.offsetWidth / singleWidth) + 1;
        setRepeatCount(needed);
    }, [messages]);

    // 2) After repeats update, measure one iteration’s width and stash in CSS var
    useEffect(() => {
        const track = trackRef.current;
        if (!track) return;
        const oneIter = track.scrollWidth / repeatCount;
        track.style.setProperty("--marquee-width", `${oneIter}px`);
    }, [repeatCount, messages]);


    if (messages.length === 0) return null;

    return (
        <Box sx={{ width: "100%", overflowX: "hidden", bgcolor: theme.palette.primary.main, height: "40px", position: "relative" }}>

            <div className="marquee">
                <div className="track" ref={trackRef}>
                    {Array.from({ length: repeatCount }).map((_, repeatIndex) =>
                        messages.map((msg, index) => (
                            <Typography
                                key={`${repeatIndex}-${index}`}
                                variant="subtitle1"
                                component="span"
                                fontWeight={400}
                                sx={{
                                    color: themeConfig.colors.background.paper,
                                    marginRight: "50px",
                                    flexShrink: 0,
                                    fontSize: "16px",
                                    display: "inline-block"
                                }}
                            >
                                {msg}
                            </Typography>
                        ))
                    )}
                </div>
            </div>

            {/* CSS for improved marquee effect */}
            <style>
                {`
                        .marquee { width:100%; height:40px; display:flex; align-items:center; overflow:hidden; }
                            .track {
                                display:flex; position:absolute; white-space:nowrap;
                                animation: marquee 10s linear infinite;
                            }
                            @keyframes marquee {
                                from { transform: translateX(0); }
                                to   { transform: translateX(calc(-1 * var(--marquee-width))); }
                            }
                        `}
            </style>
        </Box>

    )
}

export default TopBar
