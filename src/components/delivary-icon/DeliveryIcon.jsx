import {useThemeConfig} from "../../context/themeHooks";
import {LocalShipping, Payment, Security, Star, Support,} from "@mui/icons-material";

function DeliveryIcon({iconType, iconSrc, imageAlt, iconColor}) {

    const ICONS = [
        {value: "LocalShipping", Icon: LocalShipping},
        {value: "Security", Icon: Security},
        {value: "Support", Icon: Support},
        {value: "Payment", Icon: Payment},
        {value: "Star", Icon: Star},
        {value: "custom", Icon: null},
    ];

    // ✔ This returns the actual icon component OR null for custom
    const SelectedIcon = ICONS.find((icon) => icon.value === iconType)?.Icon || null;

    return (
        SelectedIcon ? (
            <SelectedIcon sx={{fontSize: 60, color: iconColor}}/>
        ) : (
            <img
                style={{width: "60px", height: "auto", objectFit: "cover"}}
                alt={imageAlt}
                src={iconSrc}
            />
        )

    );
}

export default DeliveryIcon;
