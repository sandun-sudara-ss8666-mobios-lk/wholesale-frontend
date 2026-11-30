import PropTypes from "prop-types";
import {
    Autocomplete,
    Box,
    Button,
    Checkbox,
    FormControlLabel,
    Grid,
    Modal,
    TextField,
    Typography,
} from "@mui/material";
import {ConfirmAddressTemplateProps} from "../ConfirmAddress.type.js";

const getPrimary = (themeConfig) => themeConfig?.colors?.primary?.main || "#C9A227";

const fieldSx = {
    "& .MuiOutlinedInput-root": {
        borderRadius: 0,
        bgcolor: "rgba(255,255,255,0.06)",
        color: "rgba(255,255,255,0.9)",
        "& fieldset": {borderColor: "rgba(255,255,255,0.16)"},
        "&:hover fieldset": {borderColor: "rgba(255,255,255,0.28)"},
        "&.Mui-focused fieldset": {borderColor: "var(--confirm-address-primary)"},
        "&.Mui-disabled": {bgcolor: "rgba(255,255,255,0.03)"},
    },
    "& .MuiInputBase-input.Mui-disabled": {WebkitTextFillColor: "rgba(255,255,255,0.45)"},
};

const AddressField = ({label, required, value, onChange, disabled, type = "text", placeholder}) => (
    <Box>
        <Typography sx={{fontSize: 12, letterSpacing: "0.12em", color: "rgba(255,255,255,0.58)", mb: 0.8, textTransform: "uppercase"}}>
            {label} {required && <Box component="span" sx={{color: "#ff6b6b"}}>*</Box>}
        </Typography>
        <TextField
            fullWidth
            size="small"
            type={type}
            placeholder={placeholder}
            value={value || ""}
            onChange={onChange}
            disabled={disabled}
            sx={fieldSx}
        />
    </Box>
);

const CityField = ({label, value, onChange, options, disabled}) => (
    <Box>
        <Typography sx={{fontSize: 12, letterSpacing: "0.12em", color: "rgba(255,255,255,0.58)", mb: 0.8, textTransform: "uppercase"}}>
            {label} <Box component="span" sx={{color: "#ff6b6b"}}>*</Box>
        </Typography>
        <Autocomplete
            size="small"
            options={options || []}
            value={value || ""}
            onChange={onChange}
            disabled={disabled}
            fullWidth
            renderInput={(params) => <TextField {...params} placeholder="Choose Your City" sx={fieldSx}/>}
            sx={{"& .MuiAutocomplete-popupIndicator": {color: "rgba(255,255,255,0.72)"}}}
        />
    </Box>
);

const AddressSection = ({title, formData, cities, disabled, onInputChange, onCityChange, rightAction}) => (
    <Box sx={{border: "1px solid rgba(255,255,255,0.12)", bgcolor: "rgba(255,255,255,0.04)", p: {xs: 2, md: 3}}}>
        <Box sx={{display: "flex", alignItems: "center", justifyContent: "space-between", gap: 2, mb: 2.5}}>
            <Typography sx={{fontFamily: "serif", fontSize: 24, color: "var(--confirm-address-primary)"}}>{title}</Typography>
            {rightAction}
        </Box>
        <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
                <AddressField label="Full Name" required placeholder="Enter your full name" value={formData?.f_name} onChange={onInputChange("f_name")} disabled={disabled}/>
            </Grid>
            <Grid item xs={12} md={6}>
                <AddressField label="Phone Number" required type="number" placeholder="Enter your phone number" value={formData?.phone_number} onChange={onInputChange("phone_number")} disabled={disabled}/>
            </Grid>
            <Grid item xs={12} md={6}>
                <AddressField label="Email" required placeholder="Enter your email" value={formData?.email} onChange={onInputChange("email")} disabled={disabled}/>
            </Grid>
            <Grid item xs={12} md={6}>
                <CityField label="City" value={formData?.city} onChange={onCityChange("city")} options={cities} disabled={disabled}/>
            </Grid>
            <Grid item xs={12} md={6}>
                <AddressField label="Address" required placeholder="Enter your address" value={formData?.address} onChange={onInputChange("address")} disabled={disabled}/>
            </Grid>
            <Grid item xs={12} md={6}>
                <AddressField label="Postal Code" required type="number" placeholder="Enter your postal code" value={formData?.zip_code} onChange={onInputChange("zip_code")} disabled={disabled}/>
            </Grid>
        </Grid>
    </Box>
);

