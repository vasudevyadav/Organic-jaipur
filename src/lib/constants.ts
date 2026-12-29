import { SHIPPING_POLICY_SUMMARY } from "@/lib/shipping";

export const SITE_NAME = "Organic Jaipur Store";

export const SITE_URL = "https://organicjaipur.store";

export const BUSINESS = {
  name: "Organic Jaipur",
  address: "GOVINDM RESIDENCY, P.NO 109, Mahapura Road, Jaipur, Rajasthan 302026",
  farmAddress: {
    streetAddress: "Yadavo ki dhani",
    addressLocality: "Pachewar",
    addressRegion: "Rajasthan",
    postalCode: "304502",
    addressCountry: "IN",
  },
  phone: "8955286866",
  phoneDisplay: "+91 89552 86866",
  whatsappNumber: "918955286866",
  email: "organicjaipurstore@gmail.com",
  mapEmbedSrc:
    "https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d4041.5325175286616!2d75.6615443!3d26.855378100000003!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x396c4b436eb88afb%3A0x11f7d15cf6685911!2sorganicjaipur!5e1!3m2!1sen!2sin!4v1791345927796!5m2!1sen!2sin",
  mapLink:
    "https://www.google.com/maps?cid=1294733615093537041",
  mapDirectionsLink:
    "https://www.google.com/maps/dir/?api=1&destination=26.8553519%2C75.6613163",
  latitude: 26.8553519,
  longitude: 75.6613163,
} as const;

export const FARM_ADDRESS = `${BUSINESS.farmAddress.streetAddress}, ${BUSINESS.farmAddress.addressLocality}, Tonk, ${BUSINESS.farmAddress.addressRegion} ${BUSINESS.farmAddress.postalCode}`;

export const SOCIAL_LINKS = [
  { label: "Instagram", href: "https://www.instagram.com/organic_jaipur/", icon: "instagram" },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61578630741169", icon: "facebook" },
  { label: "YouTube", href: "https://www.youtube.com/channel/UCy9VyjaqMNM74n1pcosIPDA", icon: "youtube" },
  { label: "LinkedIn", href: "https://www.linkedin.com/in/organic-jaipur-a0a409459/", icon: "linkedin" },
] as const;
export const CATEGORIES = [
  { value: "GHEE", label: "Ghee" },
  { value: "MUSTARD_OIL", label: "Cold-Pressed Oils" },
  { value: "HONEY", label: "Honey" },
  { value: "PICKLES", label: "Pickles & Chutneys" },
] as const;

export type CategoryValue = (typeof CATEGORIES)[number]["value"];
export const STOREFRONT_CATEGORY_VALUES: CategoryValue[] = CATEGORIES.map((category) => category.value);

export function categoryLabel(value: string): string {
  return CATEGORIES.find((c) => c.value === value)?.label ?? value;
}

export const CATEGORY_IMAGES: Record<CategoryValue, string> = {
  GHEE: "/images/products/ghee.jpg",
  MUSTARD_OIL: "/images/products/mustard-oil.jpg",
  HONEY: "/images/products/honey.jpg",
  PICKLES: "/product/ChatGPT Image Aug 7, 2026, 11_27_20 AM (9).png",
};

export const STATS = [
  { value: "Jaipur", label: "Local Delivery" },
  { value: "Own", label: "Farm & Cows" },
  { value: "COD", label: "Pay on Delivery" },
  { value: "4", label: "Pantry Categories" },
] as const;

export const FAQS_PRICE = [
  {
    question: "What Am I Paying for Compared With a Regular Market Product?",
    answer:
      "The price reflects the ingredient, small-batch method, pack size and direct handling by our Jaipur team. Compare the ingredients, net quantity and process shown on each product page before choosing.",
  },
] as const;

