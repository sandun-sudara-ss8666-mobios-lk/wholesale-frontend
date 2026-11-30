import React, { useEffect, useState, useCallback, useRef } from 'react';
import { Box, Grid, InputAdornment, TextField, Typography, CircularProgress, useMediaQuery } from '@mui/material';
import { Search as SearchIcon } from '@mui/icons-material';
import { useTranslation } from 'react-i18next';
import Order_card from '../../components/item_cards/order-card.jsx';
import OrderService from '../../service/createOrder/OrderService.js';
import { useSelector } from 'react-redux';
import InfiniteScroll from "react-infinite-scroll-component";
import { Link } from '@/lib/router';
import LoadingSpinner from '../../components/loading-animation/LoadingSpinner.jsx';
import NoOrderIcon from "../../assets/noOrders.png"
import {useThemeConfig} from "../../context/themeHooks.js";
import { useCurrentVendorId } from '@/utils/shopUtils.js';

const ORDER_PAGE_LIMIT = 50;

const getOrderKey = (order) => order?.id || order?.order_id;

function MyOrders() {
    const {themeConfig} = useThemeConfig();
    const { t, i18n } = useTranslation();
    const [checked, setChecked] = useState(false);
    const vendorIdFromRedux = useCurrentVendorId();
    const [orderList, setOrderList] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { user: userAllDetails } = useSelector((state) => state.user);
    const [currentPage, setCurrentPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [name, setName] = useState("");
    const [status, setStatus] = useState("");
    const [activeTab, setActiveTab] = useState('All');
    const scrollableRef = useRef(null);
    const fetchedPageKeysRef = useRef(new Set());
    const requestVersionRef = useRef(0);
    const isMobile = useMediaQuery('(max-width:600px)');


    // const statusMapping = {
    //     'All': '',
    //     'Processing': 'PENDING',
    //     'Shipped': 'OUT_OF_DELIVERY',
    //     'Delivered': 'DELIVERED'
    // };

    const fetchOrders = useCallback(async (page, status, options = {}) => {
        if (!userAllDetails?.id) return;

        const requestVersion = options.requestVersion ?? requestVersionRef.current;
        const requestStatus = status || "";
        const requestKey = [
            page,
            requestStatus,
            name,
            userAllDetails.id,
            vendorIdFromRedux || "",
        ].join("|");

        if (fetchedPageKeysRef.current.has(requestKey)) return;
        fetchedPageKeysRef.current.add(requestKey);

        try {
            setLoading(true);
            const response = await OrderService.getOrderList({
                limit: ORDER_PAGE_LIMIT,
                page: page,
                name: name,
                user_id: userAllDetails.id.toString(),
                vendor_id: vendorIdFromRedux || null,
                status: requestStatus,
                order_type: "VENDOR"
            });

            if (requestVersion !== requestVersionRef.current) return;

            if (!response || !response?.data?.data) {
                throw new Error('Invalid response format from API');
            }

            const newOrderList = response.data.data.map((order) => ({
                id: order?.id,
                order_id: order?.order_id,
                shipping_method: order?.shipping_method,
                date: order?.created_datetime,
                tracking_id: order?.tracking_id,
                orderProducts: order?.orderProducts?.map((product) => ({
                    product_id: product?.product?.id,
                    product_name: product?.product?.name,
                    product_description: product?.product?.short_description,
                    product_thumbnail: product?.productAttributeCombination === null
                        ? (product?.product?.thumbnail
                            ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product?.product?.thumbnail}?type=brand`
                            : null)
                        : (product?.productAttributeCombination?.image
                            ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product?.productAttributeCombination?.image}?type=brand`
                            : null),
                    product_qty: product.qty,
                })),
            }));

            setOrderList((prevOrders) => {
                const shouldReplace = page === 1 || options.replace;
                const baseOrders = shouldReplace ? [] : prevOrders;
                const existingOrderKeys = new Set(baseOrders.map(getOrderKey).filter(Boolean));
                const uniqueNewOrders = newOrderList.filter((order) => {
                    const orderKey = getOrderKey(order);
                    if (!orderKey || existingOrderKeys.has(orderKey)) return false;
                    existingOrderKeys.add(orderKey);
                    return true;
                });

                return [...baseOrders, ...uniqueNewOrders];
            });
            setHasMore(newOrderList.length === ORDER_PAGE_LIMIT);
        } catch (err) {
            fetchedPageKeysRef.current.delete(requestKey);
            setError(err.message);
        } finally {
            if (requestVersion === requestVersionRef.current) {
                setLoading(false);
            }
        }
    }, [name, userAllDetails?.id, vendorIdFromRedux]);

    useEffect(() => {
        requestVersionRef.current += 1;
        const requestVersion = requestVersionRef.current;
        fetchedPageKeysRef.current.clear();
        setOrderList([]);
        setCurrentPage(1);
        setHasMore(true);
        fetchOrders(1, status, { replace: true, requestVersion });
    }, [fetchOrders, status]);

    const loadMoreOrders = () => {
        if (hasMore) {
            const nextPage = currentPage + 1;
            fetchOrders(nextPage, status);
            setCurrentPage(nextPage);
        }
    };

    const handleStatusChange = (status) => {
        setOrderList([]); // Reset the order list when changing status
        setCurrentPage(1); // Reset the page to 1
        setStatus(statusMapping[status]); // Set the correct status for API call
        setActiveTab(status);
    };

    return (
        <>

            {/*<Typography variant="h6" sx={{ mt: 4 }}>*/}
            {/*    /!*{t('shoppingCart')}*!/*/}
            {/*</Typography>*/}
            <Typography variant="h6" fontWeight={600}>My Orders</Typography>

            <Box
                id="scrollableDiv"
                sx={{
                    overflowY: "auto",
                    padding: isMobile ? "8px" : "16px",
                    backgroundColor: themeConfig.colors.background.neutral,
                    borderRadius: "8px",
                    position: "relative",
                    height: isMobile ? "auto" : "510px",
                    mt: "3px"
                }}
            >

                {loading && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%' }}>
                        <LoadingSpinner />
                    </Box>
                )}


                {!loading && (
                    <Grid container spacing={1} p={1}>
                        <Grid container spacing={2}>


                            {/*<Grid item xs={12} md={8} sx={{ display: "flex", flexDirection: 'row' }} gap={3}>*/}
                            {/*    {['All', 'Processing', 'Shipped', 'Delivered'].map(tab => (*/}
                            {/*        <Typography*/}
                            {/*            key={tab}*/}
                            {/*            variant="subtitle2"*/}
                            {/*            component={Link}*/}
                            {/*            to={`/qutation/my-orders/${tab.toLowerCase()}`}*/}
                            {/*            onClick={() => handleStatusChange(tab)}*/}
                            {/*            sx={{*/}
                            {/*                color: activeTab === tab ? 'primary.main' : '#A9A9A9',*/}
                            {/*                fontWeight: activeTab === tab ? 'bold' : 'normal',*/}
                            {/*                textDecoration: 'none',*/}
                            {/*                cursor: 'pointer',*/}
                            {/*            }}*/}
                            {/*        >*/}
                            {/*            {tab}*/}
                            {/*        </Typography>*/}
                            {/*    ))}*/}
                            {/*</Grid>*/}
                            {/*<Grid item xs={12} md={12} display={'flex'} alignItems={'center'} justifyContent="end">*/}
                            {/*    <TextField*/}
                            {/*        value={name}*/}
                            {/*        onChange={(e) => { setName(e.target.value) }}*/}
                            {/*        placeholder="Search What You Need"*/}
                            {/*        // fullWidth*/}
                            {/*        sx={{*/}
                            {/*            '& .MuiOutlinedInput-root': {*/}
                            {/*                borderRadius: '30px',*/}
                            {/*                height: '30px',*/}
                            {/*            },*/}
                            {/*        }}*/}
                            {/*        InputProps={{*/}
                            {/*            endAdornment: (*/}
                            {/*                <InputAdornment position="start">*/}
                            {/*                    <SearchIcon />*/}
                            {/*                </InputAdornment>*/}
                            {/*            ),*/}
                            {/*        }}*/}
                            {/*    />*/}
                            {/*</Grid>*/}
                        </Grid>
                        {orderList.map((order) => (
                            <Grid item xs={12} key={order.id}>
                                <Box sx={{ borderRadius: '10px' }}>
                                    <Box sx={{ display: 'flex', alignItems: 'start', gap: 1, width: '100%' }}>
                                        <Order_card
                                            key={order.id}
                                            orderProducts={order.orderProducts}
                                            sellerName={""}
                                            sellerProfilePic={""}
                                            order_id={order.order_id}
                                            shipping_method={order.shipping_method}
                                            id={order.id}
                                            order_date={order.date}
                                            qty={order.orderProducts.length}
                                        />
                                    </Box>
                                </Box>
                            </Grid>
                        ))}
                    </Grid>
                )} {!loading && orderList.length === 0 && (
                    <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '100%', flexDirection: 'column' }}>
                        <img src={NoOrderIcon} alt="No orders found" style={{ width: '80px', height: '80px' }} />
                        <Typography variant="body2" color="textSecondary" sx={{ textAlign: 'center' }}>
                            No orders found.
                        </Typography>
                    </Box>
                )}

            </Box>
        </>
    );
}

export default MyOrders;
