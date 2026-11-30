import React, { useEffect, useState, useCallback, useRef } from "react";
import { Box, Button, Grid, Typography } from "@mui/material";
import MyQuotationCard from "../../components/quotation/MyQuotationCard";
import QuotationService from "../../service/quotation/QuotationService.js";
import { useSelector } from "react-redux";
import NoOrderIcon from "../../assets/noOrders.png";
import LoadingSpinner from "../../components/loading-animation/LoadingSpinner.jsx";
import { File } from "lucide-react";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import {useThemeConfig} from "../../context/themeHooks.js";
import {format} from "date-fns";

function MyQuotation() {
    const {themeConfig} = useThemeConfig();
    const {
        user: { id: userId },
    } = useSelector((state) => state.user);
    const [myQuotationList, setMyQuotationList] = useState([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const loader = useRef(null);
    const isFetching = useRef(false);
    const [loading, setLoading] = useState(false);

    const formatDate = (dateString) => {
        return format(new Date(dateString), "yyyy-MM-dd HH:mm");
    };
    useEffect(() => {
        fetchMyQuotationList();
    }, [userId, page]);

    const fetchMyQuotationList = async () => {
        if (!userId || isFetching.current) return;

        try {
            setLoading(true);
            isFetching.current = true;
            const response = await QuotationService.getMyQuotationList({
                limit: 20,
                page,
                status: null,
                user_id: userId,
            });

            const { data, totalPages } = response.data;

            setMyQuotationList((prevState) => [...prevState, ...data]);
            setHasMore(page < totalPages);
        } catch (error) {
            console.error("Error fetching quotations:", error);
            setHasMore(false);
        } finally {
            isFetching.current = false;
            setLoading(false);
        }
    };

    const handleObserver = useCallback(
        (entries) => {
            const target = entries[0];
            if (target.isIntersecting && hasMore) {
                setPage((prevPage) => prevPage + 1);
            }
        },
        [hasMore]
    );

    useEffect(() => {
        const observer = new IntersectionObserver(handleObserver, {
            root: null,
            rootMargin: "20px",
            threshold: 1.0,
        });

        if (loader.current) observer.observe(loader.current);
        return () => observer.disconnect();
    }, [handleObserver]);

    // const downloadPDF = () => {
    //     const doc = new jsPDF();
    //     doc.text("My Quotations", 14, 10);
    //
    //     // Prepare table data
    //     const tableData = [];
    //
    //     myQuotationList.forEach((quotation) => {
    //         quotation.quotationRequestsProducts.forEach((product) => {
    //             tableData.push([
    //                 quotation.order_id,
    //                 formatDate(quotation.created_datetime),
    //                 product.product?.name || "N/A",
    //                 product.productAttributeCombination?.price || product.product?.unit_price || "N/A",
    //             ]);
    //         });
    //     });
    //
    //     // Generate table
    //     autoTable(doc, {
    //         head: [["Order", "Order Date", "Product Name", "Price"]],
    //         body: tableData,
    //         startY: 20,
    //     });
    //
    //     doc.save("My_Quotations.pdf");
    // };

    return (
        <>
            <Box sx={{ display: "flex", gap: 2, alignItems: "center", justifyContent: "space-between" }}>
                <Typography variant="h6" fontWeight={600}>
                    My Quotations
                </Typography>
                {/*<Button variant="outlined" sx={{ gap: 2 }} onClick={downloadPDF}>*/}
                {/*    <File /> PDF*/}
                {/*</Button>*/}
            </Box>

            <Box
                id="scrollableDiv"
                sx={{
                    overflowY: "auto",
                    padding: "16px",
                    backgroundColor: themeConfig.colors.background.neutral,
                    borderRadius: "8px",
                    height: "510px",
                    mt: "5px",
                }}
            >
                {loading && (
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%" }}>
                        <LoadingSpinner />
                    </Box>
                )}

                {!loading && (
                    <Grid container spacing={1} p={1}>
                        {myQuotationList.map((quotation) => (
                            <Grid item xs={12} key={quotation.id}>
                                <Box sx={{ borderRadius: "10px" }}> 
                                    <Box sx={{ display: "flex", alignItems: "start", gap: 1, width: "100%" }}>
                                        <MyQuotationCard quotation={quotation} />
                                    </Box>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                )}
                {!loading && myQuotationList.length === 0 && (
                    <Box sx={{ display: "flex", justifyContent: "center", alignItems: "center", height: "100%", flexDirection: "column" }}>
                        <img src={NoOrderIcon} alt="No quotations available." style={{ width: "80px", height: "80px" }} />
                        <Typography variant="body2" color="textSecondary" sx={{ textAlign: "center" }}>
                            No quotations available.
                        </Typography>
                    </Box>
                )}
            </Box>
        </>
    );
}

export default MyQuotation;
