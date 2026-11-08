import { Router } from "express";

const router = Router();

const faqs = [
  {
    id: "FAQ-001",
    question: "What is AVERRA?",
    answer: "AVERRA connects travellers with authentic local insiders, unique cultural walks, traditional craft studios, and verified destination guidebooks beyond ordinary tourist spots.",
    category: "General",
  },
  {
    id: "FAQ-002",
    question: "How do I request a booking?",
    answer: "Browse available experiences in your chosen destination, select your preferred date and party size, and submit a booking request directly to the local insider.",
    category: "Booking",
  },
  {
    id: "FAQ-003",
    question: "How are local insiders and guides verified?",
    answer: "Local insiders are verified by our moderation team, confirming their identity, local expertise, language proficiency, and safety standards.",
    category: "Safety",
  },
  {
    id: "FAQ-004",
    question: "What does the Demo Preview badge mean?",
    answer: "Experiences or data marked with a Demo Preview badge are sample records for platform demonstration and testing.",
    category: "Demo",
  },
];

const policies = [
  {
    id: "POLICY-001",
    type: "booking",
    title: "Booking & Cancellation Policy",
    content: "Booking requests are confirmed by the local insider. Travellers can cancel pending requests at any time without fees.",
  },
  {
    id: "POLICY-002",
    type: "privacy",
    title: "Privacy & Data Protection",
    content: "Customer private details are confidential and never sold. Provider contact channels are only published with explicit consent.",
  },
  {
    id: "POLICY-003",
    type: "content",
    title: "Authentic Content & Truthfulness Standard",
    content: "AVERRA requires authentic photography, verified providers, and genuine reviews. Fabricated reviews, fake metrics, and stock images are strictly prohibited.",
  },
];

router.get("/faqs", (req, res) => {
  res.status(200).json({ success: true, data: faqs });
});

router.get("/policies", (req, res) => {
  res.status(200).json({ success: true, data: policies });
});

export default router;

