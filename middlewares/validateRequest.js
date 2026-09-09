const validateRequest = (schema) => (req, res, next) => {
  try {
    schema.parse({
      body: req.body,
      query: req.query,
      params: req.params,
    });
    next();
  } catch (error) {

    console.log(error.issues);
    return res.status(400).json({
      status: 'error',
      message: 'Invalid request payload',
      errors: error.issues.map(e => ({ path: e.path.join('.'), message: e.message }))
    });
  }
};

module.exports = validateRequest;