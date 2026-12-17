const { z } = require('zod');

const createCheckoutSchema = z.object({
  body: z.object({
    items: z.array(
      z.object({
        id: z.uuid("Invalid product ID"),
        quantity: z.number().int("Quantity must be an integer").positive("Quantity must be greater than zero"),
      })
    ).min(1, "Checkout must contain at least one item"),
  })
});

module.exports = { createCheckoutSchema };
