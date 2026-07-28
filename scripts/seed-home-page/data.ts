export const HOME_PAGE_DOCUMENT_ID = "homePage";

export type SeedImage = {
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type SeedLink = {
  label: string;
  href: string;
};

export type SeedSection = {
  eyebrow?: string;
  title: string;
  copy?: string;
};

export type SeedProofPoint = {
  iconKey?: string;
  image?: SeedImage;
  title: string;
  description: string;
};

export type SeedImageCard = {
  title: string;
  href: string;
  image: SeedImage;
  action: string;
  badge?: SeedImage;
  body?: string;
};

export type SeedTestimonial = {
  logo: SeedImage;
  name: string;
  role?: string;
  brand?: string;
  quote: string;
};

export type SeedHomePage = {
  title: string;
  hero: {
    eyebrow: string;
    title: string;
    copy: string;
    cta: SeedLink;
    image: SeedImage;
    trustMarks: SeedImage;
    proofPoints: SeedProofPoint[];
  };
  productRange: {
    intro: SeedSection;
    cards: SeedImageCard[];
  };
  newsletter: {
    intro: SeedSection;
  };
  privateLabel: {
    intro: SeedSection;
    cards: SeedImageCard[];
  };
  organicHerbs: {
    intro: SeedSection;
    image: SeedImage;
    checklist: string[];
    cta: SeedLink;
  };
  supplyChain: {
    intro: SeedSection;
    cta: SeedLink;
  };
  certificationCoverage: {
    items: Array<{ label: string; iconKey: string }>;
  };
  supplyChainProtection: {
    intro: SeedSection;
    marks: SeedImage[];
  };
  testimonials: {
    intro: SeedSection;
    items: SeedTestimonial[];
  };
  teaJournal: {
    intro: SeedSection;
    blogHandle: string;
    linkLabel: string;
    maxPosts: number;
  };
  contact: {
    intro: SeedSection;
    methods: Array<{ label: string; value: string; href: string }>;
  };
  catalogueCta: {
    intro: SeedSection;
    cta: SeedLink;
    secondaryCta: SeedLink;
  };
  faq: {
    intro: SeedSection;
    items: Array<{ question: string; answer: string }>;
  };
  seo: {
    metaTitle: string;
    metaDescription: string;
    noIndex: boolean;
    canonicalPath: string;
  };
};

export const HOME_PAGE_SEED: SeedHomePage = {
  title: "Homepage",
  hero: {
    eyebrow: "Australia's tea, herb & spice house",
    title: "Australia's #1 tea company",
    copy: "Discover a world of tea mastery in every cup. Handpicked from the finest leaves, our loose leaf teas, bulk tea bags, and organic herbs deliver rich flavor and freshness. Trusted by Australia's leading cafes, retailers, and wellness brands.",
    cta: {
      label: "Explore Our Teas",
      href: "/collections",
    },
    image: {
      src: "/images/homepage/homepage-hero-tea-harvest.png",
      alt: "Loose-leaf green tea with a black teapot and cups",
      width: 1440,
      height: 650,
    },
    trustMarks: {
      src: "/images/homepage/homepage-trust-marks.webp",
      alt: "Teavision certification and trust marks",
      width: 1126,
      height: 226,
    },
    proofPoints: [
      {
        image: {
          src: "/images/australian-flag.svg",
          alt: "Australian flag",
          width: 1280,
          height: 640,
        },
        title: "Australian",
        description: "Owned & Operated",
      },
      {
        iconKey: "Truck",
        title: "#1",
        description: "Tea and Herb Wholesale Supplier",
      },
      {
        iconKey: "FlaskConical",
        title: "1,000+",
        description: "Ingredient options including 500+ Certified Organic",
      },
      {
        iconKey: "Medal",
        title: "15+",
        description: "Awards",
      },
    ],
  },
  productRange: {
    intro: {
      eyebrow: "Explore the range",
      title: "Explore Our Product Range",
      copy: "We offer wholesale products online direct to consumers and businesses, with volume pricing available across eligible bulk quantities.",
    },
    cards: [
      {
        title: "Wholesale Bulk Tea",
        href: "/collections/wholesale-bulk-tea",
        image: {
          src: "/images/homepage/bulk-wholesale.jpg",
          alt: "Wholesale bulk loose leaf tea",
          width: 800,
          height: 534,
        },
        action: "Shop Now",
      },
      {
        title: "Herbs, Spices & Botanicals",
        href: "/collections/herbs-and-spices",
        image: {
          src: "/images/homepage/herbs-and-spices-1c9b15ca-6833-460f-817a-32013fd18e41.jpg",
          alt: "Bulk herbs, spices, and botanicals",
          width: 800,
          height: 533,
        },
        action: "Shop Now",
      },
      {
        title: "Speciality Blends",
        href: "/collections/speciality-tea",
        image: {
          src: "/images/homepage/speciality-blends.jpg",
          alt: "Speciality tea blends",
          width: 800,
          height: 1200,
        },
        action: "Shop Now",
      },
      {
        title: "Functional Wellness Tea",
        href: "/collections/wellness-functional-tea",
        image: {
          src: "/images/homepage/functional-wellness.jpg",
          alt: "Functional wellness tea ingredients",
          width: 800,
          height: 571,
        },
        action: "Shop Now",
      },
      {
        title: "Cafe Range",
        href: "/collections/cafe-range",
        image: {
          src: "/images/homepage/cafe-range.jpg",
          alt: "Cafe range teas",
          width: 800,
          height: 1000,
        },
        action: "Shop Now",
      },
      {
        title: "Australian Native Tea",
        href: "/collections/australian-native-ingredients",
        image: {
          src: "/images/homepage/australian-native.jpg",
          alt: "Australian native tea ingredients",
          width: 800,
          height: 450,
        },
        action: "Shop Now",
      },
      {
        title: "Bulk Tea Bag Packs",
        href: "/collections/bulk-tea-bags",
        image: {
          src: "/images/homepage/bulk-tea-bags.jpg",
          alt: "Bulk tea bag packs",
          width: 800,
          height: 533,
        },
        action: "Shop Now",
      },
      {
        title: "Organic Tea Collection",
        href: "/collections/australian-certified-organic-tea",
        image: {
          src: "/images/homepage/organic-range.jpg",
          alt: "Organic tea collection",
          width: 800,
          height: 533,
        },
        action: "Shop Now",
        badge: {
          src: "/images/homepage/australian-organic.webp",
          alt: "Australian organic certification",
          width: 200,
          height: 200,
        },
      },
      {
        title: "Cocktail & Iced Tea Collection",
        href: "/collections/dessert-cocktail-inspired-blends",
        image: {
          src: "/images/homepage/iced-tea.jpg",
          alt: "Cocktail and iced tea collection",
          width: 800,
          height: 533,
        },
        action: "Shop Now",
      },
      {
        title: "Tea Masters Selection",
        href: "/collections/tea-masters-selection-worlds-best-teas",
        image: {
          src: "/images/homepage/tea-masters-selection.jpg",
          alt: "Premium tea masters selection",
          width: 800,
          height: 533,
        },
        action: "Shop Now",
      },
      {
        title: "Superfood & Supplements",
        href: "/collections/superfood-extract-powders-proteins-supplements",
        image: {
          src: "/images/homepage/superfood-supplements.jpg",
          alt: "Superfood powders and supplement ingredients",
          width: 800,
          height: 533,
        },
        action: "Shop Now",
      },
    ],
  },
  newsletter: {
    intro: {
      eyebrow: "Monthly newsletter",
      title: "Explore the World of Tea with Monthly Newsletters",
      copy: "Stay informed with monthly updates on loose leaf tea, bulk tea bags, herbs, and spices. From market insights to brewing tips, we share the latest news and trends from trusted tea suppliers in Australia and beyond.",
    },
  },
  privateLabel: {
    intro: {
      eyebrow: "Private label & custom solutions",
      title: "Private Label & Custom Tea Solutions",
      copy: "We partner with you to develop custom blends, manufacture tea bags, and deliver fully packaged private label tea products.",
    },
    cards: [
      {
        title: "Custom Tea Blends",
        href: "/pages/custom-tea-blends",
        image: {
          src: "/images/homepage/tea-blending-aff55624-3ee5-41da-ae02-235d3dcc917c.jpg",
          alt: "Custom tea blending",
          width: 800,
          height: 1200,
        },
        action: "Explore",
        body: "Work with our expert blenders to develop signature tea blends tailored to your brand identity and customer preferences.",
      },
      {
        title: "Tea Bag Manufacturing",
        href: "/collections/tea-bag-manufacturer",
        image: {
          src: "/images/homepage/tea-bag-manufacturing-machine.png",
          alt: "Tea bag manufacturing machine",
          width: 800,
          height: 1200,
        },
        action: "Explore",
        body: "From 20kg minimum orders, we manufacture pyramid, flat, and round tea bags with full packaging options to suit your volume.",
      },
      {
        title: "Private Label",
        href: "/pages/private-label-packing",
        image: {
          src: "/images/homepage/private-label-packaging.jpg",
          alt: "Private label tea packaging",
          width: 800,
          height: 533,
        },
        action: "Explore",
        body: "Launch your own branded tea range with our end-to-end private label service - from blend development through to shelf-ready packaging.",
      },
    ],
  },
  organicHerbs: {
    intro: {
      title: "Wild Grown & Certified Organic Herbs",
      copy: "We supply only the freshest wild grown herbs and certified organic spices, sourced directly from trusted farmers and plantations. As one of Australia's leading bulk herb and spice suppliers, we ensure quality, sustainability, and reliability to meet the diverse needs of cafes, retailers, and wellness brands.",
    },
    image: {
      src: "/images/homepage/organic-herbs-and-spices.png",
      alt: "Organic herbs and spices",
      width: 1500,
      height: 1000,
    },
    checklist: [
      "Import and Freight Insurance on all ingredients",
      "Highest quality standards from our company and partners",
      "Quality-focused, consistent, efficient, reliable and cost-effective",
    ],
    cta: {
      label: "Explore Our Herbs & Spices",
      href: "/collections/herbs-and-spices",
    },
  },
  supplyChain: {
    intro: {
      eyebrow: "For business",
      title: "Let the experts help grow your business",
      copy: "Here at Teavision, we take pride in everything we do and we're always on a mission to source the best ingredients at the lowest prices. Our team of certified tea masters and herbalists are dedicated to helping your business grow and achieve it's goals.",
    },
    cta: {
      label: "Contact the team",
      href: "/pages/contact",
    },
  },
  certificationCoverage: {
    items: [
      { label: "ACO Certified Organic", iconKey: "Shield" },
      { label: "USDA Organic", iconKey: "Leaf" },
      { label: "HACCP Food Safety", iconKey: "FlaskConical" },
      { label: "Golden Leaf Awards", iconKey: "Medal" },
      { label: "Australian Made", iconKey: "Flag" },
      { label: "Freight Insured", iconKey: "Truck" },
    ],
  },
  supplyChainProtection: {
    intro: {
      title: "You're protected at all times throughout our entire supply chain journey",
      copy: "We seek long-term partnerships with customers and suppliers, built on shared values and common goals for mutual benefit.",
    },
    marks: [
      {
        src: "/images/certifications/halal.png",
        alt: "Halal certification mark",
        width: 633,
        height: 408,
      },
      {
        src: "/images/certifications/haccp.png",
        alt: "HACCP certified mark",
        width: 630,
        height: 408,
      },
      {
        src: "/images/certifications/fda.png",
        alt: "FDA registration mark",
        width: 633,
        height: 408,
      },
      {
        src: "/images/certifications/kosher.png",
        alt: "Kosher certification mark",
        width: 636,
        height: 408,
      },
      {
        src: "/images/certifications/usda-organic.png",
        alt: "USDA Organic certification mark",
        width: 630,
        height: 408,
      },
      {
        src: "/images/certifications/australian-organic.png",
        alt: "Australian Organic certification mark",
        width: 1270,
        height: 818,
      },
      {
        src: "/images/certifications/organic-eu.png",
        alt: "European organic certification mark",
        width: 633,
        height: 408,
      },
    ],
  },
  testimonials: {
    intro: {
      title: "Teavision Testimonials",
      copy: "We're proud to be the trusted tea supplier for Australia's biggest and most loved brands. Our clients value our ability to source fresh, organic ingredients and provide flexible solutions for bulk tea bags, loose tea in bulk, and custom blends.",
    },
    items: [
      {
        logo: {
          src: "/images/testimonials/mood-tea-logo.png",
          alt: "MOOD Tea logo",
          width: 325,
          height: 400,
        },
        name: "Ashley McGrath",
        role: "GM Social Enterprise",
        brand: "MOOD Tea",
        quote: "Teavision has been an exceptional partner to MOOD Tea from day one. Their team consistently delivers outstanding service and support, always responsive, proactive, and genuinely invested in our success. As a purpose-led brand, it's crucial we work with suppliers who share our values and commitment to quality, and Teavision has never let us down. Their reliable supply and streamlined process have saved us both time and cost, allowing us to focus on growing our impact. Thanks to their support, we've been able to channel more resources into our social mission, supporting youth mental health programs. We truly see Teavision not just as a supplier, but as a contributor to the positive impact we're creating. We're grateful for their partnership.",
      },
      {
        logo: {
          src: "/images/testimonials/st-ali-logo.png",
          alt: "St. Ali logo",
          width: 325,
          height: 400,
        },
        name: "Lucy Ward",
        brand: "St. Ali",
        quote: "Tea Vision has been an outstanding supplier and trusted partner in bringing our products to life. Over our long-standing relationship across multiple product lines, they have consistently delivered excellent service and reliable, prompt shipments. Their professionalism, attention to detail, and responsiveness have made our collaboration seamless and productive. We highly recommend Tea Vision to any business seeking a dependable supplier who truly understands the value of partnership.",
      },
      {
        logo: {
          src: "/images/testimonials/buy-organics-online-logo.png",
          alt: "Buy Organics Online logo",
          width: 325,
          height: 400,
        },
        name: "Owner",
        brand: "Buy Organics Online",
        quote: "We've been working with Teavision since early 2025, and their support has been invaluable in navigating the complexities of sourcing quality products. Having them close by gives us confidence, reduces risk, and opens the door to their extensive network for new product opportunities. Their professionalism and commitment make the process seamless and worry-free. I highly recommend their services - Lucas, in particular, has been fantastic to work with.",
      },
      {
        logo: {
          src: "/images/testimonials/remedy-drinks-logo.png",
          alt: "Remedy Drinks logo",
          width: 325,
          height: 400,
        },
        name: "Julia Blair",
        role: "Global Head of Manufacturing",
        brand: "Remedy Drinks",
        quote: "Brewing Better Together with Teavision. As Australia's leading better-for-you beverage manufacturer, here at Remedy Drinks we consider quality, consistency, and trusted partnerships to be at the heart of everything we do. Our long-standing relationship with Teavision has been vital in supporting our growth and upholding the high standards our consumers expect. Teavision reliably provides us with high-quality ingredients which are key to our product range. Their exceptional service and support is always responsive, proactive, and collaborative, making them a true partner in our success. Thanks to their efficient sourcing strategies and deep understanding of our supply chain, we've achieved significant cost savings without compromising quality. Their consistent, on-time, and in-full deliveries ensure uninterrupted production and guarantee our amazing drinks reach consumers exactly as intended. Teavision has made a powerful and positive impact on Remedy Drinks, helping us scale sustainably, control costs, and strengthen our supply chain. We value this partnership and look forward to many more years of successful collaboration.",
      },
    ],
  },
  teaJournal: {
    intro: {
      eyebrow: "Insights & stories",
      title: "Tea Journal",
      copy: "Stay updated with insights, guides, and stories from the world of tea and spices. From the health benefits of herbal teas to sourcing bulk herbs and spices, our Tea Journal is here to inspire and educate.",
    },
    blogHandle: "teavision-blogs",
    linkLabel: "View all",
    maxPosts: 3,
  },
  contact: {
    intro: {
      eyebrow: "Let the experts grow your business",
      title: "Speak with our ingredients experts.",
      copy: "Our tea masters, naturopaths and supply-chain specialists are on hand to source the right ingredients at the right price for your business.",
    },
    methods: [
      {
        label: "Call us",
        value: "1300 729 617",
        href: "tel:1300729617",
      },
      {
        label: "Email",
        value: "info@teavision.com.au",
        href: "mailto:info@teavision.com.au",
      },
    ],
  },
  catalogueCta: {
    intro: {
      eyebrow: "Wholesale catalogues",
      title: "Explore Tea and Herb Catalogues",
      copy: "Browse our catalogues to explore hundreds of options in black tea, green tea, herbal blends, and bulk spices. Each listing includes quality details to guide your wholesale orders.",
    },
    cta: {
      label: "Download Catalogue",
      href: "/pages/download-catalogues",
    },
    secondaryCta: {
      label: "Browse online",
      href: "/collections",
    },
  },
  faq: {
    intro: {
      eyebrow: "Questions",
      title: "Frequently asked questions",
      copy: "You may have questions about sourcing wholesale tea, tea bags, and bulk spices. Below are answers to some of the most common queries from our partners.",
    },
    items: [
      {
        question: "What types of tea do you offer?",
        answer: "We offer a huge range of traditional and premium teas and botanical herbs along with custom tea blends. Reach out to our sales team if you're interested in developing your own blend.",
      },
      {
        question: "What are the terms for wholesale purchases?",
        answer: "We are pleased to offer wholesale pricing direct on our website, with volume discounts available across eligible bulk quantities. Please contact our sales team if you need guidance on large repeat orders.",
      },
      {
        question: "How do I place an order for retail purchases?",
        answer: "You can place retail orders directly through our website by adding products to your cart and proceeding to checkout. We accept all major credit cards and PayPal.",
      },
      {
        question: "Do you provide custom tea blending services?",
        answer: "Yes, we offer custom tea blending services for both retail and wholesale customers. Contact our team to discuss your specific requirements and we'll create a unique blend just for you.",
      },
    ],
  },
  seo: {
    metaTitle: "Teavision | Teas Australia: Online Wholesale Store",
    metaDescription: "Looking to Buy Tea Online at Wholesale Prices? Our award-winning Australian tea company provide Organic, Natural & Healthy ingredients. Visit our site today!",
    noIndex: false,
    canonicalPath: "/",
  },
};
