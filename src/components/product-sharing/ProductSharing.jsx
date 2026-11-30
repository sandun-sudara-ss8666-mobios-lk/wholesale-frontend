import { Box, Button, IconButton, Modal, Typography } from "@mui/material";
import {
    ContentCopy,
    Facebook,
    Instagram,
    Language,
    Link as LinkIcon,
    Message,
    Share,
    WhatsApp,
} from "@mui/icons-material";
import XIcon from "@mui/icons-material/X";
import { useLocation } from "@/lib/router";
import { useState } from "react";
import { useThemeConfig } from "../../context/themeHooks.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";

const SOCIAL_PLATFORMS = [
    { key: "facebook", label: "Facebook", Icon: Facebook, color: "#1877F2" },
    { key: "instagram", label: "Instagram", Icon: Instagram, color: "#E4405F" },
    { key: "twitter", label: "X", Icon: XIcon, color: "#111111" },
    { key: "whatsapp", label: "WhatsApp", Icon: WhatsApp, color: "#16C784" },
];

const SOCIAL_FIELD_PATTERN = /facebook|instagram|youtube|twitter|linkedin|social.*link|social.*media/i;
const SOCIAL_CONTAINER_KEYS = [
    "social",
    "socials",
    "social_links",
    "socialLinks",
    "social_media",
    "socialMedia",
    "social_media_links",
    "socialMediaLinks",
];

const getPlatform = (label) => {
    const normalizedLabel = String(label).toLowerCase();
    return SOCIAL_PLATFORMS.find((platform) => normalizedLabel.includes(platform.key)) || {
        label,
        Icon: Language,
        color: "inherit",
    };
};

const getSocialLinks = (sources) => {
    const links = [];
    const seen = new Set();

    const collectLinks = (source, parentLabel = "") => {
        if (!source) return;

        if (Array.isArray(source)) {
            source.forEach((item) => collectLinks(item, parentLabel));
            return;
        }

        if (typeof source !== "object") return;

        const sourceLabel = source.label || source.name || source.platform || source.type;
        const sourcePath = sourceLabel ? `${parentLabel} ${sourceLabel}`.trim() : parentLabel;

        Object.entries(source).forEach(([key, value]) => {
            const fieldLabel = `${sourcePath} ${key}`.trim();
            const url = typeof value === "string" ? value : value?.url || value?.href || value?.link;

            if (url && SOCIAL_FIELD_PATTERN.test(fieldLabel) && !seen.has(url)) {
                const platform = getPlatform(fieldLabel);
                links.push({ label: platform.label === fieldLabel ? key : platform.label, url });
                seen.add(url);
                return;
            }

            if (typeof value === "object" && value !== null) {
                collectLinks(value, fieldLabel);
            }
        });
    };

    sources.forEach((source) => {
        collectLinks(source);
    });

    return links;
};

/*
 * Supports API responses that use either platform-specific fields or a nested
 * social-links collection without requiring one fixed backend response shape.
 */
const getSocialSources = (shop, vendor) => [
    shop,
    vendor,
    ...SOCIAL_CONTAINER_KEYS.flatMap((key) => [shop?.[key], vendor?.[key]]),
];

