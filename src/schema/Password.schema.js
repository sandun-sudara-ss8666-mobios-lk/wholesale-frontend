import * as yup from "yup";

export const passwordChangeSchema = yup.object().shape({
    currentPassword: yup.string()
        .required("Current password is required"),

    newPassword: yup.string()
        .min(6, "Password must be at least 6 characters")
        .notOneOf([yup.ref("currentPassword")], "New password cannot be the same as the current password")
        .required("New password is required"),
});
