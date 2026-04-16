const apiUrl = {
  // BASEURL: 'http://192.168.1.73:9000/api',
  // IMAGEURL: 'http://192.168.1.73:9000/',

  BASEURL: 'https://api.nithyaevent.com/api',
  IMAGEURL: 'https://api.nithyaevent.com/',

  LATEST_VERSION: '/latest-version',

  // USERs
  USER_REGISTER: '/user/user-register',
  USER_LOGIN: '/user/user-login',
  LOGIN_WITH_MOBILE: '/user/login-with-mobile-number',
  UPDATE_USER_PROFILE: '/user/update-profile/',
  DELETE_PROFILE: '/user/delete-profile/',

  LOGIN_WITH_GOOGLE: '/user/auth/validate-token',
  UPDATE_WITH_USERNAME: '/user/edit-profile/',
  // SERVICE_USER_BUSINESS: '/user/save-vendor-details',
  // SERVICE_ADDITIONAL_DETAILS: '/user/add-service-additional-details',
  GET_USER_PROFILE: '/user/get-user-profile/',
  // FILTEROUT_VENDOR: '/user/filterout-vendors/',
  USER_ORDER: '/userorder/getorder/',
  ADD_ADDRESS: '/user/save-delivery-address/',
  VENDOR_LOGOUT: '/user/delete-vendor-profile/',
  // sending email OTP
  FORGOT_PASSWORD: '/user/forgot-user-password',
  VERIFY_EMAIL_OTP: '/user/verify-email-otp',
  RESENT_EMAIL_OTP: '/user/resent-email-otp',
  RESET_PASSWORD: '/user/reset-password',

  //Mobile OTP
  RESEND_OTP: '/user/re-sent-otp',
  VERIFY_OTP: '/user/verify-otp',

  // VENDOR
  GET_ALL_VENDORS: '/vendor/getallvendor',
  // GET_ALL_SERVICE_VENDOR: '/vendor/get-service-vendor',
  GET_VENDOR_PROFILE: '/vendor/getprofile/',
  GET_SERVICES_BY_SERVICE_NAME: '/vendor/get-vendor-by-servicename/',

  // Product
  GET_RENTAL_PRODUCTS: '/product/getrentalproduct',
  GET_PRODUCT_BY_ID: '/product/getproduct/',
  GET_FEATURED_PRODUCTS: '/product/getfeaturedproducts',
  GET_RELEVANT_PRODUCTS: '/product/getrelevantproducts',
  GET_PARTICULAR_VENDOR_PRODUCTS: '/product/get-particular-vendor-products/',
  GET_REVIEW: '/product/getreview/',
  WRITE_A_REVIEW: '/product/review/',
  ADD_TO_WISHLIST: '/wishlist/add-wishlist',
  REMOVE_FROM_WISHLIST: '/wishlist/remove-wishlist-list/',
  GET_WISHLIST_BY_USERID: '/wishlist/get-my-wishlist/',

  // SERVICE
  GET_ALL_SERVICE: '/service/get-all-service',
  GET_SERVICES_BY_VENDOR_ID: '/vendor-service/get-services-by-vendor-id/',
  GET_ADDONS_BY_VENDOR_ID: '/addons/get-addons-by-vendorid',
  // SERVICE REVIEW
  GET_SERVICE_REVIEW: '/vendor/get-service-review/',
  WRITE_VENDORS_REVIEW: '/vendor/write-review/',

  // ORDER
  CREATE_ORDER: '/user-order/create-order',
  INITIATE_PAYMENT: '/payment/initiate-payment',
  RESCHEDULE_ORDER: '/user-order/reschedule-order/',
  GET_ORDER: '/user-order/getallorder',
  GET_USER_ORDER: '/user-order/get-a-order/',
  GET_ORDER_BY_ORDER_ID: '/user-order/get-order-by-order-id/',
  CANCEL_ORDER: '/user-order/cancel-order/',
  RETURN_ORDER: '/user-order/return-order/',
  UPDATING_EVENT_STATUS: '/user-order/raise-ticket/',

  // BANNER
  GET_ALL_BANNERS: '/banners/get-all-banners',
  GET_YOUTUBE_VIDEO_LINK: '/youtube/get-active-youtube-links',
  GET_ALL_TECHNICIAN: '/technician/get-all-technician',
  GET_YOUTUBE_VIDEO_LINK: '/youtube/get-active-youtube-links',

  // TICKET
  CREATE_TICKET: '/ticket/create-ticket',
  GET_TICKET_BY_USER_ID: '/ticket/get-ticket-by-id/',
  GET_TICKET_BY_TICKET_ID: '/ticket/get-ticket-by-ticket-id/',

  // COMPANY DETAILS
  GET_PAYOUT_CONFIG: '/payout-config/get-payout-config-profile',
  GET_PROFILE: '/company-profile/get-profile',

  // Enquiry
  CREATE_ENQUIRY: '/enquiry/post-enquiry',

  //   FAQ
  GET_ALL_FAQ: '/faq/get-user-faq',
  // TNC
  GET_USER_TNC: '/tnc/get-user-tnc',

  // IVR CALL
  // GET_ALL_IVR_CALL: '/ivr/get-all-ivr-call',
  INITIATE_CALL: '/ivr/initiate-call-from-user-to-vendor',
};

export { apiUrl };