const ConfirmAddressBlack = ({
    open,
    onClose,
    themeConfig,
    cities = [],
    sameAsShipping,
    shippingFormData,
    billingFormData,
    handleShippingInputChange,
    handleBillingInputChange,
    handleShippingAutocompleteChange,
    handleBillingAutocompleteChange,
    handleSameAsShippingChange,
    handleUpdate,
}) => {
    const primary = getPrimary(themeConfig);

    return (
        <Modal open={Boolean(open)} onClose={onClose} aria-labelledby="confirm-address-black-modal">
            <Box
                sx={{
                    "--confirm-address-primary": primary,
                    width: "min(940px, calc(100vw - 24px))",
                    maxHeight: "calc(100vh - 40px)",
                    overflowY: "auto",
                    position: "absolute",
                    top: "50%",
                    left: "50%",
                    transform: "translate(-50%, -50%)",
                    bgcolor: "#0b0b0b",
                    color: "#f5efe2",
                    border: `1px solid ${primary}66`,
                    boxShadow: "0 24px 70px rgba(0,0,0,0.65)",
                    p: {xs: 2, md: 3},
                }}
            >
                <Box sx={{textAlign: "center", mb: 3}}>
                    <Typography sx={{fontFamily: "serif", fontSize: {xs: 30, md: 38}, color: primary}}>Confirm Address</Typography>
                    <Typography sx={{fontSize: 12, letterSpacing: "0.24em", color: "rgba(255,255,255,0.48)", textTransform: "uppercase", mt: 1}}>
                        Shipping / Billing Details
                    </Typography>
                </Box>

                <Grid container spacing={2.5}>
                    <Grid item xs={12}>
                        <AddressSection
                            title="Shipping Address"
                            formData={shippingFormData}
                            cities={cities}
                            onInputChange={handleShippingInputChange}
                            onCityChange={handleShippingAutocompleteChange}
                        />
                    </Grid>
                    <Grid item xs={12}>
                        <AddressSection
                            title="Billing Address"
                            formData={billingFormData}
                            cities={cities}
                            disabled={sameAsShipping}
                            onInputChange={handleBillingInputChange}
                            onCityChange={handleBillingAutocompleteChange}
                            rightAction={
                                <FormControlLabel
                                    control={
                                        <Checkbox
                                            checked={Boolean(sameAsShipping)}
                                            onChange={handleSameAsShippingChange}
                                            sx={{color: primary, "&.Mui-checked": {color: primary}}}
                                        />
                                    }
                                    label="Same as Shipping Address"
                                    sx={{color: "rgba(255,255,255,0.7)", m: 0, "& .MuiFormControlLabel-label": {fontSize: 13}}}
                                />
                            }
                        />
                    </Grid>
                </Grid>

                <Box sx={{display: "flex", justifyContent: "flex-end", gap: 1.5, mt: 3}}>
                    <Button onClick={onClose} sx={{borderRadius: 0, color: "rgba(255,255,255,0.7)", px: 3}}>Cancel</Button>
                    <Button
                        variant="contained"
                        onClick={handleUpdate}
                        sx={{borderRadius: 0, bgcolor: primary, color: "#080808", px: 4, fontWeight: 700, "&:hover": {bgcolor: primary, filter: "brightness(1.08)"}}}
                    >
                        Save
                    </Button>
                </Box>
            </Box>
        </Modal>
    );
};

AddressField.propTypes = {
    label: PropTypes.string,
    required: PropTypes.bool,
    value: PropTypes.string,
    onChange: PropTypes.func,
    disabled: PropTypes.bool,
    type: PropTypes.string,
    placeholder: PropTypes.string,
};

CityField.propTypes = {
    label: PropTypes.string,
    value: PropTypes.string,
    onChange: PropTypes.func,
    options: PropTypes.array,
    disabled: PropTypes.bool,
};

AddressSection.propTypes = {
    title: PropTypes.string,
    formData: PropTypes.object,
    cities: PropTypes.array,
    disabled: PropTypes.bool,
    onInputChange: PropTypes.func,
    onCityChange: PropTypes.func,
    rightAction: PropTypes.node,
};

ConfirmAddressBlack.propTypes = ConfirmAddressTemplateProps;

export default ConfirmAddressBlack;
