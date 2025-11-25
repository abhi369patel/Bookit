export const calculateDynamicPrice = (priceDoc) => {
  const { basePrice, seatsTotal, seatsBooked } = priceDoc;

  let price = basePrice;

  const seatsLeft = seatsTotal - seatsBooked;
  const seatRatio = seatsBooked / seatsTotal;

  // 1) Demand-based increase
  if (seatRatio > 0.7) price *= 1.5;
  else if (seatRatio > 0.5) price *= 1.3;
  else if (seatRatio > 0.3) price *= 1.1;

  // 2) Scarcity boost (last few seats)
  if (seatsLeft < 20) price *= 1.2;

  // 3) Round to nearest integer
  return Math.round(price);
};
