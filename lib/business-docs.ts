export type BusinessDocKind =
  | "invoice"
  | "quote"
  | "receipt"
  | "purchase-order";

export type BusinessDocConfig = {
  title: string;
  numberPrefix: string;
  fromLabel: string;
  toLabel: string;
  secondaryLabel: string;
  totalLabel: string;
  paid: boolean;
  triggerHeading: string;
  triggerCopy: string;
};

export const BUSINESS_DOCS: Record<BusinessDocKind, BusinessDocConfig> = {
  invoice: {
    title: "Invoice",
    numberPrefix: "INV",
    fromLabel: "From",
    toLabel: "Bill to",
    secondaryLabel: "Due date",
    totalLabel: "Total",
    paid: false,
    triggerHeading: "A proper invoice, not a stub.",
    triggerCopy:
      "Add your logo, brand colours and as many line items as you need. The preview updates as you type, and everything — including the logo — stays in this tab.",
  },
  quote: {
    title: "Quote",
    numberPrefix: "QT",
    fromLabel: "From",
    toLabel: "Prepared for",
    secondaryLabel: "Valid until",
    totalLabel: "Quote total",
    paid: false,
    triggerHeading: "A quote that looks like your business.",
    triggerCopy:
      "Upload a logo, set brand colours and list the scope line by line. Send a polished PDF without leaving the browser.",
  },
  receipt: {
    title: "Receipt",
    numberPrefix: "RCT",
    fromLabel: "From",
    toLabel: "Received from",
    secondaryLabel: "Paid on",
    totalLabel: "Total paid",
    paid: true,
    triggerHeading: "A receipt people keep.",
    triggerCopy:
      "Logo, payment method, line items and a clear paid mark. Download a clean PDF receipt in one click.",
  },
  "purchase-order": {
    title: "Purchase Order",
    numberPrefix: "PO",
    fromLabel: "Buyer",
    toLabel: "Supplier",
    secondaryLabel: "Delivery date",
    totalLabel: "Order total",
    paid: false,
    triggerHeading: "A purchase order with every detail.",
    triggerCopy:
      "Show the supplier, delivery date and every ordered item in a branded document you can send as a PDF.",
  },
};
