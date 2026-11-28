export type Testimonial = {
  quote: string;
  author: string;
  avatar: string;
};

// Placeholder testimonials until real customer reviews come in.
export const TESTIMONIALS: Testimonial[] = [
  {
    quote:
      "“Ordered the Strawberry Shortcake and a pitcher of peach sweet tea for my sister’s brunch—it arrived still chilled and tasted like it came straight out of the oven.”",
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
