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
import LoadingSpinner from "../../../components/loading-animation/LoadingSpinner.jsx";

const PrivacyPolicyClassic = ({ isPageLoading, pageContent = {}, themeConfig = {} }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const topics = pageContent.topics || [];
    const [activeItemId, setActiveItemId] = useState(topics[0]?.id || "");

    const primaryColor =
        themeConfig?.palette?.primary ||
        themeConfig?.colors?.primary?.main ||
        themeConfig?.primary_color ||
        "#FF7A00";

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
        <Container maxWidth="xl" sx={{ py: { xs: 3, md: 5 } }}>
            {/* Header Banner */}
            <Box
                sx={{
                    textAlign: "center",
                    py: { xs: 4, md: 5 },
                    px: 2,
                    mb: 4,
                    borderBottom: "1px solid #E2E8F0",
                }}
            >
                <Chip
                    icon={<Security sx={{ fontSize: 16, color: `${primaryColor} !important` }} />}
                    label="DATA PRIVACY POLICY"
                    size="small"
                    sx={{
                        bgcolor: `${primaryColor}15`,
                        color: primaryColor,
                        fontWeight: 700,
                        fontSize: "0.72rem",
                        letterSpacing: "0.1em",
                        mb: 1.5,
                    }}
                />

                <Typography
                    component="h1"
                    sx={{
                        fontWeight: 800,
                        fontSize: { xs: "1.9rem", md: "2.7rem" },
                        color: "#1E293B",
                        letterSpacing: "-0.01em",
                        mb: 1.5,
                    }}
                >
                    {pageContent.pageTitle || "Privacy Policy"}
                </Typography>

                <Typography
                    sx={{
                        color: "#64748B",
                        fontSize: { xs: "0.95rem", md: "1.05rem" },
                        maxWidth: 700,
                        mx: "auto",
                        lineHeight: 1.6,
                    }}
                >
                    {pageContent.pageSubTitle ||
                        "Learn how we collect, use, protect, and handle your personal information."}
                </Typography>

                {pageContent.lastUpdated && (
                    <Typography variant="caption" sx={{ color: "#94A3B8", display: "block", mt: 1.5 }}>
                        Last Updated: {pageContent.lastUpdated}
                    </Typography>
                )}
            </Box>

            {/* Main Content Layout */}
            <Grid container spacing={3.5} alignItems="flex-start">
                {/* Left: Sticky Sidebar */}
                <Grid item xs={12} md={4} lg={3.5}>
                    <Box sx={{ position: { md: "sticky" }, top: 90, display: "flex", flexDirection: "column", gap: 2.5 }}>
                        <Card
                            elevation={0}
                            sx={{
                                p: 2.5,
                                borderRadius: "10px",
                                bgcolor: "#F8FAFC",
                                border: "1px solid #E2E8F0",
                            }}
                        >
                            <Typography
                                variant="subtitle2"
                                sx={{
                                    fontWeight: 700,
                                    textTransform: "uppercase",
                                    letterSpacing: "0.08em",
                                    fontSize: "0.78rem",
                                    color: "#334155",
                                    mb: 1.5,
                                }}
                            >
                                Policy Clauses
                            </Typography>

                            <TextField
                                size="small"
                                fullWidth
                                placeholder="Search sections..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                InputProps={{
                                    startAdornment: (
                                        <InputAdornment position="start">
                                            <Search sx={{ fontSize: 18, color: "#94A3B8" }} />
                                        </InputAdornment>
                                    ),
                                }}
                                sx={{
                                    mb: 2,
                                    "& .MuiOutlinedInput-root": {
                                        borderRadius: "6px",
                                        bgcolor: "#FFFFFF",
                                        fontSize: "0.85rem",
                                    },
                                }}
                            />

                            {filteredTopics.length === 0 ? (
                                <Typography variant="caption" sx={{ color: "#94A3B8", fontStyle: "italic", p: 1 }}>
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
                                                        p: 1,
                                                        borderRadius: "6px",
                                                        cursor: "pointer",
                                                        display: "flex",
                                                        alignItems: "center",
                                                        gap: 1,
                                                        transition: "all 0.15s ease",
                                                        bgcolor: isTopicActive ? `${primaryColor}15` : "transparent",
                                                        color: isTopicActive ? primaryColor : "#334155",
                                                        fontWeight: isTopicActive ? 700 : 500,
                                                        fontSize: "0.84rem",
                                                        "&:hover": {
                                                            bgcolor: `${primaryColor}10`,
                                                            color: primaryColor,
                                                        },
                                                    }}
                                                >
                                                    <Typography
                                                        variant="caption"
                                                        sx={{
                                                            fontWeight: 700,
                                                            color: isTopicActive ? primaryColor : "#94A3B8",
                                                            minWidth: 18,
                                                        }}
                                                    >
                                                        {idx + 1}.
                                                    </Typography>
                                                    <Typography variant="body2" noWrap sx={{ fontSize: "inherit", fontWeight: "inherit", color: "inherit" }}>
                                                        {topic.title}
                                                    </Typography>
                                                </Box>

                                                {/* Subtopics */}
                                                {topic.subtopics && topic.subtopics.length > 0 && (
                                                    <Box sx={{ display: "flex", flexDirection: "column", pl: 3, gap: 0.2, my: 0.2 }}>
                                                        {topic.subtopics.map((sub) => {
                                                            const subDomId = `sub-${sub.id}`;
                                                            const isSubActive = activeItemId === subDomId;
                                                            return (
                                                                <Box
                                                                    key={sub.id}
                                                                    onClick={() => scrollToItem(subDomId)}
                                                                    sx={{
                                                                        py: 0.4,
                                                                        px: 0.8,
                                                                        borderRadius: "4px",
                                                                        cursor: "pointer",
                                                                        color: isSubActive ? primaryColor : "#64748B",
                                                                        fontWeight: isSubActive ? 600 : 400,
                                                                        fontSize: "0.78rem",
                                                                        bgcolor: isSubActive ? `${primaryColor}10` : "transparent",
                                                                        "&:hover": {
                                                                            color: primaryColor,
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

                        {/* Privacy Questions Card */}
                        {(pageContent.contactEmail || pageContent.contactPhone || pageContent.contactAddress) && (
                            <Card
                                elevation={0}
                                sx={{
                                    p: 2.5,
                                    borderRadius: "10px",
                                    bgcolor: "#F8FAFC",
                                    border: "1px solid #E2E8F0",
                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                    <HelpOutline sx={{ color: primaryColor, fontSize: 18 }} />
                                    <Typography variant="subtitle2" fontWeight={700} sx={{ color: "#1E293B" }}>
                                        Privacy Questions
                                    </Typography>
                                </Box>
                                <Typography variant="caption" sx={{ color: "#64748B", display: "block", mb: 2, lineHeight: 1.5 }}>
                                    Reach our privacy team directly regarding your personal records or data preferences:
                                </Typography>
                                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                                    {pageContent.contactEmail && (
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <MailOutline sx={{ fontSize: 16, color: primaryColor }} />
                                            <Typography variant="caption" fontWeight={600} sx={{ color: "#1E293B" }}>
                                                {pageContent.contactEmail}
                                            </Typography>
                                        </Box>
                                    )}
                                    {pageContent.contactPhone && (
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <PhoneOutlined sx={{ fontSize: 16, color: primaryColor }} />
                                            <Typography variant="caption" fontWeight={600} sx={{ color: "#1E293B" }}>
                                                {pageContent.contactPhone}
                                            </Typography>
                                        </Box>
                                    )}
                                    {pageContent.contactAddress && (
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <LocationOnOutlined sx={{ fontSize: 16, color: primaryColor }} />
                                            <Typography variant="caption" fontWeight={600} sx={{ color: "#1E293B" }}>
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
                                borderRadius: "10px",
                                border: "1px dashed #CBD5E1",
                                bgcolor: "#FFFFFF",
                            }}
                        >
                            <ShieldOutlined sx={{ fontSize: 44, color: "#94A3B8", mb: 1.5 }} />
                            <Typography variant="h6" fontWeight={700} sx={{ color: "#334155", mb: 0.8 }}>
                                No Privacy Policy Content Added
                            </Typography>
                            <Typography variant="body2" sx={{ color: "#64748B", maxWidth: 440, mx: "auto" }}>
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
                                        p: { xs: 2.5, sm: 3 },
                                        borderRadius: "10px",
                                        bgcolor: "#FFFFFF",
                                        border: "1px solid #E2E8F0",
                                    }}
                                >
                                    <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                                        <Typography
                                            variant="h6"
                                            fontWeight={700}
                                            sx={{
                                                fontSize: { xs: "1.05rem", md: "1.15rem" },
                                                color: "#1E293B",
                                            }}
                                        >
                                            {topicIdx + 1}. {topic.title}
                                        </Typography>
                                    </Box>

                                    {topic.description && (
                                        <Typography
                                            sx={{
                                                color: "#475569",
                                                fontSize: { xs: "0.92rem", md: "0.95rem" },
                                                lineHeight: 1.7,
                                                whiteSpace: "pre-line",
                                                mb: topic.subtopics?.length ? 2 : 0,
                                            }}
                                        >
                                            {topic.description}
                                        </Typography>
                                    )}

                                    {topic.subtopics && topic.subtopics.length > 0 && (
                                        <Box sx={{ display: "flex", flexDirection: "column", gap: 2, mt: topic.description ? 1.5 : 0.5 }}>
                                            <Divider sx={{ my: 0.5 }} />
                                            {topic.subtopics.map((sub, subIdx) => (
                                                <Box
                                                    key={sub.id}
                                                    id={`sub-${sub.id}`}
                                                    sx={{
                                                        pl: 2,
                                                        borderLeft: `2px solid ${primaryColor}`,
                                                    }}
                                                >
                                                    <Typography
                                                        variant="subtitle2"
                                                        fontWeight={700}
                                                        sx={{ color: "#1E293B", fontSize: "0.92rem", mb: 0.5 }}
                                                    >
                                                        {topicIdx + 1}.{subIdx + 1} {sub.title}
                                                    </Typography>
                                                    {sub.description && (
                                                        <Typography
                                                            sx={{
                                                                color: "#64748B",
                                                                fontSize: { xs: "0.88rem", md: "0.91rem" },
                                                                lineHeight: 1.65,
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
    );
};

PrivacyPolicyClassic.propTypes = {
    isPageLoading: PropTypes.bool,
    pageContent: PropTypes.object,
    themeConfig: PropTypes.object,
};

export default PrivacyPolicyClassic;

