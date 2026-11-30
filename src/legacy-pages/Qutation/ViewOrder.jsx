import { useShopCurrency } from "@/hooks/useShopCurrency.js";
import { Avatar, Box, CircularProgress, Dialog, Drawer, Grid, IconButton, Link, TextField, Typography } from "@mui/material";
import Logo from "../../assets/img/Logo.png"
import ViewOrderCard from "../../components/item_cards/view-order-card.jsx";
import { useNavigate, useParams } from "@/lib/router";
import OrderService from "../../service/createOrder/OrderService.js";
import { useCallback, useEffect, useRef, useState } from "react";
import { useSelector } from "react-redux";
import LoadingSpinner from "../../components/loading-animation/LoadingSpinner.jsx";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { useThemeConfig } from "../../context/themeHooks.js";
import { Close } from "@mui/icons-material";
import { ImagePlus, Send } from "lucide-react";
import MessageService from "../../service/messaging/Messaging.js";
import OrderInquiryCard from "../../components/hot-card/ProductInquireCard.jsx";

function ViewOrder() {
  const currency = useShopCurrency();
    const { themeConfig } = useThemeConfig();
    const [orderData, setOrderData] = useState(null);
    const [productData, setProductData] = useState([])
    const [aggregatedSummary, setAggregatedSummary] = useState(null);
    const [drawerOpen, setDrawerOpen] = useState(false);
    const [newMessage, setNewMessage] = useState("");
    const [messages, setMessages] = useState([]);
    const [loadingMessages, setLoadingMessages] = useState(false);
    const [imageDialogOpen, setImageDialogOpen] = useState(false);
    const [imageToView, setImageToView] = useState(null);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const { order_id } = useParams();
    const navigate = useNavigate();
    const { user: userAllDetails } = useSelector((state) => state.user);;
    const fileInputRef = useRef(null);
    const listRef = useRef(null);

    console.log("order_id", order_id)


    const contactProduct = productData.find((product) => product?.sellerId && product?.orderProductId) || productData[0];


    const fetchOrders = async (page) => {
        try {
            setLoading(true);
            const response = await OrderService.getOrder({
                order_id: order_id
            });

            // console.log("veee",mappedOrderList.tracking_id )

            if (!response || !response?.data) {
                throw new Error('Invalid response format from API');
            }
            const mappedOrderList = response.data;
            const productData = mappedOrderList.orderProducts.map((product) => {

                // const taxValue = calculateTaxAmount(
                //     product.purchase_price * product.qty,
                //     product.product.tax_type,
                //     product.product.tax,
                //     product.product.tax_model
                // ); // Calculate tax value dynamically

                // const discountAmount = calculateDiscount(
                //     product.purchase_price * product.qty,
                //     product.product.discount_type,
                //     product.product.discount,
                //     product.qty
                // ) // Calculate discount value dynamically

                console.log("productData", product)
                return {
                    seller: product?.product?.shop?.name,
                    sellerId: product?.product?.shop?.vendor?.id,
                    variationId: product?.productAttributeCombination?.id,
                    variation: product?.productAttributeCombination?.variation,
                    shop_icon: product?.product?.shop?.image
                        ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product.product.shop.image}?type=profile`
                        : Logo,
                    orderProductId: product?.id,
                    product_id: product?.product?.original_product_id,
                    product_name: product?.product?.name,
                    product_thumbnail: product?.productAttributeCombination === null
                        ? (product?.product?.thumbnail
                            ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product?.product?.thumbnail}?type=brand`
                            : null)
                        : (product?.productAttributeCombination?.image
                            ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product?.productAttributeCombination?.image}?type=brand`
                            : null),
                    address_line1: product?.product?.shop?.address_line1,
                    address_line2: product?.product?.shop?.address_line2,
                    city: product?.product?.shop?.city,
                    district: product?.product?.shop?.district,
                    zip_code: product?.product?.shop?.zip_code,
                    product_qty: product?.qty,
                    product_price: product?.purchase_price,
                    shipping: product?.shipping_cost,
                    is_shipping_multiply: product?.is_shipping_multiply_qty,
                    tax: product?.tax_amount, // Use calculated tax value here
                    discount: product?.discount_amount,
                    order_discount: product?.order_discount_amount || 0,
                    processing_fee: product?.processing_fee || 0,
                    total: mappedOrderList.total,

                };

            });

            const aggregated = productData.reduce(
                (acc, product) => {
                    acc.subtotal += product.product_price * product.product_qty;
                    acc.tax += product.tax * product.product_qty;
                    { product.is_shipping_multiply ? acc.shipping += product.shipping * product.product_qty : acc.shipping += product.shipping };
                    acc.discount += product.discount * product.product_qty + product.order_discount;
                    acc.processing += product.processing_fee;
                    return acc;
                },
                { subtotal: 0, tax: 0, shipping: 0, discount: 0, processing: 0 }
            );

            setProductData(productData);
            setAggregatedSummary(aggregated);
            setOrderData(mappedOrderList);
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    const fetchMessages = useCallback(async () => {
        if (!userAllDetails?.id || !contactProduct?.sellerId) return;

        setLoadingMessages(true);
        try {
            const response = await MessageService.getMessages({
                userId: userAllDetails.id,
                vendorId: contactProduct.sellerId,
                chatType: "PRODUCT",
                page: 1,
                limit: 50,
                orderProductId: contactProduct.orderProductId,
                productId: contactProduct.product_id,
                attributeId: contactProduct.variationId,
            });

            const messagesData = response?.data?.data || response?.data || [];
            setMessages(
                (Array.isArray(messagesData) ? messagesData : []).sort(
                    (a, b) => new Date(a.created_datetime) - new Date(b.created_datetime)
                )
            );
        } catch (err) {
            console.error("Error fetching order messages:", err);
            setMessages([]);
        } finally {
            setLoadingMessages(false);
        }
    }, [contactProduct, userAllDetails?.id]);

    const toggleDrawer = (open) => () => {
        setDrawerOpen(open);

        if (open) {
            fetchMessages();
        } else {
            setNewMessage("");
        }
    };

    useEffect(() => {
        if (listRef.current) {
            listRef.current.scrollTop = listRef.current.scrollHeight;
        }
    }, [messages]);

    const handleSendMessage = async () => {
        if (!newMessage.trim() || !userAllDetails?.id || !contactProduct?.sellerId) return;

        const messageText = newMessage.trim();
        const tempMessage = {
            id: Date.now(),
            userId: userAllDetails.id,
            vendorId: contactProduct.sellerId,
            sender_type: "USER",
            message: messageText,
            created_datetime: new Date().toISOString(),
            isTemporary: true,
        };

        setMessages((prev) => [...prev, tempMessage]);
        setNewMessage("");

        try {
            const response = await MessageService.sendMessages({
                userId: userAllDetails.id,
                vendorId: contactProduct.sellerId,
                senderType: "USER",
                message: messageText,
                chatType: "PRODUCT",
                orderProductId: contactProduct.orderProductId,
                attributeId: contactProduct.variationId,
            });

            const sentMessage = response?.data?.data || response?.data || response;
            if (sentMessage?.id) {
                setMessages((prev) =>
                    prev.map((message) => (message.id === tempMessage.id ? sentMessage : message))
                );
            }
        } catch (err) {
            console.error("Error sending order message:", err);
            setMessages((prev) =>
                prev.map((message) =>
                    message.id === tempMessage.id ? { ...message, error: true } : message
                )
            );
        }
    };

    const handleImageUpload = async (event) => {
        const file = event.target.files?.[0];

        if (!file || !userAllDetails?.id || !contactProduct?.sellerId) return;

        try {
            const formData = new FormData();
            formData.append("file", file);
            formData.append("type", "chat-document");

            const filename = await MessageService.uploadImage(formData, userAllDetails.id);
            if (!filename) return;

            const tempMessage = {
                id: Date.now(),
                userId: userAllDetails.id,
                vendorId: contactProduct.sellerId,
                sender_type: "USER",
                document: filename,
                created_datetime: new Date().toISOString(),
                isTemporary: true,
            };

            setMessages((prev) => [...prev, tempMessage]);

            const response = await MessageService.sendMessages({
                userId: userAllDetails.id,
                vendorId: contactProduct.sellerId,
                senderType: "USER",
                message: filename,
                document: filename,
                chatType: "PRODUCT",
                orderProductId: contactProduct.orderProductId,
                attributeId: contactProduct.variationId,
            });

            const sentMessage = response?.data?.data || response?.data || response;
            if (sentMessage?.id) {
                setMessages((prev) =>
                    prev.map((message) => (message.id === tempMessage.id ? sentMessage : message))
                );
            }
        } catch (err) {
            console.error("Error uploading order message image:", err);
        } finally {
            event.target.value = "";
        }
    };

    const handleImageClick = (imageSrc) => {
        setImageToView(imageSrc);
        setImageDialogOpen(true);
    };

    useEffect(() => {
        fetchOrders();
    }, []);

    return (
        <>
            <Grid container spacing={1} alignItems="center" display={"flex"} justifyContent={"space-between"} width={"100%"}>
                <Grid item display={"flex"} flexDirection="row" alignItems="center">
                    <IconButton onClick={() => navigate(-1)}>
                        <ArrowBackIcon />
                    </IconButton>
                    <Typography variant="h6">My Orders - View Orders</Typography>
                </Grid>
                <Grid item >
                    
                    <Link
                        component="button"
                        type="button"
                        onClick={contactProduct?.sellerId ? toggleDrawer(true) : undefined}
                        variant="outlined"
                        sx={{
                            border: `1px solid ${themeConfig.colors.border}`,
                            borderRadius: "8px",
                            color: "primary.main",
                            cursor: contactProduct?.sellerId ? "pointer" : "not-allowed",
                            fontWeight: 600,
                            opacity: contactProduct?.sellerId ? 1 : 0.5,
                            px: 1.5,
                            py: 0.75,
                            textDecoration: "none",
                            "&:hover": {
                                textDecoration: "none",
                            },
                        }}
                    >
                        Contact Seller
                    </Link>
                </Grid>
            </Grid>
            <Box sx={{ background: themeConfig.colors.background.neutral, borderRadius: '10px', p: 2, height: '510px', overflow: 'auto' }}>
                <Box mb={2} sx={{ minHeight: "200px", display: "flex", alignItems: "center", justifyContent: "center" }}>
                    <Grid container spacing={2}>
                        {loading ? (
                            <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', width: '100%' }}>
                                <LoadingSpinner /></Box>
                        ) : (
                            productData.length > 0 ? (
                                productData.map((product) => (
                                    <Grid item xs={12} key={orderData?.id}>
                                        <ViewOrderCard
                                            itemImage={product?.product_thumbnail}
                                            item={product?.product_name}
                                            variation={product?.variation}
                                            order_id={orderData?.order_id}
                                            shipping_method={orderData?.shipping_method}
                                            orderProductId={product?.orderProductId}
                                            order_date={orderData?.created_datetime}
                                            qty={product.product_qty}
                                            product_price={product.product_price}
                                            tracking_id={orderData?.tracking_id}
                                            status={orderData?.status}
                                            seller={product?.seller}
                                            shop_icon={product?.shop_icon}
                                            total={product?.total}
                                            vendorID={product?.sellerId}
                                            address_line1={product?.address_line1}
                                            address_line2={product?.address_line2}
                                            city={product?.city}
                                            district={product?.district}
                                            zip_code={product?.zip_code}
                                            product_id={product.product_id}
                                            attributeId={product.variationId}
                                            refundRequests={orderData?.orderProducts.find(p => p.id === product.orderProductId)?.refund_requests || []}
                                            onRefundSubmitted={() => fetchOrders()}
                                        />
                                    </Grid>
                                ))
                            ) : (
                                !loading && <Typography variant="h6" color="textSecondary" sx={{ pl: 80 }}>No products found.</Typography>
                            )
                        )}
                    </Grid>
                </Box>
                <Grid container spacing={2}>
                    {orderData?.shipping_method === "DELIVERY" ?
                        (
                            <Grid item xs={12} md={6}>
                                {/*Customer details*/}
                                <Box sx={{ background: themeConfig.colors.background.paper, borderRadius: '10px', p: 2, height: '90%' }}>
                                    <Typography variant="h6" fontWeight={500}>{orderData?.shippingAddress?.contact_name || "Name not available"}</Typography>
                                    <Typography variant="subtitle1" mt={2} fontWeight={500}>Delivered To: </Typography>
                                    <Typography variant="body1" color={themeConfig.colors.text.secondary}>
                                        {orderData?.shipping_method === "DELIVERY" ? (
                                            orderData?.shippingAddress
                                                ? `${orderData.shippingAddress.address}, ${orderData.shippingAddress.city}, ${orderData.shippingAddress.country}`
                                                : "Address not available"
                                        ) : (
                                            orderData?.orderProducts?.map((address) =>
                                                `${address?.product?.shop?.address_line1}, ${address?.product?.shop?.address_line2}, ${address?.product?.shop?.city}, ${address?.product?.shop?.district}, ${address?.product?.shop?.zip_code}`
                                            ).join(" | ") // Joins multiple shop addresses with a separator
                                        )}
                                    </Typography>
                                    <Typography variant="body1" mt={1} color={themeConfig.colors.text.secondary}>{orderData?.shipping_method === "DELIVERY" ? (`+94${orderData?.shippingAddress?.contact_phone}` || "Phone not available") : (orderData?.orderProducts?.map((address) => `${address?.product?.shop?.contact}`) || "Phone not available")}</Typography>
                                </Box>
                            </Grid>
                        ) : null}
                    <Grid item xs={12} md={6} alignContent={"center"}>
                        {/*Billing details*/}
                        <Box sx={{ background: themeConfig.colors.background.paper, borderRadius: '10px', p: 2, mb: 2, height: '90%' }}>
                            <Typography variant="h6" fontWeight={500}>Total Summary</Typography>
                            {/*Subtotal*/}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body1" mt={1}>Subtotal</Typography>
                                <Typography variant="body1" mt={1} textAlign="end">
                                    {currency}
                                    {" "}
                                    {new Intl.NumberFormat("en-US", {
                                        style: "decimal",
                                        maximumFractionDigits: 2,
                                        minimumFractionDigits: 2,
                                    }).format(aggregatedSummary?.subtotal || 0)}
                                </Typography>
                            </Box>
                            {/*Tax*/}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body1" mt={1}>Tax</Typography>
                                <Typography variant="body1" mt={1} textAlign="end">
                                    {currency}
                                    {" "}
                                    {new Intl.NumberFormat("en-US", {
                                        style: "decimal",
                                        maximumFractionDigits: 2,
                                        minimumFractionDigits: 2,
                                    }).format(aggregatedSummary?.tax || 0)}
                                </Typography>
                            </Box>
                            {/*Shipping fee*/}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body1" mt={1}>Shipping Fee</Typography>
                                <Typography variant="body1" mt={1} textAlign="end">
                                    {currency}
                                    {" "}
                                    {new Intl.NumberFormat("en-US", {
                                        style: "decimal",
                                        maximumFractionDigits: 2,
                                        minimumFractionDigits: 2,
                                    }).format(orderData?.shipping_method === "DELIVERY" ? (aggregatedSummary?.shipping) : 0)
                                    }
                                </Typography>
                            </Box>
                            {/*Discount*/}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
                                <Typography variant="body1" mt={1}>Discount</Typography>
                                <Typography variant="body1" mt={1} textAlign="end">
                                    ({currency}
                                    {" "}
                                    {new Intl.NumberFormat("en-US", {
                                        style: "decimal",
                                        maximumFractionDigits: 2,
                                        minimumFractionDigits: 2,
                                    }).format(aggregatedSummary?.discount || 0)})
                                </Typography>
                            </Box>
                            {aggregatedSummary?.processing > 0 && <Box sx={{ display: 'flex', justifyContent: 'space-between' }}><Typography>Processing fees</Typography><Typography>{currency} {aggregatedSummary.processing.toFixed(2)}</Typography></Box>}
                            {/*Total*/}
                            <Box sx={{ display: 'flex', justifyContent: 'space-between', borderTop: `1px solid ${themeConfig.colors.border}`, mt: 2 }}>
                                <Typography variant="subtitle1" fontWeight={700} mt={1}>TOTAL</Typography>
                                <Typography variant="subtitle1" fontWeight={700} mt={1} textAlign="end">
                                    {currency}
                                    {" "}
                                    {new Intl.NumberFormat("en-US", {
                                        style: "decimal",
                                        maximumFractionDigits: 2,
                                        minimumFractionDigits: 2,
                                    }).format(orderData?.total)}
                                </Typography>
                            </Box>
                        </Box>
                    </Grid>
                </Grid>
            </Box>

            <Drawer anchor="right" open={drawerOpen} onClose={toggleDrawer(false)}>
                <Box
                    sx={{
                        width: { xs: "100vw", sm: 420, md: 500 },
                        height: "100vh",
                        display: "flex",
                        flexDirection: "column",
                        p: 2,
                        backgroundColor: themeConfig.colors.background.paper,
                    }}
                >
                    <Box
                        sx={{
                            display: "flex",
                            justifyContent: "space-between",
                            alignItems: "center",
                            mb: 2,
                            gap: 1,
                        }}
                    >
                        <Box sx={{ display: "flex", alignItems: "center", gap: 1, minWidth: 0 }}>
                            <Avatar
                                alt={contactProduct?.seller || "Seller"}
                                src={contactProduct?.shop_icon || Logo}
                                sx={{ width: 40, height: 40 }}
                            />
                            <Box sx={{ minWidth: 0 }}>
                                <Typography variant="h6" fontWeight={700} noWrap>
                                    Chat with {contactProduct?.seller || "Seller"}
                                </Typography>
                                <Typography variant="caption" color={themeConfig.colors.text.secondary}>
                                    Order {orderData?.order_id || ""}
                                </Typography>
                            </Box>
                        </Box>
                        <IconButton onClick={toggleDrawer(false)}>
                            <Close />
                        </IconButton>
                    </Box>

                    <Box
                        ref={listRef}
                        sx={{
                            flex: 1,
                            overflowY: "auto",
                            border: `1px solid ${themeConfig.colors.border}`,
                            borderRadius: "8px",
                            p: 1,
                            backgroundColor: themeConfig.colors.background.neutral,
                        }}
                    >
                        {contactProduct && (
                            <Box mb={2}>
                                <OrderInquiryCard
                                    image={contactProduct.product_thumbnail}
                                    itemName={contactProduct.product_name}
                                    orderStatus={orderData?.status}
                                    quantity={contactProduct.product_qty}
                                    orderID={orderData?.order_id}
                                    price={contactProduct.product_price || 0}
                                />
                            </Box>
                        )}

                        {loadingMessages ? (
                            <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                                <CircularProgress />
                            </Box>
                        ) : (
                            messages.map((message, index) => {
                                const formatMessageDate = (dateString) => {
                                    const date = new Date(dateString);
                                    const day = String(date.getDate()).padStart(2, "0");
                                    const month = String(date.getMonth() + 1).padStart(2, "0");
                                    const year = date.getFullYear();
                                    return `${day}/${month}/${year}`;
                                };

                                const messageDate = formatMessageDate(message.created_datetime);
                                const prevMessageDate =
                                    index > 0
                                        ? formatMessageDate(messages[index - 1].created_datetime)
                                        : null;

                                return (
                                    <Box key={message.id || `${message.created_datetime}-${index}`}>
                                        {index === 0 || messageDate !== prevMessageDate ? (
                                            <Box sx={{ textAlign: "center", my: 1 }}>
                                                <Typography
                                                    variant="caption"
                                                    sx={{
                                                        borderRadius: "8px",
                                                        px: 1,
                                                        py: 0.5,
                                                        display: "inline-block",
                                                    }}
                                                >
                                                    {messageDate}
                                                </Typography>
                                            </Box>
                                        ) : null}

                                        <Box
                                            sx={{
                                                display: "flex",
                                                flexDirection: "column",
                                                alignItems: message.sender_type === "USER" ? "flex-end" : "flex-start",
                                                mb: 2,
                                            }}
                                        >
                                            {message.document ? (
                                                <Box
                                                    onClick={() => handleImageClick(message.document)}
                                                    sx={{
                                                        cursor: "pointer",
                                                        width: "80%",
                                                        bgcolor: message.sender_type === "USER"
                                                            ? "primary.main"
                                                            : themeConfig.colors.background.paper,
                                                        color: message.sender_type === "USER" ? "white" : "text.primary",
                                                        borderRadius: "8px",
                                                        overflow: "hidden",
                                                    }}
                                                >
                                                    <img
                                                        src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${message.document}?type=chat-document`}
                                                        alt="Uploaded"
                                                        style={{
                                                            width: "100%",
                                                            borderRadius: "5px",
                                                            objectFit: "contain",
                                                        }}
                                                    />
                                                    <Typography
                                                        px={1}
                                                        mt={0.5}
                                                        fontSize={11}
                                                        textAlign={message.sender_type === "USER" ? "right" : "left"}
                                                    >
                                                        {message.document}
                                                    </Typography>
                                                    <Typography
                                                        textAlign={message.sender_type === "USER" ? "right" : "left"}
                                                        px={1}
                                                        mb={1}
                                                        variant="caption"
                                                        sx={{ display: "block", mt: 0.5, opacity: 0.7 }}
                                                    >
                                                        {new Date(message.created_datetime).toLocaleTimeString([], {
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                        })}
                                                    </Typography>
                                                </Box>
                                            ) : (
                                                <Box
                                                    sx={{
                                                        p: 2,
                                                        bgcolor: message.sender_type === "USER"
                                                            ? "primary.main"
                                                            : themeConfig.colors.background.paper,
                                                        color: message.sender_type === "USER" ? "white" : "text.primary",
                                                        maxWidth: "85%",
                                                        borderRadius: "8px",
                                                    }}
                                                >
                                                    <Typography variant="body1">{message.message}</Typography>
                                                    <Typography
                                                        variant="caption"
                                                        sx={{ display: "block", mt: 0.5, opacity: 0.7 }}
                                                    >
                                                        {new Date(message.created_datetime).toLocaleTimeString("en-US", {
                                                            hour: "2-digit",
                                                            minute: "2-digit",
                                                            hour12: true,
                                                        })}
                                                    </Typography>
                                                </Box>
                                            )}
                                        </Box>
                                    </Box>
                                );
                            })
                        )}
                    </Box>

                    <Box sx={{ display: "flex", alignItems: "center", mt: 2 }}>
                        <IconButton
                            onClick={() => fileInputRef.current?.click()}
                            color="primary"
                            disabled={!contactProduct}
                        >
                            <ImagePlus size={24} />
                        </IconButton>
                        <input
                            type="file"
                            accept="image/*"
                            ref={fileInputRef}
                            style={{ display: "none" }}
                            onChange={handleImageUpload}
                        />
                        <TextField
                            fullWidth
                            variant="outlined"
                            size="small"
                            placeholder="Type a message..."
                            value={newMessage}
                            disabled={!contactProduct}
                            onChange={(event) => setNewMessage(event.target.value)}
                            onKeyDown={(event) => {
                                if (event.key === "Enter" && !event.shiftKey) {
                                    event.preventDefault();
                                    handleSendMessage();
                                }
                            }}
                        />
                        <IconButton
                            onClick={handleSendMessage}
                            disabled={!newMessage.trim() || !contactProduct}
                            color="primary"
                        >
                            <Send size={20} />
                        </IconButton>
                    </Box>
                </Box>
            </Drawer>

            <Dialog
                open={imageDialogOpen}
                onClose={() => setImageDialogOpen(false)}
                maxWidth="lg"
            >
                {imageToView && (
                    <img
                        src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${imageToView}?type=chat-document`}
                        alt="Preview"
                        style={{ maxWidth: "90vw", maxHeight: "90vh", objectFit: "contain" }}
                    />
                )}
            </Dialog>
        </>
    )
}

export default ViewOrder
