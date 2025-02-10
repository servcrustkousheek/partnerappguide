const PayStatus = [
  {label: 'All', value: 'All'},
  {label: 'Paid', value: 'PAID'},
  {label: 'Partially Paid', value: 'PARTIALLYPAID'},
  {label: 'Pending', value: 'PENDING'},
  {label: 'Expired', value: 'EXPIRED'},
];

const OrderStatus = [
  {
    label: 'All',
    value: 'All',
  },
  {
    label: 'Placed',
    value: 'PLACED',
  },
  {
    label: 'Confirmed',
    value: 'CONFIRMED',
  },
  {
    label: 'Dispatched',
    value: 'DISPATCHED',
  },
  {
    label: 'Delivered',
    value: 'DELIVERED',
  },
  {
    label: 'Cancelled',
    value: 'CANCELLEDBYADMIN',
  },
];

const PaymentMode = [
  {
    label: 'All',
    value: 'All',
  },
  {label: 'Pay On Delivery', value: 'PAYONDELIVERY'},
  {label: 'UPI', value: 'UPI'},
  {label: 'Net Banking', value: 'NETBANKING'},
  {label: 'EPOD', value: 'EPOD'},
];

export {PayStatus, PaymentMode,OrderStatus};
