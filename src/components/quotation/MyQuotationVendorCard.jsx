import {
  Avatar,
  Box,
  CircularProgress,
  Dialog,
  Drawer,
  IconButton,
  TextField,
  Typography,
} from "@mui/material";
import { useTheme } from "@emotion/react";
import { useThemeConfig } from "../../context/themeHooks.js";
import React, { useCallback, useEffect, useRef, useState } from "react";
import ReviewsItem from "../item_cards/review-item-my-quotation-card";
import { FileDown, ImagePlus } from "lucide-react";
import { Close, Send } from "@mui/icons-material";
import { useSelector } from "react-redux";
import QuotationService from "../../service/quotation/QuotationService";
import MessageService from "../../service/messaging/Messaging";
import OrderInquiryCard from "../hot-card/ProductInquireCard.jsx";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { format } from "date-fns";
// eslint-disable-next-line react/prop-types
const VendorCard = ({ vendor, products, quotation_id, isVendorApproved, isUserApproved, status, onUnreadCountUpdate }) => {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [newMessage, setNewMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const fileInputRef = useRef(null);
  const listRef = useRef(null);
  const theme = useTheme();
  const { themeConfig } = useThemeConfig();
  const { user: userAllDetails } = useSelector((state) => state.user);
  const [selectedItem, setSelectedItem] = useState(null);
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [imageToView, setImageToView] = useState(null);
  const [viewImageType, setViewImageType] = useState("image");
  const [localUnreadCounts, setLocalUnreadCounts] = useState({});

  useEffect(() => {
    const initialCounts = {};
    products?.forEach(item => {
      if (item.unread_msg_count > 0) {
        initialCounts[item.id] = item.unread_msg_count;
      }
    });
    setLocalUnreadCounts(initialCounts);
  }, [products]);

  const fetchMessages = useCallback(
    async (quotationProductId) => {
      if (!userAllDetails?.id) return;
      setLoadingMessages(true);
      try {
        const response = await QuotationService.quotationMessageGet({
          quotation_request_id: parseInt(quotation_id, 10),
          quotationProductId: quotationProductId,
          userId: userAllDetails?.id,
          vendorId: vendor?.vendor?.id,
          page: 1,
          limit: 50,
        });
        const messagesData = response?.data?.data || [];
        setMessages(
          messagesData.sort(
            (a, b) =>
              new Date(a.created_datetime) - new Date(b.created_datetime)
          )
        );
        console.log("Message data :", messagesData)

        setLocalUnreadCounts(prev => ({
          ...prev,
          [quotationProductId]: 0
        }));

        // Notify parent component about the count update
        if (onUnreadCountUpdate) {
          onUnreadCountUpdate(quotationProductId, 0);
        }

      } catch (error) {
        console.error("Error fetching messages:", error);
      } finally {
        setLoadingMessages(false);
      }
    },
    [userAllDetails?.id, vendor.id, quotation_id, onUnreadCountUpdate]
  );

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const formattedDate = format(date, "yyyy-MM-dd");
    const formattedTime = format(date, "HH:mm");
    return { date: formattedDate, time: formattedTime };
  };

  const formatDate2 = (dateString) => {
    return format(new Date(dateString), "yyyy-MM-dd");
  };

  const downloadMessagesAsPDF = (messages, vendor) => {
    // Check if messages data exists
    if (!messages || messages.length === 0) {
      alert("No messages to download!");
      return;
    }

    const doc = new jsPDF();
    if (vendor?.name) {
      doc.text(`${vendor.name} - Messages`, 14, 10); // Display vendor name
    } else {
      doc.text("Messages", 14, 10); // Fallback if vendor name is not available
    }

    // Mapping the required fields for the table
    const tableData = messages.map((msg, index) => {
      const { date, time } = formatDate(msg.created_datetime);
      return [
        index + 1,
        date, // Date (separated)
        time, // Time (separated)
        msg.message, // Message
        msg.sender_type === "USER" ? userAllDetails?.name : vendor?.name, // Sender Type
      ];
    });

    // Adding the table to the PDF
    autoTable(doc, {
      head: [["#", "Date", "Time", "Message", "Sender Type"]],
      body: tableData,
      styles: {
        fontSize: 9,
      },
      headStyles: {
        fillColor: themeConfig.colors.primary.darker,
        textColor: [255, 255, 255], // White text color for contrast
      },
      columnStyles: {
        0: { cellWidth: 7 }, // # column
        1: { cellWidth: 25 }, // Date column
        2: { cellWidth: 16 }, // Time column
        3: { cellWidth: 'auto' }, // Message column (auto-width)
        4: { cellWidth: 37 }, // Sender Type column (increased width)
      },
    });

    // Create a dynamic filename using vendor name
    const fileName = vendor?.name
      ? `${vendor.name} - messages.pdf`
      : "messages.pdf";

    // Saving the PDF document with the dynamic filename
    doc.save(fileName);
  };

  useEffect(() => {
    if (listRef.current) {
      listRef.current.scrollTop = listRef.current.scrollHeight;
    }
  }, [messages]);

  const handleSendMessage = async () => {
    if (!newMessage.trim() || !userAllDetails?.id) return;
    const tempMessage = {
      userId: userAllDetails.id,
      vendorId: vendor?.vendor?.id,
      senderType: "USER",
      sender_type: "USER",
      message: newMessage,
      created_datetime: new Date().toISOString(),
      isTemporary: true,
    };
    setMessages((prev) => [...prev, tempMessage]);
    setNewMessage("");
    try {
      const response = await QuotationService.quotationMessageSend({
        quotation_request_id: quotation_id,
        quotationProductId: selectedItem?.id,
        userId: userAllDetails.id,
        vendorId: vendor?.vendor?.id,
        senderType: "USER",
        message: newMessage,
      });
      if (response.data.status === 201) {
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === tempMessage.id ? response.data.data : msg
          )
        );
      }
    } catch (error) {
      console.error("Error sending message:", error);
    }
  };


  const toggleDrawer = (open, item) => () => {
    setDrawerOpen(open);
    if (open) {
      console.log(item);
      setSelectedItem(item);
      fetchMessages(item?.id);
    }

  };

  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("type", "quatation-document");

      const response = await MessageService.uploadImage(
        formData,
        userAllDetails?.id
      );
      if (response) {
        const tempMessage = {
          userId: userAllDetails.id,
          vendorId: vendor?.vendor?.id,
          sender_type: "USER",
          document: response,
          message: response,
          created_datetime: new Date().toISOString(),
          isTemporary: true,
        };
        setMessages((prev) => [...prev, tempMessage]);
        try {
          const response2 = await QuotationService.quotationMessageSend({
            quotation_request_id: quotation_id,
            userId: userAllDetails.id,
            vendorId: vendor?.vendor?.id,
            senderType: "USER",
            document: response,
            message: response,
            quotationProductId: selectedItem?.id,
            chatType: "QUOTATION",
          });
        } catch (error) {
          console.error("Error sending message:", error);
        }
      }
    } catch (error) {
      console.error("Error uploading file:", error);
    }
  };

  const handleImageClick = (imageSrc, type) => {
    console.log(type);
    setImageToView(imageSrc);
    setViewImageType(type);
    setImageDialogOpen(true);
  };

  useEffect(() => {
    console.log(" step 2 isUserApproved:", isUserApproved);
    console.log(" step 3 isVedorApproved:", isVendorApproved);
  }, [isUserApproved, isVendorApproved]);

  return (
    <Box
      sx={{
        p: 2,
        border: `1px solid ${themeConfig.colors.border}`,
        borderRadius: "10px",
        bgcolor: themeConfig.colors.background.paper,
        // height: "100%",
        mb: 2.5,
      }}
    >
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          justifyContent: "flex-start",
          alignItems: "start",
        }}
      >
        <Box display={"flex"} alignItems={"center"} gap={1}>
          <Avatar
            src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${
              vendor?.image
            }?type=profile`}
            alt="vendor logo"
            sx={{ width: 50, height: 50 }}
          />
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              justifyContent: "flex-start",
              alignItems: "start",
            }}
          >
            <Typography variant="h6" fontWeight={500} color={"grey"}>
              Seller : {vendor?.name}
            </Typography>
          </Box>
        </Box>
      </Box>
      <Box pl={3} mt={3}>
        {products?.map((item) => {
          const product = item?.product;
          const variationId = item?.productAttributeCombination?.id;
          const variation = item?.productAttributeCombination;
          const variationName = item?.productAttributeCombination?.variation;
          // eslint-disable-next-line no-unused-vars
          const vendorApproved = isVendorApproved;
          // eslint-disable-next-line no-unused-vars
          const userApproved = isUserApproved;

          // Get the current unread count (local state overrides original)
          const currentUnreadCount = localUnreadCounts[item.id] !== undefined
            ? localUnreadCounts[item.id]
            : item.unread_msg_count || 0;

          return (
            <Box
              key={item?.id}
              sx={{ display: "flex", alignItems: "start", gap: 1 }}
            >
              {product ? (
                <ReviewsItem
                  product={product}
                  item={{
                    ...item,
                    unread_msg_count: currentUnreadCount // Pass the updated count
                  }}
                  productImg={
                    variation?.image
                      ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                          variation.image
                        }?type=brand`
                      : product.thumbnail
                      ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                          product.thumbnail
                        }?type=brand`
                      : ProductImage
                  }
                  productTitle={product.name || "No Title"}
                  variationName={item?.productAttributeCombination?.variation}
                  id={product.id}
                  userId={userAllDetails?.id}
                  initialQuantity={item?.quantity}
                  description={product?.short_description}
                  is_tax_included={product?.is_tax_included}
                  toggleDrawer={toggleDrawer(true, item)}
                  isUserApproved={userApproved}
                  isVendorApproved={vendorApproved}
                  status={status}
                  isDeleted={product.is_deleted}
                />
              ) : (
                <></>
              )}
            </Box>
          );
        })}
      </Box>
      {/* Drawer for Chat */}
      <Drawer anchor="right" open={drawerOpen} onClose={toggleDrawer(false)}>
        <Box
          sx={{
            width: { md: 500 },
            height: "95vh",
            display: "flex",
            flexDirection: "column",
            padding: 2,
            backgroundColor: themeConfig.colors.background.paper,
          }}
        >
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
              src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                vendor?.image
              }?type=profile`}
              sx={{ width: 40, height: 40 }}
            />
            <Typography variant="h6" fontWeight="bold">
              Chat with {vendor?.name}
            </Typography>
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
              padding: 1,
              backgroundColor: theme.palette.grey[100],
            }}
          >
            <Box mb={2}>
              <OrderInquiryCard
                image={
                  selectedItem?.productAttributeCombination === null
                    ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                        selectedItem?.product?.thumbnail
                      }?type=brand`
                    : `${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                        selectedItem?.productAttributeCombination.image
                      }?type=brand`
                }
                itemName={selectedItem?.product?.name}
                orderStatus={
                  selectedItem?.is_approved !== "N" ? "Approved" : "Pending"
                }
                quantity={selectedItem?.qty}
                orderID={selectedItem?.id}
                productID={selectedItem?.product?.id}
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
                      {message.document ? (
                        <Box
                          onClick={() =>
                            handleImageClick(
                              `${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                                message.document
                              }?type=quatation-document`,
                              message?.document?.split(".").pop().toLowerCase()
                            )
                          }
                          sx={{
                            cursor: "pointer",
                            width: "80%",
                            bgcolor:
                              message.sender_type === "USER"
                                ? "primary.main"
                                : themeConfig.colors.background.paper,
                            color:
                              message.sender_type === "USER"
                                ? "white"
                                : "text.primary",
                            borderRadius: "8px",
                          }}
                        >
                          {message.document?.endsWith(".pdf") ? (
                            <Box
                              sx={{
                                bgcolor: themeConfig.colors.border,
                                borderRadius: "5px",
                                padding: 2,
                                textAlign: "center",
                              }}
                            >
                              <Typography variant="body2" color="primary">
                                📄 Click to view PDF
                              </Typography>
                            </Box>
                          ) : (
                            <>
                              <img
                                src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                                  message.document
                                }?type=quatation-document`}
                                alt="Uploaded"
                                style={{
                                  width: "100%",
                                  borderRadius: "5px",
                                  objectFit: "contain",
                                }}
                              />
                            </>
                          )}
                          <Typography
                            px={1}
                            mt={0.5}
                            fontSize={11}
                            textAlign={
                              message.sender_type === "USER" ? "right" : "left"
                            }
                          >
                            {message.document}
                          </Typography>
                          <Typography
                            textAlign={
                              message.sender_type === "USER" ? "right" : "left"
                            }
                            px={1}
                            mb={1}
                            variant="caption"
                            sx={{ display: "block", mt: 0.5, opacity: 0.7 }}
                          >
                            {new Date(
                              message.created_datetime
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </Typography>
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
                            {message?.message}
                          </Typography>
                          <Typography
                            variant="caption"
                            sx={{ display: "block", mt: 0.5, opacity: 0.7 }}
                          >
                            {new Date(
                              message.created_datetime
                            ).toLocaleTimeString([], {
                              hour: "2-digit",
                              minute: "2-digit",
                            })}
                          </Typography>
                        </Typography>
                      )}
                      {message?.quotationRequestDocuments &&
                        message?.quotationRequestDocuments?.map((doc) => {
                          const fileExtension = doc?.fileName
                            ?.split(".")
                            .pop()
                            .toLowerCase();
                          const isPDF = fileExtension === "pdf";
                          const fileUrl = `${
                            process.env.NEXT_PUBLIC_BASE_URL
                          }/media/${doc?.fileName}?type=quatation-document`;

                          return (
                            <Box
                              key={doc?.fileName}
                              sx={{
                                cursor: "pointer",
                                width: "80%",
                                mt: 1,
                              }}
                              onClick={() =>
                                handleImageClick(fileUrl, fileExtension)
                              }
                            >
                              {isPDF ? (
                                <Box
                                  sx={{
                                    bgcolor: themeConfig.colors.border,
                                    borderRadius: "5px",
                                    padding: 2,
                                    textAlign: "center",
                                  }}
                                >
                                  <Typography variant="body2" mb={2}>
                                    {doc?.fileName}
                                  </Typography>
                                  <Typography variant="body2" color="primary">
                                    📄 Click to view PDF
                                  </Typography>
                                </Box>
                              ) : (
                                <img
                                  src={fileUrl}
                                  alt="Uploaded"
                                  style={{
                                    width: "100%",
                                    borderRadius: "5px",
                                    objectFit: "contain",
                                  }}
                                />
                              )}
                            </Box>
                          );
                        })}
                    </Box>
                  </React.Fragment>
                );
              })
            )}
          </Box>
          <Box sx={{ display: "flex", marginTop: 2, flexDirection: "column" }}>
            <Box sx={{ display: "flex", alignItems: "center", mt: 1 }}>
              <IconButton
                onClick={() => fileInputRef.current.click()}
                color="primary"
              >
                <ImagePlus size={24} />
              </IconButton>

              <IconButton
                color="primary"
                onClick={() => downloadMessagesAsPDF(messages, vendor)} // Pass the `messages` state directly
              >
                <FileDown size={24} />
              </IconButton>

              <input
                type="file"
                accept="image/*,application/pdf"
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
                onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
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
        fullWidth
      >
        {viewImageType === "pdf" ? (
          <iframe
            src={imageToView}
            title="PDF Preview"
            width="100%"
            height="600px"
            style={{ border: "none", height: "95vh" }}
          ></iframe>
        ) : (
          <img
            src={imageToView}
            alt="Preview"
            style={{
              maxWidth: "90vw",
              maxHeight: "90vh",
              objectFit: "contain",
            }}
          />
        )}
      </Dialog>
    </Box>
  );
};

export default VendorCard;
