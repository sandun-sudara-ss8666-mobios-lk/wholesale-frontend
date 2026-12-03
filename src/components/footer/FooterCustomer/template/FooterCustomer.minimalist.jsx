/* eslint-disable react/prop-types */
import { useState } from "react";
import {
    Box,
    Button,
    Container,
    Divider,
    Grid,
    IconButton,
    Link as MuiLink,
    Stack,
    TextField,
    Typography,
} from "@mui/material";
import { alpha } from "@mui/material/styles";
import {
    ArrowForward,
    CheckCircle,
    Facebook,
    Instagram,
    KeyboardArrowUp,
    LinkedIn,
    NatureOutlined,
    PublicOutlined,
    SpaOutlined,
    Twitter,
    WorkspacePremiumOutlined,
} from "@mui/icons-material";
import { Link } from "@/lib/router";
import { DEFAULT_LOGO_IMAGE, handleImageError } from "../../../../utils/mediaUtils.js";

// const COMMITMENTS = [
//     { icon: SpaOutlined, text: "100% Botanical Purity" },
//     { icon: NatureOutlined, text: "Sustainably Harvested" },
//     { icon: WorkspacePremiumOutlined, text: "Cruelty-Free & Vegan" },
//     { icon: PublicOutlined, text: "Carbon-Neutral Delivery" },
// ];

