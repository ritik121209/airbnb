const express = require("express");
const path = require("path");
const fs = require("fs");

const router = express.Router();

// ======================================================
// PATHS
// ======================================================

const usersDir = path.join(__dirname, "..", "users");
const homesDir = path.join(__dirname, "..", "homes");
const bookingsDir = path.join(__dirname, "..", "bookings");
const viewsDir = path.join(__dirname, "..", "views");

// Create folders
if (!fs.existsSync(usersDir)) {
    fs.mkdirSync(usersDir, { recursive: true });
}

if (!fs.existsSync(homesDir)) {
    fs.mkdirSync(homesDir, { recursive: true });
}

if (!fs.existsSync(bookingsDir)) {
    fs.mkdirSync(bookingsDir, { recursive: true });
}

// ======================================================
// CURRENT USER
// ======================================================

function getCurrentUser(req) {

    // Support both session formats
    let userId = req.session.userId;

    if (!userId && req.session.user) {
        userId = req.session.user.id;
    }

    if (!userId) {
        return null;
    }

    const files = fs.readdirSync(usersDir);

    for (const file of files) {

        if (!file.endsWith(".json")) {
            continue;
        }

        try {

            const filePath = path.join(usersDir, file);

            const user = JSON.parse(
                fs.readFileSync(filePath, "utf8")
            );

            if (String(user.id) === String(userId)) {
                return user;
            }

        } catch (error) {
            console.log("User file error:", error.message);
        }
    }

    return null;
}

// ======================================================
// REQUIRE LOGIN
// ======================================================

function requireLogin(req, res, next) {

    const loggedIn =
        req.session.userId ||
        req.session.user;

    if (!loggedIn) {
        return res.redirect("/login");
    }

    next();
}

// ======================================================
// HOME PAGE
// ======================================================

router.get("/", (req, res) => {

    const homeFiles = fs.readdirSync(homesDir);

    let homes = [];

    for (const file of homeFiles) {

        if (!file.endsWith(".json")) {
            continue;
        }

        try {

            const home = JSON.parse(
                fs.readFileSync(
                    path.join(homesDir, file),
                    "utf8"
                )
            );

            homes.push(home);

        } catch (error) {

            console.log(
                "Home read error:",
                error.message
            );

        }
    }

    let homeCards = "";

    homes.forEach(home => {

        homeCards += `

            <div class="home-card">

                <div class="home-image">
                    🏠
                </div>

                <div class="home-info">

                    <h2>
                        ${home.homeName || "Beautiful Home"}
                    </h2>

                    <p>
                        📍 ${home.location || "Unknown"}
                    </p>

                    <p>
                        ${home.description || ""}
                    </p>

                    <h3>
                        ₹${home.price || 0}
                        <span>/ night</span>
                    </h3>

                    <a
                        href="/home/${home.id}"
                        class="primary-btn"
                    >
                        View & Book
                    </a>

                </div>

            </div>

        `;

    });

    if (homeCards === "") {

        homeCards = `

            <div class="empty-dashboard">

                <h2>
                    No homes available yet 🏠
                </h2>

                <p>
                    Become a host and add your first home.
                </p>

                <a
                    href="/host/add-home"
                    class="primary-btn"
                >
                    Become a Host
                </a>

            </div>

        `;

    }

    // ==================================================
    // USER NAVBAR
    // ==================================================

    const user = getCurrentUser(req);

    let userNav = "";

    if (user) {

        userNav = `

            <span class="user-name">
                Hi, ${user.name} 👋
            </span>

            <a href="/bookings">
                My Bookings
            </a>

            <a href="/host/dashboard">
                Host Dashboard
            </a>

            <a href="/logout">
                Logout
            </a>

        `;

    } else {

        userNav = `

            <a href="/login">
                Login
            </a>

            <a href="/register">
                Register
            </a>

        `;

    }

    res.send(`

<!DOCTYPE html>

<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <title>
        Airbnb Clone
    </title>

    <link
        rel="stylesheet"
        href="/style.css"
    >

    <style>

        .homes-section {
            padding: 60px 7%;
        }

        .homes-section h2 {
            font-size: 36px;
            margin-bottom: 30px;
        }

        .homes-grid {
            display: grid;
            grid-template-columns:
                repeat(auto-fit, minmax(280px, 1fr));
            gap: 30px;
        }

        .home-card {
            background: white;
            border-radius: 22px;
            overflow: hidden;
            box-shadow:
                0 10px 35px rgba(0,0,0,0.08);
            transition: 0.25s;
        }

        .home-card:hover {
            transform: translateY(-5px);
            box-shadow:
                0 18px 45px rgba(0,0,0,0.13);
        }

        .home-image {
            height: 190px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 70px;
            background:
                linear-gradient(
                    135deg,
                    #ffdce5,
                    #ddd6ff
                );
        }

        .home-info {
            padding: 25px;
        }

        .home-info h2 {
            font-size: 24px;
            margin-bottom: 10px;
        }

        .home-info p {
            color: #666;
            margin: 9px 0;
        }

        .home-info h3 {
            margin: 18px 0;
        }

        .home-info h3 span {
            font-size: 14px;
            color: #777;
            font-weight: normal;
        }

        .empty-dashboard {
            text-align: center;
            background: white;
            padding: 50px;
            border-radius: 20px;
        }

    </style>

</head>

<body>

<header class="navbar">

    <div class="logo">
        airbnb
    </div>

    <nav class="nav-links">

        <a href="/">
            Home
        </a>

        ${userNav}

    </nav>

</header>

<section class="hero">

    <div class="hero-left">

        <h1>
            Find a place
            <span>you'll love</span>
        </h1>

    </div>

    <div class="hero-middle">

        <p>
            Discover beautiful homes and
            unique stays around the world.
        </p>

    </div>

    <div class="hero-buttons">

        <a
            href="/login"
            class="primary-btn"
        >
            Get Started
        </a>

        <a
            href="/host/add-home"
            class="secondary-btn"
        >
            Become a Host
        </a>

    </div>

</section>

<section class="homes-section">

    <h2>
        Explore Homes 🏠
    </h2>

    <div class="homes-grid">

        ${homeCards}

    </div>

</section>

</body>

</html>

    `);

});

