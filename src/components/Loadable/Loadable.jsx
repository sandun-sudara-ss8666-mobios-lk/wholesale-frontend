import { Suspense } from "react";
import LoadingWithLogo from "../loading-animation/LoadingWithLogo.jsx";

// ==============================|| LOADABLE - LAZY LOADING ||============================== //

// eslint-disable-next-line react/display-name
const Loadable = (Component) => (props) =>
    (
        <Suspense fallback={
            <div style={{
                display: "flex",
                justifyContent: "center",
                alignItems: "center",
                // height: "100vh", // Full viewport height
            }}>
                <LoadingWithLogo />
            </div>
        }>
            <Component {...props} />
        </Suspense>
    );

export default Loadable;
