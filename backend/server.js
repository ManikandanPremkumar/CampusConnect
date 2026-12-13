require("dotenv").config();

const express = require("express");
const cors = require("cors");
const mongoose = require("mongoose");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Student = require("./models/Student");
const Event = require("./models/Event");
const Registration = require("./models/Registration");


const app = express();

app.use(express.json());
app.use(cors());
// JWT Authentication Middleware

function verifyToken(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Access denied. Please login."
        });
    }

    const token = authHeader.split(" ")[1];

    try {

        const decoded = jwt.verify(
            token,
            process.env.JWT_SECRET
        );

        req.studentId = decoded.studentId;

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired token. Please login again."
        });

    }

}


// ===============================
// ADMIN TOKEN VERIFICATION
// ===============================

function verifyAdminToken(req, res, next) {

    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        return res.status(401).json({
            message: "Admin login required."
        });
    }

    const token = authHeader.split(" ")[1];

    try {

        const decoded = jwt.verify(token, process.env.JWT_SECRET);

        if (decoded.role !== "admin") {
            return res.status(403).json({
                message: "Admin access required."
            });
        }

        next();

    } catch (error) {

        return res.status(401).json({
            message: "Invalid or expired admin token."
        });

    }

}

const PORT = process.env.PORT || 5000;


// ===============================
 // ADMIN LOGIN API
 // ===============================

app.post("/api/admin/login", async (req, res) => {

    try {

        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required."
            });
        }

        if (
            email.toLowerCase() !== process.env.ADMIN_EMAIL.toLowerCase() ||
            password !== process.env.ADMIN_PASSWORD
        ) {
            return res.status(401).json({
                message: "Invalid admin credentials."
            });
        }

        const token = jwt.sign(
            { role: "admin" },
            process.env.JWT_SECRET,
            { expiresIn: "1d" }
        );

        res.json({
            message: "Admin login successful!",
            token
        });

    } catch (error) {

        console.error("Admin Login Error:", error);

        res.status(500).json({
            message: "Admin login failed."
        });

    }

});

// Student Registration API
app.post("/api/students/register", async (req, res) => {
    try {
        const { name, registerNumber, email, department, password } = req.body;

        // Check required fields
        if (!name || !registerNumber || !email || !department || !password) {
            return res.status(400).json({
                message: "All fields are required"
            });
        }

        // Check duplicate email or register number
        const existingStudent = await Student.findOne({
            $or: [
                { email: email.toLowerCase() },
                { registerNumber: registerNumber }
            ]
        });

        if (existingStudent) {
            return res.status(409).json({
                message: existingStudent.email === email.toLowerCase()
                    ? "Email already registered"
                    : "Register number already registered"
            });
        }

        // Hash password
        const passwordHash = await bcrypt.hash(password, 10);

        // Create student
        const student = new Student({
            name,
            registerNumber,
            email: email.toLowerCase(),
            department,
            passwordHash
        });

        await student.save();

        res.status(201).json({
            message: "Student registered successfully!"
        });

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Registration failed"
        });
    }
});
// Student Login API
app.post("/api/students/login", async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                message: "Email and password are required"
            });
        }

        const student = await Student.findOne({
            email: email.toLowerCase()
        });

        if (!student) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

        const isPasswordValid = await bcrypt.compare(
            password,
            student.passwordHash
        );

        if (!isPasswordValid) {
            return res.status(401).json({
                message: "Invalid email or password"
            });
        }

const token = jwt.sign(
    { studentId: student._id },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
);

res.json({
    message: "Login successful",
    token: token,
    student: {
        id: student._id,
        name: student.name,
        registerNumber: student.registerNumber,
        department: student.department,
        email: student.email
    }
});

    } catch (error) {
        console.error(error);

        res.status(500).json({
            message: "Login failed"
        });
    }
});

// Update Student Profile API

app.put("/api/students/profile", verifyToken, async (req, res) => {

    try {

        const { name, email, department } = req.body;

        if (!name || !email || !department) {
            return res.status(400).json({
                message: "Please fill all fields."
            });
        }

        // Check whether another student uses this email
        const existingStudent = await Student.findOne({
            email: email.toLowerCase(),
            _id: { $ne: req.studentId }
        });

        if (existingStudent) {
            return res.status(409).json({
                message: "This email is already registered."
            });
        }

        // Update student details
        const updatedStudent = await Student.findByIdAndUpdate(
            req.studentId,
            {
                name,
                email: email.toLowerCase(),
                department
            },
            {
                new: true,
                runValidators: true
            }
        ).select("-passwordHash");

        if (!updatedStudent) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        res.json({
            message: "Profile updated successfully!",
            student: {
                id: updatedStudent._id,
                name: updatedStudent.name,
                email: updatedStudent.email,
                registerNumber: updatedStudent.registerNumber,
                department: updatedStudent.department
            }
        });

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Profile update failed."
        });

    }

});