// ======================================================
// REGISTER PAGE
// ======================================================

router.get("/register", (req, res) => {

    res.sendFile(
        path.join(viewsDir, "register.html")
    );

});

// ======================================================
// REGISTER
// ======================================================

router.post("/register", (req, res) => {

    const {
        name,
        email,
        password,
        age
    } = req.body;

    if (!name || !email || !password || !age) {

        return res.send(`
            <h2>Please fill all fields</h2>
            <a href="/register">Go Back</a>
        `);

    }

    const files = fs.readdirSync(usersDir);

    for (const file of files) {

        if (!file.endsWith(".json")) {
            continue;
        }

        try {

            const user = JSON.parse(
                fs.readFileSync(
                    path.join(usersDir, file),
                    "utf8"
                )
            );

            if (
                user.email.toLowerCase() ===
                email.toLowerCase()
            ) {

                return res.send(`
                    <h2>Email already registered!</h2>
                    <a href="/login">
                        Go to Login
                    </a>
                `);

            }

        } catch (error) {
            console.log(error.message);
        }

    }

    const user = {

        id: Date.now(),

        name,

        email,

        password,

        age,

        registeredAt:
            new Date().toISOString()

    };

    const fileName =
        `user_${user.id}.json`;

    fs.writeFileSync(

        path.join(
            usersDir,
            fileName
        ),

        JSON.stringify(
            user,
            null,
            2
        )

    );

    // Save BOTH formats
    req.session.userId = user.id;

    req.session.user = {

        id: user.id,
        name: user.name,
        email: user.email

    };

    console.log(
        "New user registered:",
        user
    );

    res.redirect("/welcome");

});

// ======================================================
// WELCOME
// ======================================================

router.get("/welcome", (req, res) => {

    res.sendFile(
        path.join(viewsDir, "welcome.html")
    );

});

// ======================================================
// LOGIN PAGE
// ======================================================

router.get("/login", (req, res) => {

    res.sendFile(
        path.join(viewsDir, "login.html")
    );

});

// ======================================================
// LOGIN
// ======================================================

