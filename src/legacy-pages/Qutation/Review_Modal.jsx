import React, { useState } from "react";
import {
    Dialog,
    DialogTitle,
    DialogContent,
    DialogActions,
    Typography,
    Checkbox,
    FormControlLabel,
    Button,
    TextField,
    Box,
} from "@mui/material";
import { Rating } from "@mui/material";
import RateReviewIcon from "@mui/icons-material/RateReview";
import ProductsService from "../../service/product/ProductsService";
import { useSelector } from "react-redux";
import Swal from "sweetalert2";
import { Link } from "@/lib/router";

const ReviewPopup = ({ open, onClose, productID }) => {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");
    const [agree, setAgree] = useState(false);
    const [loading, setLoading] = useState(false);
    const { user: userAllDetails } = useSelector((state) => state.user);

    const resetForm = () => {
        setRating(0); // Reset to default rating
        setComment(""); // Clear comment
        setAgree(false); // Reset agreement checkbox
        // Reset any other state variables you have in your form
    };

    const handleSubmit = async () => {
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

        if (!agree) {
            Toast.fire({
                icon: "warning",
                title: "Agreement Required",
                text: "You must agree to the terms and conditions.",
            }); return;
        }

        setLoading(true);

        try {
            const reviewData = {
                product_id: productID,
                user_id: userAllDetails.id,
                rating: rating,
                review_description: comment,
                images: [], // Add images if applicable
            };


            await ProductsService.addReviews(reviewData);
            console.log("ReviewData: ", reviewData)
            Toast.fire({
                icon: "success",
                title: "Success!",
                text: "Review submitted successfully!",
            });

            resetForm();
            onClose();
        } catch (error) {
            console.error("Error submitting review:", error);
            Toast.fire({
                icon: "error",
                title: "Submission Failed",
                text: "Failed to submit review. Please try again.",
            });
        } finally {
            setLoading(false);
        }
    };

    return (
        <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
            <DialogTitle>
                <Box display="flex" alignItems="center" gap={1}>
                    <RateReviewIcon fontSize="large" />
                    <Typography variant="h6" fontWeight="bold">
                        GIVE FEEDBACK
                    </Typography>
                </Box>
            </DialogTitle>
            <DialogContent>
                <Typography variant="body2" color="textSecondary" gutterBottom>
                    We’d love your feedback! Please rate the product and share your experience.
                </Typography>
                <Box display="flex" justifyContent="center" my={2}>
                    <Rating
                        value={rating}
                        onChange={(event, newValue) => setRating(newValue)}
                    />
                </Box>
                <Typography variant="body2" fontWeight="bold">
                    Your Review
                </Typography>
                <TextField
                    fullWidth
                    multiline
                    minRows={4}
                    variant="outlined"
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    sx={{ mt: 1 }}
                />
                <FormControlLabel
                    control={<Checkbox checked={agree} onChange={(e) => setAgree(e.target.checked)} />}
                    label={
                        <Typography variant="body2">
                            I agree to the{" "}
                            <Link to="/terms-and-conditions" target="_blank" rel="noopener noreferrer" style={{ color: "inherit", textDecoration: "underline" }}>
                                Terms & Conditions
                            </Link>
                        </Typography>
                    }
                    sx={{ mt: 2 }}
                />
            </DialogContent>
            <DialogActions>
                <Button onClick={onClose} variant="outlined" color="primary">
                    CANCEL
                </Button>
                <Button onClick={handleSubmit} variant="contained" color="primary" disabled={!agree || loading}>
                    {loading ? "Submitting..." : "SUBMIT"}
                </Button>
            </DialogActions>
        </Dialog>
    );
};

export default ReviewPopup;
