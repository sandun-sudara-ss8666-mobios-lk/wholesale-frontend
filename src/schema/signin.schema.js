import * as yup from 'yup';

const SigninSchema = yup.object().shape({
    
    email: yup
        .string()
        .required(' Email is required! Please enter your email address.') // ✅ Improved error message
        .email(' Invalid email format!(e.g., user@example.com).'), // ✅ More descriptive
    
    password: yup.string()
        .required(" Password is required! Please enter your password.") // ✅ Improved error message
        .min(8, "Password must be at least 8 characters")
});

export default SigninSchema;
