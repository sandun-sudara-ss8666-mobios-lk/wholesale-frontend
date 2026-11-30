import PropTypes from "prop-types";

export const cartSummaryType = PropTypes.shape({
    subtotal: PropTypes.number,
    tax: PropTypes.number,
    shippingCost: PropTypes.number,
    discount: PropTypes.number,
    total: PropTypes.number,
});

export const pageContentType = PropTypes.shape({
    pageTitle: PropTypes.string,
    orderSummaryTitle: PropTypes.string,
    subTotalText: PropTypes.string,
    discountText: PropTypes.string,
    totalText: PropTypes.string,
    payButtonText: PropTypes.string,
    isShowProductImage: PropTypes.bool,
    isShowDiscount: PropTypes.bool,
    isShowDeleteButtonEachRow: PropTypes.bool,
});

export const ViewCartTemplateProps = {
    pageLoading: PropTypes.bool,
    pageContent: pageContentType,
    cartProducts: PropTypes.array,
    selectedProducts: PropTypes.array,
    selectedItems: PropTypes.object,
    isAllSelected: PropTypes.bool,
    deliveryType: PropTypes.string,
    summary: cartSummaryType,
    token: PropTypes.string,
    themeConfig: PropTypes.object,
    isModalOpen: PropTypes.bool,
    onSelectAll: PropTypes.func,
    onDeliveryTypeChange: PropTypes.func,
    onCheckout: PropTypes.func,
    onModalClose: PropTypes.func,
    renderCartRows: PropTypes.func,
    renderRecommendedProducts: PropTypes.func,
    renderDefaultContent: PropTypes.func,
};
