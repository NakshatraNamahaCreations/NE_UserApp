import React, {useState, useEffect} from 'react';
import axios from 'axios';
import {WebView} from 'react-native-webview';

const PhonePeWebView = ({route, navigation}) => {
  const {
    paymentUrl,
    merchantTransactionId,
    userId,
    formData,
    base64,
    sha256Data,
  } = route.params;

  const [paymentUrlState, setPaymentUrl] = useState(paymentUrl);
  const [showWebView, setShowWebView] = useState(false);

  const initiatePayment = async () => {
    try {
      const data = JSON.stringify({
        request: base64,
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

  useEffect(() => {
    if (base64 && sha256Data) {
      initiatePayment();
    }
  }, [base64, sha256Data]);

  const handleNavigationStateChange = navState => {
    if (navState.url.includes('payment-success')) {
      console.log('Payment Successful');
    }
  };

  return showWebView ? (
    <WebView
      source={{uri: paymentUrlState}}
      onNavigationStateChange={handleNavigationStateChange}
    />
  ) : (
    <></>
  );
};

export default PhonePeWebView;