export const FAQS_HOME = [
  {
    question: "Is Organic Jaipur Store actually a farm, or just an online seller?",
    answer:
      "Organic Jaipur Store is a small, direct-from-farm brand based in Jaipur, Rajasthan. Our Gir cows, Desi cows, buffaloes, mustard crop and beehives are managed on our farm. Pickle recipes use the source stated on their product page; our laal mirch chutney uses red chillies bought from local farmers. Ask our team for source details on the batch you choose.",
  },
  {
    question: "How is your A2 ghee made?",
    answer:
      "Our A2 ghee is hand-churned using the traditional bilona method: curd is churned to butter by hand and then slow-cooked into ghee, right here in Jaipur. There's no cream-separator shortcut and nothing added.",
  },
  {
    question: "Is A2 bilona ghee actually better than regular ghee?",
    answer:
      "A2 ghee comes from A2-protein milk and, in our case, is hand-churned by the bilona method rather than run through a cream separator, so the process is slower and more manual than most commercial ghee. We won't make medical claims about A2 versus A1 protein, but the traditional method, the milk source and the batch are real differences you're welcome to ask us about.",
  },
  {
    question: "How do I know I'm buying the best A2 ghee, not just the most expensive?",
    answer:
      "Look at how it's actually made — bilona hand-churned versus machine-separated — where the milk comes from, and whether the seller can tell you the batch it came from, rather than going by packaging alone. We don't publish lab certificates on the product page yet, but we'll share whatever batch details we have if you message us on WhatsApp.",
  },
  {
    question: "What is kachi ghani mustard oil, and how is it different from refined mustard oil?",
    answer:
      "Kachi ghani means the mustard seed is crushed on a wooden press at low speed with no added heat. Refined oil goes through additional processing that creates a more neutral flavour. Our kachi ghani mustard oil is pressed at low speed without chemical solvents, retaining the seed's characteristic sharp aroma and flavour.",
  },
  {
    question: "Is your honey raw, and how is it different from regular honey?",
    answer:
      "Our raw honey comes from beehives on our own farm in Pachewar, Tonk and is only lightly filtered, with no added sugar or syrup. Because it's raw, it can crystallise or turn cloudy over time — that's a natural sign of minimal processing, not spoilage.",
  },
  {
    question: "Can I order Rajasthani pickles online from Organic Jaipur Store?",
    answer:
      "Yes. Our laal mirch chutney uses sun-dried red chillies from local farmers, ground on a silbatta after your order with cumin, garlic, curd and a little ghee (contains milk), then packed and delivered. You can order our pickles and chutney through the website cart or over WhatsApp along with your ghee, oil or honey.",
  },
  {
    question: "Do you deliver A2 ghee and other organic products near me in Jaipur?",
    answer:
      "Yes — within Jaipur, our own team hand-delivers to your doorstep, so your order isn't handed off to a third-party courier for local drops. We also ship across Rajasthan, including Jodhpur, Udaipur and Kota, by courier. Message us on WhatsApp with your locality and we'll confirm delivery timing the same day.",
  },
  {
    question: "Is delivery free, or are there shipping charges outside Jaipur?",
    answer:
      "Delivery is free within Jaipur. Delivery elsewhere in Rajasthan costs ₹100, and delivery outside Rajasthan across India costs ₹150. Cash on Delivery and online payment are available at checkout.",
  },
  {
    question: "Can I track my order after it's placed?",
    answer:
      "Yes. Enter your order number and the phone number you ordered with on our Track Order page to see the latest status, from order placed to out for delivery.",
  },
  {
    question: "How do I place an order?",
    answer:
      "Add products to your cart and check out on the website, or tap \"Order on WhatsApp\" on any product for a pre-filled message so we can confirm quantity and delivery with you directly.",
  },
  {
    question: "What payment methods do you accept?",
    answer:
      "Cash on Delivery, or online payment through Razorpay at checkout. Online payment availability is confirmed when the payment window opens.",
  },
  {
    question: "Can I ask for a batch or lab test report?",
    answer:
      "Message us on WhatsApp with the product name and batch number, and our team will confirm whether a matching lab report or other batch information exists for it. We don't publish reports on the product page itself yet.",
  },
  {
    question: "Why does Organic Jaipur Store's ghee or oil cost more than a supermarket brand?",
    answer:
      "The price reflects real sourcing from our own farm in Pachewar, Tonk, small-batch methods like bilona hand-churning and kachi ghani pressing, and direct handling by our small team rather than mass distribution. Compare the ingredients, net quantity and process listed on each product page before you decide.",
  },
  {
    question: "Why should I buy from Organic Jaipur Store instead of a regular grocery brand?",
    answer:
      "We manage the milk, mustard and beehives for our core range at our farm in Pachewar, Tonk. Sourcing varies by recipe, so check each product page for ingredients and ask us on WhatsApp about the batch you choose.",
  },
] as const;

