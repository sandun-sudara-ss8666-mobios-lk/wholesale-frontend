import { get, post } from "@/lib/api/apiManager.js";

const isTruthyFlag = (value) =>
  value === true ||
  value === 1 ||
  ["1", "true", "y", "yes"].includes(String(value).trim().toLowerCase());

// Service Class for Product Operations
class OrderService {
  static async pushOrderDetails({
    quote_token = null,
    offer_code = null,
    is_default_address = null,
    is_address_save = null,
    shipping_method = null,
    user_id = null,
    product = null,
    shipping = null,
    billing = null,
    payment_method = null,
    return_url_base = null,
    guest_token = null,
    is_guest_account = false,
    create_account = false,
    checkout_source = null,
    checkoutSource = null,
    bank_slip = null,
    payment_slip = null,
    slip = null,
    bank_id = null,
    bank_details_id = null,
  }) {
    // Create the request body
    const requestBody = {};
    if (quote_token) requestBody.quote_token = quote_token;
    if (offer_code) requestBody.offer_code = offer_code;

    // Only add fields that are not null
    if (shipping_method !== null) requestBody.shipping_method = shipping_method;
    if (is_default_address !== null) requestBody.is_default_address = is_default_address;
    if (is_address_save !== null) requestBody.is_address_save = is_address_save;
    if (user_id !== null) requestBody.user_id = user_id;
    if (product !== null) requestBody.product = product;
    if (shipping !== null) requestBody.shipping = shipping;
    if (billing !== null) requestBody.billing = billing;
    if (payment_method !== null) requestBody.payment_method = payment_method;
    if (return_url_base !== null) requestBody.return_url_base = return_url_base;
    if (create_account !== null) requestBody.create_account = create_account;
    const resolvedCheckoutSource = checkout_source ?? checkoutSource ?? null;
    if (resolvedCheckoutSource !== null) requestBody.checkout_source = resolvedCheckoutSource;
    if (bank_slip !== null) requestBody.bank_slip = bank_slip;
    if (payment_slip !== null) requestBody.payment_slip = payment_slip;
    if (slip !== null) requestBody.slip = slip;
    if (bank_id !== null) requestBody.bank_id = bank_id;
    if (bank_details_id !== null) requestBody.bank_details_id = bank_details_id;

    try {
      const response = await post({
        path: "/order/create",
        requestBody,
        auth: true,
        authToken: isTruthyFlag(is_guest_account) ? guest_token : null,
      });
      // console.log("Order Create Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Order Create:",
        error.response || error.message || error
      );
      throw error;
    }
  }


  static async paymentDetails({ id = null }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (id !== null) requestBody.id = id;

    try {
      console.log("paymentID aaaaa", id);

      const response = await post({ path: "/payments/view", requestBody: requestBody });
      console.log("payment Details Response 111:", response);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Payment Details:",
        error.response || error.message || error
      );
      throw error;
    }
  }


  static async getOrderList({
    limit = null,
    page = null,
    status = null,
    user_id = null,
    vendor_id = null,
    order_type= null,
    // order_type =null,
    // shop_id =null,
    // date_from =null,
    // date_to =null
  }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (limit !== null) requestBody.limit = limit;
    if (user_id !== null) requestBody.user_id = user_id;
    if (page !== null) requestBody.page = page;
    if (status !== null) requestBody.status = status;
    if (vendor_id !== null) requestBody.vendor_id = vendor_id;
    if (order_type !== null) requestBody.order_type = order_type;
    // if (order_type !== null) requestBody.order_type = order_type;
    // if (shop_id !== null) requestBody.shop_id = shop_id;
    // if (date_from !== null) requestBody.date_from = date_from;
    // if (date_to !== null) requestBody.date_to = date_to;

    try {
      const response = await post({ path: "/order/list", requestBody: requestBody });
      // console.log("Order List Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Order List:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async getOrder({ order_id = null }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (order_id !== null) requestBody.order_id = order_id;

    try {
      const response = await post({ path: "/order/view", requestBody: requestBody });
      // console.log("Order view Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Order List:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async getCheckoutAddresses(userId) {
    const response = await post({ path: "/user-address/list", requestBody: { user_id: userId } });
    const rows = [...(response.data?.data || [])].sort((a, b) => b.id - a.id);
    const shippingRows = rows.filter(row => row.type === "SHIPPING");
    const shipping = shippingRows.find(row => row.is_default === "Y") || shippingRows[0];
    const billingRows = rows.filter(row => row.type === "BILLING");
    const billing = billingRows.find(row => shipping?.group_id && row.group_id === shipping.group_id)
      || billingRows.find(row => row.is_default === "Y") || billingRows[0];
    return { shipping, billing };
  }

  static async getDefaultAddress({ user_id = null }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (user_id !== null) requestBody.user_id = user_id;

    try {
      const response = await post({ path: "/user-address/view", requestBody: requestBody });
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Default Address:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async pushUpdateAddress({
    id = null,
    contact_name = null,
    contact_phone = null,
    email = null,
    address = null,
    address_type = null,
    country = null,
    city = null,
    zip_code = null,
  }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (id !== null) requestBody.id = id;
    if (contact_name !== null) requestBody.contact_name = contact_name;
    if (contact_phone !== null) requestBody.contact_phone = contact_phone;
    if (email !== null) requestBody.email = email;
    if (address !== null) requestBody.address = address;
    if (address_type !== null) requestBody.address_type = address_type;
    if (country !== null) requestBody.country = country;
    if (city !== null) requestBody.city = city;
    if (zip_code !== null) requestBody.zip_code = zip_code;

    try {
      const response = await post({ path: "/user-address/update", requestBody: requestBody });
      // console.log("Update Address Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Update Address:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async addAddress({
    user_id = null,
    type = null,
    contact_name = null,
    contact_phone = null,
    email = null,
    address = null,
    address_type = null,
    country = null,
    city = null,
    zip_code = null,
  }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (user_id !== null) requestBody.user_id = user_id;
    if (type !== null) requestBody.type = type;
    if (contact_name !== null) requestBody.contact_name = contact_name;
    if (contact_phone !== null) requestBody.contact_phone = contact_phone;
    if (email !== null) requestBody.email = email;
    if (address !== null) requestBody.address = address;
    if (address_type !== null) requestBody.address_type = address_type;
    if (country !== null) requestBody.country = country;
    if (city !== null) requestBody.city = city;
    if (zip_code !== null) requestBody.zip_code = zip_code;

    try {
      const response = await post({ path: "/user-address/add", requestBody: requestBody });
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching Add Address:",
        error.response || error.message || error
      );
      throw error;
    }
  }

  static async CardPayment({
    payment_method = null,
    data_type = null,
    data_id = null,
    user_id = null,
    remark = null,
    // ref_image: refImage,
    return_url_base = null,
  }) {
    // Create the request body
    const requestBody = {};

    // Only add fields that are not null
    if (payment_method !== null) requestBody.payment_method = payment_method;
    if (data_type !== null) requestBody.data_type = data_type;
    if (data_id !== null) requestBody.data_id = data_id;
    if (remark !== null) requestBody.remark = remark;
    if (user_id !== null) requestBody.user_id = user_id;
    if (return_url_base !== null) requestBody.return_url_base = return_url_base;

    try {
      const response = await post({ path: "/payments/create", requestBody: requestBody });
      console.log("Card Payment Response:", response.data);
      return response.data;
    } catch (error) {
      console.error(
        "Error fetching card payment:",
        error.response || error.message || error
      );
      throw error;
    }
  }

}

export default OrderService;
