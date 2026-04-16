import React, {createContext, useState, useContext} from 'react';

// Create the context
const wishlistContext = createContext();

// Custom hook to use the context
export const useWishListContext = () => useContext(wishlistContext);

// Provider component to wrap around your app
export const WishListProvider = ({children}) => {
  const [wishListItem, setWishListItems] = useState(null);
  const removeWishListItem = () => {
    setWishListItems(null); // Reset the context data to null
  };
  return (
    <wishlistContext.Provider
      value={{wishListItem, setWishListItems, removeWishListItem}}>
      {children}
    </wishlistContext.Provider>
  );
};