export const FAQS_GHEE = [
  {
    question: "How are your Bilona ghee varieties made?",
    answer:
      "Our Bilona range includes Gir cow, Desi cow and buffalo ghee. The milk specified for each product is set into curd, churned to butter and slow-cooked into ghee. Check the selected product for its milk source and pack size.",
  },
  {
    question: "What's the difference between A2 Gir Cow Ghee, A2 Desi Cow Ghee and Buffalo Ghee?",
    answer:
      "A2 Gir Cow Ghee comes from Gir cow milk and has the most refined aroma. A2 Desi Cow Ghee is a more accessible everyday option. Buffalo Bilona Ghee is richer and creamier, suited to halwai-style cooking.",
  },
  {
    question: "Is bilona ghee worth the extra time and price?",
    answer:
      "Choose bilona ghee if you value a curd-churned process, grainy texture and deep aroma. For a lower upfront cost, start with the 500 g jar.",
  },
  ...FAQS_PRICE,
] as const;

export const FAQS_OILS = [
  {
    question: "What is kachi ghani cold-pressed mustard oil?",
    answer:
      "It's mustard oil extracted on a traditional wooden press at low speed without chemical solvents, retaining its characteristic pungency, aroma and colour. Our mustard and other oilseeds are grown on our own farm in Pachewar, Tonk, Rajasthan.",
  },
  {
    question: "Is cold-pressed oil better than refined oil?",
    answer:
      "Cold-pressed oil retains more of the seed's characteristic flavour, aroma and colour because it is extracted at low temperature without chemical solvents. Refined oils go through additional processing to produce a more neutral and consistent result.",
  },
  {
    question: "Which mustard oil should I choose, black or yellow?",
    answer:
      "Kachi Ghani Black Mustard Oil has a stronger, sharper pungency, traditional for Rajasthani cooking. Pressed Yellow Mustard Oil is milder, suited to those who find black mustard oil too strong.",
  },
  ...FAQS_PRICE,
] as const;

export const FAQS_HONEY = [
  {
    question: "Is your honey raw and unprocessed?",
    answer:
      "Our raw honey is lightly filtered to remove physical impurities, with no added sugar. Check the product for its stated variety and ask our team about the source of the batch you are buying.",
  },
  {
    question: "How can I tell raw honey from adulterated honey?",
    answer:
      "Appearance, taste and home tests do not establish purity. Ask about the source and a matching batch test report before buying; our team can confirm what documentation is available.",
  },
  {
    question: "Why has my honey turned solid or grainy?",
    answer:
      "Honey can naturally crystallise during storage. Crystallisation alone does not prove that honey is raw or pure. Follow the storage instructions on your pack.",
  },
  ...FAQS_PRICE,
] as const;

export const FAQS_PICKLES = [
  {
    question: "Are your pickles made the traditional Rajasthani way?",
    answer:
      "Recipes differ. Our farm-grown produce is used where stated on the selected pickle page, while our laal mirch chutney uses sun-dried red chillies bought from local farmers. Check each product's ingredient and sourcing details before ordering.",
  },
  {
    question: "Do your pickles contain preservatives?",
    answer:
      "Check the ingredient list for the selected pickle or chutney and follow its storage instructions. Recipes differ, so ask our team about any ingredient you need to avoid before ordering.",
  },
  ...FAQS_PRICE,
] as const;

export const FAQS = FAQS_HOME;

