const authChannel = new BroadcastChannel("auth_channel");

// Function to send logout message
export const sendLogoutMessage = () => {
    authChannel.postMessage({ type: "LOGOUT" });
};

// Function to listen for logout messages
export const listenForLogout = (callback) => {
    authChannel.onmessage = (event) => {
        if (event.data.type === "LOGOUT") {
            callback(); // Trigger logout when message is received
        }
    };
};

// Optional: Cleanup function
export const closeBroadcastChannel = () => {
    authChannel.close();
};