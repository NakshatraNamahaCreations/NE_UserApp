import {createSlice} from '@reduxjs/toolkit';

const serviceCartSlice = createSlice({
  name: 'serviceCart',
  initialState: [],
  reducers: {
    addToServiceCart: (state, action) => {
      const item = action.payload;
      const existingItem = state.find(i => i.id === item.id);

      // Sum up the addon prices
      const addonsTotal = item.addons?.reduce(
        (sum, addon) => sum + (addon.price || 0),
        0,
      );

      if (existingItem) {
        existingItem.quantity += 1;
        existingItem.totalPrice =
          existingItem.quantity * existingItem.productPrice + addonsTotal;
      } else {
        const orderId =
          BigInt(Math.floor(Math.random() * 1e16)) * BigInt(1e4) +
          BigInt(Math.floor(Math.random() * 1e4));
        state.push({
          orderId: orderId.toString().padStart(20, '0'),
          id: item.id,
          context: 'service',
          store: item.store,
          productName: item.productName,
          productPrice: item.productPrice,
          imageUrl: item.imageUrl,
          sellerName: item.sellerName,
          sellerId: item.sellerId,
          totalPrice: item.productPrice,
          quantity: 1,
          eventStartDate: item.eventStartDate,
          eventEndDate: item.eventEndDate,
          eventEndDate: item.eventEndDate,
          commissionTax: item.commissionTax || 0,
          commissionPercentage: item.commissionPercentage || 0,
          mrpPrice: item.mrpPrice,
          addons: item.addons,
        });
      }
    },

    removeFromServiceCart: (state, action) => {
      return state.filter(item => item.id !== action.payload.id);
    },

    // removeAddonFromCart: (state, action) => {
    //   const {id, addonId} = action.payload;
    //   const cartItem = state.find(item => item.id === id);

    //   if (cartItem) {
    //     cartItem.addons = cartItem.addons.filter(
    //       addon => addon._id !== addonId,
    //     );
    //   }
    // },

    removeAddonFromCart: (state, action) => {
      const {id, addonId} = action.payload;
      const cartItem = state.find(item => item.id === id);

      if (cartItem) {
        // Remove the addon
        cartItem.addons = cartItem.addons.filter(
          addon => addon._id !== addonId,
        );

        // Recalculate addon total
        const addonsTotal = cartItem.addons.reduce(
          (sum, addon) => sum + (addon.price || 0),
          0,
        );

        // Recalculate totalPrice
        cartItem.totalPrice =
          cartItem.quantity * cartItem.productPrice + addonsTotal;
      }
    },

    incrementServiceQuantity: (state, action) => {
      const service = state.find(item => item.id === action.payload.id);
      if (service) {
        service.quantity += 1;
        service.totalPrice = service.productPrice * service.quantity;
      }
    },

    decrementServiceQuantity: (state, action) => {
      const service = state.find(item => item.id === action.payload.id);
      if (service && service.quantity > 1) {
        service.quantity -= 1;
        service.totalPrice = service.productPrice * service.quantity;
      }
    },

    clearServiceCart: state => {
      return [];
    },

    updateServiceAddons: (state, action) => {
      const {id, addons} = action.payload;
      const existingItem = state.find(item => item.id === id);
      if (existingItem) {
        existingItem.addons = addons;

        const addonsTotal = addons.reduce(
          (sum, addon) => sum + (addon.price || 0),
          0,
        );
        existingItem.totalPrice =
          existingItem.quantity * existingItem.productPrice + addonsTotal;
      }
    },

    // updateServiceAddons: (state, action) => {
    //   const {id, addons} = action.payload;
    //   const existingItem = state.find(item => item.id === id);
    //   if (existingItem) {
    //     existingItem.addons = addons;
    //   }
    // },
  },
});

export const {
  addToServiceCart,
  removeFromServiceCart,
  removeAddonFromCart,
  incrementServiceQuantity,
  decrementServiceQuantity,
  clearServiceCart,
  updateServiceAddons,
} = serviceCartSlice.actions;

export default serviceCartSlice.reducer;
