const { z } = require('zod');

const productIdSchema = z.object({
  params: z.object({
    id: z.uuid("Invalid product ID"),
  })
});

module.exports = { productIdSchema };
