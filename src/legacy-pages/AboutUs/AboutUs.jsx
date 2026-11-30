import React from "react";
import { Box, Typography, Container } from "@mui/material";
import { useTheme } from "@emotion/react";

const MultiVendorPage = () => {
  const theme = useTheme();

  const sections = [
  {
    title: "ABOUT Shop Buddy.LK",
    content: [
      "Welcome to Shop Buddy.lk, Sri Lanka’s leading website builder and e-commerce platform, designed to help anyone launch and grow their own online store. Whether you’re an entrepreneur, small business owner, or established retailer, Shop Buddy.lk gives you all the tools you need to succeed online."
    ],
  },
  // {
  //   title: "Powered by Digital Tech Labs (Pvt) Ltd",
  //   content: [
  //     "Shop Buddy.lk is a product of Digital Tech Labs (Pvt) Ltd, a trusted Sri Lankan software company with a passion for empowering businesses through technology. With years of expertise in web development and digital solutions, Digital Tech Labs is dedicated to delivering reliable, scalable, and user-friendly platforms that make e-commerce simple for everyone."
  //   ],
  // },
  {
    title: "Why Choose Shop Buddy.lk?",
    content: [
      "Easy Store Setup: Quickly build your own professional online store with customizable templates—no coding skills required.",
      "All-in-One Platform: Manage products, inventory, payments, shipping, and marketing from a single dashboard.",
      "Local Support: Get help from a friendly local team who understands your business needs and the Sri Lankan market.",
      "Flexible & Scalable: Whether you’re starting small or scaling up, Shop Buddy.lk grows with your business.",
      "Secure & Reliable: Enjoy robust hosting, secure payments, and automatic backups for peace of mind."
    ],
  },
  {
    title: "Our Vision",
    content: [
      "To empower every Sri Lankan business and individual to succeed online by providing the most accessible, reliable, and innovative e-commerce platform in the country."
    ],
  },
  {
    title: "Our Mission",
    content: [
      "To make e-commerce simple, affordable, and effective for everyone—helping Sri Lankan entrepreneurs and businesses reach new heights with powerful digital tools."
    ],
  },
  {
    title: null,
    content: [""],
  },
];

  return (
    <Container maxWidth="md">
      {sections.map((section, index) => (
        <Box
          key={index}
          sx={{
            textAlign: "justify",
            mt: index === 0 ? 5 : 7, // Add extra spacing for the first section
            mb: 5,
          }}
        >
          {section.title ? (
            <Typography
              variant="h5"
              sx={{
                fontWeight: "bold",
                color: theme.palette.primary.main,
                mb: 1,
              }}
            >
              {section.title}
            </Typography>
          ) : (
            <Typography
              variant="body1"
              sx={{
                fontWeight: "bold",
                color: theme.palette.primary.main, // Purple color
                mb: 2,
              }}
            >
              Join Shop Buddy.lk today and take your business to the next level. Together, we can build stronger, more prosperous business communities across Sri Lanka.
            </Typography>
          )}
          {section.title === "Why Choose BToB.lk?" ? (
            <Box component="ul" sx={{ pl: 2, color: theme.palette.text.secondary }}>
              {section.content.map((item, idx) => (
                <Box key={idx} component="li" sx={{ lineHeight: "1.3", mb: 1 }}>
                  {item}
                </Box>
              ))}
            </Box>
          ) : (
            section.content.map((paragraph, idx) => (
              <Typography
                key={idx}
                variant="body1"
                sx={{
                  color: theme.palette.text.secondary,
                  lineHeight: "1.6",
                  mt: idx > 0 ? 1 : 0, // Add margin between paragraphs
                }}
              >
                {paragraph}
              </Typography>
            ))
          )}
        </Box>
      ))}
    </Container>
  );
};

export default MultiVendorPage;
