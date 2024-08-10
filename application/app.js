const createError = require("http-errors");
const express = require("express");
const favicon = require('serve-favicon');
const path = require("path");
const cookieParser = require("cookie-parser");
const logger = require("morgan");
const Handlebars = require("express-Handlebars");
const indexRouter = require("./routes/index");
const usersRouter = require("./routes/users");
const { title } = require("process");
const session = require("express-session");
const MySQLStore = require('express-mysql-session')(session);
const flash = require('express-flash');
const fs = require("fs");
require("./bin/dbloader");

// Helper function to split tags into an array and trim off [] and ""
const splitTags = function(tags) {
  if (typeof tags !== "string") {
    return [];
  }
  return tags.split(",").map(tag => tag.trim().replace(/[\[\]"]/g, ''));
}

const breakParagraphs = function(text) {
  if (typeof text !== "string") {
    return [];
  }
  const paragraphs = text.split("\n");
  return paragraphs;
}

const ifEquals = function(arg1, arg2) {
  return (arg1 == arg2) ? true : false;
}

const notEmpty = function(obj) {
  return obj && obj.constructor === Object && Object.keys(obj).length > 0;
}

const formatDate = function(dateTimeString) {
  return new Date(dateTimeString).toLocaleString("en-us",{
    dateStyle: "short",
    timeStyle: "short"
  });
  }

const app = express();

const sessionStore = new MySQLStore({}, require('./conf/database'));

app.engine(
  "hbs",
  Handlebars({
    layoutsDir: path.join(__dirname, "views/layouts"), //where to look for layouts
    partialsDir: path.join(__dirname, "views/partials"), // where to look for partials
    extname: ".hbs", //expected file extension for Handlebars files
    defaultLayout: "layout", //default layout for app, general template for all pages in app
    helpers: { splitTags: splitTags,
      breakParagraphs: breakParagraphs,
      ifEquals: ifEquals,
      notEmpty: notEmpty,
      formatDate: formatDate
    } //adding new helpers to Handlebars
  })
);


app.use(session({
  key: 'csid',
  secret: 'user_key',
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  //true with SSL/TSL certificate
  cookie: { secure: false, maxAge: 1000*60*30 }
}));

app.get('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) {
      return console.log(err);
    }
    res.clearCookie('connect.sid'); // Adjust the cookie name if different
    res.status(200).send('Logged out');
    req.flash('success', 'You have been logged out');
    res.redirect('/logout');
  });
});

app.get("/download/:filename", (req, res) => {
  const filePath = path.join(__dirname, "public", "assets", req.params.filename);

  fs.access(filePath, fs.constants.F_OK, (err) => {
    if (err) {
      return res.status(404).send({
        error: err,
        msg: "File not found"
      });
    }

    res.download(filePath, "downloaded-book.txt", (err) => {
      if (err) {
        return res.status(500).send({
          error: err,
          msg: "Problem downloading the file"
        });
      }
    });
  });
});

app.listen( process.env.LISTEN_PORT, () => console.log("Server listening to port " + process.env.LISTEN_PORT))

// view engine setup
app.set("views", path.join(__dirname, "views"));
app.set("view engine", "hbs");


app.use(logger("dev"));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser("user_key"));
app.use(flash());
app.use(favicon(__dirname + '/public/favicon.ico'));
app.use("/public", express.static(path.join(__dirname, "public")));

app.use("/", indexRouter); // route middleware from ./routes/index.js
app.use("/users", usersRouter); // route middleware from ./routes/users.js


/**
 * Catch all route, if we get to here then the 
 * resource requested could not be found.
 */
app.use((req,res,next) => {
  next(createError(404, `The route ${req.method} : ${req.url} does not exist.`));
});

/**
 * Error Handler, used to render the error html file
 * with relevant error information.
 */
app.use(function (err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = err;
  console.log(err);
  // render the error page
  res.status(err.status || 500);
  res.render("error");
});


module.exports = app;