export const FAQS_BY_CATEGORY: Record<string, readonly { question: string; answer: string }[]> = {
  GHEE: FAQS_GHEE,
  MUSTARD_OIL: FAQS_OILS,
  HONEY: FAQS_HONEY,
  PICKLES: FAQS_PICKLES,
};

export const FAQS_PRODUCTS_ALL = [
  FAQS_GHEE[0],
  FAQS_OILS[0],
  FAQS_HONEY[0],
  FAQS_PICKLES[0],
  ...FAQS_PRICE,
] as const;

export const FAQS_JAIPUR = [
  {
    question: "Where can I buy farm-made organic products in Jaipur?",
    answer:
      "Organic Jaipur delivers A2 Bilona ghee, cold-pressed mustard oil, raw honey and Rajasthani lal mirch chutney directly to homes across Jaipur. You can order on this website or WhatsApp the Jaipur team with your product, pack size and address.",
  },
  {
    question: "Which products does Organic Jaipur deliver in Jaipur?",
    answer:
      "The core range includes Gir, Desi and Buffalo Bilona ghee, wooden-ghani cold-pressed oils, lightly filtered raw honey and small-batch Rajasthani lal mirch chutney. Current sizes, ingredients, prices and stock are shown on each product page.",
  },
  {
    question: "Is delivery free across Jaipur?",
    answer:
      "Yes. Doorstep delivery is free within the current Jaipur service area. Send your locality and PIN code before ordering if you want the team to confirm coverage and the available delivery slot.",
  },
  {
    question: "How quickly are orders delivered in Jaipur?",
    answer:
      "Jaipur orders usually arrive the same day or the next day, depending on stock, order time and the delivery route. The team confirms the expected slot before dispatch.",
  },
  {
    question: "How can I check the source or process before buying?",
    answer:
      "Open the relevant product and making-process pages to see the ingredients, pack size and method. For a specific pack, send its product name and size on WhatsApp and request the latest available batch information.",
  },
  {
    question: "How do I choose between the ghee options?",
    answer:
      "Choose Gir cow ghee for a distinctive aroma, Desi cow ghee for everyday use, or Buffalo Bilona ghee for a richer texture suited to frying and sweets. Compare the current pack sizes and prices on the product pages before ordering.",
  },
] as const;

export function faqsForRajasthanCity(cityName: string) {
  return [
    {
      question: `Do you ship A2 ghee, oil, honey and pickles to ${cityName}?`,
      answer: `Yes, we ship our A2 Bilona ghee, cold-pressed mustard oil, raw honey and Rajasthani pickles to ${cityName} via courier. Message us on WhatsApp with your address and order, and we'll confirm delivery timing and any shipping charges the same day.`,
    },
    FAQS_GHEE[0],
    FAQS_OILS[0],
    FAQS_HONEY[0],
    FAQS_PICKLES[0],
    ...FAQS_PRICE,
  ] as const;
}

export function faqsForJaipurLocality(localityName: string) {
  return [
    {
      question: `Do you deliver organic products to ${localityName}?`,
      answer: `Yes. We deliver A2 Bilona ghee, cold-pressed mustard oil, raw honey and traditional Rajasthani pickles to homes in ${localityName}. Share your complete address on WhatsApp and our Jaipur team will confirm the available delivery slot.`,
    },
    {
      question: `Is delivery free in ${localityName}?`,
      answer: `Yes, doorstep delivery is free within our Jaipur service area, including ${localityName}. The order total shown at checkout is the amount you pay on delivery.`,
    },
    {
      question: `How soon can an order reach ${localityName}?`,
      answer: `Orders within Jaipur usually arrive the same day or the next day, depending on the time of order and the delivery route. We confirm the exact slot with you before dispatch.`,
    },
    FAQS_GHEE[0],
    FAQS_OILS[0],
    FAQS_HONEY[0],
    FAQS_PICKLES[0],
  ] as const;
}

