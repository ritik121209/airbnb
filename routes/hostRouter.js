const express = require("express");
const path = require("path");
const fs = require("fs");

const hostRouter = express.Router();

// ======================================================
// PATHS
// ======================================================

const usersFolder = path.join(__dirname, "..", "users");
const homesFolder = path.join(__dirname, "..", "homes");

// Create homes folder if it doesn't exist
if (!fs.existsSync(homesFolder)) {
    fs.mkdirSync(homesFolder, { recursive: true });
}

// ======================================================
// GET CURRENT LOGGED-IN USER
// ======================================================

function getCurrentUser(req) {

    if (!req.session || !req.session.user) {
        return null;
    }

    return req.session.user;
}

// ======================================================
// LOGIN CHECK
// ======================================================

function requireLogin(req, res, next) {

    if (!req.session || !req.session.user) {

        return res.redirect("/login");
    }

    next();
}

// ======================================================
// HOST DASHBOARD
// ======================================================

hostRouter.get("/dashboard", requireLogin, (req, res) => {

    const user = getCurrentUser(req);

    if (!user) {
        return res.redirect("/login");
    }

    let homes = [];

    if (fs.existsSync(homesFolder)) {

        const files = fs.readdirSync(homesFolder);

        files.forEach(file => {

            if (!file.endsWith(".json")) {
                return;
            }

            try {

                const filePath = path.join(
                    homesFolder,
                    file
                );

                const home = JSON.parse(
                    fs.readFileSync(
                        filePath,
                        "utf8"
                    )
                );

                // Only show current user's homes
                if (
                    String(home.hostId) ===
                    String(user.id)
                ) {

                    homes.push(home);
                }

            } catch (error) {

                console.log(
                    "Home file error:",
                    error.message
                );
            }
        });
    }

    // ==================================================
    // HOME CARDS
    // ==================================================

    let homeCards = "";

    homes.forEach(home => {

        homeCards += `
            <div class="host-home-card">

                <div class="host-home-image">
                    🏠
                </div>

                <div class="host-home-info">

                    <h2>
                        ${home.homeName || "My Home"}
                    </h2>

                    <p>
                        📍 ${home.location || "Unknown"}
                    </p>

                    <p>
                        💰 ₹${home.price || 0} / night
                    </p>

                    <p>
                        ${home.description || ""}
                    </p>

                    <div class="host-actions">

                        <a
                            href="/host/edit/${home.id}"
                            class="primary-btn"
                        >
                            Edit
                        </a>

                        <form
                            action="/host/delete/${home.id}"
                            method="POST"
                            style="display:inline;"
                            onsubmit="return confirm('Delete this home?')"
                        >

                            <button
                                type="submit"
                                class="secondary-btn"
                            >
                                Delete
                            </button>

                        </form>

                    </div>

                </div>

            </div>
        `;
    });

    // No homes
    if (homeCards === "") {

        homeCards = `
            <div class="message-page">

                <h2>
                    You haven't added any home yet 🏠
                </h2>

                <p>
                    Start by adding your first property.
                </p>

                <a
                    href="/host/add-home"
                    class="primary-btn"
                >
                    + Add Home
                </a>

            </div>
        `;
    }

    // ==================================================
    // DASHBOARD HTML
    // ==================================================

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
        Host Dashboard - Airbnb
    </title>

    <link
        rel="stylesheet"
        href="/style.css"
    >

    <style>

        .dashboard {
            padding: 50px 7%;
        }

        .dashboard-header {
            display: flex;
            justify-content: space-between;
            align-items: center;
            margin-bottom: 40px;
        }

        .dashboard-header h1 {
            font-size: 40px;
            margin-bottom: 10px;
        }

        .stats-grid {
            display: grid;
            grid-template-columns:
                repeat(3, 1fr);

            gap: 20px;

            margin-bottom: 50px;
        }

        .stat-card {
            background: white;
            padding: 30px;
            border-radius: 20px;
            box-shadow:
                0 10px 30px
                rgba(0,0,0,0.08);
        }

        .stat-card h2 {
            font-size: 35px;
            color: #ff385c;
        }

        .host-homes-grid {
            display: grid;
            grid-template-columns:
                repeat(auto-fit, minmax(300px, 1fr));

            gap: 25px;
        }

        .host-home-card {
            background: white;
            border-radius: 20px;
            overflow: hidden;
            box-shadow:
                0 10px 30px
                rgba(0,0,0,0.08);
        }

        .host-home-image {
            height: 180px;
            background:
                linear-gradient(
                    135deg,
                    #ffdce5,
                    #ddd6ff
                );

            display: flex;
            justify-content: center;
            align-items: center;

            font-size: 70px;
        }

        .host-home-info {
            padding: 25px;
        }

        .host-home-info h2 {
            margin-bottom: 12px;
        }

        .host-home-info p {
            margin: 10px 0;
            color: #555;
        }

        .host-actions {
            display: flex;
            gap: 10px;
            margin-top: 20px;
            align-items: center;
        }

        .host-actions form {
            margin: 0;
        }

        @media (max-width: 700px) {

            .dashboard-header {
                flex-direction: column;
                align-items: flex-start;
                gap: 20px;
            }

            .stats-grid {
                grid-template-columns: 1fr;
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

        <a href="/host/dashboard">
            Dashboard
        </a>

        <a href="/host/add-home">
            Add Home
        </a>

        <a href="/logout">
            Logout
        </a>

    </nav>

</header>

<main class="dashboard">

    <div class="dashboard-header">

        <div>

            <h1>
                Host Dashboard 👋
            </h1>

            <p>
                Welcome back,
                <strong>
                    ${user.name}
                </strong>
            </p>

        </div>

        <a
            href="/host/add-home"
            class="primary-btn"
        >
            + Add Home
        </a>

    </div>

    <!-- STATS -->

    <div class="stats-grid">

        <div class="stat-card">

            <h2>
                ${homes.length}
            </h2>

            <p>
                My Homes
            </p>

        </div>

        <div class="stat-card">

            <h2>
                0
            </h2>

            <p>
                Bookings
            </p>

        </div>

        <div class="stat-card">

            <h2>
                ₹0
            </h2>

            <p>
                Earnings
            </p>

        </div>

    </div>

    <!-- HOMES -->

    <section>

        <h2 style="margin-bottom:25px;">
            Your Homes 🏠
        </h2>

        <div class="host-homes-grid">

            ${homeCards}

        </div>

    </section>

</main>

</body>

</html>

    `);
});

// ======================================================
// ADD HOME PAGE
// ======================================================

hostRouter.get(
    "/add-home",
    requireLogin,
    (req, res) => {

        res.sendFile(
            path.join(
                __dirname,
                "..",
                "views",
                "homeAdd.html"
            )
        );

    }
);

// ======================================================
// ADD HOME
// ======================================================

hostRouter.post(
    "/add-home",
    requireLogin,
    (req, res) => {

        const user = getCurrentUser(req);

        if (!user) {
            return res.redirect("/login");
        }

        const {
            homeName,
            location,
            price,
            description
        } = req.body;

        // Validate
        if (
            !homeName ||
            !location ||
            !price ||
            !description
        ) {

            return res.send(`
                <h2>
                    Please fill all fields.
                </h2>

                <a href="/host/add-home">
                    Go Back
                </a>
            `);
        }

        const homeId = Date.now();

        const home = {

            id: homeId,

            hostId: user.id,

            hostName: user.name,

            homeName: homeName,

            location: location,

            price: price,

            description: description,

            createdAt:
                new Date().toISOString()
        };

        // Create homes folder
        if (!fs.existsSync(homesFolder)) {

            fs.mkdirSync(
                homesFolder,
                {
                    recursive: true
                }
            );
        }

        const filePath = path.join(
            homesFolder,
            `home_${homeId}.json`
        );

        fs.writeFileSync(
            filePath,
            JSON.stringify(
                home,
                null,
                2
            )
        );

        console.log(
            "NEW HOME ADDED:",
            home
        );

        res.redirect(
            "/host/dashboard"
        );
    }
);

// ======================================================
// EDIT HOME PAGE
// ======================================================

hostRouter.get(
    "/edit/:homeId",
    requireLogin,
    (req, res) => {

        const user = getCurrentUser(req);

        const homeId = req.params.homeId;

        let selectedHome = null;
        let homeFile = null;

        if (fs.existsSync(homesFolder)) {

            const files =
                fs.readdirSync(homesFolder);

            for (const file of files) {

                if (!file.endsWith(".json")) {
                    continue;
                }

                try {

                    const filePath =
                        path.join(
                            homesFolder,
                            file
                        );

                    const home =
                        JSON.parse(
                            fs.readFileSync(
                                filePath,
                                "utf8"
                            )
                        );

                    if (
                        String(home.id) ===
                        String(homeId)
                        &&
                        String(home.hostId) ===
                        String(user.id)
                    ) {

                        selectedHome = home;
                        homeFile = filePath;

                        break;
                    }

                } catch (error) {

                    console.log(
                        error.message
                    );
                }
            }
        }

        if (!selectedHome) {

            return res.status(404).send(`
                <h1>
                    Home Not Found
                </h1>

                <a href="/host/dashboard">
                    Back to Dashboard
                </a>
            `);
        }

        res.send(`

<!DOCTYPE html>

<html>

<head>

    <title>
        Edit Home
    </title>

    <meta
        name="viewport"
        content="width=device-width, initial-scale=1"
    >

    <link
        rel="stylesheet"
        href="/style.css"
    >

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

        <a href="/host/dashboard">
            Dashboard
        </a>

        <a href="/logout">
            Logout
        </a>

    </nav>

</header>

<div class="auth-section">

    <div class="auth-card">

        <h1>
            Edit Your Home 🏠
        </h1>

        <form
            action="/host/edit/${selectedHome.id}"
            method="POST"
        >

            <label>
                Home Name
            </label>

            <input
                type="text"
                name="homeName"
                value="${selectedHome.homeName || ""}"
                required
            >

            <label>
                Location
            </label>

            <input
                type="text"
                name="location"
                value="${selectedHome.location || ""}"
                required
            >

            <label>
                Price per Night
            </label>

            <input
                type="number"
                name="price"
                value="${selectedHome.price || ""}"
                required
            >

            <label>
                Description
            </label>

            <textarea
                name="description"
                rows="5"
                required
            >${selectedHome.description || ""}</textarea>

            <button
                type="submit"
                class="primary-btn full-btn"
            >
                Save Changes
            </button>

        </form>

        <p class="bottom-text">

            <a href="/host/dashboard">
                ← Back to Dashboard
            </a>

        </p>

    </div>

</div>

</body>

</html>

        `);
    }
);

// ======================================================
// UPDATE HOME
// ======================================================

hostRouter.post(
    "/edit/:homeId",
    requireLogin,
    (req, res) => {

        const user = getCurrentUser(req);

        const homeId = req.params.homeId;

        const {
            homeName,
            location,
            price,
            description
        } = req.body;

        if (!fs.existsSync(homesFolder)) {
            return res.redirect("/host/dashboard");
        }

        const files =
            fs.readdirSync(homesFolder);

        for (const file of files) {

            if (!file.endsWith(".json")) {
                continue;
            }

            try {

                const filePath =
                    path.join(
                        homesFolder,
                        file
                    );

                const home =
                    JSON.parse(
                        fs.readFileSync(
                            filePath,
                            "utf8"
                        )
                    );

                if (
                    String(home.id) ===
                    String(homeId)
                    &&
                    String(home.hostId) ===
                    String(user.id)
                ) {

                    home.homeName =
                        homeName;

                    home.location =
                        location;

                    home.price =
                        price;

                    home.description =
                        description;

                    home.updatedAt =
                        new Date().toISOString();

                    fs.writeFileSync(
                        filePath,
                        JSON.stringify(
                            home,
                            null,
                            2
                        )
                    );

                    console.log(
                        "HOME UPDATED:",
                        home
                    );

                    return res.redirect(
                        "/host/dashboard"
                    );
                }

            } catch (error) {

                console.log(
                    error.message
                );
            }
        }

        res.status(404).send(
            "Home not found"
        );
    }
);

// ======================================================
// DELETE HOME
// ======================================================

hostRouter.post(
    "/delete/:homeId",
    requireLogin,
    (req, res) => {

        const user = getCurrentUser(req);

        const homeId =
            req.params.homeId;

        if (!fs.existsSync(homesFolder)) {
            return res.redirect(
                "/host/dashboard"
            );
        }

        const files =
            fs.readdirSync(homesFolder);

        for (const file of files) {

            if (!file.endsWith(".json")) {
                continue;
            }

            try {

                const filePath =
                    path.join(
                        homesFolder,
                        file
                    );

                const home =
                    JSON.parse(
                        fs.readFileSync(
                            filePath,
                            "utf8"
                        )
                    );

                if (
                    String(home.id) ===
                    String(homeId)
                    &&
                    String(home.hostId) ===
                    String(user.id)
                ) {

                    fs.unlinkSync(
                        filePath
                    );

                    console.log(
                        "HOME DELETED:",
                        homeId
                    );

                    return res.redirect(
                        "/host/dashboard"
                    );
                }

            } catch (error) {

                console.log(
                    error.message
                );
            }
        }

        res.redirect(
            "/host/dashboard"
        );
    }
);

// ======================================================
// EXPORT
// ======================================================

module.exports = hostRouter;