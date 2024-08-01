var express = require('express');
const { render } = require('../app');
var router = express.Router();
const { connect } = require('.');
const mysql = require('mysql2/promise');
const { get } = require('.');
const bcrypt = require('bcrypt');


var books = [
  { id: 1, bookTitle: "The Great Gatsby", author: "F. Scott Fitzgerald", genre: "Fiction", rating: 5, summary: "The Great Gatsby is a novel by American author F. Scott Fitzgerald. The story takes place in 1922, during the Roaring Twenties, a time of prosperity in the United States after World War I. The book received critical acclaim and is generally considered Fitzgerald's best work. It is also widely regarded as a 'Great American Novel' and a literary classic, capturing the essence of an era. The Modern Library named it the second best English-language novel of the 20th century.", tags: ["Fiction", "Classic", "American-Literature"]},
  { id: 2, bookTitle: "To Kill a Mockingbird", author: "Harper Lee", genre: "Fiction", rating: 5, summary: "To Kill a Mockingbird is a novel by Harper Lee published in 1960. It was immediately successful, winning the Pulitzer Prize, and has become a classic of modern American literature. The plot and characters are loosely based on Lee's observations of her family, her neighbors and an event that occurred near her hometown of Monroeville, Alabama, in 1936, when she was 10 years old.", tags: ["Fiction", "Classic", "American-Literature"]},
  { id: 3, bookTitle: "1984", author: "George Orwell", genre: "Fiction", rating: 5, summary: "1984 is a dystopian social science fiction novel by English novelist George Orwell. It was published on 8 June 1949 by Secker & Warburg as Orwell's ninth and final book completed in his lifetime. Thematically, Nineteen Eighty-Four centres on the consequences of totalitarianism, mass surveillance, and repressive regimentation of persons and behaviours within society.", tags: ["Fiction", "Dystopian", "Classic"]},
  { id: 4, bookTitle: "The Catcher in the Rye", author: "J.D. Salinger", genre: "Fiction", rating: 5, summary: "The Catcher in the Rye is a novel by J. D. Salinger, partially published in serial form in 1945–1946 and as a novel in 1951. It was originally intended for adults, but is often read by adolescents for its themes of angst and alienation, and as a critique on superficiality in society. It has been translated widely.", tags: ["Fiction", "Classic", "American-Literature"]},
  { id: 5, bookTitle: "The Lord of the Rings", author: "J.R.R. Tolkien", genre: "Fiction", rating: 5, summary: "The Lord of the Rings is an epic high-fantasy novel by English author and scholar J. R. R. Tolkien. Set in Middle-earth, the world at some distant time in the past, the story began as a sequel to Tolkien's 1937 children's book The Hobbit, but eventually developed into a much larger work. It was written in stages between 1937 and 1949, with much of it being created during World War II.", tags: ["Fiction", "Fantasy", "Classic"]},
];

