/* eslint-disable react/prop-types */
import { Box, Card, Grid, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import parse from "html-react-parser";
import { useThemeConfig } from "../../context/themeHooks.js";


function ProductDescription({ product }) {
    const { themeConfig } = useThemeConfig();
    // const { product } = useOutletContext();
    const { t } = useTranslation();

    if (!product) {
        return <Typography variant="h4">{t("product_not_found")}</Typography>;
    }

    // Ensure description is a string, fallback to an empty string if undefined/null
    const description = typeof product.description === "string" ? product.description : "";
    // Parse search tags from comma-separated string
    const searchTags = product.search_tag
        ? product.search_tag.split(',').map(tag => tag.trim()).filter(tag => tag)
        : [];

    const allTags = product.name ? [product.name, ...searchTags] : searchTags;

    return (
        <>
            {/* Product Details Card */}
            <Card
                sx={{
                    backgroundColor: { md: themeConfig.colors.background.neutral },
                    padding: { xs: "1rem", md: "2rem 4rem" },
                }}
            >
                {/* Styled Typography for rendering HTML content */}
                <Typography
                    sx={{
                        mb: "30px",
                        fontSize: "auto",
                        "& p": { marginBottom: "10px" },
                        "& .ql-align-justify": { textAlign: "justify" },
                        "& .ql-font-monospace": { fontFamily: "monospace" },
                        "& .ql-font-sans-serif": { fontFamily: "sans-serif" },
                        "& .ql-font-serif": { fontFamily: "serif" },
                        "& ul": { listStyleType: "disc", paddingLeft: "20px" },
                        "& ol": { paddingLeft: "20px" },
                        "& ol li": { marginLeft: "10px", marginBottom: "10px" },
                    }}
                    component="div"
                >
                    {parse(description)} {/* Parsing safe string */}
                </Typography>

                 {allTags.length > 0 && (
                    <Box sx={{ mb: 1, display: "flex", alignItems: "center", flexWrap: "wrap" }}>
                        <Typography variant="h6" sx={{ mr: 1, fontWeight: "bold" }}>
                            Related Tags:
                        </Typography>
                        {allTags.map((tag, index) => (
                            <Typography
                                key={index}
                                variant="body2"
                                sx={{
                                    backgroundColor: "transparent",
                                    fontWeight: "500",
                                    fontSize: "0.86rem",
                                    padding: "2px 6px",
                                    borderRadius: "4px",
                                }}
                            >
                                #{tag}
                            </Typography>
                        ))}
                    </Box>
                )}

                {/* Image Container */}
                <Grid container spacing={2} sx={{ mt: 4 }}>
                    {product.productDesImg?.map((imgData) => (
                        <Grid item xs={12} sm={6} key={imgData.id}>
                            <img
                                src={imgData.image}
                                alt={imgData.alt || "Product Image"}
                                style={{
                                    width: "100%",
                                    height: "300px",
                                    objectFit: "contain",
                                }}
                            />
                        </Grid>
                    ))}
                </Grid>
            </Card>
        </>
    );
}

export default ProductDescription;
