// import * as yup from "yup";

// const VendorSignupSchema = yup.object().shape({
//   c_name: yup
//     .string()
//     .required("Company name is required. Please enter your first name.")
//     .matches(
//       /^[A-Za-z\s.]+$/,
//       "Invalid format. Company name must only contain letters and spaces."
//     )
//     .max(50, "Company name cannot exceed 50 characters."),
//   website: yup.string(),

//   c_email: yup
//     .string()
//     .required(" Email is required! Please enter your email address.") // ✅ Improved error message
//     .email(" Invalid email format!(e.g., user@example.com)."), // ✅ More descriptive
//   p_email: yup
//     .string()
//     .required(" Email is required! Please enter your email address.") // ✅ Improved error message
//     .email(" Invalid email format!(e.g., user@example.com)."), // ✅ More descriptive
//   p_f_name: yup
//     .string()
//     .required("Contact person name is required. Please enter your last name.")
//     .matches(
//       /^[A-Za-z\s.]+$/,
//       "Invalid format. Contact person name must only contain letters and spaces."
//     )
//     .max(50, "Contact person name cannot exceed 50 characters."),
//   p_l_name: yup
//     .string()
//     // .required("Contact person name is required. Please enter your last name.")
//     .matches(
//       /^[A-Za-z\s.]+$/,
//       "Invalid format. Contact person name must only contain letters and spaces."
//     )
//     .max(50, "Contact person name cannot exceed 50 characters."),

//   status: yup
//     .string()
//     .oneOf(
//       ["ACTIVE", "INACTIVE"],
//       "Invalid status. It must be either 'ACTIVE' or 'INACTIVE'."
//     )
//     .required("Status is required. Please select ACTIVE or INACTIVE."),

//   B_Type: yup
//     .string()
//     .required("Business type is required. Please enter the name of your shop.")
//     .max(100, "Business type cannot exceed 100 characters."),
//   BR_number: yup
//     .string()
//     .required(
//       "Business registration number is required. Please enter the name of your shop."
//     )
//     .max(100, "Business registration number cannot exceed 100 characters."),

//   person_designation: yup
//     .string()
//     .required(
//       "Person designation is required. Please enter the name of your Person designation."
//     )
//     .max(20, "Person designation cannot exceed 20 characters."),

//   address_line1: yup
//     .string()
//     .required(
//       "Company address is required. Please enter the first line of your shop address."
//     )
//     .matches(
//       /^[A-Za-z0-9\s][A-Za-z0-9\s\W]*[A-Za-z0-9\s]$/,
//       "Address cannot start or end with special characters or a minus sign."
//     )
//     .max(50, "Address cannot exceed 50 characters."),

//   address_line2: yup
//     .string()
//     // .required(
//     //   "Shop address is required. Please enter the second line of your shop address."
//     // )
//     .matches(
//       /^[A-Za-z0-9\s][A-Za-z0-9\s\W]*[A-Za-z0-9\s]$/,
//       "Address cannot start or end with special characters or a minus sign."
//     ),

//   city: yup
//     .string()
//     .required("City is required. Please enter the name of your city.")
//     .max(50, "City name cannot exceed 50 characters."),
//   district: yup
//     .string()
//     .required("District is required. Please enter the name of your district.")
//     .max(50, "District name cannot exceed 50 characters."),

//   // zip_code: yup
//   //   .string()
//   //   .required("Zip code is required")
//   //   .matches(/^\d{5}$/, "Zip code must be exactly 5 digits"),
//   zip_code: yup
//     .number() // This ensures the input is a number
//     .typeError("Invalid format. Postal code must be a number.") // Ensures input is a number
//     // .required("Postal Code is required. Please enter your postal code.")
//     .test(
//       "len",
//       "Postal Code must be exactly 5 digits.",
//       (value) => value && value.toString().length === 5 // Ensures postal code has 5 digits
//     ),

//   c_contact_1: yup
//     .string()
//     .trim()
//     .required("Company contact is required. Please enter a contact number.")
//     .matches(/^\d{9,15}$/, "Invalid format. Company contact must be 9–15 digits."),
//   c_contact_2: yup
//     .string()
//     .trim()
//     // .required("Company contact is required. Please enter a contact number.")
//     .matches(/^\d{0,15}$/, "Invalid format. Company contact must be 9–15 digits."),
//   p_contact_1: yup
//     .string()
//     .trim()
//     .required("Person contact is required. Please enter a contact number.")
//     .matches(/^\d{9,15}$/, "Invalid format. Contact person contact must be 9–15 digits."),
//   p_contact_2: yup
//     .string()
//     .trim()
//     // .required("Person contact is required. Please enter a contact number.")
//     .matches(/^\d{0,15}$/, "Invalid format. Contact person contact must be 9–15 digits.")
//     .matches(/^\d+$/, "Phone number must contain only digits")
//     .min(11, "Phone number must be at least 9 digits"),
// });

// export default VendorSignupSchema;
