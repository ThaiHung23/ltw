import API from "./api";

export const getProducts = async () => {
    const res = await API.get("/Product");
    return res.data;
};

export const getProductById = async (id) => {
    const res = await API.get(`/Product/${id}`);
    return res.data;
};

export const createProduct = async (product) => {
    const res = await API.post("/Product", product);
    return res.data;
};

export const updateProduct = async (id, product) => {
    const res = await API.put(`/Product/${id}`, product);
    return res.data;
};

export const deleteProduct = async (id) => {
    const res = await API.delete(`/Product/${id}`);
    return res.data;
};