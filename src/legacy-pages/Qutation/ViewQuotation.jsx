import useFormatPrice from "@/hooks/useShopCurrency.js";
import React, { useEffect, useState } from "react";
import { Box, Button, Grid, IconButton, Typography } from "@mui/material";
import { useTranslation } from "react-i18next";
import { useSelector } from "react-redux";
import emptyCart from "../../assets/emptyCart.png";
import QuotationService from "../../service/quotation/QuotationService.js";
import VendorCard from "../../components/quotation/MyQuotationVendorCard.jsx";
import { useLocation, useNavigate, useParams } from "@/lib/router";
import ArrowBackIcon from "@mui/icons-material/ArrowBack";
import { format } from "date-fns";
import {useThemeConfig} from "../../context/themeHooks.js";
import jsPDF from "jspdf";
import autoTable from "jspdf-autotable";
import { Download, FileDownload, Print } from "@mui/icons-material";

function ViewQuotationCart() {
  const formatPrice = useFormatPrice();
  const {themeConfig} = useThemeConfig();
  // const { subtotal, tax, shippingCost, discount, total } = calculateSummary();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const { quotation_id } = useParams();
  const { user: userAllDetails } = useSelector((state) => state.user);
  const location = useLocation();
  const [selectedItems, setSelectedItems] = useState({});
  const [cartProducts, setCartProducts] = useState([]);
  const [quotationData, setQuotationData] = useState(null);
  const [vendorData, setVendorData] = useState({});
  const [fileUploadLoading, setFileUploadLoading] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const formatDate = (dateString) => {
    if (!dateString) return "N/A";
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return "N/A";
      return format(date, "yyyy-MM-dd");
    } catch (error) {
      console.error("Error formatting date:", error);
      return "N/A";
    }
  };

  const formatDateForPDF = (dateString) => {
    const date = new Date(dateString);
    const formattedDate = format(date, "yyyy-MM-dd");
    const formattedTime = format(date, "HH:mm");
    return { date: formattedDate, time: formattedTime };
  };

  useEffect(() => {
    if (userAllDetails?.id) {
      fetchCartDetails(true);
    }
  }, [userAllDetails?.id]);

  const fetchCartDetails = async (isInitialFetch = false) => {
    try {
      setLoading(true);
      setError(null);

      const response = await QuotationService.viewQuotationRequest({
        quotation_request_id: quotation_id,
      });
      const quotationData = response?.data || [];
      console.log("quotationData zzzzzzz", quotationData);

      // Set quotation general data
      setQuotationData({
        id: quotationData.id,
        order_id: quotationData.order_id,
        end_date: quotationData.end_date,
        user: quotationData.user
      });

      const vendorGroups = quotationData.vendors?.map((vendorInfo) => ({
        vendor: vendorInfo.shop,
        end_date: vendorInfo.end_date,
        vendor_id: vendorInfo.vendor,
        items: vendorInfo.quotationRequestsProducts.map((product) => ({
          id: product.id,
          qty: product.qty,
          request_qty: product.request_qty,
          is_tax_included: product.is_tax_included,
          is_approved: product?.is_approved_user === "Y" && product?.is_approved_vendor === "Y", // Both should be approved
          is_approved_user: product?.is_approved_user,
          is_approved_vendor: product?.is_approved_vendor,
          status: product?.status,
          unread_msg_count: product?.unread_msg_count,
          purchase_price: product.purchase_price,
          payment_method: product.payment_method,
          shipping_method: product.shipping_method,
          quotation_validity_period: product.quotation_validity_period,
          product: product.product,
          productAttributeCombination: product.productAttributeCombination || null,
        })),
      })) || [];
      console.log("vendorGroups ", vendorGroups);
      setCartProducts(vendorGroups);
    } catch (err) {
      console.error("Error fetching cart details:", err.message);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleSelectProduct = (productId) => {
    setSelectedItems((prev) => ({
      ...prev,
      [productId]: !prev[productId],
    }));
  };

  const handleRemoveProduct = async (productId) => {
    try {
      // Update the backend
      await QuotationService.removeProductFromCart({
        user_id: userAllDetails?.id,
        product_id: productId,
      });
      await fetchCartDetails();
    } catch (error) {
      console.error("Error removing product from cart:", error.message);
    }
  };

  const handleVendorSelect = (vendorId, products) => {
    const isAllSelectedForVendor = products.every(
      (item) => selectedItems[item.id]
    );

    const updatedSelectedItems = { ...selectedItems };

    products.forEach((item) => {
      if (isAllSelectedForVendor) {
        delete updatedSelectedItems[item.id]; // Deselect all items under the vendor
      } else {
        updatedSelectedItems[item.id] = true; // Select all items under the vendor
      }
    });

    setSelectedItems(updatedSelectedItems);
  };

  const handleVendorCommentChange = (vendorId, comment) => {
    setVendorData((prev) => ({
      ...prev,
      [vendorId]: {
        ...prev[vendorId],
        comments: comment,
      },
    }));
  };

  const uploadFileToServer = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    formData.append("type", "quatation-document");

    try {
      const response = await QuotationService.uploadDocument(
        formData,
        userAllDetails?.id
      );
      console.log("File uploaded successfully:", response);
      return response; // Ensure it returns only the filename
    } catch (error) {
      console.error("Error uploading file:", error.message);
      return null;
    }
  };

  const handleVendorFileUpload = async (vendorId, files = []) => {
    try {
      setFileUploadLoading(true);
      if (!Array.isArray(files)) {
        console.error("Invalid files input. Expected an array.");
        return;
      }

      const uploadedFilenames = [];

      for (const file of files) {
        const filename = await uploadFileToServer(file);
        console.log("Uploaded Filename:", filename);
        if (filename) {
          uploadedFilenames.push(filename);
        }
      }
      console.log("Uploaded Filenames:", uploadedFilenames);
      setVendorData((prev) => ({
        ...prev,
        [vendorId]: {
          ...prev[vendorId],
          files: [...(prev[vendorId]?.files || []), ...uploadedFilenames],
        },
      }));
    } catch (error) {
    } finally {
      setFileUploadLoading(false);
    }
  };

  const handleVendorFileRemove = (vendorId, fileIndex) => {
    setVendorData((prev) => {
      const updatedFiles = [...(prev[vendorId]?.files || [])];
      updatedFiles.splice(fileIndex, 1); // Remove the specific file

      return {
        ...prev,
        [vendorId]: {
          ...prev[vendorId],
          files: updatedFiles, // Update vendor-specific file list
        },
      };
    });
  };

  // Helper function to load image and convert to base64
  const loadImageAsBase64 = (imageSrc) => {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.crossOrigin = 'anonymous';
      img.onload = function () {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        canvas.width = this.width;
        canvas.height = this.height;
        ctx.drawImage(this, 0, 0);
        try {
          const dataURL = canvas.toDataURL('image/jpeg', 0.8);
          resolve(dataURL);
        } catch (error) {
          reject(error);
        }
      };
      img.onerror = () => reject(new Error('Failed to load image'));
      img.src = imageSrc;
    });
  };


  // Add this function inside the ViewQuotationCart component
  // Update the downloadAllMessagesAsPDF function
  const downloadAllMessagesAsPDF = async () => {
    if (!cartProducts || cartProducts.length === 0) {
      alert("No vendors or products to download messages for!");
      return;
    }

    const doc = new jsPDF();
    let yPosition = 20;

    // Title
    doc.setFontSize(16);
    doc.setFont(undefined, 'bold');
    doc.text(`Quotation - Order: ${quotationData?.order_id || 'N/A'}`, 14, yPosition);
    yPosition += 10;
    doc.setFontSize(12);
    doc.text(`End Date: ${formatDate(quotationData?.end_date)}`, 14, yPosition);
    yPosition += 15;

    for (const [vendorIndex, vendorGroup] of cartProducts.entries()) {
      // Check if we need a new page
      if (yPosition > 250) {
        doc.addPage();
        yPosition = 20;
      }

      // Vendor header
      doc.setFontSize(14);
      doc.setFont(undefined, 'bold');
      doc.text(`Vendor: ${vendorGroup.vendor?.name || 'Unknown Vendor'}`, 14, yPosition);
      yPosition += 5;

      // Add BR Number below vendor name
      if (vendorGroup.vendor?.br_number) {
        doc.setFontSize(10);
        doc.setFont(undefined, 'normal');
        doc.text(`BR Number: ${vendorGroup.vendor.br_number}`, 14, yPosition);
        yPosition += 5;
      }

      // Vendor contact information
      doc.setFontSize(10);
      doc.setFont(undefined, 'normal');

      // Address
      const addressParts = [
        vendorGroup.vendor?.address_line1,
        vendorGroup.vendor?.address_line2,
        vendorGroup.vendor?.city,
        vendorGroup.vendor?.district
      ].filter(Boolean); // Remove empty/null values

      if (addressParts.length > 0) {
        const fullAddress = addressParts.join(', ');
        doc.text(`Address: ${fullAddress}`, 14, yPosition);
        yPosition += 5;
      }

      // Contact numbers
      const contactNumbers = [
        vendorGroup.vendor?.contact,
        vendorGroup.vendor?.contact2
      ].filter(Boolean); // Remove empty/null values

      if (contactNumbers.length > 0) {
        const contacts = contactNumbers.join(' / ');
        doc.text(`Contact: ${contacts}`, 14, yPosition);
        yPosition += 5;
      }

      yPosition += 5; // Extra spacing after vendor info


      for (const [productIndex, product] of vendorGroup.items.entries()) {
        // Check if we need a new page for product section
        if (yPosition > 200) {
          doc.addPage();
          yPosition = 20;
        }

        // Product Image
        const productImg = product.productAttributeCombination === null
          ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product?.product?.thumbnail}?type=brand`
          : `${process.env.NEXT_PUBLIC_BASE_URL}/media/${product?.productAttributeCombination?.image}?type=brand`;

        let imageYPosition = yPosition;

        try {
          const imageBase64 = await loadImageAsBase64(productImg);
          // Add product image (positioned on the right side)
          doc.addImage(imageBase64, 'JPEG', 15, imageYPosition, 40, 40);
        } catch (imageError) {
          console.warn('Could not load product image:', imageError);
          // Draw a placeholder rectangle if image fails to load
          doc.setDrawColor(200, 200, 200);
          doc.setFillColor(240, 240, 240);
          doc.rect(15, imageYPosition, 40, 40, 'FD');
          doc.setFontSize(8);
          doc.text('No Image', 20, imageYPosition + 22);
        }

        // Product Information Table (positioned on the left side)
        const productName = product.product?.name || 'Unknown Product';
        const variationName = product.productAttributeCombination?.variation || '';
        const fullProductName = variationName ? `${productName} - ${variationName}` : productName;

        // Short Description
        const description = product.product?.short_description || 'No description available';
        // const truncatedDesc = description.length > 80 ? description.substring(0, 80) + '...' : description;

        // Pricing Information
        const acceptedAmount = product?.purchase_price || 0;
        const quantity = product?.qty || 0;
        const totalAmount = acceptedAmount * quantity;
        const isTaxIncluded = product?.is_tax_included;
        const validityPeriod = product?.quotation_validity_period
          ? formatDate(product.quotation_validity_period)
          : 'Not specified';

        // Create product info table data
        const productTableData = [
          ['Product Name', fullProductName],
          ['Description', description],
          ['Validity Period', validityPeriod],
          ['Accepted Amount', formatPrice(acceptedAmount)],
          ['Accepted Qty', quantity.toString()],
          ['Total Amount', formatPrice(totalAmount)],
          ['Tax', isTaxIncluded === 'Y' ? 'Included' : isTaxIncluded === 'N' ? 'Excluded' : 'Not Specified']
        ];

        // Add product information table
        autoTable(doc, {
          startY: yPosition,
          body: productTableData,
          styles: {
            fontSize: 9,
            cellPadding: 2,
          },
          columnStyles: {
            0: {
              cellWidth: 35,
              fontStyle: 'bold',
              fillColor: [240, 240, 240]
            },
            1: {
              cellWidth: 100,
              cellPadding: 2
            },
          },
          margin: { left: 60, right: 14 }, // Right margin to leave space for image
          theme: 'grid',
          tableLineColor: [200, 200, 200],
          tableLineWidth: 0.1,
        });

        // Update yPosition to be after the table
        yPosition = Math.max(doc.lastAutoTable.finalY + 10, imageYPosition + 45);

        // Messages Section Header
        doc.setFontSize(12);
        doc.setFont(undefined, 'bold');
        doc.text(`Chat Report:`, 14, yPosition);
        yPosition += 5;

        try {
          // Fetch messages for this product
          const response = await QuotationService.quotationMessageGet({
            quotation_request_id: parseInt(quotation_id, 10),
            quotationProductId: product.id,
            userId: userAllDetails?.id,
            vendorId: vendorGroup.vendor_id,
            page: 1,
            limit: 50,
          });

          const messagesData = response?.data?.data;
          console.log("Messages Data:", messagesData);

          if (Array.isArray(messagesData) && messagesData.length > 0) {
            const sortedMessages = messagesData.sort(
              (a, b) => new Date(a.created_datetime) - new Date(b.created_datetime)
            );

            const tableData = sortedMessages.map((msg, index) => {
              const { date, time } = formatDateForPDF(msg.created_datetime);
              return [
                index + 1,
                date,
                time,
                msg.message || 'Document/Image',
                msg.sender_type === "USER" ? userAllDetails?.name : vendorGroup.vendor?.name,
              ];
            });

            autoTable(doc, {
              startY: yPosition,
              head: [["#", "Date", "Time", "Message", "Sender"]],
              body: tableData,
              styles: { fontSize: 8 },
              headStyles: { fillColor: themeConfig.colors.primary.darker, textColor: [255, 255, 255] },
              columnStyles: {
                0: { cellWidth: 10 },
                1: { cellWidth: 25 },
                2: { cellWidth: 20 },
                3: { cellWidth: 'auto' },
                4: { cellWidth: 35 },
              },
              margin: { left: 14 },
            });

            yPosition = doc.lastAutoTable.finalY + 10;
          } else {
            doc.setFontSize(10);
            doc.setFont(undefined, 'normal');
            doc.text("No messages found for this product", 20, yPosition);
            yPosition += 10;
          }
        } catch (error) {
          console.error(`Error fetching messages for product ${product.id}:`, error);

          doc.setFontSize(10);
          doc.setFont(undefined, 'normal');
          doc.text("No messages found for this product", 20, yPosition);
          yPosition += 10;
        }

        // Add spacing and separator line
        yPosition += 8;
        if (productIndex < vendorGroup.items.length - 1) {
          if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
          }
          doc.setLineWidth(0.2);
          doc.setDrawColor(200, 200, 200);
          doc.line(20, yPosition, 190, yPosition);
          yPosition += 10;
        }
      }

        // Add thick horizontal line between vendors (except for the last vendor)
        if (vendorIndex < cartProducts.length - 1) {
          if (yPosition > 270) {
            doc.addPage();
            yPosition = 20;
          }
          doc.setLineWidth(0.8);
          doc.setDrawColor(0, 0, 0);
          doc.line(14, yPosition, 196, yPosition);
          yPosition += 15;
        }
      }

      // Save the PDF
      const fileName = `Quotation_Report_${quotationData?.order_id || 'Unknown'}_${format(new Date(), 'yyyy-MM-dd')}.pdf`;
      doc.save(fileName);
    };

    // Update the print button click handler
    const handlePrintReport = () => {
      downloadAllMessagesAsPDF();
    };

    return (
      <>
        <Grid container spacing={1} alignItems="center">
          <Grid item>
            <IconButton onClick={() => navigate(-1)}>
              <ArrowBackIcon />
            </IconButton>
          </Grid>
          <Grid item>
            <Typography variant="h6" fontWeight={600}>
              Quotation View - Order: {quotationData?.order_id || null} | End Date: {formatDate(quotationData?.end_date) || null}
            </Typography>
          </Grid>
          <Grid item sx={{ display: "flex", flexGrow: 1, justifyContent: "flex-end" }}>
            <Button
              variant="contained"
              startIcon={<Download />}
              onClick={handlePrintReport}
              sx={{ mr: 1 }}
            >
              Download Report
            </Button>
          </Grid>
        </Grid >
        <Box
          id="scrollableDiv"
          sx={{
            overflowY: "auto",
            padding: "16px",
            backgroundColor: themeConfig.colors.background.neutral,
            borderRadius: "8px",
            height: "510px",
            mt: "2px",
          }}
        >
          {/* {cartProducts[0].end_date ? cartProducts[0].end_date && (
          <Typography
            textAlign="start"
            variant="subtitle1"
            mb={1}
            ml={3}
            sx={{ fontSize: { xs: "14px", md: "16px" } }}
          >
            End Date: <b>{formatDate(cartProducts[0].end_date)}</b>
          </Typography>
        ) : null} */}
          <Grid container spacing={2}>
            <Grid item xs={12}>
              {cartProducts.length === 0 ? (
                <Box
                  sx={{
                    display: "flex",
                    flexDirection: "column",
                    alignItems: "center",
                    justifyContent: "center",
                    height: "100%",
                  }}
                >
                  <img src={emptyCart} width="70px" />
                  <Typography variant="body2" color="textSecondary">
                    There are no products in your quotation
                  </Typography>
                </Box>
              ) : (
                cartProducts.map((vendorGroup, index) => (
                  <VendorCard
                    key={index}
                    quotation_id={quotation_id}
                    vendor={vendorGroup.vendor}
                    products={vendorGroup.items}
                    end_date={vendorGroup.end_date}
                    selectedItems={selectedItems}
                    userAllDetails={userAllDetails}
                    toggleProduct={() => handleSelectProduct(vendorGroup)}
                    handleSelectProduct={handleSelectProduct}
                    removeProduct={handleRemoveProduct}
                    fetchCartDetails={fetchCartDetails}
                    handleVendorSelect={handleVendorSelect}
                    handleCommentChange={(comment) =>
                      handleVendorCommentChange(vendorGroup.vendor.id, comment)
                    }
                    handleFileUpload={(files) =>
                      handleVendorFileUpload(vendorGroup.vendor.id, files)
                    }
                    handleFileRemove={(vendorId, fileIndex) =>
                      handleVendorFileRemove(vendorGroup.vendor.id, fileIndex)
                    }
                    fileUploadLoading={fileUploadLoading}
                    status={vendorGroup.items.some(item => item.status)}
                    isVendorApproved={vendorGroup.items.some(item => item.is_approved_vendor)}
                    isUserApproved={vendorGroup.items.some(item => item.is_approved_user)}
                  />
                ))
              )}
            </Grid>
            {/* <Grid item xs={12} sm={4} md={2}>
            <Box
              sx={{ border: "1px solid #E0E0E0", borderRadius: "10px", p: 1 }}
            >
              <Grid container spacing={0} mt={0}>
                <Grid item xs={12}></Grid>
              </Grid>
            </Box>
          </Grid> */}
          </Grid>
        </Box>
      </>
    );
  }

  export default ViewQuotationCart;
