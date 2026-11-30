// import * as yup from 'yup';

// const VendorSignupSchema = yup.object().shape({
//     // f_name: yup
//     //     .string()
//     //     .required('First name is required')
//     //     .matches(/^[A-Za-z\s]+$/, 'First name must only contain letters and spaces')
//     //     .max(50, 'First name cannot exceed 50 characters'),
//     // l_name: yup
//     //     .string()
//     //     .required('Last name is required')
//     //     .matches(/^[A-Za-z\s]+$/, 'Last name must only contain letters and spaces')
//     //     .max(50, 'Last name cannot exceed 50 characters'),
//     email: yup
//         .string()
//         .required(' Email is required! Please enter your email address.') // ✅ Improved error message
//         .email(' Invalid email format!(e.g., user@example.com).'), // ✅ More descriptive

//     phone: yup
//         .string()
//         .required('Phone number is required. Please enter your phone number.'),
//         // .matches(/^\d{9}$/, 'Invalid phone number. It must be exactly 9 digits long.'),

//     password: yup.string()
//         .required("Password is required. Please enter a password.")
//         .min(8, "Password must be at least 8 characters long.")
//         .max(32, "Password cannot be longer than 32 characters.")
//         .matches(
//             /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#])[A-Za-z\d@$!%*?&#]{8,}$/,
//             "Password must contain at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&#)."
//         ),
//     confirmPassword: yup.string()
//         .required("Confirm Password is required. Please re-enter your password.")
//         .oneOf([yup.ref("password"), null], "Passwords do not match. Please ensure both passwords are the same."),

// });

// export default VendorSignupSchema;
