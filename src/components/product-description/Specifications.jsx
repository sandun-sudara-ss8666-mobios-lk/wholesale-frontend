import React from 'react';
import { Box, Typography, Table, TableBody, TableCell, TableContainer, TableHead, TableRow, Paper } from "@mui/material";
import { useThemeConfig } from "../../context/themeHooks.js";

function Specifications({product}) {
    const { themeConfig } = useThemeConfig();
    // const { product } = useOutletContext();

    return (
        <>
            <Typography variant="h6" mb={2}>
                Specifications
            </Typography>

            {product?.specifications?.length > 0 ? (
                <TableContainer component={Paper} sx={{ mb: 3, border: `1px solid ${themeConfig.colors.border}` }}>
                    <Table >
                        <TableHead  >
                            <TableRow >
                                <TableCell sx={{ fontWeight: 'bold', border: `1px solid ${themeConfig.colors.border}` }}>Specification</TableCell>
                                <TableCell sx={{ fontWeight: 'bold', border: `1px solid ${themeConfig.colors.border}` }}>Value</TableCell>
                            </TableRow>
                        </TableHead>
                        <TableBody>
                            {product.specifications.map((spec) => (
                                <TableRow key={spec.id}>
                                    <TableCell sx={{ border: `1px solid ${themeConfig.colors.border}` }}>{spec.name}</TableCell>
                                    <TableCell sx={{ border: `1px solid ${themeConfig.colors.border}` }}>{spec.value}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </TableContainer>
            ) : (
                <Typography variant="body1">No specifications available.</Typography>
            )}
        </>
    );
}

export default Specifications;
