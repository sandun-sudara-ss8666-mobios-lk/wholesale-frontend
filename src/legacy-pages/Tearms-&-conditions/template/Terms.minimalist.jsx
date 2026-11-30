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
    Gavel,
    HelpOutline,
    MailOutline,
    PhoneOutlined,
    Search,
    ShieldOutlined,
} from "@mui/icons-material";
import { alpha } from "@mui/material/styles";
import Link from "next/link";
import LoadingSpinner from "../../../components/loading-animation/LoadingSpinner.jsx";

const TermsMinimalist = ({ isPageLoading, pageContent = {}, themeConfig = {} }) => {
    const [searchQuery, setSearchQuery] = useState("");
    const topics = pageContent.topics || [];
    const [activeItemId, setActiveItemId] = useState(topics[0]?.id || "");

    const primaryColor =
        themeConfig?.palette?.primary ||
        themeConfig?.colors?.primary?.main ||
        themeConfig?.primary_color ||
        "#C48464";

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
        <Box sx={{ bgcolor: "#FAF7F2", minHeight: "100vh", py: { xs: 3, md: 6 } }}>
            <Container maxWidth="xl">
                {/* Header Section */}
                <Box
                    sx={{
                        textAlign: "center",
                        py: { xs: 4, md: 6 },
                        px: 2,
                        mb: 4.5,
                        borderRadius: "32px",
                        bgcolor: "#FFFFFF",
                        border: "1px solid rgba(226, 218, 208, 0.7)",
                        boxShadow: "0 20px 50px -10px rgba(42, 33, 27, 0.05)",
                    }}
                >
                    <Typography
                        component="h1"
                        sx={{
                            fontWeight: 700,
                            fontFamily: "serif",
                            fontSize: { xs: "2rem", md: "2.8rem" },
                            color: "#2C231E",
                            letterSpacing: "-0.01em",
                            mb: 1.5,
                        }}
                    >
                        {pageContent.pageTitle || "Terms & Conditions"}
                    </Typography>


                    <Typography
                        sx={{
                            color: "#786C64",
                            fontSize: { xs: "0.95rem", md: "1.05rem" },
                            maxWidth: 680,
                            mx: "auto",
                            lineHeight: 1.7,
                        }}
                    >
                        {pageContent.pageSubTitle ||
                            "Please read these terms and conditions carefully before using our store or placing an order."}
                    </Typography>

                    {pageContent.lastUpdated && (
                        <Typography variant="caption" sx={{ color: "#9E928A", display: "block", mt: 1.5 }}>
                            Last Revised: {pageContent.lastUpdated}
                        </Typography>
                    )}
                </Box>

                {/* Main Layout */}
                <Grid container spacing={4} alignItems="flex-start">
                    {/* Left: Sticky Sidebar */}
                    <Grid item xs={12} md={4} lg={3.5}>
                        <Box sx={{ position: { md: "sticky" }, top: 90, display: "flex", flexDirection: "column", gap: 2.5 }}>
                            <Card
                                elevation={0}
                                sx={{
                                    p: 2.5,
                                    borderRadius: "20px",
                                    bgcolor: "#FFFFFF",
                                    border: "1px solid rgba(226, 218, 208, 0.7)",
                                }}
                            >
                                <Typography
                                    variant="subtitle2"
                                    sx={{
                                        fontWeight: 600,
                                        textTransform: "uppercase",
                                        letterSpacing: "0.1em",
                                        color: "#61544D",
                                        mb: 1.5,
                                        fontSize: "0.75rem",
                                    }}
                                >
                                    Document Sections
                                </Typography>

                                <TextField
                                    size="small"
                                    fullWidth
                                    placeholder="Search..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    InputProps={{
                                        startAdornment: (
                                            <InputAdornment position="start">
                                                <Search sx={{ fontSize: 18, color: "#9E928A" }} />
                                            </InputAdornment>
                                        ),
                                    }}
                                    sx={{
                                        mb: 2,
                                        "& .MuiOutlinedInput-root": {
                                            borderRadius: "12px",
                                            bgcolor: "#FAF7F2",
                                        },
                                    }}
                                />

                                {filteredTopics.length === 0 ? (
                                    <Typography variant="caption" sx={{ color: "#9E928A", fontStyle: "italic", p: 1 }}>
                                        No topics to display.
                                    </Typography>
                                ) : (
                                    <Box sx={{ display: "flex", flexDirection: "column", gap: 0.6, maxHeight: 380, overflowY: "auto", pr: 0.5 }}>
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
                                                            bgcolor: isTopicActive ? "rgba(196, 132, 100, 0.12)" : "transparent",
                                                            color: isTopicActive ? primaryColor : "#61544D",
                                                            fontWeight: isTopicActive ? 600 : 400,
                                                            fontSize: "0.82rem",
                                                            "&:hover": {
                                                                bgcolor: "rgba(196, 132, 100, 0.06)",
                                                                color: primaryColor,
                                                            },
                                                        }}
                                                    >
                                                        <Typography variant="caption" sx={{ fontWeight: 600, minWidth: 18, color: isTopicActive ? primaryColor : "#9E928A" }}>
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
                                                                            py: 0.4,
                                                                            px: 1,
                                                                            borderRadius: "6px",
                                                                            cursor: "pointer",
                                                                            color: isSubActive ? primaryColor : "#786C64",
                                                                            fontWeight: isSubActive ? 600 : 400,
                                                                            fontSize: "0.78rem",
                                                                            bgcolor: isSubActive ? "rgba(196, 132, 100, 0.08)" : "transparent",
                                                                            "&:hover": { color: primaryColor },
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

                            {/* Legal Questions */}
                            <Card
                                elevation={0}
                                sx={{
                                    p: 2.5,
                                    borderRadius: "20px",
                                    bgcolor: "rgba(196, 132, 100, 0.08)",
                                    border: "1px solid rgba(196, 132, 100, 0.2)",
                                }}
                            >
                                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mb: 1 }}>
                                    <HelpOutline sx={{ color: primaryColor, fontSize: 18 }} />
                                    <Typography variant="subtitle2" fontWeight={600} sx={{ color: "#2C231E" }}>
                                        Legal Questions
                                    </Typography>
                                </Box>
                                <Typography variant="caption" sx={{ color: "#786C64", display: "block", mb: 1.5, lineHeight: 1.6 }}>
                                    If you need clarification on any point or need to exercise consumer rights:
                                </Typography>
                                <Box sx={{ display: "flex", flexDirection: "column", gap: 0.8 }}>
                                    {pageContent.contactEmail && (
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <MailOutline sx={{ fontSize: 16, color: primaryColor }} />
                                            <Typography variant="caption" fontWeight={600} sx={{ color: "#2C231E" }}>
                                                {pageContent.contactEmail}
                                            </Typography>
                                        </Box>
                                    )}
                                    {pageContent.contactPhone && (
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                                            <PhoneOutlined sx={{ fontSize: 16, color: primaryColor }} />
                                            <Typography variant="caption" fontWeight={600} sx={{ color: "#2C231E" }}>
                                                {pageContent.contactPhone}
                                            </Typography>
                                        </Box>
                                    )}
                                </Box>
                            </Card>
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
                                    borderRadius: "20px",
                                    border: "1.5px dashed rgba(226, 218, 208, 0.9)",
                                    bgcolor: "#FFFFFF",
                                }}
                            >
                                <ShieldOutlined sx={{ fontSize: 44, color: "#9E928A", mb: 1.5 }} />
                                <Typography variant="h6" fontWeight={700} sx={{ color: "#2C231E", mb: 0.8, fontFamily: "serif" }}>
                                    No Terms & Conditions Content Added
                                </Typography>
                                <Typography variant="body2" sx={{ color: "#786C64", maxWidth: 440, mx: "auto" }}>
                                    This store has not published any terms or conditions yet.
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
                                            borderRadius: "20px",
                                            bgcolor: "#FFFFFF",
                                            border: "1px solid rgba(226, 218, 208, 0.7)",
                                            transition: "border-color 0.2s ease",
                                            "&:hover": {
                                                borderColor: primaryColor,
                                            },
                                        }}
                                    >
                                        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5, mb: 1.5 }}>
                                            <Box
                                                sx={{
                                                    width: 28,
                                                    height: 28,
                                                    borderRadius: "50%",
                                                    bgcolor: "rgba(196, 132, 100, 0.15)",
                                                    color: primaryColor,
                                                    display: "flex",
                                                    alignItems: "center",
                                                    justifyContent: "center",
                                                    fontWeight: 600,
                                                    fontSize: "0.8rem",
                                                    flexShrink: 0,
                                                }}
                                            >
                                                {topicIdx + 1}
                                            </Box>
                                            <Typography
                                                variant="h6"
                                                fontWeight={600}
                                                sx={{
                                                    fontSize: { xs: "1.05rem", md: "1.15rem" },
                                                    fontFamily: "serif",
                                                    color: "#2C231E",
                                                }}
                                            >
                                                {topic.title}
                                            </Typography>
                                        </Box>

                                        {topic.description && (
                                            <Typography
                                                sx={{
                                                    color: "#5C5048",
                                                    fontSize: { xs: "0.92rem", md: "0.96rem" },
                                                    lineHeight: 1.8,
                                                    whiteSpace: "pre-line",
                                                    mb: topic.subtopics?.length ? 1.5 : 0,
                                                }}
                                            >
                                                {topic.description}
                                            </Typography>
                                        )}

                                        {topic.subtopics && topic.subtopics.length > 0 && (
                                            <Box sx={{ display: "flex", flexDirection: "column", gap: 1.5, mt: topic.description ? 1.5 : 0.5 }}>
                                                <Divider sx={{ my: 0.5, borderColor: "rgba(226, 218, 208, 0.4)" }} />
                                                {topic.subtopics.map((sub) => (
                                                    <Box
                                                        key={sub.id}
                                                        id={`sub-${sub.id}`}
                                                        sx={{
                                                            pl: 2,
                                                            borderLeft: `2.5px solid ${primaryColor}`,
                                                        }}
                                                    >
                                                        <Typography
                                                            variant="subtitle2"
                                                            fontWeight={600}
                                                            sx={{ color: "#2C231E", fontSize: "0.92rem", mb: 0.4 }}
                                                        >
                                                            {sub.title}
                                                        </Typography>
                                                        {sub.description && (
                                                            <Typography
                                                                sx={{
                                                                    color: "#786C64",
                                                                    fontSize: { xs: "0.88rem", md: "0.92rem" },
                                                                    lineHeight: 1.75,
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

TermsMinimalist.propTypes = {
    isPageLoading: PropTypes.bool.isRequired,
    pageContent: PropTypes.object,
    themeConfig: PropTypes.object,
};

export default TermsMinimalist;

