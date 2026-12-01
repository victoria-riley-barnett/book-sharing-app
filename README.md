# A book-sharing web app

CSC 317 course project. Readers register, log in, upload a book with its cover and tags,
and browse what others have added.

Express with server-rendered Handlebars views, MySQL for data and sessions, bcrypt for
passwords, multer for uploads.

## Run

```sh
cd application
npm install
npm run builddb     # creates and loads the schema
npm start           # http://localhost:3000
```

Set the database connection in the environment, since `conf/database.js` reads it there:

```sh
DB_HOST=localhost DB_USER=... DB_PASS=... DB_NAME=... DB_PORT=3306 npm start
```

## Layout

| Path | Purpose |
| --- | --- |
| `application/app.js` | Express setup, session store, view engine |
| `application/routes/index.js` | registration, login, books, upload, profile, legal pages |
| `application/views/` | Handlebars templates |
| `application/bin/dbloader` | schema creation and seed data |
| `application/conf/database.js` | pool configuration from environment |
