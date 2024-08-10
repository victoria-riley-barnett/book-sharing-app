var express = require('express');
const { render } = require('../app');
var router = express.Router();
const { connect } = require('.');
const mysql = require('mysql2/promise');
const { get } = require('.');
const bcrypt = require('bcrypt');
const LoremIpsum = require("lorem-ipsum").LoremIpsum;
const multer = require('multer');
const fs = require('fs');
const flash = require('express-flash');
require('dotenv').config();


var books = [
  { id: 1, bookTitle: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Fiction", rating: 5, summary: "The Great Gatsby is a novel by American author F. Scott Fitzgerald. The story takes place in 1922, during the Roaring Twenties, a time of prosperity in the United States after World War I. The book received critical acclaim and is generally considered Fitzgerald's best work. It is also widely regarded as a 'Great American Novel' and a literary classic, capturing the essence of an era. The Modern Library named it the second best English-language novel of the 20th century.", tags: ["Fiction", "Classic", "American-Literature"]},
  { id: 2, bookTitle: "To Kill a Mockingbird", author: "Harper Lee", genre: "Fiction", rating: 5, summary: "To Kill a Mockingbird is a novel by Harper Lee published in 1960. It was immediately successful, winning the Pulitzer Prize, and has become a classic of modern American literature. The plot and characters are loosely based on Lee's observations of her family, her neighbors and an event that occurred near her hometown of Monroeville, Alabama, in 1936, when she was 10 years old.", tags: ["Fiction", "Classic", "American-Literature"]},
  { id: 3, bookTitle: "1984", author: "George Orwell", genre: "Fiction", rating: 5, summary: "1984 is a dystopian social science fiction novel by English novelist George Orwell. It was published on 8 June 1949 by Secker & Warburg as Orwell's ninth and final book completed in his lifetime. Thematically, Nineteen Eighty-Four centres on the consequences of totalitarianism, mass surveillance, and repressive regimentation of persons and behaviours within society.", tags: ["Fiction", "Dystopian", "Classic"]},
  { id: 4, bookTitle: "The Catcher in the Rye", author: "J.D. Salinger", genre: "Fiction", rating: 5, summary: "The Catcher in the Rye is a novel by J. D. Salinger, partially published in serial form in 1945–1946 and as a novel in 1951. It was originally intended for adults, but is often read by adolescents for its themes of angst and alienation, and as a critique on superficiality in society. It has been translated widely.", tags: ["Fiction", "Classic", "American-Literature"]},
  { id: 5, bookTitle: "The Lord of the Rings", author: "J.R.R. Tolkien", genre: "Fiction", rating: 5, summary: "The Lord of the Rings is an epic high-fantasy novel by English author and scholar J. R. R. Tolkien. Set in Middle-earth, the world at some distant time in the past, the story began as a sequel to Tolkien's 1937 children's book The Hobbit, but eventually developed into a much larger work. It was written in stages between 1937 and 1949, with much of it being created during World War II.", tags: ["Fiction", "Fantasy", "Classic"]},
  { id: 6, bookTitle: "Pride and Prejudice", author: "Jane Austen", genre: "Fiction", rating: 5, summary: "Pride and Prejudice is a romantic novel of manners written by Jane Austen in 1813. The novel follows the character development of Elizabeth Bennet, the dynamic protagonist of the book who learns about the repercussions of hasty judgments and comes to appreciate the difference between superficial goodness and actual goodness. Its humour lies in its honest depiction of manners, education, marriage, and money during the Regency era in Great Britain.", tags: ["Fiction", "Classic", "Romance"]},
  { id: 7, bookTitle: "The Hobbit", author: "J.R.R. Tolkien", genre: "Fiction", rating: 5, summary: "The Hobbit, or There and Back Again is a children's fantasy novel by English author J. R. R. Tolkien. It was published on 21 September 1937 to wide critical acclaim, being nominated for the Carnegie Medal and awarded a prize from the New York Herald Tribune for best juvenile fiction. The book remains popular and is recognized as a classic in children's literature.", tags: ["Fiction", "Fantasy", "Classic"]},
  { id: 8, bookTitle: "Dune", author: "Frank Herbert", genre: "Fiction", rating: 5, summary: "Dune is a 1965 science fiction novel by American author Frank Herbert, originally published as two separate serials in Analog magazine. It tied with Roger Zelazny's This Immortal for the Hugo Award in 1966, and it won the inaugural Nebula Award for Best Novel. It is the first installment of the Dune saga; in 2003, it was cited as the world's best-selling science fiction novel.", tags: ["Fiction", "Science-Fiction", "Classic"]}
];

async function getConnection(){
  return await mysql.createConnection({
    host: process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASS,
    database: process.env.DB_NAME,
    port: process.env.DB_PORT,
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
  });
}

async function insertBooks(books){
  const conn = await getConnection();
  for (let i = 0; i < books.length; i++) {
    //if not in database, insert
    const [rows, fields] = await conn.execute('SELECT * FROM books WHERE bookTitle = ?', [books[i].bookTitle]);
    if (rows.length === 0) {
      await conn.execute('INSERT INTO books (bookTitle, author, genre, rating, summary, tags) VALUES (?, ?, ?, ?, ?, ?)', [books[i].bookTitle, books[i].author, books[i].genre, books[i].rating, books[i].summary, books[i].tags]);
    }
  }
  conn.end();
}

insertBooks(books);

async function getBooks(){
  const conn = await getConnection();
  const [rows, fields] = await conn.execute('SELECT * FROM books');
  conn.end();
  return rows;
}

async function getFavorites(username){
  const conn = await getConnection();
  const [rows, fields] = await conn.execute('SELECT favBooks FROM user WHERE username = ?', [username]);

  

  //pass an object with ID and title
  let favBooksTable = [];
  if (rows[0].favBooks !== null) {
    const favBooks = rows[0].favBooks.split(",");
    for (let i = 0; i < favBooks.length; i++) {
      const [rows, fields] = await conn.execute('SELECT id, bookTitle FROM books WHERE id = ?', [favBooks[i]]);
      favBooksTable.push({ id: rows[0].id, bookTitle: rows[0].bookTitle });
    }
  }
  conn.end();
  return favBooksTable;
}

async function getUploadedBooks(username){
  const conn = await getConnection();
  const [rows, fields] = await conn.execute('SELECT uploadedBooks FROM user WHERE username = ?', [username]);

  //pass an object with ID and title
  let uploadedBooksTable = [];
  if (rows[0].uploadedBooks !== null) {
    const uploadedBooks = rows[0].uploadedBooks.split(",");
    for (let i = 0; i < uploadedBooks.length; i++) {
      const [rows, fields] = await conn.execute('SELECT id, bookTitle FROM books WHERE bookTitle = ?', [uploadedBooks[i]]);
      uploadedBooksTable.push({ id: rows[0].id, bookTitle: rows[0].bookTitle });
    }

  }
  conn.end();
  return uploadedBooksTable;
}

async function fillContent(){
  //fill content field with lorem ipsum
  const conn = await getConnection();
  const [rows, fields] = await conn.execute('SELECT * FROM books');

  const lorem = new LoremIpsum({
    sentencesPerParagraph: {
      max: 8,
      min: 4
    },
    wordsPerSentence: {
      max: 16,
      min: 4
    }
  });
  for (let i = 0; i < rows.length; i++) {
    await conn.execute('UPDATE books SET content = ? WHERE id = ?', [lorem.generateParagraphs(100), rows[i].id]);
  }
  conn.end();
}

fillContent();

//generate a new .txt file for each book and place it in the public/assets folder
async function generateFiles(){
  const conn = await getConnection();
  const [rows, fields] = await conn.execute('SELECT * FROM books');

  for (let i = 0; i < rows.length; i++) {
    const fs = require('fs');
    const path = require('path');
    const filePath = path.join(__dirname, `../public/assets/${rows[i].id}.txt`);
    const title = rows[i].bookTitle;
    const author = rows[i].author;
    fs.writeFile(filePath, `Title: ${title}\nAuthor: ${author}\n\n${rows[i].content}`, (err) => {
      if (err) {
        console.error(err);
        return;
      }
    }
    );
  
  }
  conn.end();
}

generateFiles();

const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, 'public/assets')
  },
  filename: function (req, file, cb) {
    cb(null, file.fieldname + '-' + Date.now())
  }
})

