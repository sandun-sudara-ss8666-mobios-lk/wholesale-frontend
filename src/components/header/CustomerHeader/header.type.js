import PropTypes from "prop-types";

export const headerPropsType = PropTypes.shape({
    props: PropTypes.shape({
        navItems: PropTypes.arrayOf(
            PropTypes.oneOfType([
                PropTypes.string,
                PropTypes.shape({
                    label: PropTypes.string,
                    name: PropTypes.string,
                    title: PropTypes.string,
                    path: PropTypes.string,
                    to: PropTypes.string,
                    link: PropTypes.string,
                    url: PropTypes.string,
                    visible: PropTypes.bool,
                    isCustomPage: PropTypes.bool,
                }),
            ])
        ),

        topBar: PropTypes.shape({
            logoText: PropTypes.string,
            loginText: PropTypes.string,
        }),
    }),

    settings: PropTypes.shape({
        showLogo: PropTypes.bool,
        showTopBar: PropTypes.bool,
        showNavigation: PropTypes.bool,
        showAllCategories: PropTypes.bool,
        navLayout: PropTypes.string,
    }),
});


export const navButtonType = PropTypes.shape({
    label: PropTypes.string.isRequired,
    to: PropTypes.string.isRequired,
});


export const TemplateHeaderProps = {
    headerProps: headerPropsType,
    navButtons: PropTypes.arrayOf(navButtonType),
};