// quick require-based syntax check for key modules
try {
  require('../backend/app.js');
  require('../backend/controllers/authController.js');
  require('../backend/models/userModel.js');
  console.log('require checks passed')
} catch (err) {
  console.error('require checks failed', err)
  process.exit(1)
}
