import {ErrorTemplateProps} from "../Error.type.js";
import {Box, Typography} from "@mui/material";
import ErrorImg from "../../../../public/buddy404.png";

const ErrorBlack = ({pageContent}) => {
    const image = pageContent?.image
        ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${pageContent.image}?type=logo`
        : ErrorImg.src;

    return (
        <Box
            sx={{
                minHeight: "100vh",
                display: "flex",
                flexDirection: "column",
                justifyContent: "center",
                alignItems: "center",
                background: "linear-gradient(to bottom, #0f0f0f, #1a1a1a)",
                color: "#f5efe2",
                px: 3,
                py: 4,
            }}
        >
            <Box
                sx={{
                    width: "min(100%, 720px)",
                    mx: "auto",
                    textAlign: "center",
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    gap: 2,
                }}
            >
                <Typography
                    sx={{
                        fontSize: {xs: "1.5rem", md: "2rem"},
                        fontWeight: 500,
                        color: "rgba(245,239,226,0.7)",
                        textAlign: "center",
                        width: "100%",
                    }}
                >
                    {pageContent?.title_1}
                </Typography>
                <Typography
                    sx={{
                        fontFamily: "Georgia, serif",
                        fontSize: {xs: "5rem", md: "8rem"},
                        fontWeight: 700,
                        lineHeight: 1,
                        color: "#d4af37",
                        textAlign: "center",
                        width: "100%",
                        letterSpacing: "-0.02em",
                    }}
                >
                    {pageContent?.title_2}
                </Typography>
                <Typography
                    sx={{
                        fontSize: {xs: "1.2rem", md: "1.5rem"},
                        fontWeight: 400,
                        color: "rgba(245,239,226,0.55)",
                        textAlign: "center",
                        width: "100%",
                        mb: 2,
                    }}
                >
                    {pageContent?.title_3}
                </Typography>
                <Box
                    component="img"
                    src={image}
                    alt="Page not found"
                    sx={{
                        width: {xs: "60%", sm: "40%", md: "30%"},
                        maxWidth: 300,
                        opacity: 0.7,
                        filter: "grayscale(0.3)",
                    }}
                />
                <Typography
                    component="span"
                    sx={{
                        color: "#d4af37",
                        textDecoration: "underline",
                        textUnderlineOffset: "4px",
                        fontSize: {xs: "0.95rem", md: "1.05rem"},
                        mt: 2,
                        cursor: "pointer",
                        "&:hover": {color: "#e8d2a0"},
                    }}
                    onClick={() => window.history.back()}
                >
                    Return to Previous Page
                </Typography>
            </Box>
        </Box>
    );
};

ErrorBlack.propTypes = ErrorTemplateProps;

export default ErrorBlack;
