// import { useEffect, useState } from "react";
// import { useNavigate, useParams } from "@/lib/router";
// import { validateVendorSlug, extractShopSlug } from "./shopUtils.js";

// /**
//  * Custom hook to validate vendor slug from URL and redirect to error page if invalid
//  * @param {string} customSlug - Optional custom slug to validate (if not provided, extracts from URL)
//  * @returns {object} - { isValidating, isValid, error }
//  */
// export const useVendorValidation = (customSlug = null) => {
//   const navigate = useNavigate();
//   const [isValidating, setIsValidating] = useState(true);
//   const [isValid, setIsValid] = useState(false);
//   const [error, setError] = useState(null);

//   useEffect(() => {
//     const validateSlug = async () => {
//       setIsValidating(true);
//       setError(null);

//       try {
//         // Get slug from parameter or extract from current URL
//         const slugToValidate = customSlug || extractShopSlug(window.location.pathname);
        
//         if (!slugToValidate) {
//           console.log("No slug found in URL");
//           navigate('/error', { replace: true });
//           setIsValid(false);
//           return;
//         }

//         console.log("Validating vendor slug:", slugToValidate);
//         const validationResult = await validateVendorSlug(slugToValidate, navigate);
        
//         setIsValid(validationResult);
//       } catch (err) {
//         console.error("Vendor validation error:", err);
//         setError(err.message);
//         setIsValid(false);
//       } finally {
//         setIsValidating(false);
//       }
//     };

//     validateSlug();
//   }, [customSlug, navigate]);

//   return { isValidating, isValid, error };
// };

// /**
//  * Higher-order component to wrap pages that need vendor validation
//  * @param {React.Component} WrappedComponent - Component to wrap
//  * @returns {React.Component} - Wrapped component with vendor validation
//  */
// export const withVendorValidation = (WrappedComponent) => {
//   return function VendorValidatedComponent(props) {
//     const { isValidating, isValid } = useVendorValidation();

//     // Show loading while validating
//     if (isValidating) {
//       return (
//         <div style={{ 
//           display: 'flex', 
//           justifyContent: 'center', 
//           alignItems: 'center', 
//           height: '100vh' 
//         }}>
//           <div>Validating vendor...</div>
//         </div>
//       );
//     }

//     // If invalid, the hook will handle redirection
//     // This component won't render if invalid
//     if (!isValid) {
//       return null;
//     }

//     // Render the wrapped component if valid
//     return <WrappedComponent {...props} />;
//   };
// };

// /**
//  * Route guard component for protecting routes that require valid vendor slugs
//  * @param {React.ReactNode} children - Child components to render if vendor is valid
//  * @param {string} fallback - Optional fallback component to show while validating
//  */
// export const VendorGuard = ({ children, fallback = null }) => {
//   const { isValidating, isValid } = useVendorValidation();

//   if (isValidating) {
//     return fallback || (
//       <div style={{ 
//         display: 'flex', 
//         justifyContent: 'center', 
//         alignItems: 'center', 
//         height: '100vh' 
//       }}>
//         <div>Validating vendor...</div>
//       </div>
//     );
//   }

//   if (!isValid) {
//     return null; // Redirect handled by hook
//   }

//   return children;
// };