const ProductSharing = ({ productName, productPrice, priceCurrency, productImage, shopName, shop, vendor }) => {
  const formatPrice = useFormatPrice(priceCurrency);
    const location = useLocation();
    const { themeConfig } = useThemeConfig();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    const socialLinks = getSocialLinks(getSocialSources(shop, vendor));

    const getProductUrl = () => {
        if (typeof window === "undefined") return "";
        return `${window.location.origin}${location.pathname}`;
    };

    const getShareMessage = (url) => {
        const details = [
            `Check out "${productName}"${shopName ? ` from ${shopName}` : ""}.`,
            productPrice !== undefined && productPrice !== null
                ? `Current price: ${formatPrice(productPrice)}`
                : "",
            `View the product: ${url}`,
        ].filter(Boolean);

        return details.join("\n");
    };

    const getShareUrl = (platform, url, message) => {
        const encodedUrl = encodeURIComponent(url);
        const encodedMessage = encodeURIComponent(message);

        const shareUrls = {
            whatsapp: `https://wa.me/?text=${encodedMessage}`,
            facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodedUrl}`,
            twitter: `https://twitter.com/intent/tweet?text=${encodedMessage}`,
            instagram: "https://www.instagram.com/",
            sms: `sms:?body=${encodedMessage}`,
        };

        return shareUrls[platform];
    };

    const openSharePlatform = async (platform) => {
        const url = getProductUrl();
        if (!url) return;
        const message = getShareMessage(url);

        if (platform === "native" && navigator.share) {
            await navigator.share({ title: productName, text: message, url });
            return;
        }

        const shareUrl = getShareUrl(platform, url, message);
        if (shareUrl) window.open(shareUrl, "_blank", "noopener,noreferrer");
    };

    const handleCopyLink = async () => {
        const url = getProductUrl();
        if (!url) return;

        try {
            await navigator.clipboard.writeText(url);
        } catch {
            const textArea = document.createElement("textarea");
            textArea.value = url;
            document.body.appendChild(textArea);
            textArea.select();
            document.execCommand("copy");
            textArea.remove();
        }

        setIsCopied(true);
        window.setTimeout(() => setIsCopied(false), 1800);
    };

    const shareOptions = [
        { key: "whatsapp", label: "WhatsApp", Icon: WhatsApp, color: "#16C784" },
        { key: "facebook", label: "Facebook", Icon: Facebook, color: "#1877F2" },
        { key: "twitter", label: "X / Twitter", Icon: XIcon, color: "#111827" },
        { key: "instagram", label: "Instagram", Icon: Instagram, color: "#E4405F" },
        { key: "sms", label: "SMS", Icon: Message, color: "#607D8B" },
    ];

    const productUrl = getProductUrl();

    return (
        <Box
            sx={{
                display: "flex",
                alignItems: { xs: "flex-start", sm: "center" },
                justifyContent: "space-between",
                flexDirection: { xs: "column", sm: "row" },
                gap: 1.5,
                mb: 2,
                mt: -1,
            }}
        >
            <Button
                variant="outlined"
                size="small"
                startIcon={<Share fontSize="small" />}
                onClick={() => setIsModalOpen(true)}
                aria-label={`Share ${productName}`}
                sx={{ textTransform: "none" }}
            >
                Share product
            </Button>
            <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)} aria-labelledby="share-product-title">
                <Box
                    sx={{
                        position: "absolute",
                        top: "50%",
                        left: "50%",
                        transform: "translate(-50%, -50%)",
                        width: { xs: "calc(100% - 32px)", sm: 650 },
                        maxHeight: "calc(100vh - 32px)",
                        overflowY: "auto",
                        bgcolor: themeConfig.colors.background.paper,
                        borderRadius: "20px",
                        outline: "none",
                        boxShadow: "0 20px 60px rgba(15, 23, 42, 0.28)",
                        p: { xs: 2.5, sm: 3 },
                    }}
                >
                    <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 2.5 }}>
                        <Typography id="share-product-title" sx={{ fontSize: { xs: 21, sm: 24 }, fontWeight: 700 }}>
                            Share this product
                        </Typography>
                        <IconButton onClick={() => setIsModalOpen(false)} aria-label="Close share dialog">
                            <Typography component="span" sx={{ fontSize: 26, lineHeight: 1, color: "#64748B" }}>
                                x
                            </Typography>
                        </IconButton>
                    </Box>

                    <Box
                        sx={{
                            display: "flex",
                            alignItems: "center",
                            gap: 1.5,
                            border: "1px solid #E2E8F0",
                            borderRadius: "14px",
                            p: 1.25,
                            mb: 2.75,
                        }}
                    >
                        <Box
                            component="img"
                            src={productImage}
                            alt=""
                            sx={{ width: 64, height: 64, objectFit: "contain", borderRadius: 1, bgcolor: "#F8FAFC" }}
                        />
                        <Box sx={{ minWidth: 0 }}>
                            <Typography sx={{ fontWeight: 700, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {productName}
                            </Typography>
                            <Typography color="text.secondary" sx={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                                {shopName || "Shop"}
                            </Typography>
                        </Box>
                    </Box>

                    <Typography sx={{ color: "#94A3B8", fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", mb: 1.5 }}>
                        SHARE VIA
                    </Typography>
                    <Box sx={{ display: "flex", justifyContent: "space-between", gap: 1, mb: 2.5, overflowX: "auto", pb: 0.5 }}>
                        {shareOptions.map(({ key, label, Icon, color }) => (
                            <Box
                                key={key}
                                component="button"
                                type="button"
                                onClick={() => openSharePlatform(key)}
                                sx={{ minWidth: 78, border: 0, bgcolor: "transparent", cursor: "pointer", color: "#64748B", p: 0 }}
                            >
                                <Box sx={{ width: 58, height: 58, borderRadius: "50%", bgcolor: `${color}18`, color, display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 0.75 }}>
                                    <Icon sx={{ fontSize: 29 }} />
                                </Box>
                                <Typography sx={{ fontSize: 13, whiteSpace: "nowrap" }}>{label}</Typography>
                            </Box>
                        ))}
                        <Box component="button" type="button" onClick={handleCopyLink} sx={{ minWidth: 78, border: 0, bgcolor: "transparent", cursor: "pointer", color: "#64748B", p: 0 }}>
                            <Box sx={{ width: 58, height: 58, borderRadius: "50%", bgcolor: "#F8FAFC", color: "#64748B", display: "flex", alignItems: "center", justifyContent: "center", mx: "auto", mb: 0.75 }}>
                                <ContentCopy sx={{ fontSize: 27 }} />
                            </Box>
                            <Typography sx={{ fontSize: 13, whiteSpace: "nowrap" }}>{isCopied ? "Copied" : "Copy link"}</Typography>
                        </Box>
                    </Box>

                    {socialLinks.length > 0 && (
                        <Box sx={{ borderTop: "1px solid #E2E8F0", pt: 2, mb: 2 }}>
                            <Typography sx={{ color: "#94A3B8", fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", mb: 1 }}>
                                SHOP SOCIAL PAGES
                            </Typography>
                            <Box sx={{ display: "flex", gap: 1, flexWrap: "wrap" }}>
                                {socialLinks.map(({ label, url }) => {
                                    const { Icon, color } = getPlatform(label);
                                    return <Button key={`${label}-${url}`} component="a" href={url} target="_blank" rel="noopener noreferrer" size="small" startIcon={<Icon />} sx={{ color, textTransform: "none" }}>{label}</Button>;
                                })}
                            </Box>
                        </Box>
                    )}

                    <Typography sx={{ color: "#94A3B8", fontSize: 13, fontWeight: 700, letterSpacing: "0.04em", mb: 1 }}>
                        PRODUCT LINK
                    </Typography>
                    <Box sx={{ display: "flex", alignItems: "center", gap: 1, border: "1px solid #D8E0E8", borderRadius: "28px", p: 0.75, pl: 1.5 }}>
                        <LinkIcon sx={{ color: "#94A3B8", fontSize: 20 }} />
                        <Typography sx={{ color: "#64748B", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", flex: 1, fontSize: 14 }}>
                            {productUrl}
                        </Typography>
                        <Button onClick={handleCopyLink} variant="contained" startIcon={<ContentCopy />} sx={{ borderRadius: "24px", bgcolor: "#1F2937", whiteSpace: "nowrap", textTransform: "none", fontWeight: 700, "&:hover": { bgcolor: "#111827" } }}>
                            {isCopied ? "Copied" : "Copy link"}
                        </Button>
                    </Box>
                </Box>
            </Modal>
        </Box>
    );
};

export default ProductSharing;
