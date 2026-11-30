import PropTypes from "prop-types";

export const productPropsType = PropTypes.shape({
	id: PropTypes.oneOfType([
		PropTypes.string,
		PropTypes.number,
	]),

	name: PropTypes.string,
	slug: PropTypes.string,
	short_description: PropTypes.string,

	thumbnail: PropTypes.string,

	unit_price: PropTypes.oneOfType([
		PropTypes.string,
		PropTypes.number,
	]),

	discount: PropTypes.oneOfType([
		PropTypes.string,
		PropTypes.number,
	]),

	discount_type: PropTypes.string,

	tax: PropTypes.oneOfType([
		PropTypes.string,
		PropTypes.number,
	]),

	tax_type: PropTypes.string,
	tax_model: PropTypes.string,

	order_count: PropTypes.oneOfType([
		PropTypes.string,
		PropTypes.number,
	]),

	current_stock: PropTypes.oneOfType([
		PropTypes.string,
		PropTypes.number,
	]),

	minimum_order_qty: PropTypes.oneOfType([
		PropTypes.string,
		PropTypes.number,
	]),

	is_quotation_enabled: PropTypes.oneOfType([
		PropTypes.bool,
		PropTypes.string,
	]),

	is_new_product: PropTypes.oneOfType([
		PropTypes.bool,
		PropTypes.string,
	]),

	badge_label: PropTypes.string,

	isWishList: PropTypes.oneOfType([
		PropTypes.bool,
		PropTypes.string,
	]),

	combination: PropTypes.arrayOf(
		PropTypes.shape({
			id: PropTypes.oneOfType([
				PropTypes.string,
				PropTypes.number,
			]),

			image: PropTypes.string,
		})
	),

	brand: PropTypes.shape({
		name: PropTypes.string,
		image: PropTypes.string,
	}),

	shop: PropTypes.shape({
		name: PropTypes.string,

		vendor: PropTypes.shape({
			is_verified: PropTypes.string,
		}),
	}),

	product_type: PropTypes.shape({
		name: PropTypes.string,
	}),
});

export const productsPropsType = PropTypes.arrayOf(productPropsType);


export const ProductContainerTemplateProps = {
	title: PropTypes.string,
	type: PropTypes.string,
	limit: PropTypes.number,
	products: PropTypes.arrayOf(productPropsType),
	loading: PropTypes.bool,
	requestParams: PropTypes.object,
	fetchProducts : PropTypes.func,
	viewAllLink: PropTypes.string,
	smallMedium: PropTypes.number,
	medium: PropTypes.number,
	large: PropTypes.number,
	extraLarge: PropTypes.number,
};

