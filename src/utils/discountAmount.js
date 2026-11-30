const calculateDiscount = (price, discountType, discount, qty) => {
    const parsedPrice = parseFloat(price);
    const parsedDiscount = parseFloat(discount);

    let discountAmount = discount;

    if (discountType === "PERCENT") {
        if (parsedDiscount > 100) {
            return discountAmount; // Invalid percentage
        }
        discountAmount = (parsedPrice * parsedDiscount) / 100;
    } else if (discountType === "FLAT") {
        discountAmount =  parsedDiscount * qty;
    }

    // Ensure price doesn't go below 0
    return Math.max(0, discountAmount);
};

export default calculateDiscount;