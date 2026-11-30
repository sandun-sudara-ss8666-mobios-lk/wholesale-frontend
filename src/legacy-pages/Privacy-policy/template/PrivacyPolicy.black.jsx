import { useState, useMemo } from "react";
import PropTypes from "prop-types";
import {
    Box,
    Card,
    Chip,
    Container,
    Divider,
    Grid,
    InputAdornment,
    TextField,
    Typography,
} from "@mui/material";
import {
    HelpOutline,
    LocationOnOutlined,
    MailOutline,
    PhoneOutlined,
    Search,
    Security,
    ShieldOutlined,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import LoadingSpinner from "../../../components/loading-animation/LoadingSpinner.jsx";

const PrivacyPolicyBlack = ({ isPageLoading, pageContent = {}, themeConfig = {} }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const topics = pageContent.topics || [];
    const [activeItemId, setActiveItemId] = useState(topics[0]?.id || "");

    const primaryColor =
        themeConfig?.palette?.primary ||
        themeConfig?.colors?.primary?.main ||
        themeConfig?.primary_color ||
        "#C9A84C";

    const filteredTopics = useMemo(() => {
        if (!searchQuery.trim()) return topics;
        const q = searchQuery.toLowerCase();
        return topics.filter(
            (t) =>
                t.title.toLowerCase().includes(q) ||
                (t.description && t.description.toLowerCase().includes(q)) ||
                (t.subtopics &&
                    t.subtopics.some(
                        (sub) =>
                            sub.title.toLowerCase().includes(q) ||
                            (sub.description && sub.description.toLowerCase().includes(q))
                    ))
        );
    }, [topics, searchQuery]);

    if (isPageLoading) return <LoadingSpinner />;

    const scrollToItem = (domId) => {
        setActiveItemId(domId);
        const el = document.getElementById(domId);
        if (el) {
            el.scrollIntoView({ behavior: "smooth", block: "start" });
        }
    };

    return (
        <Box sx={{ bgcolor: "#0A0A0A", minHeight: "100vh", pb: 8 }}>
            {/* Header Hero Section */}
            <Box
                component="section"
                sx={{
                    borderBottom: "1px solid rgba(255,255,255,0.12)",
                    background: `radial-gradient(circle at top, ${alpha(primaryColor, 0.15)} 0%, transparent 50%), linear-gradient(135deg, #10100e 0%, #070706 100%)`,
                    py: { xs: 7, md: 9 },
                    textAlign: "center",
                    position: "relative",
                    overflow: "hidden",
                }}
            >
                <Container maxWidth="md">
                    <Box sx={{ display: "inline-flex", alignItems: "center", gap: 1, mb: 2, flexWrap: "wrap", justifyContent: "center" }}>
                        <Chip
                            icon={<Security sx={{ fontSize: 14, color: `${primaryColor} !important` }} />}
                            label="PRIVACY & DATA PROTECTION"
                            size="small"
                            sx={{
                                bgcolor: alpha(primaryColor, 0.12),
                                color: primaryColor,
                                fontWeight: 700,
                                letterSpacing: "0.15em",
                                fontSize: "0.7rem",
                                border: `1px solid ${alpha(primaryColor, 0.25)}`,
                            }}
                        />
                        {pageContent.lastUpdated && (
                            <Chip
                                label={`Last Revised: ${pageContent.lastUpdated}`}
                                size="small"
                                sx={{
                                    fontSize: "0.72rem",
                                    bgcolor: "rgba(255, 255, 255, 0.04)",
                                    color: "rgba(255, 255, 255, 0.7)",
                                    border: "1px solid rgba(255, 255, 255, 0.08)",
                                }}
                            />
                        )}
                    </Box>

                    <Typography
                        component="h1"
                        sx={{
                            fontWeight: 700,
                            fontFamily: "'Playfair Display', Georgia, serif",
                            fontSize: { xs: "2.2rem", md: "3.2rem" },
                            color: primaryColor,
                            letterSpacing: "-0.01em",
                            textShadow: `0 4px 24px ${primaryColor}40`,
                            mb: 2,
                        }}
                    >
                        {pageContent.pageTitle || "Privacy Policy"}
                    </Typography>

                    <Typography
                        sx={{
                            color: "rgba(255, 255, 255, 0.7)",
                            fontSize: { xs: "0.98rem", md: "1.1rem" },
                            lineHeight: 1.7,
                            fontWeight: 300,
                            maxWidth: 680,
                            mx: "auto",
                        }}
                    >
                        {pageContent.pageSubTitle ||
                            "Learn how we collect, use, protect, and handle your personal information."}
                    </Typography>
                </Container>
            </Box>

            {/* Main Content Layout */}
            <Container maxWidth="xl" sx={{ pt: 5 }}>
                <Grid container spacing={4} alignItems="flex-start">
                    {/* Left: Sticky Sidebar */}
                    <Grid item xs={12} md={4} lg={3.5}>
                        <Box sx={{ position: { md: "sticky" }, top: 90, display: "flex", flexDirection: "column", gap: 3 }}>
                            <Card
                                elevation={0}
                                sx={{
                                    p: 2.5,
                                    borderRadius: "16px",
                                    bgcolor: "#111111",
                                    border: "1px solid rgba(255, 255, 255, 0.08)",
                                    boxShadow: "0 12px 30px rgba(0, 0, 0, 0.6)",
                                }}
                            >
                                <Typography
                                    variant="subtitle2"
                                    sx={{
                                        fontWeight: 700,
                                        textTransform: "uppercase",
                                        letterSpacing: "0.12em",
                                        fontSize: "0.76rem",
                                        color: primaryColor,
                                        mb: 1.5,
                                    }}
                                >
                                    Policy Index
                                </Typography>

                                <TextField
                                    size="small"
                                    fullWidth
                                    placeholder="Filter clauses..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search sx={{ fontSize: 18, color: "rgba(255, 255, 255, 0.4)" }} />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        mb: 2,
                                        "& .MuiOutlinedInput-root": {
                                            borderRadius: "10px",
                                            bgcolor: "rgba(255, 255, 255, 0.03)",
                                            color: "#FFFFFF",
                                            fontSize: "0.85rem",
                                            border: "1px solid rgba(255, 255, 255, 0.08)",
                                            "&:hover": { borderColor: alpha(primaryColor, 0.5) },
                                            "&.Mui-focused": { borderColor: primaryColor },
                                        },
                                    }}
                                />

                                {filteredTopics.length === 0 ? (
                                    <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.4)", fontStyle: "italic", p: 1 }}>
                                        No privacy topics to display.
                                    </Typography>
                                ) : (
                                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5, maxHeight: 380, overflowY: "auto", pr: 0.5 }}>
                                        {filteredTopics.map((topic, idx) => {
                                            const topicDomId = `topic-${topic.id}`;
                                            const isTopicActive = activeItemId === topicDomId;

                                            return (
                                                <Box key={topic.id} sx={{ display: "flex", flexDirection: "column" }}>
                                                    <Box
                                                        onClick={() => scrollToItem(topicDomId)}
                                                        sx={{
                                                            p: 1.2,
                                                            borderRadius: "10px",
                                                            cursor: "pointer",
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: 1.2,
                                                            transition: "all 0.2s ease",
                                                            bgcolor: isTopicActive ? alpha(primaryColor, 0.15) : "transparent",
                                                            color: isTopicActive ? primaryColor : "rgba(255, 255, 255, 0.8)",
                                                            fontWeight: isTopicActive ? 700 : 500,
                                                            fontSize: "0.84rem",
                                                            borderLeft: isTopicActive ? `3px solid ${primaryColor}` : "3px solid transparent",
                                                            "&:hover": {
                                                                bgcolor: "rgba(255, 255, 255, 0.05)",
                                                                color: primaryColor,
                                                            },
                                                        }}
                                                    >
                                                        <Typography
                                                            variant="caption"
                                                            sx={{
                                                                fontWeight: 700,
                                                                color: isTopicActive ? primaryColor : "rgba(255, 255, 255, 0.3)",
                                                                minWidth: 18,
                                                            }}
                                                        >
                                                            {String(idx + 1).padStart(2, "0")}
                                                        </Typography>
                                                        <Typography variant="body2" noWrap sx={{ fontSize: "inherit", fontWeight: "inherit", color: "inherit" }}>
                                                            {topic.title}
                                                        </Typography>
                                                    </Box>

                                                    {/* Subtopics */}
                                                    {topic.subtopics && topic.subtopics.length > 0 && (
                                                        <Box sx={{ display: "flex", flexDirection: "column", pl: 3.5, gap: 0.3, my: 0.3 }}>
                                                            {topic.subtopics.map((sub) => {
                                                                const subDomId = `sub-${sub.id}`;
                                                                const isSubActive = activeItemId === subDomId;
                                                                return (
                                                                    <Box
                                                                        key={sub.id}
                                                                        onClick={() => scrollToItem(subDomId)}
                                                                        sx={{
                                                                            py: 0.5,
                                                                            px: 1,
                                                                            borderRadius: "6px",
                                                                            cursor: "pointer",
                                                                            color: isSubActive ? primaryColor : "rgba(255, 255, 255, 0.5)",
                                                                            fontWeight: isSubActive ? 600 : 400,
                                                                            fontSize: "0.78rem",
                                                                            bgcolor: isSubActive ? alpha(primaryColor, 0.1) : "transparent",
                                                                            "&:hover": {
                                                                                color: primaryColor,
                                                                                bgcolor: "rgba(255, 255, 255, 0.03)",
                                                                            },
                                                                        }}
                                                                    >
                                                                        <Typography variant="caption" noWrap sx={{ display: "block" }}>
                                                                            {sub.title}
                                                                        </Typography>
                                                                    </Box>
                                                                );
                                                            })}
                                                        </Box>
                                                    )}
                                                </Box>
                                            );
                                        })}
                                    </Box>
                                )}
                            </Card>

                            {/* Privacy Inquiries Card */}
                            {(pageContent.contactEmail || pageContent.contactPhone || pageContent.contactAddress) && (
                                <Card
                                    elevation={0}
                                    sx={{
                                        p: 2.5,
                                        borderRadius: "16px",
                                        bgcolor: "#111111",
                                        border: `1px solid ${alpha(primaryColor, 0.25)}`,
                                        boxShadow: "0 12px 30px rgba(0, 0, 0, 0.6)",
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                        <HelpOutline sx={{ color: primaryColor, fontSize: 18 }} />
                                        <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#FFFFFF", fontSize: "0.85rem" }}>
                                            Privacy Inquiries
                                        </Typography>
                                    </Box>
                                    <Typography variant="caption" sx={{ color: "rgba(255, 255, 255, 0.6)", display: "block", mb: 2, lineHeight: 1.5 }}>
                                        Direct inquiries regarding privacy safeguards, consent management, or personal data requests:
                                    </Typography>
                                    <Box sx={{ display: "flex", flexDirection: "column", gap: 1 }}>
                                        {pageContent.contactEmail && (
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <MailOutline sx={{ fontSize: 16, color: primaryColor }} />
                                                <Typography variant="caption" fontWeight={600} sx={{ color: "rgba(255, 255, 255, 0.9)" }}>
                                                    {pageContent.contactEmail}
                                                </Typography>
                                            </Box>
                                        )}
                                        {pageContent.contactPhone && (
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <PhoneOutlined sx={{ fontSize: 16, color: primaryColor }} />
                                                <Typography variant="caption" fontWeight={600} sx={{ color: "rgba(255, 255, 255, 0.9)" }}>
                                                    {pageContent.contactPhone}
                                                </Typography>
                                            </Box>
                                        )}
                                        {pageContent.contactAddress && (
                                            <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                                <LocationOnOutlined sx={{ fontSize: 16, color: primaryColor }} />
                                                <Typography variant="caption" fontWeight={600} sx={{ color: "rgba(255, 255, 255, 0.9)" }}>
                                                    {pageContent.contactAddress}
                                                </Typography>
                                            </Box>
                                        )}
                                    </Box>
                                </Card>
                            )}
                        </Box>
                    </Grid>

                    {/* Right: Topics List */}
                    <Grid item xs={12} md={8} lg={8.5}>
                        {filteredTopics.length === 0 ? (
                            <Card
                                elevation={0}
                                sx={{
                                    p: 5,
                                    textAlign: "center",
                                    borderRadius: "16px",
                                    border: "1px dashed rgba(255, 255, 255, 0.15)",
                                    bgcolor: "#111111",
                                }}
                            >
                                <ShieldOutlined sx={{ fontSize: 44, color: "rgba(255, 255, 255, 0.3)", mb: 1.5 }} />
                                <Typography variant="h6" fontWeight={700} sx={{ color: "rgba(255, 255, 255, 0.9)", mb: 0.8 }}>
                                    No Privacy Policy Content Added
                                </Typography>
                                <Typography variant="body2" sx={{ color: "rgba(255, 255, 255, 0.5)", maxWidth: 440, mx: "auto" }}>
                                    This store has not published a privacy policy yet.
                                </Typography>
                            </Card>
                        ) : (
                            <Box sx={{ display: "flex", flexDirection: "column", gap: 3 }}>
                                {filteredTopics.map((topic, topicIdx) => (
                                    <Card
                                        key={topic.id}
                                        id={`topic-${topic.id}`}
                                        elevation={0}
                                        sx={{
                                            p: { xs: 2.5, sm: 3.5 },
                                            borderRadius: "16px",
                                            bgcolor: "#111111",
                                            border: "1px solid rgba(255, 255, 255, 0.08)",
                                            transition: "border-color 0.2s ease, box-shadow 0.2s ease",
                                            "&:hover": {
                                                borderColor: alpha(primaryColor, 0.3),
                                                boxShadow: `0 8px 30px rgba(0, 0, 0, 0.5)`,
                                            },
                                        }}
                                    >
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                                            <Box
                                                sx={{
                                                    width: 30,
                                                    height: 30,
                                                    borderRadius: "8px",
                                                    bgcolor: alpha(primaryColor, 0.12),
                                                    color: primaryColor,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    fontWeight: 700,
                                                    fontSize: "0.85rem",
                                                    flexShrink: 0,
                                                    border: `1px solid ${alpha(primaryColor, 0.2)}`,
                                                }}
                                            >
                                                {topicIdx + 1}
                                            </Box>
                                            <Typography
                                                variant="h6"
                                                fontWeight={700}
                                                sx={{
                                                    fontSize: { xs: "1.05rem", md: "1.2rem" },
                                                    color: "#FFFFFF",
                                                    fontFamily: "'Playfair Display', Georgia, serif",
                                                    letterSpacing: "0.01em",
                                                }}
                                            >
                                                {topic.title}
                                            </Typography>
                                        </Box>

                                        {topic.description && (
                                            <Typography
                                                sx={{
                                                    color: "rgba(255, 255, 255, 0.7)",
                                                    fontSize: { xs: "0.92rem", md: "0.96rem" },
                                                    lineHeight: 1.75,
                                                    whiteSpace: "pre-line",
                                                    mb: topic.subtopics?.length ? 2 : 0,
                                                }}
                                            >
                                                {topic.description}
                                            </Typography>
                                        )}

                                        {topic.subtopics && topic.subtopics.length > 0 && (
                                            <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: topic.description ? 1.5 : 0.5 }}>
                                                <Divider sx={{ my: 0.5, borderColor: "rgba(255, 255, 255, 0.08)" }} />
                                                {topic.subtopics.map((sub) => (
                                                    <Box
                                                        key={sub.id}
                                                        id={`sub-${sub.id}`}
                                                        sx={{
                                                            pl: 2,
                                                            borderLeft: `2.5px solid ${alpha(primaryColor, 0.5)}`,
                                                        }}
                                                    >
                                                        <Typography
                                                            variant="subtitle2"
                                                            fontWeight={700}
                                                            sx={{ color: primaryColor, fontSize: "0.95rem", mb: 0.5 }}
                                                        >
                                                            {sub.title}
                                                        </Typography>
                                                        {sub.description && (
                                                            <Typography
                                                                sx={{
                                                                    color: "rgba(255, 255, 255, 0.65)",
                                                                    fontSize: { xs: "0.88rem", md: "0.92rem" },
                                                                    lineHeight: 1.7,
                                                                    whiteSpace: "pre-line",
                                                                }}
                                                            >
                                                                {sub.description}
                                                            </Typography>
                                                        )}
                                                    </Box>
                                                ))}
                                            </Box>
                                        )}
                                    </Card>
                                ))}
                            </Box>
                        )}
                    </Grid>
                </Grid>
            </Container>
        </Box>
    );
};

PrivacyPolicyBlack.propTypes = {
    isPageLoading: PropTypes.bool,
    pageContent: PropTypes.object,
    themeConfig: PropTypes.object,
};

export default PrivacyPolicyBlack;

