const {ZodError} = require('zod')

const validate = (schema) => (req, res, next) => {
  try {
    const parseTarget = {
      body: req.body,
      params: req.params,
      query: req.query,
      ...req.body,
      ...req.params,
      ...req.query,
    };
    const result = schema.parse(parseTarget);

    req.validated = result;

    next();
  } catch (err) {
    if (err instanceof ZodError) {
      return res.status(400).json({
        message: "Validation error",
        errors: err.errors,
      });
    }
    next(err);
  }
};
module.exports = {
    validate
}