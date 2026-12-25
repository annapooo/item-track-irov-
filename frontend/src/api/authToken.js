
let authToken = localStorage.getItem("token");

export const setAuthToken = (token) => {
    authToken = token;

    if (token) {
        localStorage.setItem("token", token);
    } else {
        localStorage.removeItem("token");
    }
};

export const getAuthToken = () => authToken;

export const getAuthHeaders = () => {
    return authToken
        ? { Authorization: `Bearer ${authToken}` }
        : {};
};
