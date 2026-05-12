import SplashScreen from '../screens/SplashScreen';
import FlashScreen from '../screens/FlashScreen';
import Login from '../screens/Login';
import OtpScreen from '../screens/OtpScreen';
import BottomTab from './BottomTab';
// import AddAddress from '../components/cart_screen/AddAddress';
import Project from '../mood board/Project';
import OrderSummary from '../components/cart_screen/OrderSummary';
import AddLocality from '../components/cart_screen/AddLocality';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Register from '../screens/Register';
import EnableLocation from '../screens/EnableLocation';
import BookingSummary from '../components/booking_screen/BookingSummary';
import UpdateAccount from '../components/profile_screen/UpdateAccount';
import Favourites from '../components/profile_screen/Favourites';
import UpdateAddress from '../components/profile_screen/UpdateAddress';
import Notification from '../notification/Notification';
import ProductFiltered from '../components/product_screen/ProductFiltered';
import ProductDetails from '../components/product_screen/ProductDetails';
import ProductReview from '../components/product_screen/ProductReview';
import AddProfile from '../screens/AddProfile';
import CompanyDetails from '../components/cart_screen/CompanyDetails';
import Moodbooard from '../mood board/Moodbooard';
import ServiceDetails from '../components/home_screen/ServiceDetails';
import OrderSuccess from '../components/cart_screen/OrderSuccess';
import CreateProject from '../mood board/CreateProject';
import AllProducts from '../components/product_screen/AllProducts';
import InvoiceFormat from '../components/booking_screen/InvoiceFormat';
import AddressList from '../components/cart_screen/AddressList';
import FAQList from '../components/profile_screen/FAQList';
import Search from '../components/home_screen/Search';
// import CancellationPolicy from '../components/booking_screen/CancellationPolicy';
import ReasonForCancel from '../components/booking_screen/ReasonForCancel';
// import RequestReturn from '../components/booking_screen/RequestReturn';
import RaiseTicket from '../components/booking_screen/RaiseTicket';
import MyTickets from '../components/booking_screen/MyTickets';
import CompanyProfile from '../screens/CompanyProfile';
import Reschedule from '../components/cart_screen/Reschedule';
import TermsNCondition from '../components/profile_screen/TermsNCondition';
import PrivacyPolicy from '../components/profile_screen/PrivacyPolicy';
import HelpCenter from '../components/profile_screen/HelpCenter';
import Aboutus from '../components/profile_screen/Aboutus';
// import CalenderDisplay from '../components/home_screen/CalenderDisplay';
import SplashScreen2 from '../screens/SplashScreen2';
import GetStarted from '../screens/GetStarted';
import Onboarding from '../screens/Onboarding';
import ServiceCategory from '../components/home_screen/ServiceCategory';
import VendorProfile from '../components/vendor/VendorProfile';
import AllVendors from '../components/vendor/AllVendors';
import ServiceList from '../components/home_screen/ServiceList';
import AddAddress from '../components/cart_screen/AddAddress';
import ForgotPassword from '../screens/ForgotPassword';
import Verification from '../screens/Verification';
import ResetPassword from '../screens/ResetPassword';
import SingleService from '../components/home_screen/SingleService';
import RescheduleSuccess from '../components/cart_screen/RescheduleSuccess';
import ManualLocationEntry from '../screens/ManualLocationEntry';
import Notifications from '../screens/Notifications';
import Dashboard from '../mood board/Dashboard';
import Paymentgateway from '../components/cart_screen/Paymentgateway';
import TicketDetails from '../components/booking_screen/TicketDetails';
import GooglePlacesSearch from '../components/profile_screen/GooglePlacesSearch';
import ResetSuccess from '../screens/ResetSuccess';
import PhonePeWebView from '../components/cart_screen/PhonePeWebView';
import EventDate from '../components/home_screen/EventDate';
import OrderFailure from '../components/cart_screen/OrderFailure';

// import HomeFinal from '../components/home_screen/HomeFinal';

const Stack = createNativeStackNavigator();

