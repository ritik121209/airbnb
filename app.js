const express = require("express");
const path = require("path");
const session = require("express-session");

const app = express();

const port = 3000;

app.use(express.urlencoded({
    extended: true
}));

app.use(express.json());

app.use(
    express.static(
        path.join(__dirname, "public")
    )
);

app.use(
    session({
        secret: "airbnb-secret-key",
        resave: false,
        saveUninitialized: false,

        cookie: {
            maxAge: 1000 * 60 * 60 * 24
        }
    })
);

const userRouter =
    require("./routes/userRouter");

const hostRouter =
    require("./routes/hostRouter");

app.use("/", userRouter);

app.use("/host", hostRouter);

app.use((req, res) => {

    res.status(404).sendFile(
        path.join(
            __dirname,
            "views",
            "404.html"
        )
    );

});

app.listen(
    port,
    () => {

        console.log(
            `Server running on http://localhost:${port}`
        );

    }
);