import * as yup from "yup";

export const signupSchema = yup.object().shape({
  f_name: yup.string().required("First name is required"),
  l_name: yup.string().required("Last name is required"),
  email: yup
    .string()
    .email("Invalid email address")
    .required("Email is required"),
  phone: yup
    .string()
    .matches(/^\d+$/, "Phone number is required")
    .min(11, "Phone number must be at least 9 digits")
    .required("Phone number is required"),
  password: yup
    .string()
    .min(8, "Password must be at least 8 characters")
    .required("Password is required"),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password"), null], "Passwords must match")
    .required("Confirm Password is required"),
  // customerType: yup.string().required("Customer type is required"),

  // company_name: yup.string().when("customerType", {
  //   is: "CORPORATE",
  //   then: () => yup.string().required("Company name is required"),
  //   otherwise: () => yup.string().nullable(),
  // }),

  // company_contact_number: yup.string().when("customerType", {
  //   is: "CORPORATE",
  //   then: () =>
  //     yup
  //       .string()
  //       .matches(/^\d{9}$/, "Must be a valid contact number")
  //       .required("Company contact number is required"),
  //   otherwise: () => yup.string().nullable(),
  // }),

  // designation: yup.string().when("customerType", {
  //   is: "CORPORATE",
  //   then: () => yup.string().required("Designation is required"),
  //   otherwise: () => yup.string().nullable(),
  // }),

  // br_number: yup.string().when("customerType", {
  //   is: "CORPORATE",
  //   then: () => yup.string().required("BR number is required"),
  //   otherwise: () => yup.string().nullable(),
  // }),
});
