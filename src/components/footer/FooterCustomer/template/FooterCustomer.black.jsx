import {Box, Container, Grid, Link as MuiLink, Stack, Typography} from "@mui/material";
import PropTypes from "prop-types";
import {Link as RouterLink} from "@/lib/router";
import {FooterCustomerTemplateProps, logoPropsType, normalizedFooterLinkType} from "../FooterCustomer.type.js";
import DynamicImage from "../../../DynamicImage.jsx";

const FooterLink = ({link, color, hoverColor, fontSize}) => (
    <MuiLink
        component={link.isExternal ? "a" : RouterLink}
        to={link.isExternal ? undefined : link.to}
        href={link.isExternal ? link.to : undefined}
        target={link.isExternal ? "_blank" : "_self"}
        rel={link.isExternal ? "noopener noreferrer" : undefined}
        sx={{
            color,
            fontSize,
            textDecoration: "none",
            display: "flex",
            alignItems: "center",
            textAlign: "center",
            gap: link.icon ? 0.5 : 0,
            py: {xs: 0.25, md: 0},
            transition: "color 0.2s ease",
            "&:hover": {
                color: hoverColor,
                textDecoration: "underline",
            },
        }}
    >
        {link.icon}
        {link.label}
    </MuiLink>
);

const FooterLogo = ({logoProps, themeConfig}) => {
    if (logoProps?.hasCustomLogo) {
        return (
            <DynamicImage
                src={logoProps.src}
                alt={logoProps.alt}
                sx={{
                    width: {xs: 50, sm: 60, md: 70, lg: 80},
                    height: {xs: 50, sm: 60, md: 70, lg: 80},
                    marginBottom: "12px",
                    borderRadius: logoProps?.borderRadius || themeConfig?.logoRadius || undefined,
                    objectFit: "contain",
                }}
            />
        );
    }

    return (
        <DynamicImage
            src={logoProps?.src}
            alt={logoProps?.alt || themeConfig.brandName}
            sx={{
                width: {xs: 50, sm: 60, md: 70, lg: 80},
                height: {xs: 50, sm: 60, md: 70, lg: 80},
                marginBottom: "12px",
                borderRadius: logoProps?.borderRadius || themeConfig?.logoRadius || undefined,
                objectFit: "contain",
            }}
        />
    );
};

