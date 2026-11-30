import React, { useEffect, useState } from 'react';
import { useLocation, useParams } from '@/lib/router';
import { Box, Typography } from '@mui/material';
import VendorService from "../../service/vendor/VendorService.js";
import Profile from "../../../public/Logo.png";

function VendorAboutUs() {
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
                aboutus: response?.data?.shop?.about_us || "About Us is not available",
                contactus: response?.data?.shop?.contact_us || "Contact Us is not available",
                branchNetwork: response?.data?.shop?.branch_network || "Branch network information is not available"
            };

            // Get vendor details from location.state OR fallback to empty object
            const vendorDetails = location.state?.vendorDetails || {};

            // Get content dynamically based on route
            const aboutUsContent = location.state?.aboutUs || vendorDetails.aboutus;
            const contactUsContent = location.state?.contactUs || vendorDetails.contactus;
            const branchNetworkContent = location.state?.branchNetwork || vendorDetails.branchNetwork;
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

    // Get dynamic content from state or fetched vendor details
    const aboutUsContent = vendorDetails.aboutus || location.state?.aboutUs;
    const contactUsContent = vendorDetails.contactus || location.state?.contactUs;
    const branchNetworkContent = vendorDetails.branchNetwork || location.state?.branchNetwork;

    // Determine which content to display
    const pageContent = aboutUsContent || contactUsContent || branchNetworkContent || "No details available.";

    return (
        <Box sx={{ p: 4 }}>
            {loading && <Typography variant="body2">Loading...</Typography>}
            {error && <Typography variant="body2" color="error">{error}</Typography>}
            <Box
                sx={{
                    '& .ql-align-justify': { textAlign: 'justify' },
                    '& .ql-align-center': { textAlign: 'center' },
                    '& .ql-align-right': { textAlign: 'right' },
                    '& .ql-align-left': { textAlign: 'left' },
                }}
                dangerouslySetInnerHTML={{ __html: pageContent }}
            />
        </Box>
    );
}

export default VendorAboutUs;
