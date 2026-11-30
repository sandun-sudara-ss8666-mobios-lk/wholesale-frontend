import * as yup from 'yup';

export const userUpdateSchema = yup.object().shape({
    f_name: yup.string()
        .trim()
        .required("First name is required")
        .max(50, "First name cannot exceed 50 characters")
        .matches(/^[A-Za-z]+$/, "First name must only contain letters"), // Validation for alphabetic letters

    l_name: yup.string()
        .trim()
        .required("Last name is required")
        .max(50, "Last name cannot exceed 50 characters")
        .matches(/^[A-Za-z]+$/, "Last name must only contain letters"), // Validation for alphabetic letters



    phone: yup.string()
        .required("Contact number is required")
        .matches(/^[0-9]{9}$/, "Phone number must be 9 digits"),

    email: yup.string()
        .trim()
        .email("Invalid email format")
        .required("Email is required")
        .max(100, "Email cannot exceed 100 characters"),


});
