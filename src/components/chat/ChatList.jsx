import React, { useState } from "react";
import {
  Box,
  Typography,
  Avatar,
  List,
  ListItem,
  ListItemAvatar,
  ListItemText,
  ListItemButton,
  InputAdornment,
  TextField,
  Badge
} from "@mui/material";
import { Search as SearchIcon } from "@mui/icons-material";
import { useThemeConfig } from "../../context/themeHooks.js";

const ChatList = ({
  vendors,
  selectedVendor,
  onSelectVendor,
  loading,
  error,
}) => {
  const { themeConfig } = useThemeConfig();
  const [searchTerm, setSearchTerm] = useState(""); // State to hold search query
  // Filter vendors based on the search term
  const filteredVendors = vendors
    .filter((vendor) =>
      vendor?.vendor?.shop?.name
        .toLowerCase()
        .includes(searchTerm.toLowerCase())
    )
    .sort((a, b) => {
      const dateA = new Date(a.vendor.modified_datetime); // Accessing modified_datetime inside vendor
      const dateB = new Date(b.vendor.modified_datetime); // Accessing modified_datetime inside vendor
      return dateB - dateA; // Sort in descending order based on modified_datetime
    });

  return (
    <Box
      sx={{
        height: "450px",
        display: "flex",
        flexDirection: "column",
        overflow: "auto",
        p: 2,
      }}
    >
      <Box sx={{ mb: 2 }}>
        <TextField
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)} // Update search term on input change
          placeholder="Search Vendors"
          fullWidth
          sx={{
            "& .MuiOutlinedInput-root": {
              borderRadius: "30px",
              height: "30px",
            },
          }}
          InputProps={{
            endAdornment: (
              <InputAdornment position="start">
                <SearchIcon />
              </InputAdornment>
            ),
          }}
        />
      </Box>

      <List sx={{ flex: 1, overflow: "auto" }}>
        {filteredVendors.map((vendor) => (
          <ListItem key={vendor?.vendor?.id} disablePadding>
            <ListItemButton
              selected={selectedVendor?.vendor?.id === vendor?.vendor?.id}
              onClick={() => onSelectVendor(vendor)}
              sx={{ borderRadius: 2, bgcolor: themeConfig.colors.border, mt: 1 }}
            >
              <ListItemAvatar>
                <Avatar
                  src={`${process.env.NEXT_PUBLIC_BASE_URL}/media/${
                    vendor?.vendor?.shop?.image
                  }?type=profile`}
                  alt={vendor?.vendor?.shop?.name}
                />
              </ListItemAvatar>
              <ListItemText primary={vendor?.vendor?.shop?.name} />
              <Badge badgeContent={vendor?.unread_msg_count} color="primary"></Badge>
            </ListItemButton>
          </ListItem>
        ))}
      </List>
    </Box>
  );
};

export default ChatList;
