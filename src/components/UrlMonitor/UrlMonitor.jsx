import { getShopErrorPath } from "../../utils/shopAccessError.js";
import { useEffect } from 'react';
import { useLocation, useParams, useNavigate } from '@/lib/router';
import { useDispatch } from 'react-redux';
import { setShopSlug } from '../../features/shopSlice.js';
import { validateVendorSlug, getVendorIdByShopSlug, setCurrentVendorId } from '../../utils/shopUtils.js';

/**
 * Component to monitor URL changes and update Redux store with shop slug and vendor ID
 * This component should be placed at the root level of the app
 */
const UrlMonitor = () => {
    const location = useLocation();
    const params = useParams();
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const shopSlug = params?.shopSlug;

    useEffect(() => {
        if (shopSlug) {
            dispatch(setShopSlug(shopSlug));
            
            // Fetch and set the vendor ID for the new shop slug
            const fetchVendorData = async () => {
                try {

                    // Validate the vendor slug first
                    const isValid = await validateVendorSlug(shopSlug, navigate);
                    if (!isValid) {
                        console.log('Invalid vendor slug detected in URL monitor');
                        return;
                    }
                    
                    // Fetch vendor ID
                    const IdResponse = await getVendorIdByShopSlug(shopSlug, navigate);
                    if (!IdResponse?.data?.id) {
                        throw new Error('Failed to fetch vendor id');
                    }
                    const vendorId = IdResponse.data.id;
                    // Update Redux store with the new vendor ID using utility function
                    setCurrentVendorId(vendorId);

                } catch (error) {
                    console.error('UrlMonitor: Error fetching vendor data:', error);
                    
                    navigate(getShopErrorPath(error), { replace: true });
                }
            };
            
            fetchVendorData();
        }
    }, [location.pathname, shopSlug, dispatch, navigate]);

    // This component doesn't render anything
    return null;
};

export default UrlMonitor;
