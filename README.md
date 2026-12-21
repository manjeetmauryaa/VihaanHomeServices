# VihaanHomeServices
Home Services Booking Platform - React Native and .NET

## Razorpay Web Checkout

The customer app uses Razorpay Standard Checkout in its Expo web build. UPI
payments are not offered in the native iOS/Android app.

For local development, set `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` in
`src/Vihaan.API/.env`. Set `EXPO_PUBLIC_RAZORPAY_KEY_ID` in
`src/Vihaan.CustomerApp/.env`. These local environment files are ignored by Git.
In deployed environments, configure the same values through the backend and
Expo environment settings; never expose the key secret to the customer app.

The API creates an order for the authenticated customer's existing booking,
then verifies the returned signature and Razorpay order before marking payment
as paid. To test, start the API and Expo web app with Razorpay test credentials,
create a booking, select UPI, and complete the checkout modal with a Razorpay
test payment method.
