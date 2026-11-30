import { useShopCurrency } from "@/hooks/useShopCurrency.js";
import React, { useState, useRef, useCallback, useEffect } from "react";
import {
    Avatar,
    Box,
    Fab,
    Card,
    Grid,
    Link,
    Typography,
    Drawer,
    IconButton,
    TextField,
    CircularProgress,
    Dialog, CardMedia,
} from "@mui/material";
import { useTheme } from "@emotion/react";
import {useThemeConfig} from "../../context/themeHooks.js";
import ShoppingCartIcon from "@mui/icons-material/ShoppingCart";
import DeleteIcon from "@mui/icons-material/Delete";
import { useSelector } from "react-redux";
import ProductsService from "../../service/product/ProductsService.js";
import MessageService from "../../service/messaging/Messaging.js";
import { useNavigate } from "@/lib/router";
import { useCart } from "../../utils/CartProvider.jsx";
import Swal from "sweetalert2";
import { ImagePlus, Send } from "lucide-react";
import { Close } from "@mui/icons-material";
import OrderInquiryCard from "../hot-card/ProductInquireCard.jsx";
import { useCurrentShopSlug } from "../../utils/shopUtils.js";

// eslint-disable-next-line react/prop-types
const FavouriteItem = ({
  itemImage,
  item,
  description1,
  price,
  stikePrice,
  sellerId,
  sellerName,
  sellerProfilePic,
  id,
  variationId,
  fetchWishList,
  isDisableBuyNow,
  wishListId,
                           isDeleted
}) => {
  const currency = useShopCurrency();
  const theme = useTheme();
  const {themeConfig} = useThemeConfig();
  const navigate = useNavigate();
  const shopSlug = useCurrentShopSlug();

  const { user: userAllDetails } = useSelector((state) => state.user);
  const user = useSelector((state) => state.user.user);
  const accessToken = user?.access_token;
  const [isLoading, setIsLoading] = useState(false);
  const [isInWishList, setIsInWishList] = useState(false);
  const { fetchCartDetails } = useCart();
  const [isInCart, setIsInCart] = useState(false);
  const [alertState, setAlertState] = useState({
    open: false,
    message: "",
    severity: "success",
  });
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageToView, setImageToView] = useState(null);
  const listRef = useRef(null);
  const fileInputRef = useRef(null);

  const truncatedDescription =
    description1.length > 120
      ? description1.substring(0, 120) + ". . ."
      : description1;

    const mobileTruncatedDescription =
        description1.length > 60
            ? description1.substring(0, 60) + "..."
            : description1;

  const showAlert = (message, severity = "success") => {
    setAlertState({
      open: true,
      message,
      severity,
    });
  };

  const SellerImage = sellerProfilePic
    ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${sellerProfilePic}?type=profile`
    : "";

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

  const handleAddToCart = async () => {
    try {
      setIsLoading(true);
      console.log("handle add to cart qwert : ", id);
      const payload = {
        user_id: user.id,
        product_id: id,
        variation_id: variationId,
        qty: 1, // Assuming you want to add one product, you can adjust this as needed
      };

            await ProductsService.addProductToCart(payload); // Make sure this API works as expected

            Toast.fire({
                icon: "success",
                title: `${item} added to cart successfully!`,
            });

            setIsInCart(true);
            fetchCartDetails(user?.id ?? null);
            showAlert(`${item} added to cart successfully!`);
            console.log(`${item} added to cart successfully!`);
        } catch (error) {
            showAlert("Failed to add product to cart!", "error");
            const errorMessage = error?.message || "Failed to add product to cart!";
            Toast.fire({
                icon: "error",
                title: errorMessage,
            });
            console.error("Add to cart error:", error);
            console.error("Add to cart error:", error);
        } finally {
            setIsLoading(false);
        }
    };

    const handleWishListRemove = async () => {
        if (!accessToken) {
            navigate(`/login`);
            return;
        }

        try {
            setIsLoading(true);

            await ProductsService.removeProductFromWishList({
                user_id: user.id,
                product_id: id,
                variation_id:variationId,
                qty: 1,
            });

            setIsInWishList(false);
            fetchWishList();
            Toast.fire({
                icon: "success",
                title: `${item} removed from List successfully!`,
            });
            showAlert(`${item} removed from List successfully!`);
        } catch (error) {
            showAlert("Failed to remove product from List!", "error");
            console.error("Remove from List error:", error);
        } finally {
            setIsLoading(false);
        }
    };

  const toggleDrawer = (open) => () => {
    setDrawerOpen(open);
    if (open) {
      fetchMessages(); // Fetch messages when the drawer opens
    }
  };

  const fetchMessages = useCallback(async () => {
    if (!userAllDetails?.id) return;
    setLoadingMessages(true);
    try {
      const requestBody = {
        userId: userAllDetails.id,
        vendorId: sellerId,
        chatType: "WISH_LIST",
        page: 1,
        limit: 50,
        wishListProductId: wishListId,
        attributeId: variationId,
      };

      const response = await MessageService.getMessages(requestBody);
      const messagesData = response?.data?.data || [];
      setMessages(
        messagesData.sort(
          (a, b) => new Date(a.created_datetime) - new Date(b.created_datetime)
        )
      );
    } catch (error) {
      console.error("Error fetching messages", error);
    } finally {
      setLoadingMessages(false);
    }
  }, [userAllDetails?.id, sellerId, id, variationId]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !userAllDetails?.id) return;

    const tempMessage = {
      id: Date.now(),
      userId: userAllDetails.id,
      vendorId: sellerId,
      sender_type: "USER",
      message: newMessage,
      created_datetime: new Date().toISOString(),
      isTemporary: true,
    };

    setMessages((prev) => [...prev, tempMessage]);
    setNewMessage("");

    try {
      const requestBody = {
        userId: userAllDetails.id,
        vendorId: sellerId,
        senderType: "USER",
        message: newMessage,
        chatType: "WISH_LIST",
        wishListProductId: wishListId,
        attributeId: variationId,
      };
      const response = await MessageService.sendMessages(requestBody);

      if (response.data.status === 201) {
        const sentMessage = response.data.data;
        setMessages((prev) =>
          prev.map((msg) => (msg.id === tempMessage.id ? sentMessage : msg))
        );
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };

  const uploadFileToServer = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "chat-document");

    try {
      const response = await MessageService.uploadImage(
        formData,
        userAllDetails?.id
      );
      return response;
    } catch (error) {
      console.error("Error uploading file:", error.message);
      return null;
    }
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Upload file and get the filename
    const uploadedFileName = await uploadFileToServer(file);
    if (!uploadedFileName) {
      console.error("File upload failed");
      return;
    }

    // Temporarily add the image message
    const tempMessage = {
      id: Date.now(),
      userId: userAllDetails.id,
      vendorId: sellerId,
      sender_type: "USER",
      document: uploadedFileName, // Use uploaded filename
      created_datetime: new Date().toISOString(),
      isTemporary: true,
    };

    setMessages((prev) => [...prev, tempMessage]);

    try {
      const requestBody = {
        userId: userAllDetails.id,
        vendorId: sellerId,
        senderType: "USER",
        message: uploadedFileName,
        document: uploadedFileName,
        chatType: "WISH_LIST",
        wishListProductId: wishListId,
        attributeId: variationId,
      };

      const response = await MessageService.sendMessages(requestBody);

      if (response?.data?.status === 201) {
        const sentMessage = response.data.data;
        setMessages((prev) =>
          prev.map((msg) => (msg.id === tempMessage.id ? sentMessage : msg))
        );
      } else {
        throw new Error("Invalid API response");
      }
    } catch (error) {
      console.error("Error sending image message:", error);
    }
  };

  return (
    <>
      <Card
        sx={{
          display: "flex",
          gap: 2,
          alignItems: "center",
          boxShadow: "none",
          width: "100%",
          border: `1px solid ${themeConfig.colors.background.neutral}`,
        }}
      >
        <Grid
          container
          spacing={{xs:1,md:2}}
          sx={{ padding: "0rem", height: "auto", border: `1px solid ${themeConfig.colors.background.neutral}` }}
          bgcolor={themeConfig.colors.background.neutral}
        >
          {/* Product Image */}
            <Grid item xs={4} sm={3} md={3} lg={2} sx={{ height: { xs: "150px", md: "200px" } }}>

              <CardMedia
                  component="img"
                  style={{
                      objectFit: "cover",
                      width: "100%",
                      height: "100%",
                      filter: isDeleted ? "grayscale(100%)" : "none",
                  }}
                  image={itemImage}
                  alt="Product"
              />


                {/*<Fab onClick={handleWishListRemove} size="small" aria-label="delete" sx={{top:-45, left:240,display: { xs: "block", md: "none" },justifyContent:"center",alignItems:'center'}}>*/}
                {/*    <DeleteIcon sx={{ width: 20, height: 20 ,mt:"5px"}} />*/}
                {/*</Fab>*/}

          </Grid>

          {/* Product Details */}
          <Grid item xs={8} md={7}   lg={9}           sx={{ display: { xs: "none", md: "block" } }}
          >
            <Typography
                variant="h6"

                fontWeight="500" mt={1}>
              {item}
            </Typography>

            <Typography
              sx={{ mb: "20px", fontSize: "14px" }}
              variant="subtitle1"
              component="div"
              dangerouslySetInnerHTML={{ __html: truncatedDescription }}
            />

            <Grid item md={12}>
              <Grid container p={1}>
                <Grid item md={7}>
                  <Box display="flex" alignItems="center">
                    <Avatar
                      sx={{
                        bgcolor: themeConfig.colors.text.secondary,
                        mr: 1,
                        width: "36px",
                        height: "36px",
                      }}
                      src={sellerProfilePic}
                    />
                      <Fab onClick={handleWishListRemove} size="small" aria-label="delete" sx={{top:-40, right:2,display: { xs: "block", md: "none" },justifyContent:"center",alignItems:'center'}}>
                          <DeleteIcon sx={{ width: 20, height: 20 ,mt:"5px"}} />
                      </Fab>
                    {/* <img style={{ objectFit: "contain" }} src={sellerProfilePic} alt="Product" width={"100%"} /> */}
                                        <Typography variant="p" color={themeConfig.colors.text.secondary}>
                      Seller: {" "}
                      <strong
                        style={{ fontWeight: "normal", fontSize: "14px" }}
                      >
                        {sellerName}
                      </strong>
                    </Typography>
                    {/*<Typography sx={{ paddingX: "0.5rem", color: "#707070" }}>*/}
                    {/*  |*/}
                    {/*</Typography>*/}
                    {/*<Link*/}
                    {/*  href="#"*/}
                    {/*  color="primary"*/}
                    {/*  underline="hover"*/}
                    {/*  onClick={toggleDrawer(true)}*/}
                    {/*  sx={{ ml: 2 }}*/}
                    {/*>*/}
                    {/*  Contact Seller*/}
                    {/*</Link>*/}
                  </Box>
                </Grid>
                <Grid md={5} sx={{ display: "flex", alignItems: "center" }}>
                  <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
                    <Typography
                      fontWeight="500"
                      color={theme.palette.primary.main}
                      sx={{ fontSize: "18px" }}
                    >
                      {currency}{" "}
                      {new Intl.NumberFormat("en-US", {
                        style: "decimal",
                        maximumFractionDigits: 2,
                        minimumFractionDigits: 2,
                      }).format(price)}
                    </Typography>
                    {stikePrice > 0 && (
                      <Typography
                        fontWeight="500"
                        textAlign="center"
                        color={themeConfig.colors.text.disabled}
                        sx={{
                          textDecoration: "line-through",
                          fontSize: "13px",
                        }}
                      >
                        {currency}{" "}
                        {new Intl.NumberFormat("en-US", {
                          style: "decimal",
                          maximumFractionDigits: 2,
                          minimumFractionDigits: 2,
                        }).format(stikePrice)}
                      </Typography>
                    )}
                  </Box>
                </Grid>
              </Grid>
            </Grid>

          </Grid>

          {/* Mobile View Product Details */}
          <Grid
            item
            xs={8}
            sm={9}
            // md={7}
            sx={{ display: { xs: "block", md: "none" } }}
            bgcolor={themeConfig.colors.background.neutral}
          >
            <Typography variant="subtitle1" fontWeight="500" mt={1}>
              {item}
            </Typography>
              <Typography
                  sx={{ mb: "10px", fontSize: "10px" }}
                  variant="subtitle1"
                  component="div"
                  dangerouslySetInnerHTML={{ __html: mobileTruncatedDescription }}
              />
              <Box display="flex" alignItems="center">
                  <Avatar
                      sx={{
                          bgcolor: themeConfig.colors.text.secondary,
                          mr: 1,
                          width: "16px",
                          height: "16px",
                      }}
                      src={sellerProfilePic}
                  />
                  {/* <img style={{ objectFit: "contain" }} src={sellerProfilePic} alt="Product" width={"100%"} /> */}
                  <Typography variant="p" color={themeConfig.colors.text.secondary}>

                      <strong
                          style={{ fontWeight: "normal", fontSize: "12px" }}
                      >
                          {sellerName}
                      </strong>
                  </Typography>

                  {/*<Link*/}
                  {/*  href="#"*/}
                  {/*  color="primary"*/}
                  {/*  underline="hover"*/}
                  {/*  onClick={toggleDrawer(true)}*/}
                  {/*  sx={{ ml: 2 }}*/}
                  {/*>*/}
                  {/*  Contact Seller*/}
                  {/*</Link>*/}
              </Box>

              <Box sx={{ display: "flex", gap: 2, alignItems: "center" }}>
              <Typography
                fontWeight="500"
                color={theme.palette.primary.main}
                sx={{ fontSize: "15px" }}
              >
                {currency}{" "}
                {new Intl.NumberFormat("en-US", {
                  style: "decimal",
                  maximumFractionDigits: 2,
                  minimumFractionDigits: 2,
                }).format(price)}
              </Typography>
              {stikePrice > 0 && (
                <Typography
                  fontWeight="500"
                  textAlign="center"
                  color={themeConfig.colors.text.disabled}
                  sx={{ textDecoration: "line-through", fontSize: "13px" }}
                >
                  {currency}{" "}
                  {new Intl.NumberFormat("en-US", {
                    style: "decimal",
                    maximumFractionDigits: 2,
                    minimumFractionDigits: 2,
                  }).format(stikePrice)}
                </Typography>
              )}
            </Box>

              <Box sx={{display:'flex',justifyContent:'end',alignItems:'center',px:'5px'}}>
                  <Fab onClick={handleWishListRemove} size="small" aria-label="delete" sx={{display: { xs: "block", md: "none" },justifyContent:"center",alignItems:'center'}}>
                      <DeleteIcon sx={{ width: 20, height: 20 ,mt:"5px"}} />
                  </Fab>
              </Box>

            <Box mt={2} px={2}>
              {/*<Box*/}
              {/*  sx={{*/}
              {/*    width: "100%",*/}
              {/*    mt: 1,*/}
              {/*    display: "flex",*/}
              {/*    gap: 1,*/}
              {/*    p: 2,*/}
              {/*    alignItems: "center",*/}
              {/*  }}*/}
              {/*>*/}

              {/*  */}
              {/*  <Button*/}
              {/*    width="auto"*/}
              {/*    height="auto"*/}
              {/*    variant={"outlined"}*/}
              {/*    onClick={handleWishListRemove}*/}
              {/*  >*/}
              {/*    <DeleteIcon sx={{ width: "20px", height: "20px" }} />*/}
              {/*  </Button>*/}
              {/*</Box>*/}
            </Box>
          </Grid>

          {/* Quantity and Delete */}
          <Grid
            item
            xs={2}
            lg={1}
            sx={{
              display: { xs: "none", md: "flex" },
              flexDirection: "column",
              justifyContent: "center",
              alignItems: "end",
              px: 2,
            }}
          >
            <Box
              sx={{ display: "flex", justifyContent: "end", cursor: "pointer" }}
              onClick={handleWishListRemove}
            >
              <DeleteIcon sx={{ width: "20px", height: "20px" }} />
            </Box>

            {/*<Box mt={2}>*/}
            {/*  <Button*/}
            {/*    fullWidth*/}
            {/*    variant={"contained"}*/}
            {/*    disabled={!isDisableBuyNow}*/}
            {/*    onClick={handleAddToCart}*/}
            {/*  >*/}
            {/*    Add To Cart*/}
            {/*  </Button>*/}
            {/*</Box>*/}
          </Grid>
        </Grid>
      </Card>

      {/* Chat Drawer */}
      <Drawer anchor="right" open={drawerOpen} onClose={toggleDrawer(false)}>
        <Box
          sx={{
            width: { md: 500 },
            height: "100vh",
            display: "flex",
            flexDirection: "column",
            padding: 2,
            backgroundColor: themeConfig.colors.background.paper,
          }}
        >
          {/* Header with Close Button */}
          <Box
            sx={{
              display: "flex",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 2,
            }}
          >
            <Avatar
              alt="Vendor"
              src={sellerProfilePic}
              sx={{ width: 40, height: 40 }}
            />
            <Typography variant="h6" fontWeight="bold">
              Chat with {sellerName}
            </Typography>
            <IconButton onClick={toggleDrawer(false)}>
              <Close />
            </IconButton>
          </Box>

          {/* Chat Messages */}
          <Box
            ref={listRef}
            sx={{
              flex: 1,
              overflowY: "auto",
              border: `1px solid ${themeConfig.colors.border}`,
              borderRadius: "8px",
              padding: 1,
              backgroundColor: theme.palette.grey[100],
            }}
          >
            <Box mb={2}>
              <OrderInquiryCard
                image={itemImage}
                itemName={item}
                productID={1}
                quantity={1}
                price={price}
              />
            </Box>

            {loadingMessages ? (
              <Box sx={{ display: "flex", justifyContent: "center", mt: 2 }}>
                <CircularProgress />
              </Box>
            ) : (
              messages.map((message, index) => {
                const formatDate = (dateString) => {
                  const date = new Date(dateString);
                  const day = String(date.getDate()).padStart(2, "0");
                  const month = String(date.getMonth() + 1).padStart(2, "0");
                  const year = date.getFullYear();
                  return `${day}/${month}/${year}`;
                };

                const messageDate = formatDate(message.created_datetime);
                const prevMessageDate =
                  index > 0
                    ? formatDate(messages[index - 1].created_datetime)
                    : null;

                return (
                  <React.Fragment key={message.id}>
                    {/* Show Date Divider when a new day starts */}
                    {index === 0 || messageDate !== prevMessageDate ? (
                      <Box sx={{ textAlign: "center", my: 1 }}>
                        <Typography
                          variant="caption"
                          sx={{
                            // backgroundColor: "#e0e0e0",
                            borderRadius: "8px",
                            padding: "4px 8px",
                            display: "inline-block",
                          }}
                        >
                          {messageDate}
                        </Typography>
                      </Box>
                    ) : null}

                    {/* Message Bubble */}
                    <Box
                      sx={{
                        display: "flex",
                        flexDirection: "column",
                        justifyContent:
                          message.sender_type === "USER"
                            ? "flex-end"
                            : "flex-start",
                        alignItems:
                          message.sender_type === "USER"
                            ? "flex-end"
                            : "flex-start",
                        mb: 2,
                      }}
                    >
                      {" "}
                      {message.document ? (
                        <Box
                          onClick={() => handleImageClick(message.document)}
                          sx={{ cursor: "pointer", width: "80%" }}
                        >
                          <img
                            src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                              message.document
                            }?type=chat-document`}
                            alt="Uploaded"
                            style={{
                              width: "100%",
                              borderRadius: "5px",
                              objectFit: "contain",
                            }}
                          />
                        </Box>
                      ) : (
                        <Typography
                          sx={{
                            p: 2,
                            bgcolor:
                              message.sender_type === "USER"
                                ? "primary.main"
                                : themeConfig.colors.background.paper,
                            color:
                              message.sender_type === "USER"
                                ? "white"
                                : "text.primary",
                            maxWidth: "100%",
                            borderRadius: "8px",
                          }}
                        >
                          <Typography variant="body1">
                            {message.message}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ display: "block", mt: 0.5, opacity: 0.7 }}
                          >
                            {new Date(
                              message.created_datetime
                            ).toLocaleTimeString("en-US", {
                              hour: "2-digit",
                              minute: "2-digit",
                              hour12: true,
                            })}
                          </Typography>
                        </Typography>
                      )}
                    </Box>
                  </React.Fragment>
                );
              })
            )}
          </Box>

          {/* Message Input */}
          <Box sx={{ display: "flex", marginTop: 2, flexDirection: "column" }}>
            <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
              <IconButton
                onClick={() => fileInputRef.current.click()}
                color="primary"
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
                onChange={(e) => setNewMessage(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    // Prevents shift+enter from triggering send
                    e.preventDefault();
                    handleSendMessage();
                  }
                }}
              />
              <IconButton
                onClick={handleSendMessage}
                disabled={!newMessage.trim()}
                color="primary"
              >
                <Send size={20} />
              </IconButton>
            </Box>
          </Box>
        </Box>
      </Drawer>

      <Dialog
        open={imageDialogOpen}
        onClose={() => setImageDialogOpen(false)}
        maxWidth="lg"
      >
        <img
          src={`${
            process.env.NEXT_PUBLIC_BASE_URL
          }/media/${imageToView}?type=chat-document`}
          alt="Preview"
          style={{ maxWidth: "90vw", maxHeight: "90vh", objectFit: "contain" }}
        />
      </Dialog>
    </>
  );
};

export default FavouriteItem;
