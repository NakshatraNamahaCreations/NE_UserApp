import React, {useState, useEffect} from 'react';
import {
  Text,
  View,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Image,
  RefreshControl,
  BackHandler,
} from 'react-native';
import WebView from 'react-native-webview';
import axios from 'axios';
import {apiUrl} from '../../api-services/api-constants';

function Homestore({navigation}) {
  const [showWebView, setShowWebView] = useState(false);
  const [paymentUrl, setPaymentUrl] = useState('');
  const [redirectUrl, setRedirectUrl] = useState('');
  const [Transaction, setTransaction] = useState('');

  const value = '6278736222';

  const submit = async e => {
    e.preventDefault();

    try {
      const config = {
        url: apiUrl.INITIATE_PAYMENT,
        method: 'post',
        baseURL: apiUrl.BASEURL,
        headers: {'content-type': 'application/json'},
        data: {},
      };
      const res = await axios(config);
      console.log(res.status);

      if (res.status === 200) {
        console.log('Payment Respinse>>>', res);
        const base64ResponseData = res.data.base64;
        const sha256ResponseData = res.data.sha256encode;
        const merchantId = res.data.merchantId;
        const merchantTransactionId = res.data.merchantTransactionId;
        const redirectUrl = res.data.redirectUrl;
        setTransaction(res.data.merchantTransactionId);

        initiatePayment(
          base64ResponseData,
          sha256ResponseData,
          merchantId,
          merchantTransactionId,
          redirectUrl,
        );
      }
    } catch (error) {
      console.log(error.response);
      if (error.response) {
        alert(error.response.data.error);
        console.log(error.response.data.error);
      }
    }
  };
  const initiatePayment = async (base64Data, sha256Data) => {
    try {
      const data = JSON.stringify({
        request: base64Data,
      });

      const config = {
        method: 'post',
        url: 'https://api.phonepe.com/apis/hermes/pg/v1/pay',
        headers: {
          'Content-Type': 'application/json',
          'X-VERIFY': sha256Data,
        },
        data: data,
      };

      const response = await axios.request(config);

      const {redirectInfo} = response.data.data.instrumentResponse;
      setPaymentUrl(redirectInfo.url);
      setShowWebView(true);
    } catch (error) {
      console.error('Error initiating payment:', error);
    }
  };

  const handleNavigationStateChange = navState => {
    const {url} = navState;

    // Log to identify the URL when 'Close Transaction' button is clicked
    console.log('Current URL:', url);

    // Check if URL matches the close transaction URL (replace this with actual URL)
    if (url.includes('project')) {
      setShowWebView(false);
      // Perform other actions or navigate as needed here
    }
  };

  useEffect(() => {
    if (redirectUrl) {
      checkTransactionStatus();
    }
  }, [redirectUrl]);

  const checkTransactionStatus = async () => {
    const merchantId = 'M22E0HWMLLIYY';
    try {
      const config = {
        url: `/payment/status/${merchantId}/${Transaction}/${value}`,
        method: 'post',
        baseURL: apiUrl.BASEURL,
        headers: {'content-type': 'application/json'},
        data: {},
      };
      const res = await axios(config);
      console.log(res.status);

      if (res.status === 200) {
        console.log('response', res.data);
        const responseData = res.data.responseData;
        const code = responseData.code;

        if (code === 'PAYMENT_SUCCESS') {
          navigation.navigate('paymentsuccess');
        } else {
          navigation.navigate('homestore');
        }
      }
    } catch (error) {
      console.error('Error checking transaction status:', error);
    }
  };

  return (
    <View style={{flex: 1, backgroundColor: 'white'}}>
      <View style={{flex: 1}}>
        {showWebView ? (
          <WebView
            source={{uri: paymentUrl}}
            style={{flex: 1}}
            onNavigationStateChange={handleNavigationStateChange}
          />
        ) : (
          <View style={{alignItems: 'center'}}>
            <TouchableOpacity style={{marginBottom: 20}} onPress={submit}>
              <Text
                style={{
                  color: 'white',
                  fontSize: 14,
                  marginLeft: 10,
                  marginTop: 5,
                  backgroundColor: '#3A75F6',
                  width: 230,
                  textAlign: 'center',
                  padding: 8,
                  borderRadius: 10,
                  marginTop: 5,
                }}>
                Proceed to Payment
              </Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: 'white',
  },
  row: {
    height: 400,
  },
  textinput: {
    borderRadius: 10,
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 5,
    fontSize: 16,
    padding: 20,
  },
  elevation: {
    elevation: 15,
    borderRadius: 20,
  },
  textinput1: {
    backgroundColor: 'blue',
    fontSize: 18,
    width: 30,
    height: 30,
    fontWeight: 'bold',
    marginTop: 10,
  },
  elevation1: {
    elevation: 15,
    borderRadius: 50,
  },
  textinput2: {
    backgroundColor: 'blue',
    width: 2,
    height: 100,
    fontWeight: 'bold',
    marginTop: 10,
    marginLeft: 15,
    marginTop: -0,
  },
  elevation2: {
    elevation: 15,
    // borderRadius: 50,
  },
  textinput3: {
    backgroundColor: 'white',
    borderWidth: 1,
    borderColor: 'blue',
    fontSize: 18,
    width: 30,
    height: 30,
    fontWeight: 'bold',
    // marginTop: 10,
  },
});

export default Homestore;
