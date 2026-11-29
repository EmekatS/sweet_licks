export type Testimonial = {
  quote: string;
  author: string;
  avatar: string;
};

// Placeholder testimonials until real customer reviews come in.
export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "“The peach sweet tea was a hit at my sister’s brunch—perfectly chilled and gone before the afternoon was over.”",
    author: "Claire Bennett",
    avatar: "/images/home/avatar-claire.png",
  },
  {
    quote:
      "“The brioche strawberry donuts are unreal. Our Saturday morning ritual now includes a dozen delivered right before 9 AM.”",
    author: "Marcus Vance",
    avatar: "/images/home/avatar-marcus.png",
  },
  {
    quote:
      "“Every cupcake box feels like a gift. Generous buttercream, never overly sweet, and the delivery driver always follows our porch note.”",
    author: "Claire Bennett",
    avatar: "/images/home/avatar-claire.png",
  },
];
