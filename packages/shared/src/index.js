module.exports = {
  ...require('./middleware/auth.middleware'),
  ...require('./middleware/validate.middleware'),
  ...require('./middleware/error.middleware'),
  ...require('./utils/pagination'),
};
