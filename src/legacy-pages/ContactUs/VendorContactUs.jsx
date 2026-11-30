import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from '@/lib/router';
import { Box, Typography } from '@mui/material';
import VendorService from "../../service/vendor/VendorService.js";
import Profile from "../../../public/Logo.png";

function VendorContactUs() {
    const location = useLocation();
    const { vendorId } = useParams();
    const [vendorDetails, setVendorDetails] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetchVendorDetails = async () => {
        try {
            console.log("Fetching vendor details for vendorId:", vendorId);
            setLoading(true);
            const response = await VendorService.getVendorById(vendorId);
            console.log("Raw API Response:", response);

            if (!response?.data) {
                throw new Error("Failed to fetch vendor details");
            }

            const mappedDetails = {
                id: response?.data?.shop?.id || 0,
                sellerProfile: response?.data?.shop?.image || Profile,
                shopName: response?.data?.shop?.name || "Unknown Shop",
                contactus: response?.data?.shop?.contact_us || "Contact Us information is not available"
            };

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

    // Get contactUs content dynamically
    const contactUsContent = vendorDetails.contactus || location.state?.contactUs || "No Contact Us information available.";

    return (
        <Box sx={{ p: 4 }}>
            {loading && <Typography variant="body2">Loading...</Typography>}
            {error && <Typography variant="body2" color="error">{error}</Typography>}
            <Typography variant="body1" sx={{ mt: 2 }} dangerouslySetInnerHTML={{ __html: contactUsContent }} />
        </Box>
    );
}

export default VendorContactUs;