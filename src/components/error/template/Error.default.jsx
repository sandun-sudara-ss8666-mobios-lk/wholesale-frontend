import {ErrorTemplateProps} from "../Error.type.js";
import {Box, Typography} from "@mui/material";
import {useTheme} from "@mui/material/styles";
import ErrorImg from "../../../../public/buddy404.png";

const ErrorDefault = ({pageContent}) => {
    const theme = useTheme();

    return (
        <Box
            display="flex"
            alignItems="center"
            flexDirection="column"
            width="100vw"
            height="100vh"
            sx={{overflow: "hidden", mt: 5}}
        >
            <Typography sx={{
                fontSize: "1.5rem",
                fontWeight: "bold",
                textAlign: "center"
            }}> {pageContent?.title_1}</Typography>
            <Typography sx={{
                fontSize: "3.5rem",
                fontWeight: "bold",
                textAlign: "center",
                color: theme.palette.primary.main
            }}>{pageContent?.title_2}</Typography>
            <Typography sx={{
                fontSize: "1.2rem",
                fontWeight: "bold",
                textAlign: "center"
            }}>{pageContent?.title_3}</Typography>
            <Box
                width={'50%'}
                component="img"
                src={pageContent?.image ? `${process.env.NEXT_PUBLIC_BASE_URL}/media/${pageContent.image}?type=logo` : ErrorImg.src}
                alt="Page not found"
            />
        </Box>
    );
};

ErrorDefault.propTypes = ErrorTemplateProps;

export default ErrorDefault;
