import React, { useState } from "react";
import {
  Box,
  Typography,
  TextField,
  Accordion,
  AccordionSummary,
  AccordionDetails,
} from "@mui/material";
import SearchIcon from "@mui/icons-material/Search";
import ExpandMoreIcon from "@mui/icons-material/ExpandMore";
import AddIcon from "@mui/icons-material/Add";
import { useThemeConfig } from "../../context/themeHooks.js";

const faqData = [
  {
    subtopic: null,
    faqs: [
      {
        question: "What is Shop Buddy.lk?",
        answer:
          "Shop Buddy.lk is Sri Lanka’s easiest online store builder. Anyone can create, customize, and manage their own e-commerce website—no coding or design experience needed.",
      },
      {
        question: "How do I register on the platform?",
        answer:
          "Just click the Register button on our homepage, fill in your details, and follow the simple instructions to set up your account.",
      },
    ],
  },
  {
    subtopic: "Getting Started",
    faqs: [
      {
        question: "How do I create my online store?",
        answer:
          "After registration, you can select a store template, add your branding and products, and customize your site using our easy drag-and-drop builder.",
      },
      {
        question: "Can I use my own domain name?",
        answer:
          "Yes, you can use your own custom domain or purchase one through Shop Buddy.lk for a professional online presence.",
      },
      {
        question: "Do I need technical skills to use Shop Buddy.lk?",
        answer:
          "No! Our platform is designed for everyone. If you can use social media, you can build your own online shop.",
      },
    ],
  },
  {
    subtopic: "Features & Management",
    faqs: [
      {
        question: "What features are included?",
        answer:
          "You get product management, secure payment gateways, order tracking, inventory management, marketing tools, and detailed analytics—all in one place.",
      },
      {
        question: "How do I manage my inventory?",
        answer:
          "Easily update product quantities, set low-stock alerts, and track your inventory in real-time from your dashboard.",
      },
      {
        question: "Can I accept online payments?",
        answer:
          "Yes, Shop Buddy.lk supports major Sri Lankan and international payment methods including credit/debit cards, bank transfers, and more.",
      },
      {
        question: "Is there customer support?",
        answer:
          "Absolutely! Our friendly local team is ready to help you by phone, chat, or email.",
      },
    ],
  },
  {
    subtopic: "Technical & Security",
    faqs: [
      {
        question: "Is my data secure on Shop Buddy.lk?",
        answer:
          "Yes. We use advanced encryption and industry best practices to keep your website and customer data safe.",
      },
      {
        question: "Can I manage my shop from my mobile?",
        answer:
          "Yes, Shop Buddy.lk works great on both desktop and mobile, so you can manage your store from anywhere.",
      },
      {
        question: "How often is my website backed up?",
        answer:
          "We perform regular automatic backups so your data is always protected.",
      },
    ],
  },
];


const FAQPage = () => {
  const { themeConfig } = useThemeConfig();
  const [expanded, setExpanded] = useState(false);

  const handleExpand = (panel) => (_, isExpanded) => {
    setExpanded(isExpanded ? panel : false);
  };

  return (
    <Box sx={{ maxWidth: "900px", margin: "0 auto", padding: "20px" }}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography
          variant="h4"
          sx={{
            fontWeight: "bold",
            color: themeConfig.colors.primary.darker,
            position: "relative",
            "&::before": {
              content: '""',
              position: "absolute",
              left: "-10px",
              top: "20%",
              width: "4px",
              height: "60%",
              backgroundColor: themeConfig.colors.primary.darker,
              borderRadius: "2px",
            },
          }}
        >
          FAQ&apos;S
        </Typography>
        {/*<Box*/}
        {/*  display="flex"*/}
        {/*  alignItems="center"*/}
        {/*  sx={{*/}
        {/*    backgroundColor: "#f5f5f5",*/}
        {/*    padding: "8px 12px",*/}
        {/*    borderRadius: "20px",*/}
        {/*    border: "1px solid #ddd",*/}
        {/*    width: "250px",*/}
        {/*  }}*/}
        {/*>*/}
        {/*  <SearchIcon sx={{ color: "#757575", marginRight: "8px" }} />*/}
        {/*  <TextField*/}
        {/*    variant="standard"*/}
        {/*    placeholder="Search"*/}
        {/*    fullWidth*/}
        {/*    InputProps={{*/}
        {/*      disableUnderline: true,*/}
        {/*      style: { fontSize: "12px" },*/}
        {/*    }}*/}
        {/*  />*/}
        {/*</Box>*/}
      </Box>

      {/* FAQ Items */}
      <Box>
        {faqData.map((section, sectionIndex) => (
          <Box key={sectionIndex} sx={{ mb: 4 }}>
            {/* Render Subtopic Title (Skip for General FAQs) */}
            {section.subtopic && (
              <Typography
                variant="h6"
                sx={{
                  fontWeight: "bold",
                  color: themeConfig.colors.text.primary,
                  mb: 2,
                  mt: 2,
                  display: "inline-block",
                }}
              >
                {section.subtopic}
              </Typography>
            )}

            {/* Render FAQ Items */}
            {section.faqs.map((item, index) => (
              <Accordion
                key={index}
                expanded={expanded === `${sectionIndex}-${index}`}
                onChange={handleExpand(`${sectionIndex}-${index}`)}
                sx={{
                  marginBottom: "10px",
                  boxShadow: "none",
                  "&:before": {
                    display: "none",
                  },
                  border: `1px solid ${themeConfig.colors.border}`,
                  borderRadius: "8px",
                }}
              >
                <AccordionSummary
                  expandIcon={
                    expanded === `${sectionIndex}-${index}` ? (
                      <ExpandMoreIcon sx={{ fontSize: "28px", color: themeConfig.colors.primary.darker }} />
                    ) : (
                      <AddIcon sx={{ fontSize: "28px", color: themeConfig.colors.primary.darker }} />
                    )
                  }
                  sx={{
                    "& .MuiAccordionSummary-content": { margin: "10px 0" },
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: "bold",
                      fontSize: "16px",
                      color: expanded === index ? themeConfig.colors.primary.darker : themeConfig.colors.text.primary,
                    }}
                  >
                    {item.question}
                  </Typography>
                </AccordionSummary>
                <AccordionDetails>
                  <Typography
                    sx={{
                      fontSize: "14px",
                      color: themeConfig.colors.text.secondary,
                      lineHeight: "1.5",
                      borderLeft: `4px solid ${themeConfig.colors.primary.darker}`,
                      paddingLeft: "16px",
                    }}
                  >
                    {item.answer}
                  </Typography>
                </AccordionDetails>
              </Accordion>
            ))}
          </Box>
        ))}
      </Box>
      <Box />
    </Box>
  );
};

export default FAQPage;
