const { z } = require('zod');

const addItemSchema = z.object({
  body: z.object({
    product_id: z.uuid("Invalid product ID"),
    quantity: z.number().int("Quantity must be an integer").positive("Quantity must be greater than zero"),
  })
});

const updateItemSchema = z.object({
  params: z.object({
    id: z.uuid("Invalid cart item ID"),
  }),
  body: z.object({
    quantity: z.number().int("Quantity must be an integer").positive("Quantity must be greater than zero"),
  })
});

const cartItemIdSchema = z.object({
  params: z.object({
    id: z.uuid("Invalid cart item ID"),
  })
});

module.exports = {
  addItemSchema,
  updateItemSchema,
  cartItemIdSchema,
};
