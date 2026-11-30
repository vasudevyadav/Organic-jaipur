export const PANTRY_USES: Readonly<Partial<Record<string, string>>> = {
  GHEE: "Finish dal or khichdi with a little ghee for a richer aroma, or brush it onto rotis. Check the label if you avoid dairy.",
  MUSTARD_OIL: "Use cold-pressed mustard oil when you want the sharp flavour of a Rajasthani-style tadka or sabzi. Check the label for ingredients and cooking instructions.",
  HONEY: "Stir a little raw honey into plain curd or oats when you want extra sweetness. Count honey as added sugar when planning your meals.",
  PICKLES: "Serve a small spoonful with dal-rice or paratha when the meal needs tang or heat. Compare ingredients and check the label if you limit salt.",
};

export const PANTRY_FAQS = [
  {
    question: "Which Organic Jaipur products fit everyday cooking?",
    answer: "Bilona ghee works well for finishing dal, khichdi and rotis. Cold-pressed mustard oil adds a sharp flavour to tadka and Rajasthani sabzi. Raw honey adds sweetness to curd or oats, and pickles and chutneys add tang or heat to simple meals.",
  },
  {
    question: "How can I choose pantry products that suit my diet?",
    answer: "Compare the ingredients and serving sizes on each pack. Ghee is dairy-derived, honey adds sugar, and pickles and chutneys can contain added salt or oil. If you have an allergy or follow a prescribed diet, check the specific product label and ask the team about ingredients before ordering.",
  },
  {
    question: "How can I check sourcing, preparation and organic certification?",
    answer: "See the individual product page for ingredients and preparation, and the Quality Promise page for sourcing and batch information. If organic certification or a batch report matters for your purchase, ask the team for documentation for that specific product and batch.",
  },
] as const;