router.post("/login", (req, res) => {

    const {
        email,
        password
    } = req.body;

    const files =
        fs.readdirSync(usersDir);

    let foundUser = null;

    for (const file of files) {

        if (!file.endsWith(".json")) {
            continue;
        }

        try {

            const user = JSON.parse(

                fs.readFileSync(
                    path.join(
                        usersDir,
                        file
                    ),
                    "utf8"
                )

            );

            if (

                user.email.toLowerCase() ===
                email.toLowerCase()

                &&

                user.password === password

            ) {

                foundUser = user;
                break;

            }

        } catch (error) {

            console.log(
                "User read error:",
                error.message
            );

        }

    }

    if (!foundUser) {

        return res.send(`

            <!DOCTYPE html>

            <html>

            <head>

                <title>
                    Login Error
                </title>

                <link
                    rel="stylesheet"
                    href="/style.css"
                >

            </head>

            <body>

                <div class="message-page">

                    <h1>
                        Login Failed ❌
                    </h1>

                    <p>
                        Email or password is incorrect.
                    </p>

                    <a
                        class="primary-btn"
                        href="/login"
                    >
                        Try Again
                    </a>

                </div>

            </body>

            </html>

        `);

    }

    // IMPORTANT
    // HostRouter needs userId

    req.session.userId =
        foundUser.id;

    req.session.user = {

        id: foundUser.id,

        name: foundUser.name,

        email: foundUser.email

    };

    console.log(
        "User logged in:",
        req.session.user
    );

    res.redirect("/");

});

// ======================================================
// API CURRENT USER
// ======================================================

router.get("/api/user", (req, res) => {

    const user =
        getCurrentUser(req);

    if (!user) {

        return res.json({
            loggedIn: false
        });

    }

    res.json({

        loggedIn: true,

        id: user.id,

        name: user.name,

        email: user.email

    });

});

// ======================================================
// HOME DETAILS + BOOKING PAGE
// ======================================================

