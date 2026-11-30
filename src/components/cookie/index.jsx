import React, {lazy, useEffect, useState} from "react";
import {useLoading} from "../../context/LoadingContext.jsx";
import PropTypes from "prop-types";
import getTemplateName from "../../utils/getTemplateName.js";

const components = {
    default: lazy(() => import('./template/Cookie.default.jsx')),
    black: lazy(() => import('./template/Cookie.black.jsx')),
};

const Cookie = ({templateId = 1}) => {
    const SelectedComponent = components[getTemplateName(templateId)] || components.default;

    // Detect mobile screens
    const {isInitializing, isShopDetailsLoading} = useLoading();

    // Check if user has already accepted cookies
    const [showConsent, setShowConsent] = useState(() => {
        return localStorage.getItem("isCookieAccepted") !== "true";
    });

    useEffect(() => {
        // Hide the banner if user has already accepted cookies
        if (localStorage.getItem("isCookieAccepted") === "true") {
            setShowConsent(false);
        }
    }, []);

    const handleAccept = () => {
        document.cookie = "myCookieConsent=true; expires=Fri, 31 Dec 9999 23:59:59 GMT";
        localStorage.setItem("isCookieAccepted", "true"); // Store consent in localStorage
        setShowConsent(false);
    };

    if (!showConsent || isInitializing || isShopDetailsLoading) return null;


    return (
        SelectedComponent
            ? (
                <SelectedComponent
                    handleAccept={handleAccept}
                />
            )
            : null
    );
};

export default Cookie;

Cookie.propTypes = {
    templateId: PropTypes.number,
}