// ===============================
// EVENT APIs
// ===============================

// Add Event API
app.post("/api/events", verifyAdminToken, async (req, res) => {
    try {
        const {
            name,
            category,
            date,
            venue,
            description,
            imageUrl
        } = req.body;

        if (!name || !category || !date || !venue) {
            return res.status(400).json({
                message: "Please fill all required fields."
            });
        }

        const event = new Event({
            name,
            category,
            date,
            venue,
            description,
            imageUrl
        });

        await event.save();

        res.status(201).json({
            message: "Event added successfully!",
            event
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to add event."
        });
    }
});


// Get All Events API
app.get("/api/events", async (req, res) => {
    try {
        const events = await Event.find().sort({ createdAt: -1 });

        res.json(events);

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to fetch events."
        });
    }
});


// Update Event API
app.put("/api/events/:id", verifyAdminToken, async (req, res) => {
    try {
        const updatedEvent = await Event.findByIdAndUpdate(
            req.params.id,
            req.body,
            {
                new: true,
                runValidators: true
            }
        );

        if (!updatedEvent) {
            return res.status(404).json({
                message: "Event not found."
            });
        }

        res.json({
            message: "Event updated successfully!",
            event: updatedEvent
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to update event."
        });
    }
});


// Delete Event API
app.delete("/api/events/:id", verifyAdminToken ,async (req, res) => {
    try {
        const deletedEvent = await Event.findByIdAndDelete(
            req.params.id
        );

        if (!deletedEvent) {
            return res.status(404).json({
                message: "Event not found."
            });
        }

        res.json({
            message: "Event deleted successfully!"
        });

    } catch (error) {
        console.error(error);
        res.status(500).json({
            message: "Failed to delete event."
        });
    }
});

// ===============================
// STUDENT EVENT REGISTRATION API
// ===============================

app.post("/api/registrations", async (req, res) => {

    try {

        const {
            name,
            registerNumber,
            email,
            department,
            event
        } = req.body;

        // Validate required fields
        if (!name || !registerNumber || !email || !department || !event) {
            return res.status(400).json({
                message: "Please fill all registration fields."
            });
        }

        // Check duplicate registration
        const existingRegistration = await Registration.findOne({
            registerNumber: registerNumber.trim(),
            event: event
        });

        if (existingRegistration) {
            return res.status(409).json({
                message: "You have already registered for this event."
            });
        }

        // Create registration
        const registration = new Registration({
            name: name.trim(),
            registerNumber: registerNumber.trim(),
            email: email.trim().toLowerCase(),
            department,
            event
        });

        await registration.save();

        res.status(201).json({
            message: "Event registration successful!",
            registration
        });

    } catch (error) {

        console.error("Registration Error:", error);

        res.status(500).json({
            message: "Event registration failed."
        });

    }

});

// GET ALL STUDENT REGISTRATIONS

app.get("/api/registrations",  verifyAdminToken, async (req, res) => {

    try {

        const registrations = await Registration.find()
            .sort({ createdAt: -1 });

        res.json(registrations);

    } catch (error) {

        console.error(error);

        res.status(500).json({
            message: "Failed to fetch registrations."
        });

    }

});

// GET LOGGED-IN STUDENT REGISTRATIONS

app.get("/api/student/registrations", verifyToken, async (req, res) => {

    try {

        const student = await Student.findById(req.studentId);

        if (!student) {
            return res.status(404).json({
                message: "Student not found."
            });
        }

        const registrations = await Registration.find({
            registerNumber: student.registerNumber
        }).sort({ registeredAt: -1 });

        res.json(registrations);

    } catch (error) {

        console.error("Student Registrations Error:", error);

        res.status(500).json({
            message: "Failed to fetch student registrations."
        });

    }

});

// ===============================
 // DASHBOARD STATISTICS API
 // ===============================

app.get("/api/statistics", verifyAdminToken, async (req, res) => {

    try {

        const totalEvents = await Event.countDocuments();
        const totalStudents = await Student.countDocuments();
        const totalRegistrations = await Registration.countDocuments();

        res.json({
            totalEvents,
            totalStudents,
            totalRegistrations
        });

    } catch (error) {

        console.error("Statistics Error:", error);

        res.status(500).json({
            message: "Failed to load dashboard statistics."
        });

    }

});
// Test API
app.get("/", (req, res) => {
    res.send("CampusConnect Backend is Running!");
});

// Connect MongoDB
mongoose.connect(process.env.MONGO_URI)
    .then(() => {
        console.log("MongoDB Connected Successfully!");

        app.listen(PORT, () => {
            console.log(`CampusConnect server running at http://localhost:${PORT}`);
        });
    })
    .catch((error) => {
        console.log("MongoDB Connection Error:", error.message);
    });