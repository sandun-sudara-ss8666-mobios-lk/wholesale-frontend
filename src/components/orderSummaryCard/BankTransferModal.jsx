import React, { useState, useRef } from "react";
import PropTypes from "prop-types";
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Typography,
  Button,
  IconButton,
  Tooltip,
  Alert,
  CircularProgress,
  Divider,
  TextField,
  InputAdornment,
  Chip,
} from "@mui/material";
import AccountBalanceIcon from "@mui/icons-material/AccountBalance";
import ContentCopyIcon from "@mui/icons-material/ContentCopy";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import CloseIcon from "@mui/icons-material/Close";
import DeleteOutlineIcon from "@mui/icons-material/DeleteOutline";
import PictureAsPdfIcon from "@mui/icons-material/PictureAsPdf";
import ImageIcon from "@mui/icons-material/Image";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import DescriptionIcon from "@mui/icons-material/Description";
import AccessTimeFilledIcon from "@mui/icons-material/AccessTimeFilled";
import MarkEmailReadIcon from "@mui/icons-material/MarkEmailRead";
import StorefrontIcon from "@mui/icons-material/Storefront";
import VisibilityIcon from "@mui/icons-material/Visibility";
import InfoOutlinedIcon from "@mui/icons-material/InfoOutlined";
import { useThemeConfig } from "../../context/themeHooks.js";
import useFormatPrice from "@/hooks/useShopCurrency.js";

const MAX_FILE_SIZE_MB = 2;
const MAX_FILE_SIZE_BYTES = MAX_FILE_SIZE_MB * 1024 * 1024;
const ACCEPTED_FILE_TYPES = [
  "image/jpeg",
  "image/jpg",
  "image/png",
  "image/webp",
  "application/pdf",
];

