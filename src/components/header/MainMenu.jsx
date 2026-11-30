// import React from "react";
// import PropTypes from "prop-types";
// import { Drawer, Box, List, ListItem, ListItemText, Divider, Button, Menu, MenuItem } from "@mui/material";
// import { Link } from "@/lib/router";
// import MenuIcon from "@mui/icons-material/Menu";
// import ArrowDropDown from "@mui/icons-material/ArrowDropDown";
// import ArrowDropUp from "@mui/icons-material/ArrowDropUp";
// import category1 from "../../assets/category_icons/category1.png";
// import category2 from "../../assets/category_icons/category2.png";
// import category3 from "../../assets/category_icons/category3.png";
// import category4 from "../../assets/category_icons/category4.png";
// import category5 from "../../assets/category_icons/category5.png";
// import category6 from "../../assets/category_icons/category6.png";
// import category7 from "../../assets/category_icons/category7.png";
// import category8 from "../../assets/category_icons/category8.png";
// import category9 from "../../assets/category_icons/category9.png";
// import category10 from "../../assets/category_icons/category10.png";
// import category11 from "../../assets/category_icons/category11.png";


// const MainMenu = ({
//   drawerOpen,
//   toggleDrawer,
//   menuAnchorEl,
//   isMenuOpen,
//   handleOpenMenu,
//   handleCloseMenu,
// }) => {

//     const categoryData = [
//         {
//           title: "Paint, Sealant & Plumbing",
//           icon: category1,
//           // path:
//         },
//         {
//           title: "Bathroom & Plumbing",
//           icon: category2,
//           // path:
//         },
//         {
//           title: "Building & Hardware",
//           icon: category3,
//           // path:
//         },
//         {
//           title: "Electrical & Lighting",
//           icon: category4,
//           // path:
//         },
//         {
//           title: "Tools & Spares",
//           icon: category5,
//           // path:
//         },
//         {
//           title: "Stationery & Sports",
//           icon: category6,
//           // path:
//         },
//         {
//           title: "Garden & DIY",
//           icon: category7,
//           // path:
//         },
//         {
//           title: "Safety Items",
//           icon: category8,
//           // path:
//         },
//         {
//           title: "Automotive",
//           icon: category9,
//           // path:
//         },
//         {
//           title: "Household",
//           icon: category10,
//           // path:
//         },
//         {
//           title: "Electronics",
//           icon: category11,
//           // path:
//         },
//       ];

      

//   return (
//     <Drawer anchor="left" open={drawerOpen} onClose={toggleDrawer(false)}>
//       <Box sx={{ width: 250, padding: 2 }}>
//         <List>
//           <ListItem>
//             <ListItemText
//               primary={
//                 <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
//                   Login / Sign Up
//                 </Link>
//               }
//             />
//           </ListItem>
//           <Divider />
//           <ListItem>
//             <Button
//               variant="outlined"
//               startIcon={<MenuIcon />}
//               sx={{ justifyContent: "flex-start", textTransform: "none" }}
//               onClick={handleOpenMenu}
//               endIcon={isMenuOpen ? <ArrowDropUp /> : <ArrowDropDown />}
//             >
//               Categories
//             </Button>
//             <Menu
//               anchorEl={menuAnchorEl}
//               open={isMenuOpen}
//               onClose={handleCloseMenu}
//               PaperProps={{
//                 sx: {
//                   width: "250px",
//                   padding: "8px",
//                 },
//               }}
//             >
//               {categoryData.map((category, index) => (
//                 <MenuItem key={index} onClick={handleCloseMenu}>
//                   {category.icon && (
//                     <img
//                       src={category.icon}
//                       alt={category.title}
//                       style={{ marginRight: 8, width: 20, height: 20 }}
//                     />
//                   )}
//                   {category.title}
//                 </MenuItem>
//               ))}
//             </Menu>
//           </ListItem>
//           <Divider />
//           <ListItem>
//             <ListItemText
//               primary={
//                 <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
//                   HOME
//                 </Link>
//               }
//             />
//           </ListItem>
//           <ListItem>
//             <ListItemText
//               primary={
//                 <Link to="/all-vendors" style={{ textDecoration: "none", color: "inherit" }}>
//                   ALL VENDORS
//                 </Link>
//               }
//             />
//           </ListItem>
//           <ListItem>
//             <ListItemText
//               primary={
//                 <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
//                   ABOUT US
//                 </Link>
//               }
//             />
//           </ListItem>
//           <ListItem>
//             <ListItemText
//               primary={
//                 <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
//                   CONTACT US
//                 </Link>
//               }
//             />
//           </ListItem>
//           <Divider />
//           <ListItem>
//             <ListItemText
//               primary={
//                 <Link to="/" style={{ textDecoration: "none", color: "inherit" }}>
//                   VENDOR ZONE
//                 </Link>
//               }
//             />
//           </ListItem>
//         </List>
//       </Box>
//     </Drawer>
//   );
// };

// MainMenu.propTypes = {
//   drawerOpen: PropTypes.bool.isRequired,
//   toggleDrawer: PropTypes.func.isRequired,
//   categoryData: PropTypes.arrayOf(
//     PropTypes.shape({
//       title: PropTypes.string.isRequired,
//       icon: PropTypes.string,
//     })
//   ).isRequired,
//   menuAnchorEl: PropTypes.object,
//   isMenuOpen: PropTypes.bool.isRequired,
//   handleOpenMenu: PropTypes.func.isRequired,
//   handleCloseMenu: PropTypes.func.isRequired,
// };

// export default MainMenu;
