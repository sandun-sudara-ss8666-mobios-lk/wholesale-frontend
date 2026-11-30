/* eslint-disable react/prop-types */
import {lazy, useEffect, useMemo, useState} from "react";
import {useDispatch, useSelector} from "react-redux";
import getTemplateName from "../../../utils/getTemplateName.js";
import {useCurrentShopThemeId} from "../../../utils/shopUtils.js";
import {useThemeConfig} from "../../../context/themeHooks.js";
import {CITY} from "../../../utils/constants.js";
import OrderService from "../../../service/createOrder/OrderService.js";
import {setShippingData} from "../../../features/confirmAddress.js";

const components = {
    default: lazy(() => import("./template/ConfirmAddress.default.jsx")),
    black: lazy(() => import("./template/ConfirmAddress.black.jsx")),
};

const emptyAddress = {
    f_name: "",
    phone_number: "",
    address: "",
    email: "",
    city: "",
    zip_code: "",
};

const useBlackConfirmAddressController = (enabled, onClose) => {
    const {themeConfig} = useThemeConfig();
    const {user: userAllDetails} = useSelector((state) => state.user);
    const dispatch = useDispatch();
    const cities = CITY.map((city) => city.name_en);
    const [address, setAddress] = useState(null);
    const [sameAsShipping, setSameAsShipping] = useState(false);
    const [deliveryLabel] = useState("");
    const [shippingFormData, setShippingFormData] = useState(emptyAddress);
    const [billingFormData, setBillingFormData] = useState(emptyAddress);

    const fetchDefaultAddress = async (userId) => {
        if (!enabled || !userId) return;
        try {
            const result = await OrderService.getDefaultAddress({user_id: userId});
            setAddress(result.data);
        } catch (err) {
            console.error("default address fetching failed : ", err);
        }
    };

    useEffect(() => {
        fetchDefaultAddress(userAllDetails?.id);
    }, [enabled, userAllDetails?.id]);

    useEffect(() => {
        if (!enabled || !address) return;
        setShippingFormData({
            f_name: address.shipping?.contact_name || "",
            phone_number: address.shipping?.contact_phone || "",
            address: address.shipping?.address || "",
            address_type: deliveryLabel || "",
            email: address.shipping?.email || userAllDetails?.email || "",
            city: address.shipping?.city || "",
            zip_code: address.shipping?.zip_code || "",
        });
        setBillingFormData({
            f_name: address.billing?.contact_name || "",
            phone_number: address.billing?.contact_phone || "",
            address: address.billing?.address || "",
            address_type: deliveryLabel || "",
            email: address.billing?.email || userAllDetails?.email || "",
            city: address.billing?.city || "",
            zip_code: address.billing?.zip_code || "",
        });
    }, [enabled, address, deliveryLabel, userAllDetails?.email]);

    const handleShippingInputChange = (field) => (event) => {
        const value = event.target.value;
        setShippingFormData((prev) => ({...prev, [field]: value}));
        if (sameAsShipping) setBillingFormData((prev) => ({...prev, [field]: value}));
    };

    const handleBillingInputChange = (field) => (event) => {
        const value = event.target.value;
        setBillingFormData((prev) => ({...prev, [field]: value}));
    };

    const handleShippingAutocompleteChange = (field) => (event, value) => {
        setShippingFormData((prev) => ({...prev, [field]: value}));
        if (sameAsShipping) setBillingFormData((prev) => ({...prev, [field]: value}));
    };

    const handleBillingAutocompleteChange = (field) => (event, value) => {
        setBillingFormData((prev) => ({...prev, [field]: value}));
    };

    const handleSameAsShippingChange = (event) => {
        const checked = event.target.checked;
        setSameAsShipping(checked);
        setBillingFormData(checked ? shippingFormData : emptyAddress);
    };

    const handleUpdate = async () => {
        dispatch(setShippingData({shipping: shippingFormData, billing: billingFormData}));
        onClose?.();
    };

    return useMemo(() => ({
        themeConfig,
        cities,
        address,
        sameAsShipping,
        shippingFormData,
        billingFormData,
        handleShippingInputChange,
        handleBillingInputChange,
        handleShippingAutocompleteChange,
        handleBillingAutocompleteChange,
        handleSameAsShippingChange,
        handleUpdate,
    }), [themeConfig, cities, address, sameAsShipping, shippingFormData, billingFormData]);
};

const ConfirmAddress = (props) => {
    const templateId = useCurrentShopThemeId();
    const templateName = getTemplateName(templateId);
    const SelectedComponent = components[templateName] || components.default;
    const blackControllerProps = useBlackConfirmAddressController(templateName === "black", props.onClose);

    return SelectedComponent ? <SelectedComponent {...props} {...blackControllerProps}/> : null;
};

export default ConfirmAddress;
