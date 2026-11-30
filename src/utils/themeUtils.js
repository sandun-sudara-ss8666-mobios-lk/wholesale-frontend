// // Utility functions for theme management with your existing theme structure

// import { alpha } from "@mui/material/styles"

// // Helper function to create gradient
// function createGradient(color1, color2) {
//   return `linear-gradient(to bottom, ${color1}, ${color2})`
// }

// export const generateVendorTheme = (vendorData) => {
//   // Create primary color palette from vendor data
//   const primaryMain = vendorData.primaryColor || "#4E148C"
//   const secondaryMain = vendorData.secondaryColor || "#FF6600"

//   // Generate color variations based on main colors
//   const generateColorVariations = (mainColor) => {
//     // This is a simplified version - you might want to use a color manipulation library
//     return {
//       lighter: alpha(mainColor, 0.3),
//       light: alpha(mainColor, 0.7),
//       main: mainColor,
//       dark: alpha(mainColor, 0.8),
//       darker: alpha(mainColor, 0.9),
//     }
//   }

//   return {
//     colors: {
//       primary: vendorData.primaryColorPalette || generateColorVariations(primaryMain),
//       secondary: vendorData.secondaryColorPalette || generateColorVariations(secondaryMain),
//       background: vendorData.backgroundColor || "#f5f5f5",
//       surface: vendorData.surfaceColor || "#ffffff",
//       text: {
//         primary: vendorData.textPrimary || "#000000",
//         secondary: vendorData.textSecondary || "#757575",
//       },
//       accent: vendorData.accentColor || "#E5BABA",
//     },
//     fonts: {
//       primary: vendorData.primaryFont || '"Poppins", Roboto, "Helvetica Neue", Arial, sans-serif',
//       heading: vendorData.headingFont || '"Poppins", Roboto, "Helvetica Neue", Arial, sans-serif',
//     },
//     logo: vendorData.logo || "/Logo.png",
//     brandName: vendorData.brandName || "Vendor Store",
//     images: {
//       loginBackground: vendorData.loginBackground || "/placeholder.svg?height=600&width=800",
//       signupBackground: vendorData.signupBackground || "/placeholder.svg?height=600&width=800",
//       heroImage: vendorData.heroImage || "/placeholder.svg?height=400&width=600",
//     },
//     content: {
//       welcomeMessage: vendorData.welcomeMessage || "Welcome to Our Store",
//       loginSubtitle: vendorData.loginSubtitle || "Sign in to access your account and explore our products.",
//       signupSubtitle: vendorData.signupSubtitle || "Sign up to explore our products and services.",
//       footerDescription: vendorData.footerDescription || "Discover quality products and exceptional service.",
//     },
//   }
// }

// export const validateThemeConfig = (config) => {
//   const requiredFields = ["colors", "fonts", "logo", "brandName"]
//   return requiredFields.every((field) => config && config[field])
// }

// export const mergeThemeConfig = (defaultConfig, customConfig) => {
//   return {
//     ...defaultConfig,
//     ...customConfig,
//     colors: {
//       ...defaultConfig.colors,
//       ...customConfig.colors,
//       primary: {
//         ...defaultConfig.colors.primary,
//         ...customConfig.colors?.primary,
//       },
//       secondary: {
//         ...defaultConfig.colors.secondary,
//         ...customConfig.colors?.secondary,
//       },
//       text: {
//         ...defaultConfig.colors.text,
//         ...customConfig.colors?.text,
//       },
//     },
//     fonts: {
//       ...defaultConfig.fonts,
//       ...customConfig.fonts,
//     },
//     images: {
//       ...defaultConfig.images,
//       ...customConfig.images,
//     },
//     content: {
//       ...defaultConfig.content,
//       ...customConfig.content,
//     },
//   }
// }

// // Color manipulation utilities
// export const lightenColor = (color, amount = 0.2) => {
//   return alpha(color, 1 - amount)
// }

// export const darkenColor = (color, amount = 0.2) => {
//   // This is a simplified version - consider using a proper color manipulation library
//   return color // Placeholder - implement proper darkening logic
// }

// // Font loading utilities
// export const loadGoogleFont = (fontFamily) => {
//   const link = document.createElement("link")
//   link.href = `https://fonts.googleapis.com/css2?family=${fontFamily.replace(/\s+/g, "+")}&display=swap`
//   link.rel = "stylesheet"
//   document.head.appendChild(link)
// }

// // Theme validation utilities
// export const validateColorPalette = (palette) => {
//   const requiredColors = ["main"]
//   const optionalColors = ["lighter", "light", "dark", "darker"]

//   if (!palette || typeof palette !== "object") return false

//   return requiredColors.every((color) => palette[color])
// }

// export const sanitizeThemeConfig = (config) => {
//   // Remove any potentially harmful or invalid configurations
//   const sanitized = { ...config }

//   // Ensure colors are valid hex codes or CSS color names
//   if (sanitized.colors) {
//     Object.keys(sanitized.colors).forEach((key) => {
//       if (typeof sanitized.colors[key] === "string") {
//         // Basic validation for hex colors
//         if (!/^#([A-Fa-f0-9]{6}|[A-Fa-f0-9]{3})$/.test(sanitized.colors[key])) {
//           // If not a valid hex, check if it's a valid CSS color name
//           const testDiv = document.createElement("div")
//           testDiv.style.color = sanitized.colors[key]
//           if (!testDiv.style.color) {
//             delete sanitized.colors[key] // Remove invalid color
//           }
//         }
//       }
//     })
//   }

//   return sanitized
// }