router.get(
    "/home/:homeId",
    (req, res) => {

        const homeId =
            req.params.homeId;

        let selectedHome = null;

        const files =
            fs.readdirSync(homesDir);

        for (const file of files) {

            if (!file.endsWith(".json")) {
                continue;
            }

            try {

                const home = JSON.parse(

                    fs.readFileSync(
                        path.join(
                            homesDir,
                            file
                        ),
                        "utf8"
                    )

                );

                if (
                    String(home.id) ===
                    String(homeId)
                ) {

                    selectedHome = home;
                    break;

                }

            } catch (error) {

                console.log(
                    "Home error:",
                    error.message
                );

            }

        }

        if (!selectedHome) {

            return res.status(404).send(`
                <h1>Home Not Found</h1>
                <a href="/">Back to Home</a>
            `);

        }

        const user =
            getCurrentUser(req);

        let bookingArea = "";

        if (user) {

            bookingArea = `

                <form
                    action="/book/${selectedHome.id}"
                    method="POST"
                    class="booking-form"
                >

                    <label>
                        Check-in Date
                    </label>

                    <input
                        type="date"
                        name="checkIn"
                        id="checkIn"
                        required
                    >

                    <label>
                        Check-out Date
                    </label>

                    <input
                        type="date"
                        name="checkOut"
                        id="checkOut"
                        required
                    >

                    <div
                        id="bookingSummary"
                        class="booking-summary"
                    >
                        Select dates to see total.
                    </div>

                    <button
                        type="submit"
                        class="primary-btn full-btn"
                    >
                        Book Now
                    </button>

                </form>

                <script>

                    const price =
                        ${Number(selectedHome.price) || 0};

                    const checkIn =
                        document.getElementById("checkIn");

                    const checkOut =
                        document.getElementById("checkOut");

                    const summary =
                        document.getElementById(
                            "bookingSummary"
                        );

                    // Today
                    const today =
                        new Date()
                        .toISOString()
                        .split("T")[0];

                    checkIn.min = today;
                    checkOut.min = today;

                    function calculateBooking() {

                        if (
                            !checkIn.value ||
                            !checkOut.value
                        ) {

                            summary.textContent =
                                "Select dates to see total.";

                            return;

                        }

                        const start =
                            new Date(
                                checkIn.value
                            );

                        const end =
                            new Date(
                                checkOut.value
                            );

                        const difference =
                            end - start;

                        const nights =
                            difference /
                            (1000 * 60 * 60 * 24);

                        if (nights <= 0) {

                            summary.textContent =
                                "Check-out must be after check-in.";

                            return;

                        }

                        const total =
                            nights * price;

                        summary.innerHTML =

                            "<strong>" +
                            nights +
                            " night(s)</strong>" +
                            "<br>" +
                            "₹" +
                            total +
                            " total";

                    }

                    checkIn.addEventListener(
                        "change",
                        function() {

                            checkOut.min =
                                checkIn.value;

                            calculateBooking();

                        }
                    );

                    checkOut.addEventListener(
                        "change",
                        calculateBooking
                    );

                </script>

            `;

        } else {

            bookingArea = `

                <div class="login-book-box">

                    <p>
                        Login to book this home.
                    </p>

                    <a
                        href="/login"
                        class="primary-btn"
                    >
                        Login to Book
                    </a>

                </div>

            `;

        }

        res.send(`

<!DOCTYPE html>

<html lang="en">

<head>

    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <title>
        ${selectedHome.homeName}
    </title>

    <link
        rel="stylesheet"
        href="/style.css"
    >

    <style>

        .details-page {
            max-width: 1100px;
            margin: 50px auto;
            padding: 20px;
        }

        .details-grid {
            display: grid;
            grid-template-columns:
                1.3fr 0.8fr;
            gap: 40px;
        }

        .details-image {
            min-height: 450px;
            border-radius: 25px;
            background:
                linear-gradient(
                    135deg,
                    #ffdce5,
                    #ddd6ff
                );
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 120px;
        }

        .details-info {
            background: white;
            padding: 35px;
            border-radius: 25px;
            box-shadow:
                0 15px 50px
                rgba(0,0,0,0.1);
        }

        .details-info h1 {
            font-size: 38px;
            margin-bottom: 12px;
        }

        .details-info p {
            color: #666;
            line-height: 1.6;
            margin: 12px 0;
        }

        .price {
            font-size: 28px;
            font-weight: 800;
            margin: 25px 0;
        }

        .price span {
            font-size: 15px;
            color: #777;
            font-weight: normal;
        }

        .booking-form label {
            display: block;
            font-weight: 700;
            margin-top: 18px;
            margin-bottom: 7px;
        }

        .booking-form input {
            width: 100%;
            padding: 14px;
            border: 1px solid #ddd;
            border-radius: 12px;
            font-size: 16px;
        }

        .booking-summary {
            margin-top: 20px;
            padding: 15px;
            background: #fff5f7;
            border-radius: 12px;
            line-height: 1.7;
        }

        .login-book-box {
            margin-top: 25px;
            padding: 20px;
            background: #fff5f7;
            border-radius: 15px;
        }

        @media(max-width:800px) {

            .details-grid {
                grid-template-columns: 1fr;
            }

            .details-image {
                min-height: 300px;
            }

        }

    </style>

</head>

<body>

<header class="navbar">

    <div class="logo">
        airbnb
    </div>

    <nav class="nav-links">

        <a href="/">
            Home
        </a>

        ${
            user
            ? `
                <span class="user-name">
                    Hi, ${user.name} 👋
                </span>

                <a href="/bookings">
                    My Bookings
                </a>

                <a href="/host/dashboard">
                    Host Dashboard
                </a>

                <a href="/logout">
                    Logout
                </a>
            `
            : `
                <a href="/login">
                    Login
                </a>

                <a href="/register">
                    Register
                </a>
            `
        }

    </nav>

</header>

<main class="details-page">

    <div class="details-grid">

        <div class="details-image">
            🏠
        </div>

        <div class="details-info">

            <h1>
                ${selectedHome.homeName}
            </h1>

            <p>
                📍 ${selectedHome.location}
            </p>

            <p>
                ${selectedHome.description}
            </p>

            <div class="price">

                ₹${selectedHome.price}

                <span>
                    / night
                </span>

            </div>

            ${bookingArea}

        </div>

    </div>

</main>

</body>

</html>

        `);

    }
);

// ======================================================
// CREATE BOOKING
// ======================================================

