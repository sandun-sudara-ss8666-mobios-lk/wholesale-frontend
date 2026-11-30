import PropTypes from "prop-types";

export const addressFormType = PropTypes.shape({
    f_name: PropTypes.string,
    phone_number: PropTypes.string,
    address: PropTypes.string,
    address_type: PropTypes.string,
    email: PropTypes.string,
    city: PropTypes.string,
    zip_code: PropTypes.string,
});

export const ConfirmAddressTemplateProps = {
    config: PropTypes.object,
    open: PropTypes.bool,
    onClose: PropTypes.func,
    onConfigUpdated: PropTypes.func,
    themeConfig: PropTypes.object,
    cities: PropTypes.arrayOf(PropTypes.string),
    paymentMethod: PropTypes.string,
    setPaymentMethod: PropTypes.func,
    address: PropTypes.object,
    sameAsShipping: PropTypes.bool,
    shippingFormData: addressFormType,
    billingFormData: addressFormType,
    errors: PropTypes.object,
    handleSubmit: PropTypes.func,
    handleShippingInputChange: PropTypes.func,
    handleBillingInputChange: PropTypes.func,
    handleShippingAutocompleteChange: PropTypes.func,
    handleBillingAutocompleteChange: PropTypes.func,
    handleSameAsShippingChange: PropTypes.func,
    handleUpdate: PropTypes.func,
    renderDefaultContent: PropTypes.func,
    renderBlackContent: PropTypes.func,
};
