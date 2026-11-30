import * as Yup from "yup";

// Define validation schema using Yup
export const validationSchema = Yup.object({
    first_name: Yup.string().required("First Name is required"),
    province: Yup.string().required("Province is required"),
    phone_number: Yup.string()
        .matches(/^(\+?\d{1,4}[\s-])?(?!0+\s+$)\(?\d{1,4}?\)?[\s-]?\d{1,4}[\s-]?\d{1,4}$/, "Phone number is not valid")
        .required("Phone number is required"),
    district: Yup.string().required("District is required"),
    address: Yup.string().required("Address is required"),
    city: Yup.string().required("City is required"),
     zip_code: Yup
      .number() // This ensures the input is a number
      .typeError("Postal Code must be a number") // Custom error message if it's not a number
      .required("Postal Code is required") // Ensures the field is not empty
      .test(
        "len",
        "Postal Code must be exactly 5 digits",
        (value) => value && value.toString().length === 5 // Ensures the number has 5 digits
      ),
});
