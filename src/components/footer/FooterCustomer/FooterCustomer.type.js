import PropTypes from "prop-types";

export const normalizedFooterLinkType = PropTypes.shape({
    label: PropTypes.string,
    to: PropTypes.string,
    isExternal: PropTypes.bool,
    icon: PropTypes.node,
});

export const footerColumnType = PropTypes.shape({
    title: PropTypes.string.isRequired,
    links: PropTypes.arrayOf(normalizedFooterLinkType),
});

export const footerStylesType = PropTypes.shape({
    bg: PropTypes.string,
    text: PropTypes.string,
    linkHover: PropTypes.string,
    accent: PropTypes.string,
    bottomBg: PropTypes.string,
});

export const logoPropsType = PropTypes.shape({
    src: PropTypes.string,
    alt: PropTypes.string,
    hasCustomLogo: PropTypes.bool,
});

export const policyLinkType = PropTypes.shape({
    label: PropTypes.string,
    to: PropTypes.string,
});

export const socialLinkType = PropTypes.shape({
    label: PropTypes.string,
    href: PropTypes.string,
    icon: PropTypes.elementType,
    hoverColor: PropTypes.string,
});

export const FooterCustomerTemplateProps = {
    logo: PropTypes.string,
    logoProps: logoPropsType,
    columns: PropTypes.arrayOf(footerColumnType),
    aboutText: PropTypes.string,
    copyright: PropTypes.string,
    footerStyles: footerStylesType,
    policyLinks: PropTypes.arrayOf(policyLinkType),
    socialLinks: PropTypes.arrayOf(socialLinkType),
    themeConfig: PropTypes.object,
};
