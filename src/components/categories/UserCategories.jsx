import { Box, MenuItem, Typography } from '@mui/material';
import { useTheme } from '@emotion/react';
import { useNavigate } from "@/lib/router";
import { useState } from 'react';
import {useCurrentShopSlug} from "../../utils/shopUtils.js";
import { useThemeConfig } from "../../context/themeHooks.js";

// eslint-disable-next-line react/prop-types
function UserCategories({ heading, dataSource }) {
    const theme = useTheme();
    const { themeConfig } = useThemeConfig();
    const shopSlug =  useCurrentShopSlug();
    const navigate = useNavigate();
    const [selectedItem, setSelectedItem] = useState(null); // Track the selected item

    const handleNavigate = (path, title) => {
        setSelectedItem(title); // Set the selected item
        navigate(`/account${path}`);
    };

    return (
        <Box
            sx={{
                display: 'flex',
                p: 1,
                backgroundColor: themeConfig.colors.background.neutral,
                borderRadius: 1,
                flexDirection: "column",
                height: '100%',
            }}
        >
            <Typography variant="h6" fontWeight={600} ml={1}>{heading}</Typography>

            {dataSource.map((item) => (
                <MenuItem
                    key={item.title}
                    sx={{
                        display: "flex",
                        flexDirection: "row",
                        gap: 1,
                        py: 1,
                        mt: 0.5,
                        backgroundColor: selectedItem === item.title ? theme.palette.action.selected : 'transparent', // Highlight the selected item
                        '&:hover': {
                            backgroundColor: theme.palette.action.hover, // Hover effect
                        }
                    }}
                    onClick={() => handleNavigate(item.path || "/qutation", item.title)} // Pass title to set selected item
                >
                    <item.icon />
                    {item.title}
                </MenuItem>
            ))}
        </Box>
    );
}

export default UserCategories;
