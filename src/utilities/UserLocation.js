import React, {createContext, useState, useContext} from 'react';

const Location = createContext();

export const useLocationContext = () => useContext(Location);

export const LocationProvider = ({children}) => {
  const [locationData, setLocationData] = useState(null);

  const clearLocationData = () => {
    setLocationData(null);
  };

  return (
    <Location.Provider
      value={{
        locationData,
        setLocationData,
        clearLocationData,
      }}>
      {children}
    </Location.Provider>
  );
};