const FooterCustomerBlack = ({logoProps, columns, aboutText, copyright, footerStyles, policyLinks, socialLinks, themeConfig}) => (
    <Box component="footer" sx={{width: "100%"}}>
        <Box
            sx={{
                backgroundColor: footerStyles.bg,
                borderTop: "1px solid rgba(255,255,255,0.08)",
                py: {xs: 2, sm: 3, md: 4},
                width: "100%",
            }}
        >
            <Container maxWidth="xl" disableGutters>
                <Grid
                    container
                    spacing={{xs: 3, sm: 4, md: 2}}
                    sx={{
                        display: "flex",
                        flexDirection: {xs: "column", md: "row"},
                        justifyContent: "space-between",
                        px: {xs: 2, sm: 3, md: 4, lg: 6, xl: 8},
                    }}
                >
                    <Grid item xs={12} md={4} lg={3}>
                        <Box
                            sx={{
                                display: "flex",
                                flexDirection: "column",
                                alignItems: {xs: "center", md: "flex-start"},
                                textAlign: {xs: "center", md: "left"},
                                mb: {xs: 2, md: 0},
                                pr: {md: 2},
                            }}
                        >
                            <FooterLogo logoProps={logoProps} themeConfig={themeConfig}/>
                            {aboutText && (
                                <Typography
                                    variant="body2"
                                    sx={{
                                        color: footerStyles.text,
                                        textAlign: {xs: "center", md: "justify"},
                                        maxWidth: {xs: "100%", sm: "80%", md: "95%"},
                                        fontSize: {xs: "11px", sm: "12px", md: "13px", lg: "14px"},
                                        lineHeight: {xs: 1.4, md: 1.8},
                                        whiteSpace: "pre-line",
                                        px: {xs: 1, sm: 0},
                                    }}
                                >
                                    {aboutText}
                                </Typography>
                            )}
                        </Box>
                    </Grid>

                    <Grid item xs={12} md={8} lg={9}>
                        <Grid container spacing={{xs: 2, sm: 3, md: 2}} justifyContent={{xs: "center", md: "flex-end"}}>
                            {columns.map((column, index) => (
                                <Grid
                                    item
                                    xs={6}
                                    sm={4}
                                    md={Math.floor(12 / Math.min(columns.length, 4))}
                                    lg={Math.floor(12 / Math.min(columns.length, 4))}
                                    key={`${column.title}-${index}`}
                                    sx={{display: "flex", flexDirection: "column", alignItems: {xs: "center", sm: "center", md: "flex-start"}}}
                                >
                                    <Typography
                                        variant="h6"
                                        gutterBottom
                                        sx={{
                                            color: footerStyles.accent,
                                            fontFamily: "serif",
                                            fontWeight: 600,
                                            fontSize: {xs: "13px", sm: "14px", md: "15px", lg: "16px"},
                                            textAlign: {xs: "center", md: "left"},
                                            mb: {xs: 1, md: 1.5},
                                            whiteSpace: "nowrap",
                                        }}
                                    >
                                        {column.title}
                                    </Typography>
                                    <Stack spacing={{xs: 0.5, sm: 0.75, md: 1}} alignItems={{xs: "center", md: "flex-start"}}>
                                        {column.links?.map((link, linkIndex) => (
                                            <FooterLink
                                                key={`${link.label}-${linkIndex}`}
                                                link={link}
                                                color={footerStyles.text}
                                                hoverColor={footerStyles.linkHover}
                                                fontSize={{xs: "11px", sm: "12px", md: "13px", lg: "14px"}}
                                            />
                                        ))}
                                    </Stack>
                                </Grid>
                            ))}
                        </Grid>
                    </Grid>
                </Grid>
            </Container>
        </Box>

        <Box sx={{backgroundColor: footerStyles.bottomBg, width: "100%"}}>
            <Container maxWidth="xl" disableGutters>
                <Stack
                    direction={{xs: "column", sm: "column", md: "row"}}
                    sx={{
                        py: {xs: 1.5, sm: 2, md: 2},
                        alignItems: "center",
                        justifyContent: "space-between",
                        px: {xs: 2, sm: 3, md: 4, lg: 6, xl: 8},
                        gap: {xs: 1.5, sm: 2, md: 0},
                        flexWrap: "wrap",
                    }}
                >
                    <Typography
                        variant="body2"
                        sx={{
                            color: "white",
                            textAlign: "center",
                            fontSize: {xs: "10px", sm: "11px", md: "12px", lg: "14px"},
                            order: {xs: 3, md: 1},
                            width: {xs: "100%", md: "auto"},
                        }}
                    >
                        {copyright}
                    </Typography>

                    <Stack direction="row" spacing={{xs: 0.5, sm: 1, md: 1.5}} alignItems="center" sx={{justifyContent: "center", order: {xs: 1, md: 2}, flexWrap: "wrap"}}>
                        {policyLinks.map((link, index) => (
                            <Box key={link.to} sx={{display: "flex", alignItems: "center"}}>
                                <MuiLink component={RouterLink} to={link.to} sx={{textDecoration: "none", color: "white", "&:hover": {textDecoration: "underline"}}}>
                                    <Typography variant="body2" sx={{cursor: "pointer", fontSize: {xs: "10px", sm: "11px", md: "12px", lg: "14px"}}}>
                                        {link.label}
                                    </Typography>
                                </MuiLink>
                                {index < policyLinks.length - 1 && (
                                    <Typography variant="body2" sx={{color: "white", fontSize: {xs: "10px", sm: "11px", md: "12px", lg: "14px"}, px: {xs: 0.25, sm: 0.5}}}>
                                        |
                                    </Typography>
                                )}
                            </Box>
                        ))}
                    </Stack>

                    <Box sx={{display: "flex", gap: {xs: 1, sm: 1.5, md: 2}, alignItems: "center", justifyContent: "center", order: {xs: 2, md: 3}}}>
                        {socialLinks.map(({label, href, icon: Icon, hoverColor}) => (
                            <MuiLink key={label} href={href} target="_blank" rel="noopener noreferrer" sx={{textDecoration: "none", color: "inherit", display: "flex", alignItems: "center"}}>
                                <Icon sx={{color: "white", fontSize: {xs: 20, sm: 22, md: 24}, transition: "all 0.3s ease", "&:hover": {color: hoverColor, transform: "scale(1.1)"}}}/>
                            </MuiLink>
                        ))}
                    </Box>
                </Stack>
            </Container>
        </Box>
    </Box>
);

FooterLink.propTypes = {
    link: normalizedFooterLinkType,
    color: PropTypes.string,
    hoverColor: PropTypes.string,
    fontSize: PropTypes.object,
};
FooterLogo.propTypes = {
    logoProps: logoPropsType,
    themeConfig: PropTypes.object,
};
FooterCustomerBlack.propTypes = FooterCustomerTemplateProps;

export default FooterCustomerBlack;
