import React from "react";
import { Box, Grid, Typography } from "@mui/material";
import StarRatings from "react-star-ratings";
import ReviewCard from "../customer-review-card/ReviewCard.jsx";

function CustomerReview({reviews}) {
    // Access both product and reviews from the Outlet context
    // const { reviews } = useOutletContext();

    return (
        <>
            <Grid container spacing={2}>
                <Grid item xs={12}>
                    <Typography variant="h5" mt={2}>
                        Product Reviews
                    </Typography>
                </Grid>
                {reviews?.length > 0 ? (
                    reviews.map((review) => (
                        <Grid item xs={12} md={12} key={review.id}>
                            <Box sx={{ mt: 2 }}>
                                <ReviewCard
                                    reviewDescription={review.review_description}
                                    rating={review.rating}
                                    userName={review.user.name}
                                />
                            </Box>
                        </Grid>
                    ))
                ) : (
                    <Typography variant="body1" color="textSecondary" mt={2} ml={2}>
                        No reviews available for this product.
                    </Typography>
                )}
            </Grid>
        </>
    );
}

export default CustomerReview;