const upload = multer({ storage: storage });

async function getComments(bookId){
  const conn = await getConnection();
  const [rows, fields] = await conn.execute('SELECT * FROM comment WHERE bookId = ? ORDER BY created_at ASC', [bookId]);
  conn.end();
  return rows;
}


/* GET home page. */
router.get('/', function(req, res, next) {
  req.flash('info', 'Welcome to OpenBookReader!');
  res.render('index', { title: 'Home', name:"OpenBookReader", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get('/index', function(req, res, next ) {
  res.render('index', { title: 'Home', name:"OpenBookReader", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get('/addflash', function(req, res, next) {
  req.flash('info', 'Welcome to OpenBookReader!');
  res.redirect('/');
}
);

router.get('/books', async function(req, res, next) {
  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const booksTable = await getBooks();
    res.render('books', { title: 'Books', name:"Books", books: booksTable, isLoggedIn: req.session.isLoggedIn, user: req.session.username });
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
  finally {
    if (connection) {
      await connection.end();
    }
  }
});

router.get('/tos', function(req, res, next) {
  res.render('tos', { title: 'Terms of Service', name:"Terms of Service", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get('/privacy', function(req, res, next) {
  res.render('privacy', { title: 'Privacy Policy', name:"Privacy Policy", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get('/acceptableuse', function(req, res, next) {
  res.render('acceptableuse', { title: 'Acceptable Use Policy', name:"Acceptable Use Policy", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get('/registration', function(req, res, next) {
  res.render('registration', { title: 'Registration', name:"Registration", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.post('/registration', async function(req, res, next) {
  const { username, password, password2, email, agecheck, tos, privacy } = req.body;

  // Validate form data
  if (!username || !password || !password2 || !email || !agecheck || !tos || !privacy) {
    return res.status(400).send("All fields are required.");
  }

  if (password !== password2) {
    return res.status(400).send("Passwords do not match.");
  }

  let connection = null;
  try {
    // Hash the password
    const hashedPassword = await bcrypt.hash(password, 10);

    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    await connection.execute('INSERT INTO user (username, password, email, favBooks, uploadedBooks) VALUES (?, ?, ?, ?, ?)', [username, hashedPassword, email, null, null]);
    res.redirect('/login');
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  } finally {
    if (connection) {
      await connection.end();
    }
  }
});
router.get('/login', function(req, res, next) {
  res.render('login', { title: 'Login', name:"Login" });
});

router.post('/login', async function(req, res, next) {
  const { username, password } = req.body;

  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const [rows] = await connection.execute('SELECT * FROM user WHERE username = ?', [username]);

    if (rows.length === 0) {
      return res.status(400).send("Invalid username or password.");
    }

    const user = rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      req.flash('error', 'Invalid username or password.');
      return res.redirect('/login');
    }

    if (user) {
      req.session.username = user.username;
      req.session.isLoggedIn = true;
      req.session.userId = user.id;
      req.session.save((err) => {
        if (err) {
          console.error(err);
        }
        req.flash('info', 'You are now logged in.');
        res.redirect(`/profile?user=${username}`);
      }
      );
    } else {
      req.flash('error', 'Invalid username or password.');
      res.redirect('/login');
    }
  } catch (error) {
    console.log(error);
    req.flash('error', 'Internal Server Error');
  }
  finally {
    if (connection) {
      await connection.end();
    }
  }
});

router.get('/logout', function(req, res, next) {
  req.session.destroy(err => {
    if (err) {
      return console.log(err);
    }
    req.flash('success', 'You have been logged out');
    res.clearCookie('connect.sid');
    res.redirect('/');
  });
}
);

router.get('/profile', async function(req, res, next) {
  let connection;
  try {
    const username = req.query.user;
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const [rows] = await connection.execute('SELECT username, email FROM user WHERE username = ?', [username]);


    if (rows.length === 0) {
      return res.status(404).send("User not found.");
    }

    getFavorites(username).then((favBooks) => {
      getUploadedBooks(username).then((uploadedBooks) => {
        res.render('profile', { username: rows[0].username, email: rows[0].email, favBooks: favBooks, uploadedBooks: uploadedBooks, isLoggedIn: req.session.isLoggedIn, user: req.session.username });
      }
      );
    }
    );

  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  } finally {
    if (connection) {
      await connection.end();
    }
  }
});

router.get('/', function(req, res, next) {
  res.render('index', { title: 'Home', name: "OpenBookReader", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get('/index', function(req, res, next) {
  res.render('index', { title: 'Home', name: "OpenBookReader", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get('/books', async function(req, res, next) {
  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const booksTable = await getBooks();
    res.render('books', { title: 'Books', name: "Books", books: booksTable, isLoggedIn: req.session.isLoggedIn, user: req.session.username });
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  } finally {
    if (connection) {
      await connection.end();
    }
  }
});

router.get('/tos', function(req, res, next) {
  res.render('tos', { title: 'Terms of Service', name: "Terms of Service", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get('/profile', async function(req, res, next) {
  let connection;
  try {
    const username = req.query.user;
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const [rows] = await connection.execute('SELECT username, email FROM user WHERE username = ?', [username]);

    if (rows.length === 0) {
      return res.status(404).send("User not found.");
    }

    getFavorites(username).then((favBooks) => {
      res.render('profile', { username: rows[0].username, email: rows[0].email, favBooks: favBooks, uploadedBooks: uploadedBooks, isLoggedIn: req.session.isLoggedIn, user: req.session.username });
    }
    );

  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
});

router.get('/uploadbook', function(req, res, next) {
  res.render('uploadbook', { title: 'Upload Book', name: "Upload Book", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});


router.get(`/books/:id`, async function(req, res, next) {
  var bookId = req.params.id;
  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const [rows, fields] = await connection.execute('SELECT * FROM books WHERE id = ?', [bookId]);
    const comments = await getComments(bookId);
    res.render('viewbook', { title: rows[0].bookTitle, book: rows[0], comments: comments, isLoggedIn: req.session.isLoggedIn, user: req.session.username });
  }
  catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
  finally {
    if (connection) {
      await connection.end();
    }
  }
});


router.get('/books/tags/:tags', async function(req, res, next) {
  var tag = req.params.tags;
  var formattedTag = `%${tag}%`;
  //res.render('tags', { title: tag, name: tag, books: filteredBooks });
  //using the database
  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const [rows, fields] = await connection.execute('SELECT * FROM books WHERE tags LIKE ?', [formattedTag]);
    res.render('tags', { title: tag, name: tag, books: rows });
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
  finally {
    if (connection) {
      await connection.end();
    }
  }
});

router.post('/books/favorite/:id', async function(req, res, next) {
  if (!req.session.isLoggedIn) {
    // Redirect to login page
    return res.redirect('/login');
  }

  const bookId = req.params.id;
  const username = req.session.username;

  let connection = null;

  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const [rows] = await connection.execute('SELECT favBooks FROM user WHERE username = ?', [username]);
    const favBooks = rows[0].favBooks;

    if (favBooks === null) {
      await connection.execute('UPDATE user SET favBooks = ? WHERE username = ?', [bookId, username]);
    }
    else {
      await connection.execute('UPDATE user SET favBooks = ? WHERE username = ?', [`${favBooks},${bookId}`, username]);
    }

    res.redirect(`/books/${bookId}`);
  }
  catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
  finally {
    if (connection) {
      await connection.end();
    }
  }
}
);

router.post('/books/unfavorite/:id', async function(req, res, next) {
  if (!req.session.isLoggedIn) {
    // Redirect to login page
    return res.redirect('/login');
  }

  const bookId = req.params.id;
  const username = req.session.username;

  let connection = null;

  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const [rows] = await connection.execute('SELECT favBooks FROM user WHERE username = ?', [username]);
    const favBooks = rows[0].favBooks;

    if (favBooks === null) {
      return res.status(400).send("Book not found in favorites.");
    }

    const favBooksArray = favBooks.split(",");
    const index = favBooksArray.indexOf(bookId);
    if (index > -1) {
      favBooksArray.splice(index, 1);
    }

    const newFavBooks = favBooksArray.join(",");
    await connection.execute('UPDATE user SET favBooks = ? WHERE username = ?', [newFavBooks, username]);

    res.redirect(`/books/${bookId}`);
  }
  catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
  finally {
    if (connection) {
      await connection.end();
    }
  }
}
);

router.get('/books/authors/:author', async function(req, res, next) {
  var author = req.params.author;
  var formattedAuthor = `%${author}%`;

  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const [rows, fields] = await connection.execute('SELECT * FROM books WHERE author LIKE ?', [formattedAuthor]);
    res.render('author', { title: author, name: author, books: rows, isLoggedIn: req.session.isLoggedIn, user: req.session.username });
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
  finally {
    if (connection) {
      await connection.end();
    }
  }
});

router.post('/books/read/:id', async function(req, res, next) {

  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const [rows, fields] = await connection.execute('SELECT * FROM books WHERE id = ?', [req.params.id]);
    res.render('read', { title: rows[0].bookTitle, book: rows[0], isLoggedIn: req.session.isLoggedIn, user: req.session.username });
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
  finally {
    if (connection) {
      await connection.end();
    }
  }
}
);

router.post('/books/download/:id', async function(req, res, next) {
  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const [rows, fields] = await connection.execute('SELECT * FROM books WHERE id = ?', [req.params.id]);
    res.render('download', { title: rows[0].bookTitle, book: rows[0], isLoggedIn: req.session.isLoggedIn, user: req.session.username });
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  }
  finally {
    if (connection) {
      await connection.end();
    }
  }
}
);

router.post('/uploadbook', upload.single('file'), async function(req, res, next) {
  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    
    const { bookTitle, author, genre, rating, description, tags } = req.body;
    const filePath = req.file ? req.file.path : null;

    // Content is the uploaded file
    const content = filePath ? fs.readFileSync(filePath, 'utf8') : null;

    // Log the values to debug
    console.log({ bookTitle, author, genre, rating, description, tags, content });

    // Check for undefined values and handle them
    if (!bookTitle || !author || !genre) {
      throw new Error('Missing required fields');
    }

    // Insert book details into the database
    await connection.execute('INSERT INTO books (bookTitle, author, genre, rating, summary, tags, content) VALUES (?, ?, ?, ?, ?, ?, ?)', [bookTitle, author, genre, rating, description, tags, content]);

    // Insert uploaded book title into user's uploadedBooks
    await connection.execute('UPDATE user SET uploadedBooks = ? WHERE username = ?', [bookTitle, req.session.username]);
    
    res.redirect('/books');
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  } finally {
    if (connection) {
      await connection.end();
    }
  }
});

router.post('/books/comments/:id', async function(req, res, next) {
  if (!req.session.isLoggedIn) {
    // Redirect to login page
    return res.redirect('/login');
  }

  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    const { comment } = req.body;

    //generate new comment id
    const id = Math.floor(Math.random() * 1000000);
    const bookId = req.params.id;
    const username = req.session.username;

    //insert comment into database
    await connection.execute('INSERT INTO comment (id, bookId, username, comment) VALUES (?, ?, ?, ?)', [id, bookId, username, comment]);

    res.redirect(`/books/${bookId}`);
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}
);

router.get('/search', async function(req, res, next) {
  const { query } = req.query;

  if (!query) {
    req.flash('error', 'Please enter a search query');
    return res.redirect('/books');
  }

  let connection = null;
  try {
    connection = await getConnection();
    await connection.query(`USE ${process.env.DB_NAME}`);
    var [rows] = await connection.execute('SELECT * FROM books WHERE bookTitle LIKE ?', [`%${query}%`]);

    if (!rows || rows.length === 0) {
      var [rows] = await connection.execute('SELECT * FROM books WHERE author LIKE ?', [`%${query}%`]);
    } else if (!rows || rows.length === 0) {
      var [rows] = await connection.execute('SELECT * FROM books WHERE tags LIKE ?', [`%${query}%`]);
    } else {
      req.flash('error', 'No results found');
      return res.redirect('/books');
    }

    if (!rows || rows.length === 0) {
      req.flash('error', 'No results found');
      return res.redirect('/books');
    }

    res.render('books', { title: 'Search Results', name: 'Search Results', books: rows, isLoggedIn: req.session.isLoggedIn, user: req.session.username });
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  } finally {
    if (connection) {
      await connection.end();
    }
  }
});


module.exports = router;