function MyStack() {
  return (
    <Stack.Navigator>
      <Stack.Screen
        name="SplashScreen2"
        component={SplashScreen2}
        options={{ headerShown: false }}
      />
      {/* <Stack.Screen
        name="SplashScreen"
        component={SplashScreen}
        options={{headerShown: false}}
      />      */}
      <Stack.Screen
        name="GetStarted"
        component={GetStarted}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Onboarding"
        component={Onboarding}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="FlashScreen"
        component={FlashScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Login"
        component={Login}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Register"
        component={Register}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ForgotPassword"
        component={ForgotPassword}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Verification"
        component={Verification}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ResetPassword"
        component={ResetPassword}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ResetSuccess"
        component={ResetSuccess}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AddProfile"
        component={AddProfile}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="CompanyProfile"
        component={CompanyProfile}
        options={{ headerShown: false }}
      />
      {/* <Stack.Screen
        name="Calender"
        component={CalenderDisplay}
        options={{headerShown: false}}
      /> */}
      <Stack.Screen
        name="Calender"
        component={EventDate}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Search"
        component={Search}
        options={{
          title: 'Search',
          headerShown: false,
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="Notification"
        component={Notifications}
        options={{
          title: 'Notifications',
          headerShown: false,
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="Otp"
        component={OtpScreen}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Enable Location"
        component={EnableLocation}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ManualLocationEntry"
        component={GooglePlacesSearch}
        options={{ headerShown: false }}
      />
      {/* <Stack.Screen
        name="ManualLocationEntry"
        component={ManualLocationEntry}
        options={{headerShown: false}}
      /> */}
      <Stack.Screen
        name="BottomTab"
        component={BottomTab}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Address List"
        component={AddressList}
        options={{
          title: 'Saved Address',
          headerShown: false,
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            // fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="Add Locality"
        component={AddLocality}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Add Address"
        component={AddAddress}
        options={{
          title: 'Add Address',
          headerShown: false,
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      {/* cart///start */}
      <Stack.Screen
        name="Company Details"
        component={CompanyDetails}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="Order Summary"
        component={OrderSummary}
        options={{
          headerShown: false,
          title: 'Order Summary',
          headerStyle: {
            // backgroundColor: THEMECOLOR.mainColor,
            // elevation: 0,
            // shadowOpacity: 0,
            // borderBottomWidth: 0,
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="PhonePeWebView"
        component={PhonePeWebView}
        options={{
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="OrderSuccess"
        component={OrderSuccess}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="PaymentCancelled"
        component={OrderFailure}
        options={{ headerShown: false }}
      />

      {/* cart///// end */}
      <Stack.Screen
        name="project"
        component={Project}
        options={{ headerShown: true, headerTitle: '' }}
      />
      {/* suman's one */}
      <Stack.Screen
        name="CreateProject"
        component={CreateProject}
        options={{ headerShown: false, headerTitle: 'Mood Board' }}
      />
      <Stack.Screen
        name="moodboard"
        component={Moodbooard}
        options={{ headerShown: false, headerTitle: 'Mood Board' }}
      />
      <Stack.Screen
        name="payment"
        component={Paymentgateway}
        options={{ headerShown: false, headerTitle: 'Payment' }}
      />
      {/* <Stack.Screen
        name="moodboard"
        component={Dashboard}
        options={{headerShown: false, headerTitle: 'Mood Board'}}
      /> */}

      {/* mine not working*/}
      {/* <Stack.Screen
        name="CreateProject"
        component={CreateProject}
        options={{headerShown: false}}
      /> */}

      <Stack.Screen
        name="ProductFiltered"
        component={ProductFiltered}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="AllProducts"
        component={AllProducts}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="ProductDetails"
        component={ProductDetails}
        options={{
          headerShown: false,
          headerTitle: '',
          headerStyle: {
            height: 70,
            elevation: 0,
            shadowOpacity: 0,
            borderBottomWidth: 0,
            borderBottomColor: 'transparent',
          },
          // headerRight: () => (
          //   <TouchableOpacity
          //     onPress={() =>
          //       navigation.navigate('BottomTab', {screen: 'My Cart'})
          //     }>
          //     <View>
          //       <AntDesign name="shoppingcart" size={23} color="black" />
          //       <View
          //         style={{
          //           position: 'absolute',
          //           right: -5,
          //           top: -5,
          //           // backgroundColor: 'green',
          //           borderRadius: 10,
          //           // paddingHorizontal: 6,
          //           // paddingVertical: 2,
          //         }}>
          //         <Badge theme={{colors: {primary: 'white'}}}>
          //           {totalCart}
          //         </Badge>
          //       </View>
          //     </View>
          //   </TouchableOpacity>
          // ),
        }}
      />
      <Stack.Screen
        name="ProductReview"
        component={ProductReview}
        options={{
          headerShown: true,
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
          headerTitle: 'Write Review',
        }}
      />
      <Stack.Screen
        name="ServiceCategory"
        component={ServiceCategory}
        options={{ headerShown: false }}
      />
      <Stack.Screen
        name="VendorProfile"
        component={VendorProfile}
        options={{
          headerShown: false,
          title: 'VENDOR',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="AllVendors"
        component={AllVendors}
        options={{
          headerShown: false,
          title: 'Near By Vendors',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="ServiceList"
        component={ServiceList}
        options={{
          headerShown: false,
          title: 'Services',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="Booking Summary"
        component={BookingSummary}
        options={{
          headerShown: false,
          title: 'Booking Summary',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      {/* <Stack.Screen
        name="Cancellation Policy"
        component={CancellationPolicy}
        options={{headerShown: false}}
      /> */}
      <Stack.Screen
        name="ReasonForCancel"
        component={ReasonForCancel}
        options={{
          headerShown: false,
          title: 'Cancel Event',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="Raise Ticket"
        component={RaiseTicket}
        options={{
          headerShown: false,
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="MyTickets"
        component={MyTickets}
        options={{
          headerShown: false,
          title: 'My Tickets',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="TicketDetails"
        component={TicketDetails}
        options={{
          headerShown: false,
          title: 'Ticket Details',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="Reschedule"
        component={Reschedule}
        options={{
          headerShown: true,
          title: 'Reschedule Event',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="RescheduleSuccess"
        component={RescheduleSuccess}
        options={{
          headerShown: false,
        }}
      />
      {/* <Stack.Screen
        name="Request Return"
        component={RequestReturn}
        options={{headerShown: false}}
      /> */}
      <Stack.Screen
        name="InvoiceFormat"
        component={InvoiceFormat}
        options={{
          headerShown: false,
          title: 'Invoice Format',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="Account"
        component={UpdateAccount}
        options={{
          headerShown: false,
          title: 'My Profile',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="Favourites"
        component={Favourites}
        options={{
          headerShown: false,
          headerTitle: 'Wishlist',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="Address"
        component={UpdateAddress}
        options={{ headerShown: true }}
      />
      {/* service detail */}
      <Stack.Screen
        name="ServiceDetails"
        component={ServiceDetails}
        options={{
          headerShown: false,
          headerTitle: 'Service Details',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="Aboutus"
        component={Aboutus}
        options={{
          headerShown: false,
          title: 'ABOUT US',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="PrivacyPolicy"
        component={PrivacyPolicy}
        options={{
          headerShown: false,
          title: 'PRIVACY POLICY',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="HelpCentre"
        component={HelpCenter}
        options={{
          headerShown: false,
          title: 'HELP CENTRE',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 17,
          },
        }}
      />
      <Stack.Screen
        name="TermsCondition"
        component={TermsNCondition}
        options={{
          headerShown: false,
          title: 'TERMS AND CONDITIONS OF USE',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 15,
          },
        }}
      />
      <Stack.Screen
        name="FAQ"
        component={FAQList}
        options={{
          headerShown: false,
          title: 'FREQUENTLY ASKED QUESTIONS',
          headerTitleStyle: {
            fontFamily: 'Montserrat-SemiBold',
            fontSize: 15,
          },
        }}
      />
      <Stack.Screen
        name="singleservice"
        component={SingleService}
        options={{ headerShown: false, headerTitle: '' }}
      />
    </Stack.Navigator>
  );
}

export default MyStack;
