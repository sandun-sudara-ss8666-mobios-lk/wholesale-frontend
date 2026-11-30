import { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from '@/lib/router';
import { Box, Typography } from '@mui/material';
import VendorService from "../../service/vendor/VendorService.js";
import Profile from "../../../public/Logo.png";

function BranchNetworks() {
    const location = useLocation();
    const { vendorId } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const branchNetworkContent = location?.state?.branchNetwork || "No Branch information available.";
    const [vendorDetails, setVendorDetails] = useState({});

    const fetchVendorDetails = async () => {
        try {
            console.log("Fetching vendor details for vendorId:", vendorId);
            setLoading(true);
            const response = await VendorService.getVendorById(vendorId);
            console.log("Raw API Response:", response); // Log the response before processing

            if (!response?.data) {
                throw new Error("Failed to fetch vendor details");
            }

            const mappedDetails = {
                id: response?.data?.shop?.id || 0, // Vendor ID
                sellerProfile: response?.data?.shop?.image || Profile,
                shopName: response?.data?.shop?.name || "Unknown Shop",
                banners: response?.data?.shop?.banners || [],
                productsCount: response?.data?.product_count || 0,
                rating: response.data.average_rating || 0,
                reviewsCount: response.data.reviewCount || 0,
                description: response.data.shop.description || "",
                orderCount: response?.data?.order_count || 0,
                aboutus: response?.data?.shop?.about_us || "aboutUs is not available",
                contactus: response?.data?.shop?.contact_us || "contactUs is not available",
                shopNumber: response?.data?.shop?.contact || 0,
                shopAddress1: response.data.shop.address_line1 || "",
                shopAddress2: response.data.shop.address_line2 || "",
                city: response.data.shop.city || "",
                district: response.data.shop.district || "",
                zip_code: response.data.shop.zip_code || "",
                branchNetwork: response?.data?.shop?.branch_network || "Branch Network is not available",
                status: response.data.status || "Unknown",
            };

            console.log("Mapped Vendor ID:", mappedDetails.id); // Log Vendor ID
            setVendorDetails(mappedDetails);
        } catch (err) {
            console.error("Error fetching vendor details:", err);
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        console.log("Fetching vendor details for:", vendorId);
        if (vendorId) {
            fetchVendorDetails();
        }
    }, [vendorId]);

    // Determine which branch network to display
    const branchNetworkToDisplay = vendorDetails.branchNetwork || branchNetworkContent;

    return (
        <Box sx={{ p: 4 }}>
            <Typography
                variant="body1"
                sx={{ mt: 2 }}
                dangerouslySetInnerHTML={{ __html: branchNetworkToDisplay }}
                style={{ fontFamily: "Roboto, Arial, sans-serif", fontSize: "auto" }}
            />
            {loading && <Typography variant="body2">Loading...</Typography>}
            {error && <Typography variant="body2" color="error">{error}</Typography>}
        </Box>
    );
}

export default BranchNetworks;
