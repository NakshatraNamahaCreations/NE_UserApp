// import React from "react";
// import { Text, View } from "react-native";

// function App(){
//   return(
//     <View style={{flex:1,justifyContent:"center",alignItems:"center",backgroundColor:"yellow"}}>
//       <Text style={{color:"black"}}>Kiruthika</Text>
//     </View>
//   )
// }
// export default App;

import React from 'react';
import {NavigationContainer} from '@react-navigation/native';
import MyStack from './src/navigation/MyStack';
import {LocationProvider} from './src/utilities/UserLocation';
import {WishListProvider} from './src/utilities/wishlist';
import {MoodBoardProvider} from './src/utilities/moodBoardContext';
import {DateProvider} from './src/utilities/DateSelection';
import {AddressProvider} from './src/utilities/AddressContext';
import {UserProvider} from './src/utilities/UserContext';
import {PersistGate} from 'redux-persist/integration/react';
import store, {persistor} from './src/state-management/store';
import {Provider} from 'react-redux';
import {GestureHandlerRootView} from 'react-native-gesture-handler';
import {ProductProvider} from './src/utilities/AvailableProduct';
// import ForceUpdate from './src/utilities/ForceUpdate';

export default function App() {
  return (
    <Provider store={store}>
      <PersistGate loading={null} persistor={persistor}>
        <UserProvider>
          <ProductProvider>
            <AddressProvider>
              <DateProvider>
                <MoodBoardProvider>
                  <WishListProvider>
                    <LocationProvider>
                      {/* <ForceUpdate /> */}
                      <NavigationContainer>
                        <GestureHandlerRootView>
                          <MyStack />
                        </GestureHandlerRootView>
                      </NavigationContainer>
                    </LocationProvider>
                  </WishListProvider>
                </MoodBoardProvider>
              </DateProvider>
            </AddressProvider>
          </ProductProvider>
        </UserProvider>
      </PersistGate>
    </Provider>
  );
}