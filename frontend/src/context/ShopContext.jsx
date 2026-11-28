import { createContext, useEffect, useState } from "react";
import { toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import axios from "axios";

export const ShopContext = createContext();

// Older database rows use `/products/...` paths, while these images live in
// the storefront source assets rather than `public/products`.
const productImageFiles = import.meta.glob(
  "../assets/frontend_assets/p_img*.png",
  { eager: true, query: "?url", import: "default" }
);
const productImagesByName = Object.fromEntries(
  Object.entries(productImageFiles).map(([path, url]) => [
    path.split("/").pop(),
    url,
  ])
);

export const ShopContextProvider = ({ children }) => {
  const currency = "$";
  const delivery_fee = 10;
  const backendUrl = import.meta.env.VITE_BACKEND_URL;
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [cartItems, setCartItems] = useState([]);
  const [products, setProducts] = useState([]);
  const [token, setToken] = useState("");
  const navigate = useNavigate();

  const addToCart = async (itemId, size) => {
    if (!size) {
      toast.error("Select Product Size");
      return;
    }
    let cartData = structuredClone(cartItems);
    if (cartData[itemId]) {
      if (cartData[itemId][size]) {
        cartData[itemId][size] += 1;
      } else {
        cartData[itemId][size] = 1;
      }
    } else {
      cartData[itemId] = {};
      cartData[itemId][size] = 1;
    }
    setCartItems(cartData);

    if (token) {
      try {
        await axios.post(
          backendUrl + "/api/cart/add",
          { itemId, size },
          { headers: { token } }
        );
      } catch (error) {
        console.error("Error adding to cart: ", error);
        setCartItems(cartItems);
        if (error.response?.status === 401) {
          localStorage.removeItem("token");
          setToken("");
        }
        toast.error(
          error.response?.data?.message || "Error adding to cart: " + error.message
        );
      }
    }
  };

  const getCartCount = () => {
    let totalCount = 0;
    for (const items in cartItems) {
      for (const item in cartItems[items]) {
        try {
          if (cartItems[items][item] > 0) {
            totalCount += cartItems[items][item];
          }
        } catch (error) {
          console.error(error);
        }
      }
    }

    return totalCount;
  };

  const updateQuantity = async (itemId, size, quantity) => {
    let cartData = structuredClone(cartItems);
    cartData[itemId][size] = quantity;
    setCartItems(cartData);
    if (token) {
      try {
        await axios.post(
          backendUrl + "/api/cart/update",
          { itemId, size, quantity },
          { headers: { token } }
        );
      } catch (error) {
        console.error("Error updating cart: ", error);
        toast.error("Error updating cart: " + error.message);
      }
    }
  };

  const getCartAmount = () => {
    let totalAmount = 0;
    for (const items in cartItems) {
      let itemInfo = products.find((product) => product._id === items);
      for (const item in cartItems[items]) {
        try {
          if (cartItems[items][item] > 0) {
            totalAmount += itemInfo.price * cartItems[items][item];
          }
        } catch (error) {
          console.error(error);
          toast.error(error);
        }
      }
    }
    return totalAmount;
  };

  const getProductsData = async () => {
    try {
      const response = await axios.get(backendUrl + "/api/product/list");
      if (response.data.success) {
        setProducts(
          response.data.products.map((product) => ({
            ...product,
            image: (product.image || []).map((image) => {
              const fileName = image.split("/").pop();
              return productImagesByName[fileName] || image;
            }),
          }))
        );
      } else {
        toast.error(response.data.message);
      }
    } catch (error) {
      console.error("Error fetching products: " + error);
      toast.error("Error fetching products: " + error.message);
    }
  };

  const getUserCart = async (token) => {
    try {
        const response = await axios.post(backendUrl + "/api/cart/get", {}, {headers: {token}});
        if (response.data.success) {
            setCartItems(response.data.cartData);
        } else {
            console.log("Error getting user Cart", error.message);
            toast.error(response.data.message);
        }
    } catch (error) {
        console.error("Error getting user Cart", error);
        toast.error(response.data.message);        
    }
  }

  useEffect(() => {
    getProductsData();
  }, []);

  useEffect(() => {
    if (!token && localStorage.getItem("token")) {
      setToken(localStorage.getItem("token"));
      getUserCart(localStorage.getItem("token"));
    }
  }, []);

  const value = {
    products,
    currency,
    delivery_fee,
    search,
    setSearch,
    showSearch,
    setShowSearch,
    cartItems,
    setCartItems,
    addToCart,
    getCartCount,
    updateQuantity,
    getCartAmount,
    navigate,
    backendUrl,
    setToken,
    token,
  };

  return <ShopContext.Provider value={value}>{children}</ShopContext.Provider>;
};
