
import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import {
    getItems,
    addItem,
    deleteItem,
    updateItem
} from "./api/items";

const SOCKET_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");
const socket = io(SOCKET_URL);

const initialForm = {
    name: "",
    type: "thruster",
    status: "available"
};

function App() {
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState(initialForm);
    const [isSaving, setIsSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        const fetchItems = async () => {
            try {
                const data = await getItems();
                setItems(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchItems();
    }, []);

    useEffect(() => {
        const handleItemAdded = (newItem) => {
            setItems((prevItems) => {
                const alreadyExists = prevItems.some(
                    (item) => item._id === newItem._id
                );

                if (alreadyExists) {
                    return prevItems;
                }

                return [newItem, ...prevItems];
            });
        };

        const handleItemUpdated = (updatedItem) => {
            setItems((prevItems) =>
                prevItems.map((item) =>
                    item._id === updatedItem._id
                        ? updatedItem
                        : item
                )
            );
        };

        const handleItemDeleted = (deletedId) => {
            setItems((prevItems) =>
                prevItems.filter(
                    (item) => item._id !== deletedId
                )
            );

            setEditingId((currentId) =>
                currentId === deletedId ? null : currentId
            );
        };

        socket.on("item:added", handleItemAdded);
        socket.on("item:updated", handleItemUpdated);
        socket.on("item:deleted", handleItemDeleted);

        return () => {
            socket.off("item:added", handleItemAdded);
            socket.off("item:updated", handleItemUpdated);
            socket.off("item:deleted", handleItemDeleted);
        };
    }, []);

    const handleChange = (e) => {
        const { name, value } = e.target;

        setFormData((prev) => ({
            ...prev,
            [name]: value
        }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setIsSaving(true);
            setFormError("");

            if (editingId) {
                const updatedItem = await updateItem(editingId, formData);

                setItems((prevItems) =>
                    prevItems.map((item) =>
                        item._id === editingId ? updatedItem : item
                    )
                );

                setEditingId(null);
            } else {
                const newItem = await addItem(formData);

                setItems((prevItems) => {
                    const alreadyExists = prevItems.some(
                        (item) => item._id === newItem._id
                    );

                    return alreadyExists
                        ? prevItems
                        : [newItem, ...prevItems];
                });
            }

            setFormData(initialForm);

        } catch (error) {
            setFormError(error.message);
        } finally {
            setIsSaving(false);
        }
    };

    const handleEdit = (item) => {
        setEditingId(item._id);

        setFormData({
            name: item.name,
            type: item.type,
            status: item.status
        });

        setFormError("");
    };

    const handleCancelEdit = () => {
        setEditingId(null);
        setFormData(initialForm);
        setFormError("");
    };

    const handleDelete = async (id) => {
        const confirmed = window.confirm(
            "Are you sure you want to delete this equipment?"
        );

        if (!confirmed) return;

        try {
            setDeletingId(id);

            await deleteItem(id);

            setItems((prevItems) =>
                prevItems.filter((item) => item._id !== id)
            );

            if (editingId === id) {
                handleCancelEdit();
            }

        } catch (error) {
            alert(error.message);
        } finally {
            setDeletingId(null);
        }
    };

    if (loading) {
        return <h2>Loading equipment...</h2>;
    }

    if (error) {
        return <h2>Error: {error}</h2>;
    }

    return (
        <div>
            <h1>Equipment Tracker</h1>

            <h2>{editingId ? "Edit Equipment" : "Add Equipment"}</h2>

            <form onSubmit={handleSubmit}>
                <div>
                    <label>Equipment Name</label>
                    <input
                        type="text"
                        name="name"
                        value={formData.name}
                        onChange={handleChange}
                        placeholder="Enter equipment name"
                        required
                    />
                </div>

                <div>
                    <label>Equipment Type</label>
                    <select
                        name="type"
                        value={formData.type}
                        onChange={handleChange}
                    >
                        <option value="thruster">Thruster</option>
                        <option value="camera">Camera</option>
                        <option value="sensor">Sensor</option>
                        <option value="battery">Battery</option>
                        <option value="cable">Cable</option>
                        <option value="laptop">Laptop</option>
                        <option value="other">Other</option>
                    </select>
                </div>

                <div>
                    <label>Status</label>
                    <select
                        name="status"
                        value={formData.status}
                        onChange={handleChange}
                    >
                        <option value="available">Available</option>
                        <option value="ordered">Ordered</option>
                        <option value="broken">Broken</option>
                        <option value="in_use">In Use</option>
                    </select>
                </div>

                <button type="submit" disabled={isSaving}>
                    {isSaving
                        ? "Saving..."
                        : editingId
                            ? "Update Equipment"
                            : "Add Equipment"}
                </button>

                {editingId && (
                    <button type="button" onClick={handleCancelEdit}>
                        Cancel Edit
                    </button>
                )}

                {formError && <p>{formError}</p>}
            </form>

            <hr />

            <h2>Equipment List</h2>

            {items.length === 0 ? (
                <p>No equipment found.</p>
            ) : (
                <div>
                    {items.map((item) => (
                        <div key={item._id}>
                            <h3>{item.name}</h3>
                            <p>Type: {item.type}</p>
                            <p>Status: {item.status}</p>

                            <button onClick={() => handleEdit(item)}>
                                Edit
                            </button>

                            <button
                                onClick={() => handleDelete(item._id)}
                                disabled={deletingId === item._id}
                            >
                                {deletingId === item._id
                                    ? "Deleting..."
                                    : "Delete"}
                            </button>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

export default App;
