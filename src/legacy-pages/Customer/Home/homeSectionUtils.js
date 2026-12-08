const normalize = (value) => String(value || "").trim().toLowerCase();

export const isCategorySection = (section) => normalize(section?.type) === "categorylist";

export const isPromotionSection = (section) => {
    const type = normalize(section?.type);
    return type === "promotion" || type === "promotionlist";
};

export const isVideoSection = (section) => {
    const type = normalize(section?.type);
    return type === "video" || type === "videolist";
};

export const getYouTubeVideoId = (url) => {
    if (!url || typeof url !== "string") return "";
    let videoId = "";
    if (url.includes("youtube.com/watch?v=")) {
        videoId = url.split("v=")[1]?.split("&")[0];
    } else if (url.includes("youtu.be/")) {
        videoId = url.split("youtu.be/")[1]?.split("?")[0];
    } else if (url.includes("youtube.com/embed/")) {
        videoId = url.split("embed/")[1]?.split("?")[0];
    } else if (url.includes("youtube.com/shorts/")) {
        videoId = url.split("shorts/")[1]?.split("?")[0];
    }
    return videoId || "";
};

export const getYouTubeEmbedUrl = (url) => {
    const id = getYouTubeVideoId(url);
    if (id) {
        return `https://www.youtube.com/embed/${id}?autoplay=1&rel=0`;
    }
    if (url && (url.startsWith("http://") || url.startsWith("https://") || url.startsWith("/"))) {
        return url;
    }
    return "";
};

export const getYouTubeThumbnail = (url) => {
    const id = getYouTubeVideoId(url);
    return id ? `https://img.youtube.com/vi/${id}/hqdefault.jpg` : "";
};

export const resolveVideoThumbnail = (video) => {
    if (!video) return "";
    // 1. Custom image if set
    const customImage = video.customImage || video.custom_image;
    if (customImage) {
        if (typeof customImage === "object") {
            if (customImage.preview) return customImage.preview;
            if (customImage.url) return customImage.url;
        } else if (typeof customImage === "string" && customImage.trim()) {
            if (customImage.startsWith("http://") || customImage.startsWith("https://") || customImage.startsWith("data:") || customImage.startsWith("/")) {
                return customImage;
            }
            const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "");
            return baseUrl ? `${baseUrl}/media/${customImage}?type=promotion` : customImage;
        }
    }

    // 2. Explicit thumbnail field
    if (video.thumbnail && typeof video.thumbnail === "string" && video.thumbnail.trim()) {
        if (video.thumbnail.startsWith("http://") || video.thumbnail.startsWith("https://") || video.thumbnail.startsWith("/")) {
            return video.thumbnail;
        }
        const baseUrl = process.env.NEXT_PUBLIC_BASE_URL?.replace(/\/$/, "");
        return baseUrl ? `${baseUrl}/media/${video.thumbnail}?type=promotion` : video.thumbnail;
    }

    // 3. Extracted from YouTube URL
    if (video.url) {
        const ytThumb = getYouTubeThumbnail(video.url);
        if (ytThumb) return ytThumb;
    }

    return "";
};


export const getProductSectionConfig = (section = {}) => {
    const props = section.props || {};
    const title = normalize(section.title);
    const explicitType = section.type;
    const requestParams = {
        ...(props.requestParams || props.filters || {}),
    };
    delete requestParams.vendor_id;
    delete requestParams.vendorId;
    delete requestParams.shop_id;

    let type = explicitType;

    if (!type || normalize(type) === "productlist") {
        if (title.includes("best")) {
            type = "BEST_SELLING";
            requestParams.sort_by = requestParams.sort_by || "BEST_SELLING";
        } else if (title.includes("top")) {
            type = "TOP_SELLING";
            requestParams.sort_by = requestParams.sort_by || "TOP_SELLING";
        } else {
            type = "NEW_ARRIVALS";
            requestParams.sort_by = requestParams.sort_by || "LATEST";
        }
    }

    return {
        type,
        requestParams,
    };
};