router.post(
    "/book/:homeId",
    requireLogin,
    (req, res) => {

        const user =
            getCurrentUser(req);

        if (!user) {
            return res.redirect("/login");
        }

        const {
            checkIn,
            checkOut
        } = req.body;

        if (!checkIn || !checkOut) {

            return res.send(`
                <h2>
                    Please select check-in
                    and check-out dates.
                </h2>

                <a href="/">
                    Back to Home
                </a>
            `);

        }

        const start =
            new Date(checkIn);

        const end =
            new Date(checkOut);

        const milliseconds =
            end - start;

        const nights =
            milliseconds /
            (1000 * 60 * 60 * 24);

        if (
            isNaN(nights) ||
            nights <= 0
        ) {

            return res.send(`
                <h2>
                    Invalid booking dates.
                </h2>

                <a href="/home/${req.params.homeId}">
                    Go Back
                </a>
            `);

        }

        // Find home

        let selectedHome = null;

        const homeFiles =
            fs.readdirSync(homesDir);

        for (const file of homeFiles) {

            if (!file.endsWith(".json")) {
                continue;
            }

            try {

                const home =
                    JSON.parse(
                        fs.readFileSync(
                            path.join(
                                homesDir,
                                file
                            ),
                            "utf8"
                        )
                    );

                if (
                    String(home.id) ===
                    String(req.params.homeId)
                ) {

                    selectedHome = home;
                    break;

                }

            } catch (error) {

                console.log(error.message);

            }

        }

        if (!selectedHome) {

            return res.status(404).send(`
                <h2>
                    Home not found.
                </h2>
            `);

        }

        // ==========================================
        // CHECK DATE CONFLICT
        // ==========================================

        const bookingFiles =
            fs.readdirSync(bookingsDir);

        for (const file of bookingFiles) {

            if (!file.endsWith(".json")) {
                continue;
            }

            try {

                const booking =
                    JSON.parse(
                        fs.readFileSync(
                            path.join(
                                bookingsDir,
                                file
                            ),
                            "utf8"
                        )
                    );

                if (
                    String(booking.homeId) ===
                    String(selectedHome.id)
                ) {

                    const oldStart =
                        new Date(
                            booking.checkIn
                        );

                    const oldEnd =
                        new Date(
                            booking.checkOut
                        );

                    // Date overlap
                    if (
                        start < oldEnd &&
                        end > oldStart
                    ) {

                        return res.send(`

                            <h2>
                                These dates are already booked ❌
                            </h2>

                            <p>
                                Please select different dates.
                            </p>

                            <a
                                href="/home/${selectedHome.id}"
                            >
                                Choose Different Dates
                            </a>

                        `);

                    }

                }

            } catch (error) {

                console.log(
                    "Booking read error:",
                    error.message
                );

            }

        }

        const totalPrice =
            nights *
            Number(selectedHome.price);

        const booking = {

            id: Date.now(),

            homeId:
                selectedHome.id,

            homeName:
                selectedHome.homeName,

            hostId:
                selectedHome.hostId,

            userId:
                user.id,

            userName:
                user.name,

            userEmail:
                user.email,

            checkIn,

            checkOut,

            nights,

            pricePerNight:
                Number(selectedHome.price),

            totalPrice,

            status:
                "Confirmed",

            bookedAt:
                new Date().toISOString()

        };

        const bookingFile =
            path.join(
                bookingsDir,
                `booking_${booking.id}.json`
            );

        fs.writeFileSync(

            bookingFile,

            JSON.stringify(
                booking,
                null,
                2
            )

        );

        console.log(
            "New booking:",
            booking
        );

        res.redirect(
            "/bookings"
        );

    }
);

// ======================================================
// MY BOOKINGS
// ======================================================

