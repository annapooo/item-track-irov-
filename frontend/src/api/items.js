
import { getAuthHeaders } from "./authToken";

const API_URL = `${import.meta.env.VITE_API_URL}/items`;

export const getItems = async () => {
    const response = await fetch(API_URL, {
        headers: getAuthHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to fetch items");
    }

    return data;
};

export const addItem = async (itemData) => {
    const response = await fetch(API_URL, {
        method: "POST",
        headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders()
        },
        body: JSON.stringify(itemData)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to add item");
    }

    return data;
};

export const deleteItem = async (id) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: getAuthHeaders()
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to delete item");
    }

    return data;
};

export const updateItem = async (id, updates) => {
    const response = await fetch(`${API_URL}/${id}`, {
        method: "PATCH",
        headers: {
            "Content-Type": "application/json",
            ...getAuthHeaders()
        },
        body: JSON.stringify(updates)
    });

    const data = await response.json();

    if (!response.ok) {
        throw new Error(data.message || "Failed to update item");
    }

    return data;
};
