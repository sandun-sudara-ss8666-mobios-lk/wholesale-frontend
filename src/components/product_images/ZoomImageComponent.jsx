// import React, { useState } from "react";

// const ZoomImageComponent = ({ imageUrl }) => {
//     const [zoomLensVisible, setZoomLensVisible] = useState(false);
//     const [lensPosition, setLensPosition] = useState({ top: 0, left: 0 });

//     const handleMouseEnter = () => setZoomLensVisible(true);
//     const handleMouseLeave = () => setZoomLensVisible(false);

//     const handleMouseMove = (e) => {
//         const imageRect = e.currentTarget.getBoundingClientRect();
//         const lensSize = 100; // Lens size (100x100px)
//         const lensX = e.clientX - imageRect.left - lensSize / 2;
//         const lensY = e.clientY - imageRect.top - lensSize / 2;

//         setLensPosition({
//             top: Math.min(Math.max(lensY, 0), imageRect.height - lensSize),
//             left: Math.min(Math.max(lensX, 0), imageRect.width - lensSize),
//         });
//     };

//     return (
//         <div
//             className="zoomable-image"
//             onMouseEnter={handleMouseEnter}
//             onMouseLeave={handleMouseLeave}
//             onMouseMove={handleMouseMove}
//             style={{
//                 backgroundImage: `url(${imageUrl})`,
//                 position: "relative", // Ensure relative positioning for the lens
//             }}
//         >
//             <img
//                 src={imageUrl}
//                 alt="Product"
//                 style={{ width: "100%", height: "auto", objectFit: "contain" }}
//             />
//             {zoomLensVisible && (
//                 <div
//                     className="zoom-lens"
//                     style={{
//                         top: `${lensPosition.top}px`,
//                         left: `${lensPosition.left}px`,
//                     }}
//                 ></div>
//             )}
//             <div
//                 className="zoom-preview-container"
//                 style={{
//                     backgroundImage: `url(${imageUrl})`,
//                     backgroundPosition: `center center`,
//                 }}
//             ></div>
//         </div>
//     );
// };

// export default ZoomImageComponent;
