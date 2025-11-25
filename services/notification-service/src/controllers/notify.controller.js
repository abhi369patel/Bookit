// Mock notification functions (no real email/SMS used)

export const sendBookingConfirmed = (data) => {
  console.log("\n📧 EMAIL: Booking Confirmed!");
  console.log(`Booking ID: ${data.bookingId}`);
  console.log(`Seats: ${data.seatsRequested}`);
  console.log(`Price: ${data.totalPrice}`);
  console.log("Customer will receive a confirmation email.\n");
};

export const sendReservationExpired = (data) => {
  console.log("\n⚠️ EMAIL: Reservation Expired!");
  console.log(`Booking ID: ${data.bookingId}`);
  console.log(`Your temporary reservation expired due to timeout.\n`);
};

export const sendPaymentReceived = (data) => {
  console.log("\n💰 EMAIL: Payment Received!");
  console.log(`Booking ID: ${data.bookingId}`);
  console.log(`Payment Reference: ${data.paymentRef}\n`);
};