export const FAQS_ABOUT = [
  {
    question: "Where is the Organic Jaipur farm?",
    answer: `Our office is at ${BUSINESS.address}. Our farm is at ${FARM_ADDRESS}. See the Contact page for office directions, phone and WhatsApp details.`,
  },
  {
    question: "Do you make the products yourselves?",
    answer: "We directly handle the source and traditional process behind our core range: Gir cow milk for Bilona ghee, farm-grown mustard for wooden-ghani oil, managed beehives for raw honey and small-batch preparation for pickles.",
  },
  {
    question: "Can I ask about the source of a specific batch?",
    answer: "Yes. Send the product name and pack size to our Jaipur team on WhatsApp and ask for the latest available batch or source information before ordering.",
  },
] as const;

export const FAQS_FARM_TO_HOME = [
  {
    question: "What does farm-to-home mean at Organic Jaipur?",
    answer: "It means we stay responsible from the ingredient source and traditional preparation through packing and doorstep delivery, instead of buying anonymous finished goods from a market trader.",
  },
  {
    question: "How are products packed before delivery?",
    answer: "Each finished batch is cooled or settled as required, filled into clean food-grade packs, sealed, labelled and checked before it leaves our Jaipur facility.",
  },
  {
    question: "How fresh will my order be?",
    answer: "We prepare in controlled batches and dispatch available stock promptly. The product page shows the pack size, and the label on the delivered pack carries the applicable batch and date details.",
  },
] as const;

export const FAQS_QUALITY = [
  {
    question: "What do you check before a batch is sold?",
    answer: "We check the incoming ingredient, the method used during preparation, the finished product and the pack before dispatch. You can also ask our team for the latest available batch information.",
  },
  {
    question: "Do you add artificial colours or flavours?",
    answer: "Our products are built around the natural ingredient and its traditional process. Check the ingredient list on the individual product page and delivered label for the exact product you choose.",
  },
  {
    question: "What should I do if a seal is damaged?",
    answer: "Do not consume a leaking or unsealed product. Photograph the parcel and contact us within one day of delivery so our team can review it under the return and replacement policy.",
  },
] as const;

export const FAQS_CONTACT = [
  {
    question: "What is the fastest way to contact Organic Jaipur?",
    answer: "WhatsApp is the quickest option for product, delivery and order questions. You can also call us during business hours or send the form on the Contact page.",
  },
  {
    question: "What details should I send for a delivery enquiry?",
    answer: "Send your name, locality or city, PIN code and the products and pack sizes you need. We will confirm availability and the expected delivery window.",
  },
  {
    question: "Can I place my order directly on WhatsApp?",
    answer: "Yes. Tell us the product, pack size, quantity and complete delivery address. Our team will confirm the order before dispatch.",
  },
] as const;

export const FAQS_TRACK_ORDER = [
  {
    question: "Where can I find my order number?",
    answer: "Your order number appears on the order confirmation screen and in the confirmation message sent after checkout.",
  },
  {
    question: "Why is my order status not changing?",
    answer: "A newly placed order may remain pending until our team confirms stock and the delivery route. If it has not updated as expected, share the order number with us on WhatsApp.",
  },
  {
    question: "Can I change the delivery address after ordering?",
    answer: "Contact us immediately with your order number. We can update the address only before the parcel is packed or dispatched.",
  },
] as const;

export const FAQS_SHIPPING = [
  {
    question: "Which areas do you deliver to?",
    answer: "We deliver across India. Jaipur delivery is free, delivery elsewhere in Rajasthan costs ₹100, and delivery outside Rajasthan costs ₹150. Cash on Delivery and online payment are available.",
  },
  {
    question: "Is delivery free?",
    answer: SHIPPING_POLICY_SUMMARY,
  },
  {
    question: "How long does delivery take?",
    answer: "Ghee, cold-pressed oil, honey and pickles are shelf-stable and are typically dispatched within a day or two of order confirmation. Orders within Jaipur usually arrive the same or next day. Orders shipped elsewhere in Rajasthan via courier typically take a few extra days depending on the city. We'll confirm the exact delivery window with you on WhatsApp or by phone.",
  },
] as const;

