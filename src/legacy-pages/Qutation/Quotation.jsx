import {Grid, useMediaQuery, useTheme} from "@mui/material";
import {VENDOR_OPTIONS} from "../../utils/constants.js";
import UserCategories from "../../components/categories/UserCategories.jsx";
import ProductContainer from "../../components/container/ProductContainer/index.jsx";
import store from "@/store/store.js";


function Quotation({children}) {
    const theme = useTheme();
    const isMobile = useMediaQuery(theme.breakpoints.down('md'));
    const isSmall = useMediaQuery("(max-width: 375px)");
    const isMedium = useMediaQuery("(min-width: 376px) and (max-width: 1199px)");
    const isLarge = useMediaQuery("(min-width: 1200px) and (max-width: 1999px)");
    const isExtraLarge = useMediaQuery("(min-width: 2000px)");
    let token = store.getState()?.user?.user?.access_token;

    const getPageLimit = () => {
        if (isSmall) return 4; // 320px to 375px
        if (isMedium) return 4; // 376px to 1199px
        if (isLarge) return 6; // 1200px to 1499px
        if (isExtraLarge) return 6; // 1500px and forward
        return 1; // Default limit
    };

    return (
        // <Box sx={{ }}>

        <Grid container spacing={2} sx={{height: "100%"}} mt={2}>
            <Grid item xs={3} lg={3} xl={2} sx={{display: {xs: "none", md: "block", lg: "block"}}}>

                <UserCategories heading="Accounts" dataSource={VENDOR_OPTIONS}/>
            </Grid>
            <Grid item xs={isMobile ? 12 : 9} lg={9} xl={10}>
                {children}
            </Grid>

            {token && token !== "undefined" && (

                <Grid item md={12}  >
                    <ProductContainer
                        title="RECOMMENDED PRODUCTS"
                        type="RECOMMENDED_PRODUCTS"
                        limit={getPageLimit()}
                        smallMedium={6}
                        medium={3}
                        large={2}
                        extraLarge={2}
                        // requestParams={{ category_id: 1 }}
                        viewAllLink={`/view-all/${"RECOMMENDED_PRODUCTS"}`}
                    />
                </Grid>
            )}


        </Grid>
// </Box>

    )
}

export default Quotation
