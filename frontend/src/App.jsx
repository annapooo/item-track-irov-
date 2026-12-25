
import { useState, useEffect } from "react";
import { io } from "socket.io-client";
import {
    getItems,
    addItem,
    deleteItem,
    updateItem
} from "./api/items";
import { loginUser } from "./api/auth";
import { getAuthToken, setAuthToken } from "./api/authToken";

const SOCKET_URL = import.meta.env.VITE_API_URL.replace(/\/api\/?$/, "");
const socket = io(SOCKET_URL, { autoConnect: false });

const initialForm = {
    name: "",
    type: "thruster",
    status: "available"
};

function App() {
    const [token, setToken] = useState(() => getAuthToken());
    const [email, setEmail] = useState("");
    const [password, setPassword] = useState("");
    const [loginError, setLoginError] = useState("");
    const [isLoggingIn, setIsLoggingIn] = useState(false);

    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");
    const [formData, setFormData] = useState(initialForm);
    const [isSaving, setIsSaving] = useState(false);
    const [formError, setFormError] = useState("");
    const [deletingId, setDeletingId] = useState(null);
    const [editingId, setEditingId] = useState(null);

    useEffect(() => {
        if (!token) {
            setItems([]);
            setLoading(false);
            socket.disconnect();
            return;
        }

        setAuthToken(token);

        socket.auth = { token };
        socket.connect();

        const fetchItems = async () => {
            try {
                setLoading(true);
                setError("");

                const data = await getItems();
                setItems(data);
            } catch (error) {
                setError(error.message);
            } finally {
                setLoading(false);
            }
        };

        const handleItemAdded = (newItem) => {
            setItems((prevItems) => {
                const alreadyExists = prevItems.some(
                    (item) => item._id === newItem._id
                );

                return alreadyExists
                    ? prevItems
                    : [newItem, ...prevItems];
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
                prevItems.filter((item) => item._id !== deletedId)
            );

            setEditingId((currentId) =>
                currentId === deletedId ? null : currentId
            );
        };

        socket.on("item:added", handleItemAdded);
        socket.on("item:updated", handleItemUpdated);
        socket.on("item:deleted", handleItemDeleted);

        fetchItems();

        return () => {
            socket.off("item:added", handleItemAdded);
            socket.off("item:updated", handleItemUpdated);
            socket.off("item:deleted", handleItemDeleted);
            socket.disconnect();
        };
    }, [token]);

    const handleLogin = async (e) => {
        e.preventDefault();

        try {
            setIsLoggingIn(true);
            setLoginError("");

            const data = await loginUser(email, password);

            setAuthToken(data.token);
            setToken(data.token);
            setPassword("");
        } catch (error) {
            setLoginError(error.message);
        } finally {
            setIsLoggingIn(false);
        }
    };

    const handleLogout = () => {
        setAuthToken(null);
        setToken(null);
        setItems([]);
        setEditingId(null);
        setFormData(initialForm);
        setError("");
    };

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

    if (!token) {
        return (
            <div className="login-container">
                <div className="login-card">

                    <h1>Welcome Back</h1>

                    <form onSubmit={handleLogin} className="login-form">
                        <div className="form-group">
                            <label>Email Address</label>
                            <input
                                type="email"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your admin email"
                                required
                            />
                        </div>

                        <div className="form-group">
                            <label>Password</label>
                            <input
                                type="password"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter your password"
                                required
                            />
                        </div>

                        {loginError && (
                            <p className="form-error">{loginError}</p>
                        )}

                        <button
                            type="submit"
                            disabled={isLoggingIn}
                            className="primary-btn login-btn"
                        >
                            {isLoggingIn ? "Signing in..." : "Sign In"}
                        </button>
                    </form>
                </div>
            </div>
        );
    }

    if (loading) {
        return <h2>Loading equipment...</h2>;
    }

    if (error) {
        return (
            <div className="app-container">
                <p className="form-error">Error: {error}</p>
                <button onClick={handleLogout} className="cancel-btn">
                    Logout
                </button>
            </div>
        );
    }

    return (
        <div className="app-container">
            <header className="page-header">
                <div>
                    <p className="eyebrow">INVENTORY MANAGEMENT</p>
                    <h1>Equipment Tracker</h1>
                </div>

                <div className="header-actions">
                    <div className="inventory-count">
                        <span>{items.length}</span>
                        <small>Total Equipment</small>
                    </div>

                    <button onClick={handleLogout} className="logout-btn">
                        Logout
                    </button>
                </div>
            </header>

            <section className="form-section">
                <h2>{editingId ? "Edit Equipment" : "Add New Equipment"}</h2>

                <form onSubmit={handleSubmit} className="equipment-form">
                    <div className="form-group">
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

                    <div className="form-group">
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

                    <div className="form-group">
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

                    <div className="form-actions">
                        <button
                            type="submit"
                            disabled={isSaving}
                            className="primary-btn"
                        >
                            {isSaving
                                ? "Saving..."
                                : editingId
                                    ? "Update Equipment"
                                    : "Add Equipment"}
                        </button>

                        {editingId && (
                            <button
                                type="button"
                                onClick={handleCancelEdit}
                                className="cancel-btn"
                            >
                                Cancel
                            </button>
                        )}
                    </div>

                    {formError && (
                        <p className="form-error">{formError}</p>
                    )}
                </form>
            </section>

            <section className="equipment-section">
                <div className="section-heading">
                    <div>
                        <p className="eyebrow">YOUR INVENTORY</p>
                        <h2>Equipment List</h2>
                    </div>

                    <span className="item-count">{items.length} items</span>
                </div>

                {items.length === 0 ? (
                    <div className="empty-state">
                        <h3>No equipment yet</h3>
                        <p>Add your first equipment item to get started.</p>
                    </div>
                ) : (
                    <div className="equipment-grid">
                        {items.map((item) => (
                            <article className="equipment-card" key={item._id}>
                                <div className="card-top">
                                    <div className="equipment-icon">
                                        {item.type === "camera" ? "📷" :
                                            item.type === "battery" ? "🔋" :
                                                item.type === "sensor" ? "📡" :
                                                    item.type === "laptop" ? "💻" :
                                                        item.type === "cable" ? "🔌" :
                                                            item.type === "thruster" ? "⚙️" : "📦"}
                                    </div>

                                    <span className={`status-badge status-${item.status}`}>
                                        {item.status.replace("_", " ")}
                                    </span>
                                </div>

                                <h3>{item.name}</h3>
                                <p className="equipment-type">{item.type}</p>

                                <div className="card-actions">
                                    <button
                                        onClick={() => handleEdit(item)}
                                        className="edit-btn"
                                    >
                                        Edit
                                    </button>

                                    <button
                                        onClick={() => handleDelete(item._id)}
                                        disabled={deletingId === item._id}
                                        className="delete-btn"
                                    >
                                        {deletingId === item._id
                                            ? "Deleting..."
                                            : "Delete"}
                                    </button>
                                </div>
                            </article>
                        ))}
                    </div>
                )}
            </section>
        </div>
    );
}

export default App;
