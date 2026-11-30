// LoadingContext.jsx
import PropTypes from "prop-types";
import { createContext, useContext, useMemo, useState } from "react";

const LoadingStateContext = createContext(undefined);
const LoadingActionsContext = createContext(undefined);

export const LoadingProvider = ({ children }) => {
    const [isInitializing, setIsInitializing] = useState(true);
    const [isShopDetailsLoading, setIsShopDetailsLoading] = useState(true);

    const stateValue = useMemo(
        () => ({
            isInitializing,
            isShopDetailsLoading,
        }),
        [isInitializing, isShopDetailsLoading]
    );

    const actionsValue = useMemo(
        () => ({
            setIsInitializing,
            setIsShopDetailsLoading,
        }),
        []
    );

    return (
        <LoadingStateContext.Provider value={stateValue}>
            <LoadingActionsContext.Provider value={actionsValue}>
                {children}
            </LoadingActionsContext.Provider>
        </LoadingStateContext.Provider>
    );
};

LoadingProvider.propTypes = {
    children: PropTypes.node.isRequired,
};

export const useLoadingState = () => {
    const context = useContext(LoadingStateContext);
    if (!context) {
        throw new Error("useLoadingState must be used within LoadingProvider");
    }
    return context;
};

export const useLoadingActions = () => {
    const context = useContext(LoadingActionsContext);
    if (!context) {
        throw new Error("useLoadingActions must be used within LoadingProvider");
    }
    return context;
};

// Backward-compatible hook for existing consumers.
export const useLoading = () => {
    const state = useLoadingState();
    const actions = useLoadingActions();
    return { ...state, ...actions };
};
