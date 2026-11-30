import PropTypes from "prop-types";

export const contactType = PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    type: PropTypes.string,
    value: PropTypes.string,
});

export const pageContentType = PropTypes.shape({
    pageTitle: PropTypes.string,
    pageSubTitle: PropTypes.string,
    mainTitle: PropTypes.string,
    subTitle: PropTypes.string,
    firstNameLabel: PropTypes.string,
    lastNameLabel: PropTypes.string,
    emailLabel: PropTypes.string,
    contactLabel: PropTypes.string,
    messageLabel: PropTypes.string,
    buttonText: PropTypes.string,
    firstNamePlaceholder: PropTypes.string,
    lastNamePlaceholder: PropTypes.string,
    emailPlaceholder: PropTypes.string,
    contactPlaceholder: PropTypes.string,
    messagePlaceholder: PropTypes.string,
    contactCardTitle: PropTypes.string,
    image: PropTypes.string,
    contacts: PropTypes.arrayOf(contactType),
});

export const formDataType = PropTypes.shape({
    firstName: PropTypes.string,
    lastName: PropTypes.string,
    email: PropTypes.string,
    contact: PropTypes.string,
    message: PropTypes.string,
});

export const ContactUsTemplateProps = {
    isSending: PropTypes.bool,
    isPageLoading: PropTypes.bool,
    pageContent: pageContentType,
    formData: formDataType,
    themeConfig: PropTypes.object,
    onInputChange: PropTypes.func,
    onSendMessage: PropTypes.func,
};