router.get(
    "/bookings",
    requireLogin,
    (req, res) => {

        const user =
            getCurrentUser(req);

        if (!user) {
            return res.redirect("/login");
        }

        const files =
            fs.readdirSync(bookingsDir);

        let bookings = [];

        for (const file of files) {

            if (!file.endsWith(".json")) {
                continue;
            }

            try {

                const booking =
                    JSON.parse(
                        fs.readFileSync(
                            path.join(
                                bookingsDir,
                                file
                            ),
                            "utf8"
                        )
                    );

                if (
                    String(booking.userId) ===
                    String(user.id)
                ) {

                    bookings.push(booking);

                }

            } catch (error) {

                console.log(
                    "Booking error:",
                    error.message
                );

            }

        }

        bookings.sort(
            (a, b) =>
                new Date(b.bookedAt) -
                new Date(a.bookedAt)
        );

        let bookingCards = "";

        bookings.forEach(booking => {

            bookingCards += `

                <div class="booking-card">

                    <div class="booking-home">
                        🏠
                    </div>

                    <div class="booking-info">

                        <h2>
                            ${booking.homeName}
                        </h2>

                        <p>
                            📅
                            ${booking.checkIn}
                            →
                            ${booking.checkOut}
                        </p>

                        <p>
                            🌙
                            ${booking.nights}
                            night(s)
                        </p>

                        <p>
                            💰
                            ₹${booking.totalPrice}
                        </p>

                        <span class="booking-status">
                            ${booking.status}
                        </span>

                    </div>

                </div>

            `;

        });

        if (bookingCards === "") {

            bookingCards = `

                <div class="empty-dashboard">

                    <h2>
                        No bookings yet 🏠
                    </h2>

                    <p>
                        Find a beautiful home and
                        make your first booking.
                    </p>

                    <a
                        href="/"
                        class="primary-btn"
                    >
                        Explore Homes
                    </a>

                </div>

            `;

        }

        res.send(`

<!DOCTYPE html>

<html>

<head>

    <meta charset="UTF-8">

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1.0"
    >

    <title>
        My Bookings
    </title>

    <link
        rel="stylesheet"
        href="/style.css"
    >

    <style>

        .bookings-page {
            max-width: 1000px;
            margin: 50px auto;
            padding: 20px;
        }

        .bookings-page h1 {
            font-size: 40px;
            margin-bottom: 30px;
        }

        .booking-card {
            display: flex;
            gap: 25px;
            background: white;
            padding: 20px;
            margin-bottom: 20px;
            border-radius: 20px;
            box-shadow:
                0 10px 35px
                rgba(0,0,0,0.08);
        }

        .booking-home {
            min-width: 150px;
            height: 130px;
            border-radius: 15px;
            display: flex;
            align-items: center;
            justify-content: center;
            font-size: 60px;
            background:
                linear-gradient(
                    135deg,
                    #ffdce5,
                    #ddd6ff
                );
        }

        .booking-info h2 {
            margin-bottom: 15px;
        }

        .booking-info p {
            margin: 8px 0;
            color: #555;
        }

        .booking-status {
            display: inline-block;
            margin-top: 10px;
            padding: 7px 14px;
            border-radius: 20px;
            background: #e7f8ed;
            color: #18864b;
            font-weight: 700;
        }

        @media(max-width:600px) {

            .booking-card {
                flex-direction: column;
            }

        }

    </style>

</head>

<body>

<header class="navbar">

    <div class="logo">
        airbnb
    </div>

    <nav class="nav-links">

        <a href="/">
            Home
        </a>

        <a href="/bookings">
            My Bookings
        </a>

        <a href="/host/dashboard">
            Host Dashboard
        </a>

        <span class="user-name">
            Hi, ${user.name} 👋
        </span>

        <a href="/logout">
            Logout
        </a>

    </nav>

</header>

<main class="bookings-page">

    <h1>
        My Bookings 📅
    </h1>

    ${bookingCards}

</main>

</body>

</html>

        `);

    }
);

// ======================================================
// LOGOUT
// ======================================================

router.get(
    "/logout",
    (req, res) => {

        req.session.destroy(error => {

            if (error) {

                console.log(
                    "Logout error:",
                    error.message
                );

                return res.send(
                    "Logout failed"
                );

            }

            res.redirect("/");

        });

    }
);

// ======================================================
// PROFILE
// ======================================================

router.get(
    "/profile",
    requireLogin,
    (req, res) => {

        const user =
            getCurrentUser(req);

        if (!user) {
            return res.redirect("/login");
        }

        res.send(`

            <h1>
                Profile
            </h1>

            <h2>
                Welcome ${user.name}
            </h2>

            <p>
                Email:
                ${user.email}
            </p>

            <a href="/">
                Home
            </a>

        `);

    }
);

// ======================================================
// EXPORT
// ======================================================

module.exports = router;