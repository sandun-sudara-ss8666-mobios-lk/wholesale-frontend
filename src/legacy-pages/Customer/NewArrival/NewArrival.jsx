import { NEW_ARRIVAL_PRODUCTS } from "../../../utils/constants.js";
import ProductCard from "../../../components/hot-card/ProductCards/ProductCard/index.jsx";
import { Grid } from "@mui/material";

export default function NewArrival() {
  return (
    <>
      <Grid container sx={{ mt: 4, mb: 4 }}>
        {NEW_ARRIVAL_PRODUCTS.map((product) => (
          <Grid
            item
            xs={12}
            sm={4}
            md={3}
            lg={2.4}
            key={product.id}
            sx={{ p: 1 }}
          >
            <ProductCard
              productType={product?.product_type?.name}
              productImg={product.productImg}
              productTitle={product.productTitle}
              price={product.price}
              strikePrice={product.strikePrice}
              discount={product.discount}
            />
          </Grid>
        ))}
      </Grid>
    </>
  );
}
