// Home.jsx
import {useEffect, useState} from "react";
import {Box, Grid, Skeleton, Typography} from "@mui/material";
import Logo from "../../../../../public/Logo.png";
import {useLocation, useNavigate} from "@/lib/router";
import {useDispatch} from "react-redux";
import Swal from "sweetalert2";
import {HomeTemplateProps} from "../home.type.js";
import ProductContainer from "../../../../components/container/ProductContainer/index.jsx";
import PromotionContainer from "../../../../components/container/PromotionContainer/index.jsx";
import {useCurrentShopSlug, useCurrentVendorId} from "../../../../utils/shopUtils.js";
import store from "@/store/store.js";
import FeatureContainer from "../../../../components/container/FeatureContainer/index.jsx";
import OrderService from "../../../../service/createOrder/OrderService.js";
import {clearBuyNowData} from "../../../../features/buyNowSlice.js";
import Hero from "../../../../components/hero/index.jsx";
import CategorySection from "../../../../components/categories/CategorySection.jsx";
import VideoContainer from "../../../../components/container/VideoContainer/index.jsx";
import {getProductSectionConfig, isCategorySection, isPromotionSection, isVideoSection} from "../homeSectionUtils.js";

function HomeDefault({
                         bannerProps,
                         sectionsProps,
                         deliveryFeaturesProps,
                         loading: layoutLoading,
                         getPageLimit,
                     }) {

    const [isLoading, setIsLoading] = useState(true);
    const [fadeOut, setFadeOut] = useState(false);
    const navigate = useNavigate();
    const dispatch = useDispatch();
    const location = useLocation();

    const shopSlug = useCurrentShopSlug(); // Get shop slug from Redux
    const reduxVendorId = useCurrentVendorId(); // Get vendor ID from Redux

    const [vendorId, setVendorId] = useState(reduxVendorId);
    const [error, setError] = useState(null);
    const featurePosition = deliveryFeaturesProps?.props?.position || deliveryFeaturesProps?.settings?.position || "below_banner";

    useEffect(() => {
        if (reduxVendorId) {
            setVendorId(reduxVendorId);
        }
    }, [shopSlug, reduxVendorId]);


    let token = store.getState()?.user?.user?.access_token;
    const Toast = Swal.mixin({
        toast: true,
        position: "top-end",
        showConfirmButton: false,
        timer: 3000,
        timerProgressBar: true,
        didOpen: (toast) => {
            toast.onmouseenter = Swal.stopTimer;
            toast.onmouseleave = Swal.resumeTimer;
        },
    });


    // Payment status logic
    useEffect(() => {
        const id = localStorage.getItem("paymentID");
        const confirmationData = JSON.parse(localStorage.getItem("confirmationData"));
        if (id) {
            const getPaymentDetails = async () => {
                try {
                    const response = await OrderService.paymentDetails({id});
                    if (response.data.payment_status === "SUCCESS") {
                        navigate(`/confirmation`, {state: confirmationData, replace: true});
                        Toast.fire({
                            icon: "success",
                            title: "Card Payment Successful!",
                        });
                    } else {
                        navigate(`/`);
                        Toast.fire({
                            icon: "error",
                            title: "Card Payment Failed",
                        });
                    }
                    localStorage.removeItem("confirmationData");
                    localStorage.removeItem("paymentID");
                    dispatch(clearBuyNowData());
                } catch (error) {
                    console.error("Failed to fetch payment details", error);
                }
            };
            getPaymentDetails();
        }
    }, []);


    useEffect(() => {
        // Use layout loading state or set local loading to false
        if (layoutLoading !== undefined) {
            setIsLoading(layoutLoading);
        } else {
            setIsLoading(false);
        }
    }, [layoutLoading]);
    useEffect(() => {
        sessionStorage.removeItem("vendorDetails");
        window.name = "";
    }, []);

    return (
        <>
            <style>
                {`
          @keyframes blinking {
            0% { opacity: 1; }
            50% { opacity: 0.5; }
            100% { opacity: 1; }
          }
          @keyframes fadeOut {
            0% { opacity: 1; }
            100% { opacity: 0; }
          }
          .fade-out {
            animation: fadeOut 0.5s forwards;
          }
        `}
            </style>

            <Hero content={bannerProps}/>

            {featurePosition !== "above_footer" && (
                <FeatureContainer
                    title={"Delivery Features"}
                    features={deliveryFeaturesProps?.props?.features}
                />
            )}

            <Grid container sx={{mt: 0.5}} spacing={2}>
                <Grid item xs={12}>
                    {/* Dynamic sections from API if available, otherwise use default */}
                    {sectionsProps?.sections && sectionsProps?.sections.length != 0 ? (
                        <>
                            {sectionsProps.sections.map((section, index) => {
                                if (isPromotionSection(section)) {
                                    return <PromotionContainer
                                        key={`${section.type}-${index}`}
                                        title={section.title}
                                        content={section}
                                    />;
                                }

                                if (isCategorySection(section)) {
                                    return <CategorySection
                                        key={`${section.type}-${index}`}
                                        title={section.title}
                                        limit={getPageLimit() || 12}
                                    />;
                                }

                                if (isVideoSection(section)) {
                                    return <VideoContainer
                                        key={`${section.type}-${index}`}
                                        title={section.title || "Videos"}
                                        content={section}
                                        limit={getPageLimit() || 4}
                                        viewAllLink={`/view-all/${(section.title || "VIDEOS").toUpperCase().replace(/\s+/g, '_')}`}
                                    />;
                                }

                                const productConfig = getProductSectionConfig(section);
                                return <ProductContainer
                                    key={`${section.type}-${index}`}
                                    title={section.title}
                                    type={productConfig.type}
                                    requestParams={productConfig.requestParams}
                                    viewAllLink={`/view-all/${section.title.toUpperCase().replace(/\s+/g, '_')}`}
                                    paginat={true}
                                    limit={getPageLimit()}
                                />;
                            })}
                        </>
                    ) : <ProductContainer
                        title={"New Arrivals"}
                        type={"NEW_ARRIVALS"}
                        viewAllLink={`/view-all/${"New Arrivals".toUpperCase().replace(/\s+/g, '_')}`}
                        paginat={true}
                        limit={getPageLimit()}
                    />}
                </Grid>
            </Grid>

            {featurePosition === "above_footer" && (
                <FeatureContainer
                    title={"Delivery Features"}
                    features={deliveryFeaturesProps?.props?.features}
                />
            )}

        </>
    );
}

HomeDefault.propTypes = HomeTemplateProps

export default HomeDefault;
