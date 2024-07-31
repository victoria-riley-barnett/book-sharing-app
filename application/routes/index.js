var express = require('express');
const { render } = require('../app');
var router = express.Router();
var db = require('../bin/dbloader');

var books = [
  { id: 1, bookTitle: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Fiction", rating: 5, summary: "The Great Gatsby is a novel by American author F. Scott Fitzgerald. The story takes place in 1922, during the Roaring Twenties, a time of prosperity in the United States after World War I. The book received critical acclaim and is generally considered Fitzgerald's best work. It is also widely regarded as a 'Great American Novel' and a literary classic, capturing the essence of an era. The Modern Library named it the second best English-language novel of the 20th century.", tags: ["Fiction", "Classic", "American-Literature"]},
  { id: 2, bookTitle: "To Kill a Mockingbird", author: "Harper Lee", genre: "Fiction", rating: 5, summary: "To Kill a Mockingbird is a novel by Harper Lee published in 1960. It was immediately successful, winning the Pulitzer Prize, and has become a classic of modern American literature. The plot and characters are loosely based on Lee's observations of her family, her neighbors and an event that occurred near her hometown of Monroeville, Alabama, in 1936, when she was 10 years old.", tags: ["Fiction", "Classic", "American-Literature"]},
  { id: 3, bookTitle: "1984", author: "George Orwell", genre: "Fiction", rating: 5, summary: "1984 is a dystopian social science fiction novel by English novelist George Orwell. It was published on 8 June 1949 by Secker & Warburg as Orwell's ninth and final book completed in his lifetime. Thematically, Nineteen Eighty-Four centres on the consequences of totalitarianism, mass surveillance, and repressive regimentation of persons and behaviours within society.", tags: ["Fiction", "Dystopian", "Classic"]},
  { id: 4, bookTitle: "The Catcher in the Rye", author: "J.D. Salinger", genre: "Fiction", rating: 5, summary: "The Catcher in the Rye is a novel by J. D. Salinger, partially published in serial form in 1945–1946 and as a novel in 1951. It was originally intended for adults, but is often read by adolescents for its themes of angst and alienation, and as a critique on superficiality in society. It has been translated widely.", tags: ["Fiction", "Classic", "American-Literature"]},
  { id: 5, bookTitle: "The Lord of the Rings", author: "J.R.R. Tolkien", genre: "Fiction", rating: 5, summary: "The Lord of the Rings is an epic high-fantasy novel by English author and scholar J. R. R. Tolkien. Set in Middle-earth, the world at some distant time in the past, the story began as a sequel to Tolkien's 1937 children's book The Hobbit, but eventually developed into a much larger work. It was written in stages between 1937 and 1949, with much of it being created during World War II.", tags: ["Fiction", "Fantasy", "Classic"]},
];

/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Home', name:"OpenBookReader" });
});

router.get('/index', function(req, res, next ) {
  res.render('index', { title: 'Home', name:"OpenBookReader" });
});

router.get('/books', function(req, res, next) {
  res.render('books', { title: 'Books', name:"Books", books: books });
});

router.get('/tos', function(req, res, next) {
  res.render('tos', { title: 'Terms of Service', name:"Terms of Service"});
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

router.get(`/books/:id`, function(req, res, next) {
  var bookId = req.params.id;
  res.render('viewbook', {curBook : books.find(book => book.id == bookId)});
});

router.get('/:tags', function(req, res, next) {
  var tag = req.params.tags;
  var filteredBooks = books.filter(book => book.tags.includes(tag));
  res.render('tags', { title: tag, name: tag, books: filteredBooks });
});

router.get('/books/authors/:author', function(req, res, next) {
  var author = req.params.author;
  var filteredBooks = books.filter(book => book.author === author);
  res.render('author', { title: author, name: author, books: filteredBooks });
});

module.exports = router;