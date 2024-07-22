var express = require('express');
var router = express.Router();

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Home', name:"OpenBookReader" });
});

router.get('/books', function(req, res, next) {
  res.render('books', { title: 'Books', name:"Books" });
});

router.get('/tos', function(req, res, next) {
  res.render('tos', { title: 'Terms of Service', name:"Terms of Service" });
});

router.get('/privacy', function(req, res, next) {
  res.render('privacy', { title: 'Privacy Policy', name:"Privacy Policy" });
});

router.get('/acceptableuse', function(req, res, next) {
  res.render('acceptableuse', { title: 'Acceptable Use Policy', name:"Acceptable Use Policy" });
});

router.get('/registration', function(req, res, next) {
  res.render('registration', { title: 'Registration', name:"Registration" });
});

router.get('/login', function(req, res, next) {
  res.render('login', { title: 'Login', name:"Login" });
});

router.get('/uploadbook', function(req, res, next) {
  res.render('uploadbook', { title: 'Upload Book', name:"Upload Book" });
});

router.get('/viewbook', function(req, res, next) {
  res.render('viewbook', { title: 'View Book', name:"View Book" });
});

module.exports = router;