async function getConnection(){
  return await mysql.createConnection({
    host: "127.0.0.1",
    user: "root",
    password: "12345678",
    database: "dev"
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


/* GET home page. */
router.get('/', function(req, res, next) {
  res.render('index', { title: 'Home', name:"OpenBookReader", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get('/index', function(req, res, next ) {
  res.render('index', { title: 'Home', name:"OpenBookReader", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get('/books', async function(req, res, next) {
  let connection = null;
  try {
    connection = await getConnection();
    await connection.query('USE dev');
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
    await connection.query('USE dev');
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
    await connection.query('USE dev');
    const [rows] = await connection.execute('SELECT * FROM user WHERE username = ?', [username]);

    if (rows.length === 0) {
      return res.status(400).send("Invalid username or password.");
    }

    const user = rows[0];
    const passwordMatch = await bcrypt.compare(password, user.password);
    if (!passwordMatch) {
      return res.status(400).send("Invalid username or password.");
    }

    if (user) {
      req.session.username = user.username;
      req.session.isLoggedIn = true;
      res.redirect(`/profile?user=${username}`);
    } else {
      res.status(401).send("Authentication failed.");
    }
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

router.get('/profile', async function(req, res, next) {
  let connection;
  try {
    const username = req.query.user;
    connection = await getConnection();
    await connection.query('USE dev');
    const [rows] = await connection.execute('SELECT username, email FROM user WHERE username = ?', [username]);

    if (rows.length === 0) {
      return res.status(404).send("User not found.");
    }

    const user = rows[0];
    res.render('profile', { username: user.username, email: user.email, isLoggedIn: req.session.isLoggedIn, user: req.session.username });
    console.log(req.session.isLoggedIn);
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  } finally {/* GET home page. */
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
    await connection.query('USE dev');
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
    await connection.query('USE dev');
    const [rows] = await connection.execute('SELECT username, email FROM user WHERE username = ?', [username]);

    if (rows.length === 0) {
      return res.status(404).send("User not found.");
    }

    const user = rows[0];
    res.render('profile', { username: user.username, email: user.email, isLoggedIn: req.session.isLoggedIn, user: req.session.username });
    console.log(req.session.isLoggedIn);
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  } finally {
    if (connection) {
      await connection.end();
    }
  }
});

router.get('/uploadbook', function(req, res, next) {
  res.render('uploadbook', { title: 'Upload Book', name: "Upload Book", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});
    if (connection) {
      await connection.end();
    }
  }
});

router.get('/uploadbook', function(req, res, next) {
  res.render('uploadbook', { title: 'Upload Book', name:"Upload Book", isLoggedIn: req.session.isLoggedIn, user: req.session.username });
});

router.get(`/books/:id`, function(req, res, next) {
  var bookId = req.params.id;
  res.render('viewbook', {curBook : books.find(book => book.id == bookId), isLoggedIn: req.session.isLoggedIn, user: req.session.username, userId: req.session.userId});
});

/* need sessions
router.post('/books/:id/comment', async (req, res) => {
  const bookId = req.params.id;
  const comment = req.body.comment;
  //const username = req.session.username; // Assuming the username is stored in the session

  if (!comment || !username) {
    return res.status(400).send('Comment and username are required');
  }

  let connection = null;
  try {
    connection = await getConnection();
    await connection.query('USE dev');
    const query = 'INSERT INTO comments (book_id, username, comment) VALUES (?, ?, ?)';
    await connection.query(query, [bookId, username, comment]);
    res.redirect(`/books/${bookId}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Internal Server Error');
  } finally {
    if (connection) {
      await connection.end();
    }
  }
});
*/

router.get('/:tags', async function(req, res, next) {
  var tag = req.params.tags;
  var formattedTag = `%${tag}%`;
  //res.render('tags', { title: tag, name: tag, books: filteredBooks });
  //using the database
  let connection = null;
  try {
    connection = await getConnection();
    await connection.query('USE dev');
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

router.post('/books/:id/favorite', async function(req, res, next) {
  if (!req.session.userId) {
    return res.status(401).send('Unauthorized');
  }

  let connection = null;
  try {
    connection = await pool.getConnection();
    const [user] = await connection.query('SELECT favBooks FROM users WHERE id = ?', [req.session.userId]);

    if (!user.length) {
      return res.status(404).send('User not found');
    }

    const bookId = req.params.id;
    let favoritedBooks = user[0].favBooks ? user[0].favBooks.split(',') : [];

    if (!favoritedBooks.includes(bookId)) {
      favoritedBooks.push(bookId);
      await connection.query('UPDATE users SET favBooks = ? WHERE id = ?', [favoritedBooks.join(','), req.session.userId]);
    }

    res.status(200).send('Book added to favorites');
  } catch (error) {
    console.log(error);
    res.status(500).send("Internal Server Error");
  } finally {
    if (connection) {
      await connection.release();
    }
  }
});


router.get('/books/authors/:author', async function(req, res, next) {
  var author = req.params.author;
  var formattedAuthor = `%${author}%`;

  let connection = null;
  try {
    connection = await getConnection();
    await connection.query('USE dev');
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

module.exports = router;