const formatFileSize = (bytes) => {
  if (!bytes || bytes === 0) return "0 Bytes";
  const k = 1024;
  const sizes = ["Bytes", "KB", "MB", "GB"];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(2))} ${sizes[i]}`;
};

export default function BankTransferModal({
  open,
  onClose,
  bankDetails,
  orderTotal,
  file,
  transactionReference = "",
  notes = "",
  customerEmail = "",
  submittedOrderData = null,
  onFileChange,
  onTransactionReferenceChange,
  onNotesChange,
  onConfirm,
  onDone,
  onViewOrder,
  isSubmitting = false,
  loadingBankDetails = false,
  isLoggedIn = false,
}) {
  const formatPrice = useFormatPrice();
  const { themeConfig } = useThemeConfig();
  const fileInputRef = useRef(null);

  const [copiedField, setCopiedField] = useState(null);
  const [isDragOver, setIsDragOver] = useState(false);
  const [fileError, setFileError] = useState(null);
  const [txnRef, setTxnRef] = useState(transactionReference || "");
  const [userNotes, setUserNotes] = useState(notes || "");
  const [localSubmittedOrder, setLocalSubmittedOrder] = useState(null);

  React.useEffect(() => {
    if (open) {
      setTxnRef(transactionReference || "");
      setUserNotes(notes || "");
      if (!submittedOrderData) {
        setLocalSubmittedOrder(null);
      }
    }
  }, [open, transactionReference, notes, submittedOrderData]);

  const activeSubmittedOrder = submittedOrderData || localSubmittedOrder;
  const isPendingView = Boolean(activeSubmittedOrder);

  const primaryColor = themeConfig?.colors?.primary?.main || "#2563EB";
  const paperBg = themeConfig?.colors?.background?.paper || "#FFFFFF";
  const textColor = themeConfig?.colors?.text?.primary || "#111827";
  const secondaryTextColor = themeConfig?.colors?.text?.secondary || "#6B7280";
  const borderColor = themeConfig?.colors?.border || "#E5E7EB";

  const handleClose = () => {
    if (isPendingView) {
      if (onDone) {
        onDone();
      } else {
        onClose();
      }
    } else {
      onClose();
    }
  };

  const handleCopy = (text, fieldKey) => {
    if (!text) return;
    navigator.clipboard.writeText(String(text));
    setCopiedField(fieldKey);
    setTimeout(() => {
      setCopiedField(null);
    }, 2000);
  };

  const validateAndSetFile = (selectedFile) => {
    setFileError(null);
    if (!selectedFile) return;

    if (!ACCEPTED_FILE_TYPES.includes(selectedFile.type)) {
      setFileError("Please upload a valid image (JPG, PNG, WEBP) or a PDF file.");
      return;
    }

    if (selectedFile.size > MAX_FILE_SIZE_BYTES) {
      setFileError(`File size exceeds ${MAX_FILE_SIZE_MB}MB limit. Please choose a smaller file.`);
      return;
    }

    if (onFileChange) {
      onFileChange(selectedFile);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragOver(false);
    const droppedFile = e.dataTransfer.files?.[0];
    if (droppedFile) {
      validateAndSetFile(droppedFile);
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => {
    setIsDragOver(false);
  };

  const handleFileInputChange = (e) => {
    const chosenFile = e.target.files?.[0];
    if (chosenFile) {
      validateAndSetFile(chosenFile);
    }
  };

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
    if (onFileChange) {
      onFileChange(null);
    }
  };

  const handleConfirmOrder = async () => {
    if (!file) {
      setFileError("Please upload your bank transfer or deposit slip before placing the order.");
      return;
    }
    if (file.size > MAX_FILE_SIZE_BYTES) {
      setFileError(`File size exceeds ${MAX_FILE_SIZE_MB}MB limit. Please choose a smaller file.`);
      return;
    }
    if (onConfirm) {
      const result = await onConfirm({
        file,
        transaction_reference: txnRef.trim(),
        notes: userNotes.trim(),
      });
      if (result && result.success && result.orderId) {
        setLocalSubmittedOrder(result);
      }
    }
  };

  const isPdf = file?.type === "application/pdf";
  const filePreviewUrl = file && !isPdf ? URL.createObjectURL(file) : null;

  return (
    <Dialog
      open={open}
      onClose={isSubmitting ? undefined : handleClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: "16px",
          backgroundColor: paperBg,
          color: textColor,
          boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)",
          overflow: "hidden",
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "18px 24px",
          borderBottom: `1px solid ${borderColor}`,
          backgroundColor: paperBg,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 1.5 }}>
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 42,
              height: 42,
              borderRadius: "12px",
              backgroundColor: isPendingView ? "#F59E0B1A" : `${primaryColor}15`,
              color: isPendingView ? "#D97706" : primaryColor,
            }}
          >
            {isPendingView ? (
              <AccessTimeFilledIcon sx={{ fontSize: 24 }} />
            ) : (
              <AccountBalanceIcon />
            )}
          </Box>
          <Box>
            <Typography variant="h6" fontWeight="700" sx={{ fontSize: "1.1rem", lineHeight: 1.2 }}>
              {isPendingView ? "Order Pending Vendor Approval" : "Bank Transfer / Deposit"}
            </Typography>
            <Typography variant="caption" sx={{ color: secondaryTextColor }}>
              {isPendingView
                ? "Payment slip uploaded • Verification in progress"
                : "Transfer order amount & upload receipt slip"}
            </Typography>
          </Box>
        </Box>
        <IconButton
          onClick={handleClose}
          disabled={isSubmitting}
          size="small"
          sx={{
            color: secondaryTextColor,
            "&:hover": { color: textColor, backgroundColor: `${primaryColor}10` },
          }}
        >
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      {isPendingView ? (
        <DialogContent sx={{ padding: "22px 24px", display: "flex", flexDirection: "column", gap: 2.5 }}>
          {/* 1. Payment Slip Uploaded Success Notice */}
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              padding: "14px 18px",
              borderRadius: "12px",
              backgroundColor: "#10B98114",
              border: "1px solid #10B9813A",
            }}
          >
            <CheckCircleIcon sx={{ color: "#10B981", fontSize: 24, flexShrink: 0 }} />
            <Box>
              <Typography variant="subtitle2" fontWeight="700" sx={{ color: "#065F46" }}>
                Payment Slip Uploaded Successfully!
              </Typography>
              <Typography variant="caption" sx={{ color: "#047857" }}>
                Your deposit receipt has been received and attached to your order.
              </Typography>
            </Box>
          </Box>

          {/* 2. Order Reference & Pending Status Card */}
          <Box
            sx={{
              borderRadius: "14px",
              border: `1px solid ${borderColor}`,
              backgroundColor: `${primaryColor}04`,
              padding: "18px 20px",
              display: "flex",
              flexDirection: "column",
              gap: 1.5,
            }}
          >
            {/* Order ID & Status Badge */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: 1 }}>
              <Box>
                <Typography variant="caption" sx={{ color: secondaryTextColor, fontWeight: 500, display: "block" }}>
                  Order Number
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.75 }}>
                  <Typography variant="h6" fontWeight="800" sx={{ color: textColor, letterSpacing: "0.5px" }}>
                    #{activeSubmittedOrder.orderId}
                  </Typography>
                  <Tooltip title={copiedField === "order_id" ? "Copied!" : "Copy Order ID"} placement="top">
                    <IconButton
                      size="small"
                      onClick={() => handleCopy(activeSubmittedOrder.orderId, "order_id")}
                      sx={{
                        padding: "4px",
                        color: copiedField === "order_id" ? "#10B981" : secondaryTextColor,
                        "&:hover": { backgroundColor: `${primaryColor}15`, color: primaryColor },
                      }}
                    >
                      {copiedField === "order_id" ? (
                        <CheckCircleIcon sx={{ fontSize: 16 }} />
                      ) : (
                        <ContentCopyIcon sx={{ fontSize: 16 }} />
                      )}
                    </IconButton>
                  </Tooltip>
                </Box>
              </Box>

              <Chip
                icon={<AccessTimeFilledIcon sx={{ fontSize: "16px !important", color: "#D97706 !important" }} />}
                label="Pending Vendor Approval"
                sx={{
                  fontWeight: 700,
                  fontSize: "0.8rem",
                  backgroundColor: "#FEF3C7",
                  color: "#B45309",
                  border: "1px solid #FCD34D",
                  padding: "4px 6px",
                  borderRadius: "8px",
                }}
              />
            </Box>

            <Divider sx={{ opacity: 0.6 }} />

            {/* Payment Method */}
            <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <Typography variant="caption" sx={{ color: secondaryTextColor, fontWeight: 500 }}>
                Payment Method
              </Typography>
              <Typography variant="body2" fontWeight="700" sx={{ color: textColor }}>
                Bank Transfer / Deposit
              </Typography>
            </Box>

            {/* Total Payable */}
            {orderTotal !== undefined && orderTotal !== null && (
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" sx={{ color: secondaryTextColor, fontWeight: 500 }}>
                  Total Payable
                </Typography>
                <Typography variant="body1" fontWeight="800" sx={{ color: primaryColor }}>
                  {formatPrice(orderTotal)}
                </Typography>
              </Box>
            )}

            <Divider sx={{ opacity: 0.6 }} />

            {/* Vendor Acceptance Notice */}
            <Box sx={{ display: "flex", alignItems: "flex-start", gap: 1.25 }}>
              <InfoOutlinedIcon sx={{ color: "#D97706", fontSize: 20, mt: 0.2, flexShrink: 0 }} />
              <Typography variant="body2" sx={{ color: textColor, lineHeight: 1.5, fontSize: "0.86rem" }}>
                <strong>Notice:</strong> Your order cannot be confirmed immediately. The order will be confirmed once the vendor verifies and accepts your payment.
              </Typography>
            </Box>
          </Box>

          {/* 3. Email Notification Card */}
          <Box
            sx={{
              borderRadius: "14px",
              border: "1px solid #3B82F635",
              backgroundColor: "#3B82F60A",
              padding: "18px 20px",
              display: "flex",
              alignItems: "flex-start",
              gap: 1.75,
            }}
          >
            <MarkEmailReadIcon sx={{ color: "#2563EB", fontSize: 26, mt: 0.25, flexShrink: 0 }} />
            <Box sx={{ display: "flex", flexDirection: "column", gap: 0.5 }}>
              <Typography variant="subtitle2" fontWeight="700" sx={{ color: "#1D4ED8", fontSize: "0.95rem" }}>
                Check Your Email for Order Details
              </Typography>
              <Typography variant="body2" sx={{ color: textColor, lineHeight: 1.55, fontSize: "0.86rem" }}>
                Full order details and an order receipt have been sent to your email
                {activeSubmittedOrder.email || customerEmail ? (
                  <strong> ({activeSubmittedOrder.email || customerEmail})</strong>
                ) : (
                  ""
                )}.
              </Typography>
              <Typography variant="body2" sx={{ color: textColor, lineHeight: 1.55, fontSize: "0.86rem", mt: 0.5 }}>
                Please view your email inbox (and spam folder) to see your ordered items, billing summary, and to track future confirmation status updates.
              </Typography>
            </Box>
          </Box>
        </DialogContent>
      ) : (
        <DialogContent sx={{ padding: "20px 24px", display: "flex", flexDirection: "column", gap: 2.5 }}>
        {/* Total Payable Banner */}
        {orderTotal !== undefined && orderTotal !== null && (
          <Box
            sx={{
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              padding: "12px 18px",
              borderRadius: "12px",
              backgroundColor: `${primaryColor}0D`,
              border: `1px dashed ${primaryColor}40`,
            }}
          >
            <Typography variant="body2" fontWeight="600" sx={{ color: textColor }}>
              Total Payable Amount:
            </Typography>
            <Typography variant="h6" fontWeight="800" sx={{ color: primaryColor }}>
              {formatPrice(orderTotal)}
            </Typography>
          </Box>
        )}

        {/* Bank Details Card */}
        <Box>
          <Typography
            variant="caption"
            fontWeight="700"
            sx={{ textTransform: "uppercase", letterSpacing: "0.5px", color: secondaryTextColor, mb: 1, display: "block" }}
          >
            Vendor Bank Details
          </Typography>

          {loadingBankDetails ? (
            <Box sx={{ display: "flex", alignItems: "center", justifyContent: "center", p: 3, gap: 1.5 }}>
              <CircularProgress size={24} sx={{ color: primaryColor }} />
              <Typography variant="body2" sx={{ color: secondaryTextColor }}>
                Fetching bank account details...
              </Typography>
            </Box>
          ) : !bankDetails ? (
            <Alert severity="warning" sx={{ borderRadius: "10px" }}>
              Vendor bank details are not configured yet. Please contact the store or choose Cash on Delivery / Card payment.
            </Alert>
          ) : (
            <Box
              sx={{
                borderRadius: "14px",
                border: `1px solid ${borderColor}`,
                backgroundColor: `${primaryColor}05`,
                padding: "16px",
                display: "flex",
                flexDirection: "column",
                gap: 1.25,
              }}
            >
              {/* Bank Name */}
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" sx={{ color: secondaryTextColor, fontWeight: 500 }}>
                  Bank Name
                </Typography>
                <Typography variant="body2" fontWeight="700" sx={{ color: textColor }}>
                  {bankDetails?.bank_name || "N/A"}
                </Typography>
              </Box>
              <Divider sx={{ opacity: 0.6 }} />

              {/* Account Number with Copy */}
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" sx={{ color: secondaryTextColor, fontWeight: 500 }}>
                  Account Number
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
                  <Typography
                    variant="body1"
                    fontWeight="800"
                    sx={{
                      fontFamily: "monospace",
                      letterSpacing: "1px",
                      color: primaryColor,
                    }}
                  >
                    {bankDetails?.account_no || "N/A"}
                  </Typography>
                  {bankDetails?.account_no && (
                    <Tooltip
                      title={copiedField === "account_no" ? "Copied!" : "Copy Account Number"}
                      placement="top"
                    >
                      <IconButton
                        size="small"
                        onClick={() => handleCopy(bankDetails.account_no, "account_no")}
                        sx={{
                          padding: "4px",
                          color: copiedField === "account_no" ? "#10B981" : primaryColor,
                          backgroundColor: `${primaryColor}15`,
                          "&:hover": { backgroundColor: `${primaryColor}25` },
                        }}
                      >
                        {copiedField === "account_no" ? (
                          <CheckCircleIcon sx={{ fontSize: "16px" }} />
                        ) : (
                          <ContentCopyIcon sx={{ fontSize: "16px" }} />
                        )}
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
              <Divider sx={{ opacity: 0.6 }} />

              {/* Account Holder Name */}
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" sx={{ color: secondaryTextColor, fontWeight: 500 }}>
                  Account Holder
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                  <Typography variant="body2" fontWeight="600" sx={{ color: textColor }}>
                    {bankDetails?.holder_name || "N/A"}
                  </Typography>
                  {bankDetails?.holder_name && (
                    <Tooltip
                      title={copiedField === "holder_name" ? "Copied!" : "Copy Name"}
                      placement="top"
                    >
                      <IconButton
                        size="small"
                        onClick={() => handleCopy(bankDetails.holder_name, "holder_name")}
                        sx={{ padding: "3px", color: secondaryTextColor }}
                      >
                        {copiedField === "holder_name" ? (
                          <CheckCircleIcon sx={{ fontSize: "14px", color: "#10B981" }} />
                        ) : (
                          <ContentCopyIcon sx={{ fontSize: "14px" }} />
                        )}
                      </IconButton>
                    </Tooltip>
                  )}
                </Box>
              </Box>
              <Divider sx={{ opacity: 0.6 }} />

              {/* Branch */}
              <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <Typography variant="caption" sx={{ color: secondaryTextColor, fontWeight: 500 }}>
                  Branch
                </Typography>
                <Typography variant="body2" fontWeight="600" sx={{ color: textColor }}>
                  {bankDetails?.branch || "N/A"}
                </Typography>
              </Box>

              {/* Optional Bank Code / Branch Code */}
              {bankDetails?.bank_code && (
                <>
                  <Divider sx={{ opacity: 0.6 }} />
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography variant="caption" sx={{ color: secondaryTextColor, fontWeight: 500 }}>
                      Bank Code
                    </Typography>
                    <Typography variant="body2" fontWeight="600" sx={{ color: textColor }}>
                      {bankDetails.bank_code}
                    </Typography>
                  </Box>
                </>
              )}
              {bankDetails?.branch_code && (
                <>
                  <Divider sx={{ opacity: 0.6 }} />
                  <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <Typography variant="caption" sx={{ color: secondaryTextColor, fontWeight: 500 }}>
                      Branch Code
                    </Typography>
                    <Typography variant="body2" fontWeight="600" sx={{ color: textColor }}>
                      {bankDetails.branch_code}
                    </Typography>
                  </Box>
                </>
              )}
            </Box>
          )}
        </Box>

        {/* Upload Bank Slip Section */}
        <Box>
          <Box sx={{ display: "flex", justifyContent: "space-between", alignItems: "center", mb: 1 }}>
            <Typography
              variant="caption"
              fontWeight="700"
              sx={{ textTransform: "uppercase", letterSpacing: "0.5px", color: secondaryTextColor }}
            >
              Upload Deposit / Transfer Slip <span style={{ color: "#EF4444" }}>*</span>
            </Typography>
            <Typography variant="caption" sx={{ color: secondaryTextColor }}>
              JPG, PNG, WEBP, PDF (Max {MAX_FILE_SIZE_MB}MB)
            </Typography>
          </Box>

          <input
            ref={fileInputRef}
            type="file"
            accept="image/jpeg,image/png,image/webp,image/jpg,application/pdf"
            onChange={handleFileInputChange}
            style={{ display: "none" }}
          />

          {!file ? (
            /* Dropzone when no file is selected */
            <Box
              onDrop={handleDrop}
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onClick={() => fileInputRef.current?.click()}
              sx={{
                borderRadius: "14px",
                border: `2px dashed ${isDragOver ? primaryColor : borderColor}`,
                backgroundColor: isDragOver ? `${primaryColor}0A` : paperBg,
                padding: "24px 16px",
                textAlign: "center",
                cursor: "pointer",
                transition: "all 0.2s ease-in-out",
                "&:hover": {
                  borderColor: primaryColor,
                  backgroundColor: `${primaryColor}05`,
                },
              }}
            >
              <Box
                sx={{
                  display: "inline-flex",
                  alignItems: "center",
                  justifyContent: "center",
                  width: 48,
                  height: 48,
                  borderRadius: "50%",
                  backgroundColor: `${primaryColor}15`,
                  color: primaryColor,
                  mb: 1.5,
                }}
              >
                <CloudUploadIcon fontSize="medium" />
              </Box>
              <Typography variant="body2" fontWeight="600" sx={{ color: textColor, mb: 0.5 }}>
                Click to browse or drag & drop slip here
              </Typography>
              <Typography variant="caption" sx={{ color: secondaryTextColor }}>
                Upload a screenshot or scan of your bank payment slip
              </Typography>
            </Box>
          ) : (
            /* Selected File Preview Card */
            <Box
              sx={{
                borderRadius: "14px",
                border: `1px solid ${borderColor}`,
                backgroundColor: `${primaryColor}06`,
                padding: "14px",
                display: "flex",
                alignItems: "center",
                gap: 1.5,
              }}
            >
              {/* Thumbnail or Icon */}
              {isPdf ? (
                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: "8px",
                    backgroundColor: "#EF444415",
                    color: "#EF4444",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <PictureAsPdfIcon fontSize="medium" />
                </Box>
              ) : filePreviewUrl ? (
                <Box
                  component="img"
                  src={filePreviewUrl}
                  alt="Bank slip preview"
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: "8px",
                    objectFit: "cover",
                    border: `1px solid ${borderColor}`,
                    flexShrink: 0,
                  }}
                />
              ) : (
                <Box
                  sx={{
                    width: 52,
                    height: 52,
                    borderRadius: "8px",
                    backgroundColor: `${primaryColor}15`,
                    color: primaryColor,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  <ImageIcon fontSize="medium" />
                </Box>
              )}

              {/* File Info */}
              <Box sx={{ flex: 1, minWidth: 0 }}>
                <Typography
                  variant="body2"
                  fontWeight="600"
                  noWrap
                  sx={{ color: textColor }}
                >
                  {file.name}
                </Typography>
                <Box sx={{ display: "flex", alignItems: "center", gap: 1, mt: 0.25 }}>
                  <Typography variant="caption" sx={{ color: secondaryTextColor }}>
                    {formatFileSize(file.size)}
                  </Typography>
                  <Box
                    sx={{
                      display: "inline-flex",
                      alignItems: "center",
                      gap: 0.4,
                      color: "#10B981",
                      fontSize: "0.75rem",
                      fontWeight: 600,
                    }}
                  >
                    <CheckCircleIcon sx={{ fontSize: "14px" }} />
                    Attached
                  </Box>
                </Box>
              </Box>

              {/* Change / Remove Action */}
              <Box sx={{ display: "flex", alignItems: "center", gap: 0.5 }}>
                <Button
                  size="small"
                  onClick={() => fileInputRef.current?.click()}
                  sx={{
                    fontSize: "0.75rem",
                    textTransform: "none",
                    color: primaryColor,
                    p: "4px 8px",
                  }}
                >
                  Change
                </Button>
                <IconButton
                  size="small"
                  onClick={handleRemoveFile}
                  sx={{
                    color: "#EF4444",
                    "&:hover": { backgroundColor: "#EF444415" },
                  }}
                >
                  <DeleteOutlineIcon fontSize="small" />
                </IconButton>
              </Box>
            </Box>
          )}

          {fileError && (
            <Alert severity="error" sx={{ mt: 1.5, borderRadius: "10px", fontSize: "0.82rem" }}>
              {fileError}
            </Alert>
          )}
        </Box>

        {/* Transaction Reference & Notes Section */}
        <Box sx={{ display: "flex", flexDirection: "column", gap: 1.75 }}>
          <Box>
            <Typography
              variant="caption"
              fontWeight="700"
              sx={{
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                color: secondaryTextColor,
                mb: 0.75,
                display: "block",
              }}
            >
              Transaction Reference
            </Typography>
            <TextField
              fullWidth
              size="small"
              placeholder="e.g. TXN9847120"
              value={txnRef}
              onChange={(e) => {
                setTxnRef(e.target.value);
                if (onTransactionReferenceChange) {
                  onTransactionReferenceChange(e.target.value);
                }
              }}
              disabled={isSubmitting}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <ReceiptLongIcon sx={{ color: secondaryTextColor, fontSize: 18 }} />
                  </InputAdornment>
                ),
              }}
              helperText="Optional: Your bank transaction ID or deposit slip reference number"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "10px",
                  backgroundColor: paperBg,
                  fontSize: "0.875rem",
                  "&:hover fieldset": {
                    borderColor: primaryColor,
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: primaryColor,
                  },
                },
                "& .MuiFormHelperText-root": {
                  fontSize: "0.72rem",
                  color: secondaryTextColor,
                  mt: 0.5,
                },
              }}
            />
          </Box>

          <Box>
            <Typography
              variant="caption"
              fontWeight="700"
              sx={{
                textTransform: "uppercase",
                letterSpacing: "0.5px",
                color: secondaryTextColor,
                mb: 0.75,
                display: "block",
              }}
            >
              Notes
            </Typography>
            <TextField
              fullWidth
              size="small"
              multiline
              rows={2}
              placeholder="e.g. Paid via online banking app"
              value={userNotes}
              onChange={(e) => {
                setUserNotes(e.target.value);
                if (onNotesChange) {
                  onNotesChange(e.target.value);
                }
              }}
              disabled={isSubmitting}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start" sx={{ alignSelf: "flex-start", mt: 1 }}>
                    <DescriptionIcon sx={{ color: secondaryTextColor, fontSize: 18 }} />
                  </InputAdornment>
                ),
              }}
              helperText="Optional: Any notes regarding your bank deposit or transfer"
              sx={{
                "& .MuiOutlinedInput-root": {
                  borderRadius: "10px",
                  backgroundColor: paperBg,
                  fontSize: "0.875rem",
                  "&:hover fieldset": {
                    borderColor: primaryColor,
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: primaryColor,
                  },
                },
                "& .MuiFormHelperText-root": {
                  fontSize: "0.72rem",
                  color: secondaryTextColor,
                  mt: 0.5,
                },
              }}
            />
          </Box>
        </Box>
      </DialogContent>
    )}

      {/* Footer Actions */}
      <DialogActions
        sx={{
          padding: "16px 24px",
          borderTop: `1px solid ${borderColor}`,
          backgroundColor: paperBg,
          display: "flex",
          justifyContent:
            isPendingView && isLoggedIn
              ? "space-between"
              : isPendingView
              ? "flex-end"
              : "space-between",
          gap: 1.5,
        }}
      >
        {isPendingView ? (
          <>
            {isLoggedIn && (
              <Button
                variant="outlined"
                onClick={() => {
                  if (onViewOrder) {
                    onViewOrder(activeSubmittedOrder.orderId);
                  } else if (onDone) {
                    onDone();
                  }
                }}
                startIcon={<VisibilityIcon />}
                sx={{
                  borderRadius: "10px",
                  borderColor: borderColor,
                  color: textColor,
                  textTransform: "none",
                  fontWeight: 600,
                  padding: "8px 18px",
                  "&:hover": {
                    borderColor: primaryColor,
                    backgroundColor: `${primaryColor}08`,
                    color: primaryColor,
                  },
                }}
              >
                View Order Details
              </Button>
            )}

            <Button
              variant="contained"
              onClick={handleClose}
              startIcon={<StorefrontIcon />}
              sx={{
                borderRadius: "10px",
                backgroundColor: primaryColor,
                color: "#FFFFFF",
                textTransform: "none",
                fontWeight: 700,
                padding: "8px 24px",
                boxShadow: `0 4px 12px ${primaryColor}40`,
                "&:hover": {
                  backgroundColor: primaryColor,
                  opacity: 0.9,
                },
              }}
            >
              Continue Shopping
            </Button>
          </>
        ) : (
          <>
            <Button
              variant="outlined"
              onClick={onClose}
              disabled={isSubmitting}
              sx={{
                borderRadius: "10px",
                borderColor: borderColor,
                color: textColor,
                textTransform: "none",
                fontWeight: 600,
                padding: "8px 18px",
                "&:hover": {
                  borderColor: textColor,
                  backgroundColor: `${textColor}08`,
                },
              }}
            >
              Back
            </Button>

            <Button
              variant="contained"
              onClick={handleConfirmOrder}
              disabled={isSubmitting || loadingBankDetails || !bankDetails}
              startIcon={
                isSubmitting ? (
                  <CircularProgress size={18} color="inherit" />
                ) : (
                  <CheckCircleIcon />
                )
              }
              sx={{
                borderRadius: "10px",
                backgroundColor: primaryColor,
                color: "#FFFFFF",
                textTransform: "none",
                fontWeight: 700,
                padding: "8px 24px",
                boxShadow: `0 4px 12px ${primaryColor}40`,
                "&:hover": {
                  backgroundColor: primaryColor,
                  opacity: 0.9,
                },
                "&:disabled": {
                  opacity: 0.6,
                },
              }}
            >
              {isSubmitting ? "Uploading..." : "Upload Payment Slip"}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
}

BankTransferModal.propTypes = {
  open: PropTypes.bool.isRequired,
  onClose: PropTypes.func.isRequired,
  bankDetails: PropTypes.shape({
    id: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    bank_name: PropTypes.string,
    bank_code: PropTypes.string,
    branch: PropTypes.string,
    branch_code: PropTypes.string,
    holder_name: PropTypes.string,
    account_no: PropTypes.string,
  }),
  orderTotal: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
  file: PropTypes.instanceOf(File),
  transactionReference: PropTypes.string,
  notes: PropTypes.string,
  customerEmail: PropTypes.string,
  submittedOrderData: PropTypes.shape({
    orderId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    email: PropTypes.string,
    total: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
    isGuest: PropTypes.bool,
  }),
  onFileChange: PropTypes.func.isRequired,
  onTransactionReferenceChange: PropTypes.func,
  onNotesChange: PropTypes.func,
  onConfirm: PropTypes.func.isRequired,
  onDone: PropTypes.func,
  onViewOrder: PropTypes.func,
  isSubmitting: PropTypes.bool,
  loadingBankDetails: PropTypes.bool,
  isLoggedIn: PropTypes.bool,
};
