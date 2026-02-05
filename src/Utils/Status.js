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
    label: 'Delivery Under Review',
    value: 'DELIVERYUNDERREVIEW',
  },
  {
    label: 'Disputed',
    value: 'DISPUTED',
  },
   {
    label: 'Transferred',
    value: 'TRANSFERRED',
  },
   {
    label: 'Trandfer Denied',
    value: 'TRANSFERDENIED',
  },
   {
    label: 'Timed Out',
    value: 'TIMEDAUTO',
  },
  {
    label: 'Await Customer Confirmation ',
    value: 'AWAITCUSCONFIRM',
  },
  {
    label: 'Awaiting Payment',
    value: 'AWAITINGPAYMENT',
  },

  {
    label: 'Cancelled By Admin',
    value: 'CANCELLEDBYADMIN',
  },
  {
    label: 'Cancelled By ServCrust',
    value: 'CANCELLEDBYSERVCRUST',
  },
  {
    label: 'Cancelled By Customer',
    value: 'CANCELLEDBYCUSTOMER',
  },
  {
    label: 'Cancelled By System',
    value: 'CANCELLEDBYSYSTEM',
  },
  {
    label: 'Unpaid',
    value: 'UNPAID',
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
  {label: 'EMI', value: 'EMI'},
];

const CancelStatus = [
  {
    label: 'Cancelled By Admin',
    value: 'CANCELLEDBYADMIN',
  },
  {
    label: 'Cancelled By ServCrust',
    value: 'CANCELLEDBYSERVCRUST',
  },
  {
    label: 'Cancelled By Customer',
    value: 'CANCELLEDBYCUSTOMER',
  },
  {
    label: 'Cancelled By System',
    value: 'CANCELLEDBYSYSTEM',
  },
  {
    label: 'Unpaid',
    value: 'UNPAID',
  },
];
export {PayStatus, PaymentMode, OrderStatus, CancelStatus};