export const FAQS_RETURNS = [
  {
    question: "Can I return a product after I've opened it?",
    answer: "We don't accept returns of opened products for reasons of personal taste, since these are consumable food items. If a product is unopened, or arrives defective, contaminated, leaking, or not as described, you can request a return or replacement within 1 day of delivery.",
  },
  {
    question: "How are refunds and replacements handled?",
    answer: "For an approved claim, our team confirms the available replacement, store credit or refund arrangement with you. Share your order number and payment method; we confirm the refund route and expected date before processing.",
  },
  {
    question: "Can I cancel my order?",
    answer: "Yes, you can cancel an order before it has been packed or dispatched by contacting us on WhatsApp or phone with your order number.",
  },
] as const;

export const FAQS_PRIVACY = [
  {
    question: "Do you sell my personal information?",
    answer: "No. We do not sell your personal information. We only share it where necessary: with delivery staff and courier partners, our website/database hosting providers, our payment processor for online payments, or if required by law.",
  },
  {
    question: "Do you store my payment details?",
    answer: "Online payments are processed through Razorpay. We store order and payment references and payment status, not your full card details. Cash on Delivery is also available.",
  },
  {
    question: "Can I ask you to delete my account and data?",
    answer: "Yes. You can ask us to delete your account and associated personal information at any time, subject to records we're legally required to retain, such as order records for accounting purposes.",
  },
] as const;

export const FAQS_TERMS = [
  {
    question: "What payment methods do you accept?",
    answer: "Choose Cash on Delivery or online payment through Razorpay at checkout. For COD orders, please ensure someone is available to receive and pay for the order.",
  },
  {
    question: "Can prices change after I've viewed a product?",
    answer: "Prices are current at the time of browsing but may change due to seasonal availability or market rates. The price confirmed with you at the time of order confirmation is the one that applies.",
  },
  {
    question: "Which laws govern these Terms?",
    answer: "These Terms are governed by the laws of India, and disputes are subject to the jurisdiction of the courts in Jaipur, Rajasthan.",
  },
] as const;

// Business currently promises free doorstep delivery (see Navbar announcement bar).
// Change this constant if a real delivery fee / free-shipping threshold is introduced.
export const SHIPPING_FEE = 0;
export const FREE_SHIPPING_THRESHOLD = 0;
export const ONLINE_PAYMENT_DISCOUNT_PERCENT = 5;
export const MAX_ORDER_DISCOUNT = 200;
export const MANUAL_APPROVAL_CUSTOMER_MESSAGE =
  "Your order requires manual confirmation because the applied offer exceeds the maximum allowed discount. We will confirm your order shortly.";

export const ORDER_STATUSES = [
  "PENDING",
  "PAYMENT_PENDING",
  "CONFIRMED",
  "MANUAL_APPROVAL_REQUIRED",
  "REJECTED",
  "PACKED",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
  "REFUNDED",
] as const;

export type OrderStatusValue = (typeof ORDER_STATUSES)[number];

export const ORDER_STATUS_LABELS: Record<OrderStatusValue, string> = {
  PENDING: "Order Placed",
  PAYMENT_PENDING: "Payment Pending",
  CONFIRMED: "Confirmed",
  MANUAL_APPROVAL_REQUIRED: "Manual Approval Required",
  REJECTED: "Rejected",
  PACKED: "Packed",
  OUT_FOR_DELIVERY: "Out for Delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
  REFUNDED: "Refunded",
};

export const TRUST_BADGES = [
  {
    title: "Clear Ingredients",
    description: "See the ingredients, pack size and storage guidance before buying.",
    icon: "leaf",
  },
  {
    title: "Farm-Managed Source",
    description: "Key ingredients are grown or managed by our farm team in Pachewar.",
    icon: "handshake",
  },
  {
    title: "Batch Information",
    description: "Request the latest available batch details on WhatsApp.",
    icon: "flask",
  },
  {
    title: "Free Jaipur Delivery",
    description: "Free Jaipur delivery and Cash on Delivery across India.",
    icon: "truck",
  },
] as const;