const FooterCustomerMinimalist = ({
    logo,
    logoProps,
    columns = [],
    aboutText,
    copyright,
    policyLinks = [],
    socialLinks = [],
    themeConfig,
}) => {
    const [newsletterEmail, setNewsletterEmail] = useState("");
    const [subscribed, setSubscribed] = useState(false);

    const palette = themeConfig?.palette || themeConfig?.selectedPalette;
    const primaryColor = palette?.primary || themeConfig?.colors?.primary?.main || "#C48464";

    const defaultAbout =
        aboutText ||
        "Embrace your natural radiance with thoughtfully formulated botanical essentials. Crafted with pure ingredients for a radiant, balanced lifestyle.";

    const defaultCopyright =
        copyright || `LUMIÈRE Studio © ${new Date().getFullYear()}. All Rights Reserved.`;

    const handleSubscribe = (e) => {
        e.preventDefault();
        if (newsletterEmail.trim()) {
            setSubscribed(true);
            setNewsletterEmail("");
        }
    };

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: "smooth" });
    };

    const totalCols = Math.max(1, columns.length);
    const getColSpan = () => {
        if (totalCols === 1) return { xs: 12, sm: 12, md: 12 };
        if (totalCols === 2) return { xs: 6, sm: 6, md: 6 };
        if (totalCols === 3) return { xs: 6, sm: 4, md: 4 };
        if (totalCols === 4) return { xs: 6, sm: 6, md: 3 };
        return { xs: 6, sm: 4, md: 2.4 };
    };
    const colSpan = getColSpan();

    return (
        <Box
            component="footer"
            sx={{
                width: "100%",
                bgcolor: "#14100E",
                color: "#EDE6DF",
                borderTop: "1px solid rgba(226, 218, 208, 0.1)",
                position: "relative",
                pt: { xs: 7, md: 9 },
                pb: 4,
            }}
        >
            <Container maxWidth="xl" sx={{ px: { xs: 2.5, sm: 4, md: 6 } }}>
                {/* 1. TOP ROW: Brand Statement + Newsletter */}
                <Grid
                    container
                    spacing={{ xs: 4, md: 6, lg: 8 }}
                    alignItems="flex-start"
                    justifyContent="space-between"
                    sx={{ mb: { xs: 5, md: 7 } }}
                >
                    {/* Brand Info */}
                    <Grid item xs={12} lg={6}>
                        <Box sx={{ maxWidth: 520 }}>
                            {logoProps?.src && !logoProps.src.includes("Logo.png") ? (
                                <Box
                                    component="img"
                                    src={logoProps.src}
                                    alt={logoProps.alt || "Store Logo"}
                                    onError={handleImageError(DEFAULT_LOGO_IMAGE)}
                                    sx={{
                                        height: { xs: 34, sm: 40 },
                                        maxWidth: 180,
                                        objectFit: "contain",
                                        filter: "brightness(0) invert(1)",
                                        borderRadius: logoProps?.borderRadius || themeConfig?.logoRadius || undefined,
                                        mb: 2.2,
                                    }}
                                />
                            ) : (
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1.2, mb: 2 }}>
                                    <Box
                                        sx={{
                                            display: "grid",
                                            gridTemplateColumns: "repeat(2, 4px)",
                                            gridGap: "3px",
                                            alignItems: "center",
                                        }}
                                    >
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                        <Box sx={{ width: 4, height: 4, borderRadius: "50%", bgcolor: primaryColor }} />
                                    </Box>
                                    <Typography
                                        variant="h5"
                                        sx={{
                                            fontFamily: "'Cinzel', serif",
                                            letterSpacing: "0.18em",
                                            fontWeight: 700,
                                            color: "#FFFFFF",
                                            textTransform: "uppercase",
                                        }}
                                    >
                                        {themeConfig?.brandName || "LUMIÈRE"}
                                    </Typography>
                                </Box>
                            )}

                            <Typography
                                variant="body2"
                                sx={{
                                    color: "rgba(237, 230, 223, 0.75)",
                                    fontSize: { xs: "0.88rem", sm: "0.94rem" },
                                    lineHeight: 1.7,
                                    fontFamily: "'Inter', sans-serif",
                                    fontWeight: 300,
                                    letterSpacing: "0.01em",
                                    mb: 3,
                                }}
                            >
                                {defaultAbout}
                            </Typography>

                            {/* Social Icons */}
                            <Stack direction="row" spacing={1.5} alignItems="center">
                                {socialLinks.map((s, idx) => {
                                    const IconComponent = s.icon;
                                    return (
                                        <IconButton
                                            key={s.label || idx}
                                            component="a"
                                            href={s.href}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            size="small"
                                            sx={{
                                                color: "rgba(237, 230, 223, 0.7)",
                                                border: "1px solid rgba(226, 218, 208, 0.15)",
                                                bgcolor: "rgba(255, 255, 255, 0.03)",
                                                borderRadius: "50%",
                                                p: 1,
                                                transition: "all 0.25s ease",
                                                "&:hover": {
                                                    color: "#FFFFFF",
                                                    bgcolor: alpha(primaryColor, 0.25),
                                                    borderColor: primaryColor,
                                                    transform: "translateY(-2px)",
                                                },
                                            }}
                                        >
                                            <IconComponent sx={{ fontSize: 18 }} />
                                        </IconButton>
                                    );
                                })}
                            </Stack>
                        </Box>
                    </Grid>

                    {/* Editorial Newsletter */}
                    <Grid item xs={12} lg={5}>
                        <Box
                            sx={{
                                p: { xs: 3, sm: 3.5 },
                                borderRadius: "20px",
                                bgcolor: "rgba(255, 255, 255, 0.03)",
                                border: "1px solid rgba(226, 218, 208, 0.12)",
                            }}
                        >
                            <Typography
                                variant="overline"
                                sx={{
                                    color: primaryColor,
                                    letterSpacing: "0.15em",
                                    fontWeight: 600,
                                    fontSize: "0.75rem",
                                    display: "block",
                                    mb: 0.5,
                                }}
                            >
                                The Journal
                            </Typography>
                            <Typography
                                variant="h6"
                                sx={{
                                    fontFamily: "'Playfair Display', serif",
                                    fontWeight: 600,
                                    color: "#FFFFFF",
                                    fontSize: { xs: "1.15rem", sm: "1.35rem" },
                                    mb: 1,
                                }}
                            >
                                Subscribe to Botanical Secrets
                            </Typography>
                            <Typography
                                variant="body2"
                                sx={{
                                    color: "rgba(237, 230, 223, 0.65)",
                                    fontSize: "0.82rem",
                                    lineHeight: 1.5,
                                    mb: 2.5,
                                }}
                            >
                                Seasonal harvest updates, skincare rituals, and early invitation to limited editions.
                            </Typography>

                            {subscribed ? (
                                <Box
                                    sx={{
                                        display: "flex",
                                        alignItems: "center",
                                        gap: 1.2,
                                        p: 1.5,
                                        borderRadius: "12px",
                                        bgcolor: alpha(primaryColor, 0.15),
                                        color: primaryColor,
                                    }}
                                >
                                    <CheckCircle sx={{ fontSize: 20 }} />
                                    <Typography variant="body2" sx={{ fontWeight: 600 }}>
                                        Thank you for subscribing to our journal.
                                    </Typography>
                                </Box>
                            ) : (
                                <Box
                                    component="form"
                                    onSubmit={handleSubscribe}
                                    sx={{
                                        display: "flex",
                                        flexDirection: { xs: "column", sm: "row" },
                                        gap: 1.5,
                                    }}
                                >
                                    <TextField
                                        fullWidth
                                        placeholder="Enter your email address"
                                        size="small"
                                        type="email"
                                        required
                                        value={newsletterEmail}
                                        onChange={(e) => setNewsletterEmail(e.target.value)}
                                        sx={{
                                            "& .MuiOutlinedInput-root": {
                                                bgcolor: "rgba(255, 255, 255, 0.05)",
                                                color: "#FFFFFF",
                                                borderRadius: "24px",
                                                fontSize: "0.85rem",
                                                "& fieldset": {
                                                    borderColor: "rgba(226, 218, 208, 0.2)",
                                                },
                                                "&:hover fieldset": {
                                                    borderColor: "rgba(226, 218, 208, 0.4)",
                                                },
                                                "&.Mui-focused fieldset": {
                                                    borderColor: primaryColor,
                                                },
                                            },
                                        }}
                                    />
                                    <Button
                                        type="submit"
                                        variant="contained"
                                        endIcon={<ArrowForward sx={{ fontSize: 16 }} />}
                                        sx={{
                                            bgcolor: primaryColor,
                                            color: "#FFFFFF",
                                            borderRadius: "24px",
                                            px: 3,
                                            py: 1,
                                            whiteSpace: "nowrap",
                                            textTransform: "none",
                                            fontWeight: 600,
                                            fontSize: "0.85rem",
                                            boxShadow: "none",
                                            "&:hover": {
                                                bgcolor: alpha(primaryColor, 0.85),
                                            },
                                        }}
                                    >
                                        Join
                                    </Button>
                                </Box>
                            )}
                        </Box>
                    </Grid>
                </Grid>

                {/* 2. COMMITMENTS ROW */}
                <Box
                    sx={{
                        py: 3,
                        borderTop: "1px solid rgba(226, 218, 208, 0.08)",
                    }}
                />
                {/*  <Grid container spacing={2} justifyContent="space-between">
                        {COMMITMENTS.map((item, idx) => {
                            const IconC = item.icon;
                            return (
                                <Grid item xs={6} md={3} key={idx}>
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
                                        <IconC sx={{ color: primaryColor, fontSize: 22 }} />
                                        <Typography
                                            variant="caption"
                                            sx={{
                                                color: "rgba(237, 230, 223, 0.85)",
                                                fontWeight: 600,
                                                fontSize: { xs: "0.75rem", sm: "0.82rem" },
                                                letterSpacing: "0.02em",
                                            }}
                                        >
                                            {item.text}
                                        </Typography>
                                    </Box>
                                </Grid>
                            );
                        })}
                    </Grid>
                </Box> */}

                {/* 3. COLUMNS OF NAVIGATION LINKS */}
                {columns.length > 0 && (
                    <Grid container spacing={{ xs: 3, sm: 4 }} sx={{ mb: 6 }}>
                        {columns.map((col, idx) => (
                            <Grid item {...colSpan} key={col.title || idx}>
                                <Typography
                                    variant="subtitle2"
                                    sx={{
                                        color: "#FFFFFF",
                                        fontWeight: 700,
                                        fontSize: "0.88rem",
                                        letterSpacing: "0.08em",
                                        textTransform: "uppercase",
                                        mb: 2,
                                    }}
                                >
                                    {col.title}
                                </Typography>
                                <Stack spacing={1.2}>
                                    {(col.links || []).map((link, lIdx) => (
                                        <Typography
                                            key={link.label || lIdx}
                                            component={link.isExternal ? "a" : Link}
                                            to={link.isExternal ? undefined : link.to}
                                            href={link.isExternal ? link.to : undefined}
                                            target={link.isExternal ? "_blank" : undefined}
                                            rel={link.isExternal ? "noopener noreferrer" : undefined}
                                            sx={{
                                                color: "rgba(237, 230, 223, 0.65)",
                                                textDecoration: "none",
                                                fontSize: "0.85rem",
                                                fontWeight: 400,
                                                transition: "all 0.2s ease",
                                                cursor: "pointer",
                                                "&:hover": {
                                                    color: primaryColor,
                                                    transform: "translateX(4px)",
                                                },
                                            }}
                                        >
                                            {link.label}
                                        </Typography>
                                    ))}
                                </Stack>
                            </Grid>
                        ))}
                    </Grid>
                )}

                {/* 4. BOTTOM COPYRIGHT & BACK TO TOP */}
                <Box
                    sx={{
                        pt: 3,
                        borderTop: "1px solid rgba(226, 218, 208, 0.08)",
                        display: "flex",
                        flexDirection: { xs: "column", sm: "row" },
                        alignItems: "center",
                        justifyContent: "space-between",
                        gap: 2,
                    }}
                >
                    <Typography
                        variant="caption"
                        sx={{
                            color: "rgba(237, 230, 223, 0.5)",
                            fontSize: "0.78rem",
                        }}
                    >
                        {defaultCopyright}
                    </Typography>

                    {/* Policy Links */}
                    <Stack direction="row" spacing={2.5}>
                        {policyLinks.map((p, idx) => (
                            <Typography
                                key={p.label || idx}
                                component={Link}
                                to={p.to}
                                sx={{
                                    color: "rgba(237, 230, 223, 0.5)",
                                    textDecoration: "none",
                                    fontSize: "0.78rem",
                                    "&:hover": { color: primaryColor },
                                }}
                            >
                                {p.label}
                            </Typography>
                        ))}
                    </Stack>

                    {/* Back to top button */}
                    <IconButton
                        onClick={scrollToTop}
                        size="small"
                        aria-label="Scroll to top"
                        sx={{
                            color: "rgba(237, 230, 223, 0.7)",
                            bgcolor: "rgba(255, 255, 255, 0.04)",
                            border: "1px solid rgba(226, 218, 208, 0.15)",
                            "&:hover": {
                                bgcolor: alpha(primaryColor, 0.2),
                                color: "#FFFFFF",
                            },
                        }}
                    >
                        <KeyboardArrowUp sx={{ fontSize: 18 }} />
                    </IconButton>
                </Box>
            </Container>
        </Box>
    );
};

export default FooterCustomerMinimalist;
