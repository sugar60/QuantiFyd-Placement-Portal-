const updateLoginStreak = require("./utils/loginStreak");
const express = require("express");
const crypto = require("crypto");
const nodemailer = require("nodemailer");

const authMiddleware = require("./middleware/authMiddleware");
const roleMiddleware = require("./middleware/roleMiddleware");
const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.SMTP_USER,
    pass: process.env.SMTP_PASS,
  },
});
const bcrypt = require("bcrypt");
const cors = require("cors");
const jwt = require("jsonwebtoken");
require("dotenv").config();

const db = require("./db");

const fs = require("fs");
const os = require("os");
const path = require("path");
const multer = require("multer");

const UPLOAD_ROOT = process.env.VERCEL
  ? path.join(os.tmpdir(), "uploads")
  : path.join(__dirname, "uploads");

const app = express();
const PORT = process.env.PORT || 5000;
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use("/uploads", express.static(UPLOAD_ROOT));

const DEFAULT_NOTIFICATION_PREFERENCES = {
  studentActivity: true,
  courseUpdates: true,
  assessmentUpdates: true,
  eventUpdates: false,
  placementUpdates: true,
};

const createNotification = (
  recipientId,
  title,
  message,
  category,
  link = null,
  callback = () => {},
) => {
  const defaults = DEFAULT_NOTIFICATION_PREFERENCES;

  // Check whether the category is valid
  if (!Object.prototype.hasOwnProperty.call(defaults, category)) {
    return callback(new Error(`Invalid notification category: ${category}`));
  }

  // Check whether the recipient exists
  const userSql = `
    SELECT id
    FROM users
    WHERE id = ?
    LIMIT 1
  `;

  db.query(userSql, [recipientId], (userError, users) => {
    if (userError) {
      console.error("Failed to check notification recipient:", userError);
      return callback(userError);
    }

    if (users.length === 0) {
      return callback(new Error("Notification recipient not found"));
    }

    // Get this user's notification preferences
    const preferenceSql = `
      SELECT ${category}
      FROM notification_preferences 
      WHERE user_id = ?
      LIMIT 1
    `;

    db.query(preferenceSql, [recipientId], (preferenceError, rows) => {
      if (preferenceError) {
        console.error(
          "Failed to fetch notification preferences:",
          preferenceError,
        );
        return callback(preferenceError);
      }

      // If no preferences exist, use the default setting
      const isEnabled =
        rows.length > 0
          ? Boolean(rows[0][category])
          : Boolean(defaults[category]);

      // Do not create a notification if the user disabled it
      if (!isEnabled) {
        return callback(null, null);
      }

      // Create notification
      const insertSql = `
        INSERT INTO notifications (
          recipient_id,
          title,
          message,
          category,
          link
        )
        VALUES (?, ?, ?, ?, ?)
      `;

      db.query(
        insertSql,
        [recipientId, title, message, category, link],
        (insertError, result) => {
          if (insertError) {
            console.error("Failed to create notification:", insertError);
          }

          callback(insertError, result);
        },
      );
    });
  });
};
app.delete("/api/notifications/clear-all", authMiddleware, (req, res) => {
  const userId = req.user.id;

  const sql = `
      DELETE FROM notifications
      WHERE recipient_id = ?
    `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.error("Clear notifications error:", err);

      return res.status(500).json({
        message: "Failed to clear notifications",
      });
    }

    res.json({
      message: "Notifications cleared successfully",
      deletedCount: result.affectedRows,
    });
  });
});

const notifyAdmins = (
  title,
  message,
  category,
  link = null,
  callback = () => {},
) => {
  const sql = `
    SELECT id
    FROM users
    WHERE role = 'admin'
  `;

  db.query(sql, (err, admins) => {
    if (err) {
      console.error("Failed to find admins for notification:", err);
      return callback(err);
    }

    if (admins.length === 0) {
      return callback(null);
    }

    let remaining = admins.length;
    let hasError = false;

    admins.forEach((admin) => {
      createNotification(
        admin.id,
        title,
        message,
        category,
        link,
        (notificationError) => {
          if (notificationError) {
            hasError = true;
          }

          remaining -= 1;

          if (remaining === 0) {
            callback(
              hasError ? new Error("Some admin notifications failed") : null,
            );
          }
        },
      );
    });
  });
};

function logAdminActivity(title, description, category, callback = () => {}) {
  const sql = `
    INSERT INTO admin_activity_logs (title, description, category)
    VALUES (?, ?, ?)
  `;

  db.query(sql, [title, description, category], (err, result) => {
    if (err) {
      console.log("Admin activity log error:", err);
    }

    callback(err, result);
  });
}

app.get("/api/notification-preferences", authMiddleware, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT role
    FROM users
    WHERE id = ?
    LIMIT 1
  `;

  db.query(sql, [userId], (err, users) => {
    if (err) {
      return res.status(500).json({
        message: "Failed to fetch user",
      });
    }

    if (users.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    if (!["admin", "faculty"].includes(users[0].role)) {
      return res.status(403).json({
        message: "Only administrators and faculty can access these preferences",
      });
    }

    const defaults = DEFAULT_NOTIFICATION_PREFERENCES;

    const preferenceSql = `
      SELECT
        studentActivity,
        courseUpdates,
        assessmentUpdates,
        eventUpdates,
        placementUpdates
      FROM notification_preferences
      WHERE user_id = ?
      LIMIT 1
    `;

    db.query(preferenceSql, [userId], (preferenceError, rows) => {
      if (preferenceError) {
        return res.status(500).json({
          message: "Failed to fetch notification preferences",
        });
      }

      if (rows.length > 0) {
        const preferences = {};

        for (const key of Object.keys(defaults)) {
          preferences[key] = Boolean(rows[0][key]);
        }

        return res.status(200).json({ preferences });
      }

      const preferences = { ...defaults };

      const insertSql = `
        INSERT INTO notification_preferences (
          user_id,
          studentActivity,
          courseUpdates,
          assessmentUpdates,
          eventUpdates,
          placementUpdates
        )
        VALUES (?, ?, ?, ?, ?, ?)
      `;

      db.query(
        insertSql,
        [
          userId,
          preferences.studentActivity,
          preferences.courseUpdates,
          preferences.assessmentUpdates,
          preferences.eventUpdates,
          preferences.placementUpdates,
        ],
        (insertError) => {
          if (insertError) {
            return res.status(500).json({
              message: "Failed to initialize notification preferences",
            });
          }

          return res.status(200).json({ preferences });
        },
      );
    });
  });
});

app.put("/api/notification-preferences", authMiddleware, (req, res) => {
  const userId = req.user.id;
  const incoming = req.body;

  const defaults = DEFAULT_NOTIFICATION_PREFERENCES;

  const keys = Object.keys(defaults);

  for (const key of keys) {
    if (typeof incoming[key] !== "boolean") {
      return res.status(400).json({
        message: `Preference "${key}" must be a boolean`,
      });
    }
  }

  db.query(
    "SELECT role FROM users WHERE id = ? LIMIT 1",
    [userId],
    (userError, users) => {
      if (userError) {
        return res.status(500).json({
          message: "Failed to fetch user",
        });
      }

      if (users.length === 0) {
        return res.status(404).json({
          message: "User not found",
        });
      }

      if (!["admin", "faculty"].includes(users[0].role)) {
        return res.status(403).json({
          message: "Only administrators and faculty can update these preferences",
        });
      }

      const sql = `
        INSERT INTO notification_preferences (
          user_id,
          studentActivity,
          courseUpdates,
          assessmentUpdates,
          eventUpdates,
          placementUpdates
        )
        VALUES (?, ?, ?, ?, ?, ?)
        ON DUPLICATE KEY UPDATE
          studentActivity = VALUES(studentActivity),
          courseUpdates = VALUES(courseUpdates),
          assessmentUpdates = VALUES(assessmentUpdates),
          eventUpdates = VALUES(eventUpdates),
          placementUpdates = VALUES(placementUpdates)
      `;

      db.query(
        sql,
        [
          userId,
          incoming.studentActivity,
          incoming.courseUpdates,
          incoming.assessmentUpdates,
          incoming.eventUpdates,
          incoming.placementUpdates,
        ],
        (err) => {
          if (err) {
            return res.status(500).json({
              message: "Failed to save notification preferences",
            });
          }

          return res.status(200).json({
            message: "Notification preferences saved",
            preferences: incoming,
          });
        },
      );
    },
  );
});

// GET STUDENT NOTIFICATION PREFERENCES
app.get(
  "/api/student/notification-preferences",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const userId = req.user.id;

    const defaults = {
      studentActivity: true,
      courseUpdates: true,
      assessmentUpdates: true,
      eventUpdates: false,
      placementUpdates: true,
    };

    const sql = `
      SELECT
        studentActivity,
        courseUpdates,
        assessmentUpdates,
        eventUpdates,
        placementUpdates
      FROM notification_preferences
      WHERE user_id = ?
      LIMIT 1
    `;

    db.query(sql, [userId], (err, results) => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          success: false,
          message: "Failed to fetch notification preferences.",
        });
      }

      // Create default preferences if none exist
      if (results.length === 0) {
        const insertSql = `
          INSERT INTO notification_preferences (
            user_id,
            studentActivity,
            courseUpdates,
            assessmentUpdates,
            eventUpdates,
            placementUpdates
          )
          VALUES (?, ?, ?, ?, ?, ?)
        `;

        db.query(
          insertSql,
          [
            userId,
            defaults.studentActivity,
            defaults.courseUpdates,
            defaults.assessmentUpdates,
            defaults.eventUpdates,
            defaults.placementUpdates,
          ],
          (insertErr) => {
            if (insertErr) {
              console.error(insertErr);
              return res.status(500).json({
                success: false,
                message: "Failed to initialize preferences.",
              });
            }

            return res.json({
              success: true,
              preferences: defaults,
            });
          },
        );

        return;
      }

      const row = results[0];

      const preferences = {
        studentActivity: Boolean(row.studentActivity),
        courseUpdates: Boolean(row.courseUpdates),
        assessmentUpdates: Boolean(row.assessmentUpdates),
        eventUpdates: Boolean(row.eventUpdates),
        placementUpdates: Boolean(row.placementUpdates),
      };

      res.json({
        success: true,
        preferences,
      });
    });
  },
);

// UPDATE STUDENT NOTIFICATION PREFERENCES
app.put(
  "/api/student/notification-preferences",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const userId = req.user.id;

    const {
      studentActivity,
      courseUpdates,
      assessmentUpdates,
      eventUpdates,
      placementUpdates,
    } = req.body;

    const values = [
      studentActivity,
      courseUpdates,
      assessmentUpdates,
      eventUpdates,
      placementUpdates,
    ];

    if (values.some((value) => typeof value !== "boolean")) {
      return res.status(400).json({
        success: false,
        message: "All preferences must be true or false.",
      });
    }

    const sql = `
      INSERT INTO notification_preferences (
        user_id,
        studentActivity,
        courseUpdates,
        assessmentUpdates,
        eventUpdates,
        placementUpdates
      )
      VALUES (?, ?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE
        studentActivity = VALUES(studentActivity),
        courseUpdates = VALUES(courseUpdates),
        assessmentUpdates = VALUES(assessmentUpdates),
        eventUpdates = VALUES(eventUpdates),
        placementUpdates = VALUES(placementUpdates)
    `;

    db.query(sql, [userId, ...values], (err) => {
      if (err) {
        console.error(err);
        return res.status(500).json({
          success: false,
          message: "Failed to save notification preferences.",
        });
      }

      res.json({
        success: true,
        message: "Notification preferences saved successfully.",
        preferences: {
          studentActivity,
          courseUpdates,
          assessmentUpdates,
          eventUpdates,
          placementUpdates,
        },
      });
    });
  },
);

// ==========================================
// STUDENT DOCUMENT UPLOAD CONFIGURATION
// ==========================================

const DOCUMENT_UPLOAD_DIR = path.join(UPLOAD_ROOT, "documents");

// Create the upload directory if it doesn't exist.
fs.mkdirSync(DOCUMENT_UPLOAD_DIR, { recursive: true });

const resolveUploadedDocumentPath = (filePath) => {
  if (typeof filePath !== "string") {
    return null;
  }

  const normalizedPath = filePath.replace(/\\/g, "/");
  const documentsIndex = normalizedPath.lastIndexOf("documents/");

  if (documentsIndex === -1) {
    return null;
  }

  const fileName = normalizedPath.slice(documentsIndex + "documents/".length);

  if (!fileName || fileName.includes("/")) {
    return null;
  }

  return path.join(DOCUMENT_UPLOAD_DIR, fileName);
};

// The only document types students can submit.
const ALLOWED_DOCUMENT_TYPES = [
  "Recommended Course Completion Certificate",
  "Professional Certification Document",
  "Club Leadership Proof",
  "Club Membership Proof",
  "Case Competition Participation Certificate",
  "Case Competition Result Screenshot",
  "Case Competition Winning Certificate — Top 11–35 B-Schools",
  "Case Competition Winning Certificate — Corporate / Top 10 B-Schools",
  "Prestige Proof — Competition Organizer",
  "External Competition Winning Certificate",
  "Case Study Publication Proof",
  "AMCAT Score Report",
];

// Configure Multer storage.
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, DOCUMENT_UPLOAD_DIR);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName);
  },
});

// Validate the uploaded file.
const documentUpload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },

  fileFilter: (req, file, cb) => {
    const allowedExtensions = [".pdf", ".jpg", ".jpeg", ".png"];

    const extension = path.extname(file.originalname).toLowerCase();

    if (!allowedExtensions.includes(extension)) {
      return cb(new Error("Only PDF, JPG, JPEG, and PNG files are allowed."));
    }

    cb(null, true);
  },
});

// ==========================================
// HELPER: REMOVE AN UPLOADED FILE
// ==========================================

const removeUploadedFile = (filePath) => {
  if (!filePath) return;

  fs.unlink(filePath, (error) => {
    if (error && error.code !== "ENOENT") {
      console.error("Failed to remove uploaded file:", error);
    }
  });
};

// ==========================================
// STUDENT: UPLOAD DOCUMENT
// ==========================================

app.post(
  "/api/student/documents",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res, next) => {
    documentUpload.single("document")(req, res, (error) => {
      if (error) {
        if (req.file?.path) {
          removeUploadedFile(req.file.path);
        }

        if (error instanceof multer.MulterError) {
          if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
              message: "File size must not exceed 10 MB.",
            });
          }

          return res.status(400).json({
            message: error.message,
          });
        }

        return res.status(400).json({
          message: error.message || "Unable to upload the file.",
        });
      }

      next();
    });
  },
  (req, res) => {
    const userId = req.user.id;
    const studentName = req.user.name || "A student";
    const { documentType } = req.body;

    if (!req.file) {
      return res.status(400).json({
        message: "Please upload a document.",
      });
    }

    if (!documentType) {
      removeUploadedFile(req.file.path);
      return res.status(400).json({
        message: "Document type is required.",
      });
    }

    if (!ALLOWED_DOCUMENT_TYPES.includes(documentType)) {
      removeUploadedFile(req.file.path);
      return res.status(400).json({
        message: "Invalid document type.",
      });
    }

    const checkSql = `
      SELECT
        id,
        status,
        file_path
      FROM student_documents
      WHERE user_id = ?
        AND document_type = ?
      ORDER BY id DESC
      LIMIT 1
    `;

    db.query(checkSql, [userId, documentType], (checkError, results) => {
      if (checkError) {
        console.error("Check document error:", checkError);
        removeUploadedFile(req.file.path);

        return res.status(500).json({
          message: "Failed to check the existing document.",
        });
      }

      const newFilePath = path
        .relative(UPLOAD_ROOT, req.file.path)
        .split(path.sep)
        .join("/");

      if (results.length === 0) {
        const insertSql = `
          INSERT INTO student_documents (
            user_id,
            document_type,
            file_name,
            file_path,
            status,
            rejection_reason,
            uploaded_at,
            verified_at
          )
          VALUES (?, ?, ?, ?, 'uploaded', NULL, NOW(), NULL)
        `;

        return db.query(
          insertSql,
          [userId, documentType, req.file.originalname, newFilePath],
          (insertError, result) => {
            if (insertError) {
              console.error("Insert document error:", insertError);
              removeUploadedFile(req.file.path);

              return res.status(500).json({
                message: "Failed to save the document.",
              });
            }

            notifyAdmins(
              "New Document Uploaded",
              `${studentName} uploaded ${documentType}.`,
              "studentActivity",
              "/admin/documents",
            );

            logAdminActivity(
              "Document uploaded",
              `${studentName} uploaded ${documentType}.`,
              "document",
            );

            return res.status(201).json({
              message: "Document uploaded successfully.",
              documentId: result.insertId,
              status: "uploaded",
            });
          },
        );
      }

      const existingDocument = results[0];

      if (!["required", "rejected"].includes(existingDocument.status)) {
        removeUploadedFile(req.file.path);

        const message =
          existingDocument.status === "verified"
            ? "This document has already been approved."
            : existingDocument.status === "under_review"
              ? "This document is currently under review."
              : "This document has already been submitted and is awaiting review.";

        return res.status(409).json({
          message,
          status: existingDocument.status,
        });
      }

      const updateSql = `
        UPDATE student_documents
        SET
          file_name = ?,
          file_path = ?,
          status = 'uploaded',
          rejection_reason = NULL,
          uploaded_at = NOW(),
          verified_at = NULL
        WHERE id = ?
          AND user_id = ?
          AND status IN ('required', 'rejected')
      `;

      db.query(
        updateSql,
        [req.file.originalname, newFilePath, existingDocument.id, userId],
        (updateError, result) => {
          if (updateError) {
            console.error("Update document error:", updateError);
            removeUploadedFile(req.file.path);

            return res.status(500).json({
              message: "Failed to update the document.",
            });
          }

          if (result.affectedRows === 0) {
            removeUploadedFile(req.file.path);

            return res.status(409).json({
              message:
                "The document status has changed. Refresh the page and try again.",
            });
          }

          if (existingDocument.file_path) {
            const oldFilePath = resolveUploadedDocumentPath(
              existingDocument.file_path,
            );

            if (oldFilePath) {
              removeUploadedFile(oldFilePath);
            }
          }

          notifyAdmins(
            "Document Resubmitted",
            `${studentName} resubmitted ${documentType}.`,
            "studentActivity",
            "/admin/documents",
          );

          logAdminActivity(
            "Document resubmitted",
            `${studentName} resubmitted ${documentType}.`,
            "document",
          );

          return res.status(200).json({
            message: "Document uploaded successfully.",
            documentId: existingDocument.id,
            status: "uploaded",
          });
        },
      );
    });
  },
);

// ==========================================
// STUDENT: GET PRDM SCORE
// ==========================================

app.get(
  "/api/student/prdm",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const userId = req.user.id;

    // 1. Course completion
    const courseSql = `
      SELECT
        COUNT(*) AS totalCourses,
        SUM(CASE WHEN status = 'completed' THEN 1 ELSE 0 END)
          AS completedCourses
      FROM student_courses
      WHERE user_id = ?
    `;

    // 2. Assessment performance
    // Convert each score into a percentage using total_marks.
    const assessmentSql = `
      SELECT
        COUNT(*) AS completedAssessments,
        AVG(
          CASE
            WHEN a.total_marks > 0
            THEN (sa.score / a.total_marks) * 100
            ELSE NULL
          END
        ) AS averageScore
      FROM student_assessments sa
      INNER JOIN assessments a
        ON sa.assessment_id = a.id
      WHERE sa.user_id = ?
        AND sa.status = 'completed'
        AND sa.score IS NOT NULL
    `;

    // 3. Login consistency
    const streakSql = `
      SELECT
        current_streak,
        longest_streak
      FROM login_streaks
      WHERE user_id = ?
    `;

    // 4. Verified certificates
    const certificateSql = `
      SELECT COUNT(*) AS verifiedCertificates
      FROM student_documents
      WHERE user_id = ?
        AND status = 'verified'
        AND document_type IN (
          'Recommended Course Completion Certificate',
          'Professional Certification Document',
          'Case Competition Participation Certificate',
          'Case Competition Winning Certificate — Top 11–35 B-Schools',
          'Case Competition Winning Certificate — Corporate / Top 10 B-Schools',
          'External Competition Winning Certificate',
          'Case Study Publication Proof'
        )
    `;

    // 5. Event participation
    // Only count registered events that have already taken place.
    const eventSql = `
  SELECT COUNT(*) AS participatedEvents
  FROM event_registrations er
  WHERE er.user_id = ?
    AND er.status = 'registered'
`;

    db.query(courseSql, [userId], (courseError, courseResults) => {
      if (courseError) {
        console.error("PRDM course error:", courseError);
        return res.status(500).json({
          message: "Failed to calculate course score.",
        });
      }

      db.query(
        assessmentSql,
        [userId],
        (assessmentError, assessmentResults) => {
          if (assessmentError) {
            console.error("PRDM assessment error:", assessmentError);
            return res.status(500).json({
              message: "Failed to calculate assessment score.",
            });
          }

          db.query(streakSql, [userId], (streakError, streakResults) => {
            if (streakError) {
              console.error("PRDM streak error:", streakError);
              return res.status(500).json({
                message: "Failed to calculate login streak score.",
              });
            }

            db.query(
              certificateSql,
              [userId],
              (certificateError, certificateResults) => {
                if (certificateError) {
                  console.error("PRDM certificate error:", certificateError);
                  return res.status(500).json({
                    message: "Failed to calculate certificate score.",
                  });
                }

                db.query(eventSql, [userId], (eventError, eventResults) => {
                  if (eventError) {
                    console.error("PRDM event error:", eventError);
                    return res.status(500).json({
                      message: "Failed to calculate event score.",
                    });
                  }

                  // Extract database results
                  const course = courseResults[0];
                  const assessment = assessmentResults[0];
                  const streak = streakResults[0] || {
                    current_streak: 0,
                    longest_streak: 0,
                  };
                  const certificate = certificateResults[0];
                  const event = eventResults[0];

                  // ==========================================
                  // COURSE COMPLETION: 25 POINTS
                  // ==========================================

                  const totalCourses = Number(course.totalCourses) || 0;
                  const completedCourses = Number(course.completedCourses) || 0;

                  const courseProgress =
                    totalCourses > 0
                      ? (completedCourses / totalCourses) * 100
                      : 0;

                  const coursePoints = Math.round((courseProgress / 100) * 25);

                  // ==========================================
                  // ASSESSMENT PERFORMANCE: 25 POINTS
                  // ==========================================

                  const averageAssessmentScore =
                    Number(assessment.averageScore) || 0;

                  const assessmentPoints = Math.round(
                    (averageAssessmentScore / 100) * 25,
                  );

                  // ==========================================
                  // LOGIN CONSISTENCY: 10 POINTS
                  // ==========================================

                  const currentStreak = Number(streak.current_streak) || 0;
                  const longestStreak = Number(streak.longest_streak) || 0;

                  let streakPoints = 2;

                  if (currentStreak >= 30) {
                    streakPoints = 10;
                  } else if (currentStreak >= 14) {
                    streakPoints = 8;
                  } else if (currentStreak >= 7) {
                    streakPoints = 6;
                  } else if (currentStreak >= 3) {
                    streakPoints = 4;
                  }

                  // ==========================================
                  // VERIFIED CERTIFICATES: 20 POINTS
                  // ==========================================

                  const verifiedCertificates =
                    Number(certificate.verifiedCertificates) || 0;

                  const certificatePoints = Math.min(
                    verifiedCertificates * 3,
                    20,
                  );

                  // ==========================================
                  // EVENT PARTICIPATION: 20 POINTS
                  // ==========================================

                  const participatedEvents =
                    Number(event.participatedEvents) || 0;

                  const eventPoints = Math.min(participatedEvents * 4, 20);

                  // ==========================================
                  // TOTAL PRDM SCORE
                  // ==========================================

                  const totalScore =
                    coursePoints +
                    assessmentPoints +
                    streakPoints +
                    certificatePoints +
                    eventPoints;

                  return res.status(200).json({
                    overallScore: totalScore,
                    maxScore: 100,

                    categories: {
                      courses: {
                        title: "Course Completion",
                        score: coursePoints,
                        maxScore: 25,
                        totalCourses,
                        completedCourses,
                        progress: Math.round(courseProgress),
                      },

                      assessments: {
                        title: "Assessment Performance",
                        score: assessmentPoints,
                        maxScore: 25,
                        averageScore: Math.round(averageAssessmentScore),
                        completedAssessments:
                          Number(assessment.completedAssessments) || 0,
                      },

                      loginConsistency: {
                        title: "Login Consistency",
                        score: streakPoints,
                        maxScore: 10,
                        currentStreak,
                        longestStreak,
                      },

                      certificates: {
                        title: "Verified Certificates",
                        score: certificatePoints,
                        maxScore: 20,
                        verifiedCertificates,
                      },

                      events: {
                        title: "Event Participation",
                        score: eventPoints,
                        maxScore: 20,
                        participatedEvents,
                      },
                    },
                  });
                });
              },
            );
          });
        },
      );
    });
  },
);

// ==========================================
// STUDENT: FETCH DOCUMENTS
// ==========================================

app.get(
  "/api/student/documents",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const userId = req.user.id;

    const sql = `
      SELECT
        id,
        document_type,
        file_name,
        file_path,
        status,
        rejection_reason,
        uploaded_at,
        verified_at
      FROM student_documents
      WHERE user_id = ?
      ORDER BY uploaded_at DESC, id DESC
    `;

    db.query(sql, [userId], (error, results) => {
      if (error) {
        console.error("Fetch student documents error:", error);

        return res.status(500).json({
          message: "Failed to fetch documents.",
        });
      }

      return res.json(results);
    });
  },
);

// home
app.get("/", (req, res) => {
  res.send("Student Dashboard backend is working!");
});

// for testing
app.get("/api/test", (req, res) => {
  res.json({
    message: "API is working!",
  });
});

// health check (API + database connectivity)
app.get("/api/health", (req, res) => {
  db.query("SELECT 1 AS ok", (err) => {
    if (err) {
      return res.status(500).json({
        ok: false,
        db: "error",
        code: err.code || "UNKNOWN",
        message: err.message,
      });
    }
    return res.json({ ok: true, db: "connected" });
  });
});

// register

app.post("/api/register", async (req, res) => {
  const { name, email, password, role } = req.body;

  if (!name || !email || !password || !role) {
    return res.status(400).json({
      message: "Name, email, password and role are required",
    });
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql = `
      INSERT INTO users (name, email, password, role)
      VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [name, email, hashedPassword, role], (err, result) => {
      if (err) {
        console.log("Registration error:", err);

        return res.status(500).json({
          message: "Registration failed",
        });
      }

      if (role === "student") {
        const activitySql = `
          INSERT INTO admin_activity_logs
          (title, description, category)
          VALUES (?, ?, ?)
        `;

        db.query(
          activitySql,
          [
            "New student registered",
            `${name} registered as a student on the portal.`,
            "student",
          ],
          (activityErr) => {
            if (activityErr) {
              console.log("Activity log error:", activityErr);
            }
          },
        );
      }

      return res.status(201).json({
        message: "User registered successfully!",
      });
    });
  } catch (error) {
    console.log("Registration error:", error);

    return res.status(500).json({
      message: "Server error",
    });
  }
});

// login
app.post("/api/login", (req, res) => {
  const { email, password } = req.body;

  const sql = "SELECT * FROM users WHERE email = ?";

  db.query(sql, [email], async (err, results) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        message: "Database error",
      });
    }

    if (results.length === 0) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const user = results[0];

    const isPasswordCorrect = await bcrypt.compare(password, user.password);

    if (!isPasswordCorrect) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const token = jwt.sign(
      {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      },
    );

    res.json({
      message: "Login successful!",
      token,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  });
});

// Send OTP to student email
app.post("/api/student/send-otp", async (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      message: "Email is required.",
    });
  }

  try {
    db.query(
      "SELECT id, name, email, role FROM users WHERE email = ?",
      [email],
      async (err, results) => {
        if (err) {
          console.log("OTP user lookup error:", err);
          return res.status(500).json({
            message: "Something went wrong.",
          });
        }

        if (results.length === 0 || results[0].role !== "student") {
          return res.status(404).json({
            message: "No eligible student account found for this email.",
          });
        }

        // Check 30-second resend cooldown
        db.query(
          `SELECT last_sent_at FROM student_login_otps
           WHERE email = ? AND used_at IS NULL
           ORDER BY id DESC LIMIT 1`,
          [email],
          async (otpErr, otpResults) => {
            if (otpErr) {
              return res.status(500).json({
                message: "Unable to process OTP request.",
              });
            }

            if (otpResults.length > 0) {
              const lastSent = new Date(otpResults[0].last_sent_at);
              const elapsed = Date.now() - lastSent.getTime();

              if (elapsed < 30000) {
                return res.status(429).json({
                  message:
                    "Please wait 30 seconds before requesting another OTP.",
                });
              }
            }

            const otp = crypto.randomInt(100000, 1000000).toString();

            const otpHash = crypto
              .createHash("sha256")
              .update(otp)
              .digest("hex");

            const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

            db.query(
              `INSERT INTO student_login_otps
               (email, otp_hash, expires_at, attempts, last_sent_at)
               VALUES (?, ?, ?, 0, NOW())`,
              [email, otpHash, expiresAt],
              async (insertErr) => {
                if (insertErr) {
                  console.log("OTP insert error:", insertErr);
                  return res.status(500).json({
                    message: "Unable to generate OTP.",
                  });
                }

                try {
                  await transporter.sendMail({
                    from: `"QuantiFyd" <${process.env.SMTP_USER}>`,
                    to: email,
                    subject: "Your QuantiFyd Login OTP",
                    html: `
                      <div style="font-family: Arial, sans-serif;">
                        <h2>QuantiFyd Login Verification</h2>
                        <p>Your one-time login verification code is:</p>
                        <h1 style="letter-spacing: 8px;">${otp}</h1>
                        <p>This code expires in 5 minutes.</p>
                        <p>Please do not share this code with anyone.</p>
                      </div>
                    `,
                  });

                  return res.json({
                    message: "OTP sent to your registered email.",
                  });
                } catch (mailError) {
                  console.log("Email sending error:", mailError);
                  return res.status(500).json({
                    message: "Unable to send email. Please try again.",
                  });
                }
              },
            );
          },
        );
      },
    );
  } catch (error) {
    console.log(error);
    return res.status(500).json({
      message: "Server error.",
    });
  }
});
// Verify OTP and log in student
app.post("/api/student/verify-otp", (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp || !/^\d{6}$/.test(otp)) {
    return res.status(400).json({
      message: "Please enter a valid 6-digit OTP.",
    });
  }

  db.query(
    `SELECT * FROM student_login_otps
     WHERE email = ? AND used_at IS NULL
     ORDER BY id DESC LIMIT 1`,
    [email],
    (err, results) => {
      if (err) {
        return res.status(500).json({
          message: "Database error.",
        });
      }

      if (results.length === 0) {
        return res.status(401).json({
          message: "Invalid or expired OTP.",
        });
      }

      const savedOtp = results[0];

      if (new Date(savedOtp.expires_at).getTime() < Date.now()) {
        return res.status(401).json({
          message: "OTP has expired. Please request a new one.",
        });
      }

      if (savedOtp.attempts >= 5) {
        return res.status(429).json({
          message: "Too many incorrect attempts. Please request a new OTP.",
        });
      }

      const submittedHash = crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");

      if (submittedHash !== savedOtp.otp_hash) {
        db.query(
          "UPDATE student_login_otps SET attempts = attempts + 1 WHERE id = ?",
          [savedOtp.id],
        );

        return res.status(401).json({
          message: "Incorrect OTP.",
        });
      }

      // Mark OTP as used before issuing the login token
      db.query(
        "UPDATE student_login_otps SET used_at = NOW() WHERE id = ? AND used_at IS NULL",
        [savedOtp.id],
        (updateErr, updateResult) => {
          if (updateErr || updateResult.affectedRows !== 1) {
            return res.status(401).json({
              message: "OTP is no longer valid. Please request another.",
            });
          }

          db.query(
            "SELECT id, name, email, role FROM users WHERE email = ? AND role = 'student'",
            [email],
            (userErr, userResults) => {
              if (userErr || userResults.length === 0) {
                return res.status(401).json({
                  message: "Unable to verify student account.",
                });
              }

              const user = userResults[0];

              const token = jwt.sign(
                {
                  id: user.id,
                  name: user.name,
                  email: user.email,
                  role: user.role,
                },
                process.env.JWT_SECRET,
                { expiresIn: "1h" },
              );

              return res.json({
                message: "Login successful!",
                token,
                user,
              });
            },
          );
        },
      );
    },
  );
});

// Send password reset OTP
app.post("/api/forgot-password/send-otp", (req, res) => {
  const { email } = req.body;

  if (!email) {
    return res.status(400).json({
      message: "Email is required.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  db.query(
    "SELECT id FROM users WHERE LOWER(email) = ?",
    [normalizedEmail],
    (err, users) => {
      if (err) {
        console.error("Forgot password error:", err);
        return res.status(500).json({
          message: "Something went wrong.",
        });
      }

      // Do not reveal whether an email is registered.
      if (!users.length) {
        return res.json({
          message: "If this email is registered, an OTP will be sent.",
        });
      }

      db.query(
        `SELECT last_sent_at FROM student_login_otps
         WHERE email = ? AND purpose = 'password_reset'
         ORDER BY id DESC LIMIT 1`,
        [normalizedEmail],
        (err, rows) => {
          if (err) {
            return res.status(500).json({
              message: "Unable to send OTP.",
            });
          }

          if (rows.length) {
            const secondsSinceLastOtp =
              (Date.now() - new Date(rows[0].last_sent_at).getTime()) / 1000;

            if (secondsSinceLastOtp < 30) {
              return res.status(429).json({
                message: "Please wait before requesting another OTP.",
              });
            }
          }

          const otp = crypto.randomInt(100000, 1000000).toString();
          const otpHash = crypto.createHash("sha256").update(otp).digest("hex");

          // Invalidate previous unused reset OTPs.
          db.query(
            `UPDATE student_login_otps
             SET used_at = NOW()
             WHERE email = ?
             AND purpose = 'password_reset'
             AND used_at IS NULL`,
            [normalizedEmail],
            (err) => {
              if (err) {
                return res.status(500).json({
                  message: "Unable to send OTP.",
                });
              }

              db.query(
                `INSERT INTO student_login_otps
                 (email, otp_hash, expires_at, attempts, last_sent_at, purpose)
                 VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE), 0, NOW(), 'password_reset')`,
                [normalizedEmail, otpHash],
                (err) => {
                  if (err) {
                    console.error("OTP database error:", err);
                    return res.status(500).json({
                      message: "Unable to send OTP.",
                    });
                  }

                  transporter.sendMail(
                    {
                      from: process.env.SMTP_USER,
                      to: normalizedEmail,
                      subject: "QuantiFyd Password Reset OTP",
                      text: `Your password reset OTP is ${otp}. It is valid for 5 minutes. Do not share it with anyone.`,
                    },
                    (mailErr) => {
                      if (mailErr) {
                        console.error("OTP email error:", mailErr);
                        return res.status(500).json({
                          message: "Unable to send OTP email.",
                        });
                      }

                      return res.json({
                        message: "OTP sent successfully.",
                      });
                    },
                  );
                },
              );
            },
          );
        },
      );
    },
  );
});

// Verify password reset OTP and update password
app.post("/api/forgot-password/verify-otp", (req, res) => {
  const { email, otp } = req.body;

  if (!email || !otp) {
    return res.status(400).json({
      message: "Email and OTP are required.",
    });
  }

  const normalizedEmail = email.trim().toLowerCase();

  if (!/^\d{6}$/.test(otp)) {
    return res.status(400).json({
      message: "Enter a valid 6-digit OTP.",
    });
  }

  db.query(
    `SELECT * FROM student_login_otps
     WHERE email = ?
     AND purpose = 'password_reset'
     AND used_at IS NULL
     ORDER BY id DESC LIMIT 1`,
    [normalizedEmail],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          message: "Unable to verify OTP.",
        });
      }

      if (!rows.length) {
        return res.status(400).json({
          message: "OTP not found. Please request a new OTP.",
        });
      }

      const record = rows[0];

      if (new Date(record.expires_at) <= new Date()) {
        return res.status(400).json({
          message: "OTP has expired. Please request a new one.",
        });
      }

      if (record.attempts >= 5) {
        return res.status(429).json({
          message: "Too many attempts. Please request a new OTP.",
        });
      }

      const submittedHash = crypto
        .createHash("sha256")
        .update(otp)
        .digest("hex");

      if (submittedHash !== record.otp_hash) {
        db.query(
          "UPDATE student_login_otps SET attempts = attempts + 1 WHERE id = ?",
          [record.id],
        );

        return res.status(400).json({
          message: "Incorrect OTP.",
        });
      }

      // Consume the OTP so it cannot be reused.
      db.query(
        "UPDATE student_login_otps SET used_at = NOW() WHERE id = ? AND used_at IS NULL",
        [record.id],
        (err, result) => {
          if (err || result.affectedRows !== 1) {
            return res.status(400).json({
              message: "OTP could not be verified. Please try again.",
            });
          }

          const jti = crypto.randomUUID();

          const resetToken = jwt.sign(
            {
              email: normalizedEmail,
              purpose: "password_reset",
              jti,
            },
            process.env.JWT_SECRET,
            { expiresIn: "5m" },
          );

          db.query(
            `INSERT INTO password_reset_tokens
             (jti, email, expires_at)
             VALUES (?, ?, DATE_ADD(NOW(), INTERVAL 5 MINUTE))`,
            [jti, normalizedEmail],
            (err) => {
              if (err) {
                console.error("Reset token error:", err);
                return res.status(500).json({
                  message: "Unable to complete OTP verification.",
                });
              }

              return res.json({
                message: "OTP verified successfully.",
                resetToken,
              });
            },
          );
        },
      );
    },
  );
});

// reset password
app.post("/api/forgot-password/reset", (req, res) => {
  const { resetToken, newPassword } = req.body;

  if (!resetToken || !newPassword) {
    return res.status(400).json({
      message: "Reset token and new password are required.",
    });
  }

  if (newPassword.length < 8) {
    return res.status(400).json({
      message: "Password must be at least 8 characters long.",
    });
  }

  let decoded;

  try {
    decoded = jwt.verify(resetToken, process.env.JWT_SECRET);
  } catch (err) {
    return res.status(401).json({
      message: "Reset session expired. Please verify your OTP again.",
    });
  }

  if (decoded.purpose !== "password_reset" || !decoded.jti) {
    return res.status(401).json({
      message: "Invalid reset token.",
    });
  }

  db.query(
    `SELECT * FROM password_reset_tokens
     WHERE jti = ?
     AND email = ?
     AND used_at IS NULL
     AND expires_at > NOW()
     LIMIT 1`,
    [decoded.jti, decoded.email],
    (err, rows) => {
      if (err) {
        return res.status(500).json({
          message: "Unable to reset password.",
        });
      }

      if (!rows.length) {
        return res.status(401).json({
          message: "Reset session expired or already used.",
        });
      }

      bcrypt.hash(newPassword, 10, (err, hashedPassword) => {
        if (err) {
          return res.status(500).json({
            message: "Unable to secure your new password.",
          });
        }

        db.query(
          "UPDATE users SET password = ? WHERE LOWER(email) = ?",
          [hashedPassword, decoded.email],
          (err, result) => {
            if (err) {
              console.error("Password update error:", err);
              return res.status(500).json({
                message: "Unable to update password.",
              });
            }

            if (result.affectedRows !== 1) {
              return res.status(404).json({
                message: "User not found.",
              });
            }

            // Mark the reset token as used.
            db.query(
              "UPDATE password_reset_tokens SET used_at = NOW() WHERE jti = ? AND used_at IS NULL",
              [decoded.jti],
            );

            return res.json({
              message: "Password reset successfully. You can now log in.",
            });
          },
        );
      });
    },
  );
});

// protected route
app.get("/api/profile", authMiddleware, (req, res) => {
  const sql = `
        SELECT id, name, email, role
        FROM users
        WHERE id = ?
    `;

  db.query(sql, [req.user.id], (err, results) => {
    if (err) {
      console.log(err);

      return res.status(500).json({
        message: "Database error",
      });
    }

    if (results.length === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      user: results[0],
    });
  });
});

// GET notifications for the logged-in user
app.get("/api/notifications", authMiddleware, (req, res) => {
  const userId = req.user.id;

  const sql = `
    SELECT
      id,
      title,
      message,
      category,
      link,
      is_read,
      created_at
    FROM notifications
    WHERE recipient_id = ?
    ORDER BY created_at DESC
  `;

  db.query(sql, [userId], (err, results) => {
    if (err) {
      console.error("Error fetching notifications:", err);

      return res.status(500).json({
        message: "Failed to fetch notifications",
      });
    }

    const notifications = results.map((notification) => ({
      id: notification.id,
      title: notification.title,
      message: notification.message,
      category: notification.category,
      link: notification.link,
      read: Boolean(notification.is_read),
      createdAt: notification.created_at,
    }));

    return res.status(200).json({
      notifications,
    });
  });
});

//  notification mark as read
app.put("/api/notifications/:id/read", authMiddleware, (req, res) => {
  const notificationId = req.params.id;
  const userId = req.user.id;

  const sql = `
    UPDATE notifications
    SET is_read = TRUE
    WHERE id = ? AND recipient_id = ?
  `;

  db.query(sql, [notificationId, userId], (err, result) => {
    if (err) {
      console.error("Error marking notification as read:", err);
      return res.status(500).json({
        message: "Failed to mark notification as read",
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "Notification not found",
      });
    }

    return res.status(200).json({
      message: "Notification marked as read",
    });
  });
});

// mark all notification as read
app.put("/api/notifications/read-all", authMiddleware, (req, res) => {
  const userId = req.user.id;

  const sql = `
    UPDATE notifications
    SET is_read = TRUE
    WHERE recipient_id = ? AND is_read = FALSE
  `;

  db.query(sql, [userId], (err, result) => {
    if (err) {
      console.error("Error marking all notifications as read:", err);
      return res.status(500).json({
        message: "Failed to mark all notifications as read",
      });
    }

    return res.status(200).json({
      message: "All notifications marked as read",
      updatedCount: result.affectedRows,
    });
  });
});

// update profile
app.put("/api/profile", authMiddleware, (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({
      message: "Name and email are required",
    });
  }

  const sql = `
    UPDATE users
    SET name = ?, email = ?
    WHERE id = ?
  `;

  db.query(sql, [name, email, req.user.id], (err, result) => {
    if (err) {
      console.log("Profile update error:", err);

      return res.status(500).json({
        message: "Database error",
      });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    res.json({
      message: "Profile updated successfully",
      user: {
        id: req.user.id,
        name,
        email,
        role: req.user.role,
      },
    });
  });
});

// student login
app.get(
  "/api/student",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    res.json({
      message: "Welcome Student!",
      user: req.user,
    });
  },
);

// login streak
app.get(
  "/api/streak",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const sql = `
      SELECT current_streak, longest_streak, last_login_date
      FROM login_streaks
      WHERE user_id = ?
    `;

    db.query(sql, [req.user.id], (err, results) => {
      if (err) {
        console.log(err);

        return res.status(500).json({
          message: "Database error",
        });
      }

      if (results.length === 0) {
        return res.json({
          streak: {
            current_streak: 0,
            longest_streak: 0,
            last_login_date: null,
          },
        });
      }

      res.json({
        streak: results[0],
      });
    });
  },
);

// 20 min staying streak
app.post(
  "/api/streak/complete",
  authMiddleware,
  roleMiddleware(["student"]),
  async (req, res) => {
    try {
      const userId = req.user.id;

      const streak = await updateLoginStreak(userId);

      console.log(`🔥 20-minute streak completed for user ${userId}`, streak);

      res.json({
        message: "20-minute streak completed",
        streak,
      });
    } catch (error) {
      console.error("❌ Streak update error:", error);

      res.status(500).json({
        message: "Failed to update streak",
      });
    }
  },
);

// student courses
app.get(
  "/api/student/courses",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const sql = `
      SELECT
        c.id,
        c.title,
        c.description,
        c.category,
        c.duration,

        sc.id AS enrollment_id,
        sc.status,
        sc.progress,
        sc.enrolled_at,
        sc.completed_at

      FROM courses c

      LEFT JOIN student_courses sc
        ON c.id = sc.course_id
        AND sc.user_id = ?

      ORDER BY c.id DESC
    `;

    db.query(sql, [req.user.id], (err, results) => {
      if (err) {
        console.log("Courses error:", err);

        return res.status(500).json({
          message: "Failed to fetch courses",
        });
      }

      res.json({
        courses: results,
      });
    });
  },
);

// enroll in a course
app.post(
  "/api/student/courses/:courseId/enroll",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const userId = req.user.id;
    const courseId = req.params.courseId;

    const courseSql = `
      SELECT id, title
      FROM courses
      WHERE id = ?
    `;

    db.query(courseSql, [courseId], (err, courseResults) => {
      if (err) {
        console.log("Course check error:", err);
        return res.status(500).json({
          message: "Database error while checking course",
        });
      }

      if (courseResults.length === 0) {
        return res.status(404).json({
          message: "Course not found",
        });
      }

      const courseTitle = courseResults[0].title;

      const enrollmentSql = `
        SELECT id, status
        FROM student_courses
        WHERE user_id = ? AND course_id = ?
      `;

      db.query(enrollmentSql, [userId, courseId], (err, enrollmentResults) => {
        if (err) {
          console.log("Enrollment check error:", err);
          return res.status(500).json({
            message: "Database error while checking enrollment",
          });
        }

        if (enrollmentResults.length > 0) {
          return res.status(409).json({
            message: "You are already enrolled in this course",
          });
        }

        const insertSql = `
          INSERT INTO student_courses
            (user_id, course_id, status, progress)
          VALUES (?, ?, 'enrolled', 0)
        `;

        db.query(insertSql, [userId, courseId], (err, result) => {
          if (err) {
            console.log("Enrollment insert error:", err);
            return res.status(500).json({
              message: "Failed to enroll in course",
            });
          }

          notifyAdmins(
            "Student Enrolled in Course",
            `${req.user.name || "A student"} enrolled in "${courseTitle}".`,
            "courseUpdates",
            "/admin/courses",
            (notificationErr) => {
              if (notificationErr) {
                console.log(
                  "Admin enrollment notification error:",
                  notificationErr,
                );
              }
            },
          );

          return res.status(201).json({
            message: "Successfully enrolled in course!",
            enrollment: {
              id: result.insertId,
              userId,
              courseId,
              status: "enrolled",
              progress: 0,
            },
          });
        });
      });
    });
  },
);

// get single course with lessons
app.get(
  "/api/student/courses/:courseId",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const { courseId } = req.params;
    const userId = req.user.id;

    const sql = `
      SELECT
        c.id,
        c.title,
        c.description,
        c.category,
        c.duration,
        sc.status,
        sc.progress,

        l.id AS lesson_id,
        l.title AS lesson_title,
        l.duration AS lesson_duration,
        l.content AS lesson_content,
        l.lesson_order,

        COALESCE(slp.completed, 0) AS lesson_completed,
        slp.completed_at

      FROM courses c

      LEFT JOIN student_courses sc
        ON c.id = sc.course_id
        AND sc.user_id = ?

      LEFT JOIN lessons l
        ON c.id = l.course_id

      LEFT JOIN student_lesson_progress slp
        ON l.id = slp.lesson_id
        AND slp.user_id = ?

      WHERE c.id = ?

      ORDER BY l.lesson_order ASC
    `;

    db.query(sql, [userId, userId, courseId], (err, results) => {
      if (err) {
        console.log("Course learning error:", err);

        return res.status(500).json({
          message: "Failed to fetch course",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Course not found",
        });
      }

      // Make sure student is enrolled
      if (!results[0].status) {
        return res.status(403).json({
          message: "You are not enrolled in this course",
        });
      }

      const course = {
        id: results[0].id,
        title: results[0].title,
        description: results[0].description,
        category: results[0].category,
        duration: results[0].duration,
        status: results[0].status,
        progress: results[0].progress,
      };

      const lessons = results
        .filter((row) => row.lesson_id !== null)
        .map((row) => ({
          id: row.lesson_id,
          title: row.lesson_title,
          duration: row.lesson_duration,
          content: row.lesson_content,
          lesson_order: row.lesson_order,
          completed: Boolean(row.lesson_completed),
          completed_at: row.completed_at,
        }));

      res.json({
        course,
        lessons,
      });
    });
  },
);

// student course complition
app.post(
  "/api/student/courses/:courseId/lessons/:lessonId/complete",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const { courseId, lessonId } = req.params;
    const userId = req.user.id;

    // 1. Check if the student is enrolled in this course
    const enrollmentSql = `
  SELECT sc.*, c.title AS course_title
  FROM student_courses sc
  JOIN courses c ON c.id = sc.course_id
  WHERE sc.user_id = ? AND sc.course_id = ?
`;

    db.query(enrollmentSql, [userId, courseId], (err, enrollmentResults) => {
      if (err) {
        console.log("Enrollment check error:", err);
        return res.status(500).json({
          message: "Failed to check enrollment",
        });
      }

      if (enrollmentResults.length === 0) {
        return res.status(403).json({
          message: "You are not enrolled in this course",
        });
      }

      // 2. Check that the lesson belongs to this course
      const lessonSql = `
        SELECT *
        FROM lessons
        WHERE id = ? AND course_id = ?
      `;

      db.query(lessonSql, [lessonId, courseId], (err, lessonResults) => {
        if (err) {
          console.log("Lesson check error:", err);
          return res.status(500).json({
            message: "Failed to check lesson",
          });
        }

        if (lessonResults.length === 0) {
          return res.status(404).json({
            message: "Lesson not found",
          });
        }

        // 3. Mark the lesson as completed
        const completeLessonSql = `
            INSERT INTO student_lesson_progress
              (user_id, lesson_id, completed, completed_at)
            VALUES (?, ?, TRUE, NOW())
            ON DUPLICATE KEY UPDATE
              completed = TRUE,
              completed_at = NOW()
          `;

        db.query(completeLessonSql, [userId, lessonId], (err) => {
          if (err) {
            console.log("Lesson completion error:", err);
            return res.status(500).json({
              message: "Failed to complete lesson",
            });
          }

          // 4. Count total lessons
          const totalLessonsSql = `
                SELECT COUNT(*) AS total_lessons
                FROM lessons
                WHERE course_id = ?
              `;

          db.query(totalLessonsSql, [courseId], (err, totalResults) => {
            if (err) {
              console.log("Total lessons error:", err);
              return res.status(500).json({
                message: "Failed to calculate progress",
              });
            }

            const totalLessons = totalResults[0].total_lessons;

            // 5. Count completed lessons
            const completedLessonsSql = `
                    SELECT COUNT(*) AS completed_lessons
                    FROM student_lesson_progress slp
                    JOIN lessons l
                      ON slp.lesson_id = l.id
                    WHERE slp.user_id = ?
                      AND l.course_id = ?
                      AND slp.completed = TRUE
                  `;

            db.query(
              completedLessonsSql,
              [userId, courseId],
              (err, completedResults) => {
                if (err) {
                  console.log("Completed lessons error:", err);

                  return res.status(500).json({
                    message: "Failed to calculate progress",
                  });
                }

                const completedLessons = completedResults[0].completed_lessons;

                // Avoid division by zero
                const progress =
                  totalLessons > 0
                    ? Math.round((completedLessons / totalLessons) * 100)
                    : 0;

                const courseCompleted =
                  totalLessons > 0 && completedLessons === totalLessons;

                // 6. Update student_courses
                const updateCourseSql = courseCompleted
                  ? `
                          UPDATE student_courses
                          SET
                            progress = 100,
                            status = 'completed',
                            completed_at = NOW()
                          WHERE user_id = ?
                            AND course_id = ?
                        `
                  : `
                          UPDATE student_courses
                          SET
                            progress = ?,
                            status = 'enrolled'
                          WHERE user_id = ?
                            AND course_id = ?
                        `;

                const updateParams = courseCompleted
                  ? [userId, courseId]
                  : [progress, userId, courseId];

                db.query(updateCourseSql, updateParams, (err) => {
                  if (err) {
                    console.log("Course progress update error:", err);

                    return res.status(500).json({
                      message: "Failed to update course progress",
                    });
                  }

                  // 7. Send updated information to React
                  const courseTitle = enrollmentResults[0].course_title;

                  const notificationTitle = courseCompleted
                    ? "Student Completed a Course"
                    : "Student Course Progress Updated";

                  const notificationMessage = courseCompleted
                    ? `${req.user.name || "A student"} completed "${courseTitle}".`
                    : `${req.user.name || "A student"} updated progress in "${courseTitle}" to ${progress}%.`;

                  notifyAdmins(
                    notificationTitle,
                    notificationMessage,
                    "courseUpdates",
                    "/admin/courses",
                    (notificationErr) => {
                      if (notificationErr) {
                        console.log(
                          "Admin course progress notification error:",
                          notificationErr,
                        );
                      }
                    },
                  );

                  return res.json({
                    message: "Lesson completed successfully",
                    lessonId: Number(lessonId),
                    progress,
                    completedLessons,
                    totalLessons,
                    courseCompleted,
                    status: courseCompleted ? "completed" : "enrolled",
                  });
                });
              },
            );
          });
        });
      });
    });
  },
);

// student assessment
app.get(
  "/api/student/assessments",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const userId = req.user.id;

    const sql = `
      SELECT
        a.id,
        a.course_id,
        a.title,
        a.type,
        a.description,
        a.total_marks,
        a.passing_marks,
        a.due_date,

        sc.status AS course_status,
        sc.progress,

        COALESCE(sa.status, 'not_started') AS status,
        sa.score,
        sa.attempted_at,
        sa.completed_at

      FROM assessments a

      INNER JOIN student_courses sc
        ON a.course_id = sc.course_id
        AND sc.user_id = ?

      LEFT JOIN student_assessments sa
        ON a.id = sa.assessment_id
        AND sa.user_id = ?

      ORDER BY a.due_date ASC
    `;

    db.query(sql, [userId, userId], (err, results) => {
      if (err) {
        console.log("Fetch assessments error:", err);

        return res.status(500).json({
          message: "Failed to fetch assessments",
        });
      }

      res.json(results);
    });
  },
);

// student assessment by id
app.get(
  "/api/student/assessments/:assessmentId",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const { assessmentId } = req.params;
    const userId = req.user.id;

    const sql = `
      SELECT
        a.id,
        a.course_id,
        a.title,
        a.type,
        a.description,
        a.total_marks,
        a.passing_marks,
        a.due_date,

        q.id AS question_id,
        q.question_text,
        q.option_a,
        q.option_b,
        q.option_c,
        q.option_d,
        q.marks,
        q.question_order

      FROM assessments a

      INNER JOIN student_courses sc
        ON a.course_id = sc.course_id
        AND sc.user_id = ?

      LEFT JOIN assessment_questions q
        ON a.id = q.assessment_id

      WHERE a.id = ?

      ORDER BY q.question_order ASC
    `;

    db.query(sql, [userId, assessmentId], (err, results) => {
      if (err) {
        console.log("Fetch assessment error:", err);

        return res.status(500).json({
          message: "Failed to fetch assessment",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message:
            "Assessment not found or you are not enrolled in this course",
        });
      }

      const assessment = {
        id: results[0].id,
        course_id: results[0].course_id,
        title: results[0].title,
        type: results[0].type,
        description: results[0].description,
        total_marks: results[0].total_marks,
        passing_marks: results[0].passing_marks,
        due_date: results[0].due_date,
      };

      const questions = results
        .filter((row) => row.question_id !== null)
        .map((row) => ({
          id: row.question_id,
          question_text: row.question_text,
          option_a: row.option_a,
          option_b: row.option_b,
          option_c: row.option_c,
          option_d: row.option_d,
          marks: row.marks,
          question_order: row.question_order,
        }));

      res.json({
        assessment,
        questions,
      });
    });
  },
);

// when student start the assessment
app.post(
  "/api/student/assessments/:assessmentId/start",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const { assessmentId } = req.params;
    const userId = req.user.id;

    // 1. Check that the assessment exists
    const assessmentSql = `
      SELECT *
      FROM assessments
      WHERE id = ?
    `;

    db.query(assessmentSql, [assessmentId], (err, assessmentResults) => {
      if (err) {
        console.log("Assessment check error:", err);
        return res.status(500).json({
          message: "Failed to check assessment",
        });
      }

      if (assessmentResults.length === 0) {
        return res.status(404).json({
          message: "Assessment not found",
        });
      }

      const assessment = assessmentResults[0];

      // 2. Check that the student is enrolled in the course
      const enrollmentSql = `
        SELECT *
        FROM student_courses
        WHERE user_id = ?
        AND course_id = ?
      `;

      db.query(
        enrollmentSql,
        [userId, assessment.course_id],
        (err, enrollmentResults) => {
          if (err) {
            console.log("Enrollment check error:", err);
            return res.status(500).json({
              message: "Failed to check enrollment",
            });
          }

          if (enrollmentResults.length === 0) {
            return res.status(403).json({
              message: "You are not enrolled in this course",
            });
          }

          // 3. Check if the course is completed
          const course = enrollmentResults[0];

          if (course.status !== "completed") {
            return res.status(403).json({
              message: "Complete the course before attempting this assessment",
            });
          }

          // 3. Check if the student already has an attempt
          const attemptSql = `
            SELECT *
            FROM student_assessments
            WHERE user_id = ?
            AND assessment_id = ?
          `;

          db.query(
            attemptSql,
            [userId, assessmentId],
            (err, attemptResults) => {
              if (err) {
                console.log("Attempt check error:", err);
                return res.status(500).json({
                  message: "Failed to check assessment attempt",
                });
              }

              // 4. If attempt already exists
              if (attemptResults.length > 0) {
                const attempt = attemptResults[0];

                return res.json({
                  message: "Assessment already started",
                  assessmentId: Number(assessmentId),
                  status: attempt.status,
                });
              }

              // 5. Create a new attempt
              const insertSql = `
                INSERT INTO student_assessments
                (
                  user_id,
                  assessment_id,
                  status,
                  attempted_at
                )
                VALUES (?, ?, 'in_progress', NOW())
              `;

              db.query(insertSql, [userId, assessmentId], (err, result) => {
                if (err) {
                  console.log("Start assessment error:", err);
                  return res.status(500).json({
                    message: "Failed to start assessment",
                  });
                }

                res.status(201).json({
                  message: "Assessment started successfully",
                  assessmentId: Number(assessmentId),
                  attemptId: result.insertId,
                  status: "in_progress",
                });
              });
            },
          );
        },
      );
    });
  },
);

// assessment after submit

app.post(
  "/api/student/assessments/:assessmentId/submit",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const { assessmentId } = req.params;
    const userId = req.user.id;
    const { answers } = req.body;

    if (!/^\d+$/.test(assessmentId) || Number(assessmentId) < 1) {
      return res.status(400).json({
        message: "Invalid assessment ID",
      });
    }

    if (!Array.isArray(answers)) {
      return res.status(400).json({
        message: "Answers must be an array",
      });
    }

    const attemptSql = `
      SELECT *
      FROM student_assessments
      WHERE user_id = ? AND assessment_id = ?
    `;

    db.query(attemptSql, [userId, assessmentId], (err, attemptResults) => {
      if (err) {
        console.log("Attempt check error:", err);

        return res.status(500).json({
          message: "Failed to check assessment attempt",
        });
      }

      if (attemptResults.length === 0) {
        return res.status(400).json({
          message: "You have not started this assessment",
        });
      }

      const attempt = attemptResults[0];

      if (attempt.status === "completed") {
        return res.status(400).json({
          message: "Assessment has already been submitted",
        });
      }

      const questionsSql = `
        SELECT id, correct_option, marks
        FROM assessment_questions
        WHERE assessment_id = ?
        ORDER BY question_order ASC
      `;

      db.query(questionsSql, [assessmentId], (err, questionResults) => {
        if (err) {
          console.log("Questions fetch error:", err);

          return res.status(500).json({
            message: "Failed to fetch assessment questions",
          });
        }

        if (questionResults.length === 0) {
          return res.status(400).json({
            message: "This assessment has no questions",
          });
        }

        let score = 0;

        questionResults.forEach((question) => {
          const studentAnswer = answers.find(
            (answer) => Number(answer.questionId) === Number(question.id),
          );

          if (
            studentAnswer &&
            studentAnswer.selectedOption === question.correct_option
          ) {
            score += question.marks;
          }
        });

        const assessmentSql = `
          SELECT title, total_marks, passing_marks
          FROM assessments
          WHERE id = ?
        `;

        db.query(assessmentSql, [assessmentId], (err, assessmentResults) => {
          if (err) {
            console.log("Assessment fetch error:", err);

            return res.status(500).json({
              message: "Failed to fetch assessment details",
            });
          }

          if (assessmentResults.length === 0) {
            return res.status(404).json({
              message: "Assessment not found",
            });
          }

          const assessment = assessmentResults[0];
          const passed = score >= assessment.passing_marks;

          const updateSql = `
              UPDATE student_assessments
              SET
                status = 'completed',
                score = ?,
                completed_at = NOW()
              WHERE user_id = ?
                AND assessment_id = ?
            `;

          db.query(updateSql, [score, userId, assessmentId], (err) => {
            if (err) {
              console.log("Assessment update error:", err);

              return res.status(500).json({
                message: "Failed to submit assessment",
              });
            }

            const studentName = req.user.name || "A student";

            const activityMessage =
              `${studentName} submitted "${assessment.title}" ` +
              `and scored ${score}/${assessment.total_marks}. ` +
              `Result: ${passed ? "Passed" : "Failed"}.`;

            logAdminActivity(
              "Assessment submitted",
              activityMessage,
              "assessment",
            );

            notifyAdmins(
              "Student Submitted Assessment",
              activityMessage,
              "assessmentUpdates",
              "/admin/assessments",
              (notificationErr) => {
                if (notificationErr) {
                  console.log(
                    "Admin assessment notification error:",
                    notificationErr,
                  );
                }
              },
            );

            return res.json({
              message: "Assessment submitted successfully",
              assessmentId: Number(assessmentId),
              score,
              totalMarks: assessment.total_marks,
              passingMarks: assessment.passing_marks,
              passed,
              status: "completed",
            });
          });
        });
      });
    });
  },
);

// assessment result
app.get(
  "/api/student/assessments/:assessmentId/result",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const { assessmentId } = req.params;
    const userId = req.user.id;

    const sql = `
      SELECT
        a.id AS assessment_id,
        a.title,
        a.total_marks,
        a.passing_marks,

        sa.score,
        sa.status,
        sa.attempted_at,
        sa.completed_at

      FROM student_assessments sa

      INNER JOIN assessments a
        ON sa.assessment_id = a.id

      WHERE sa.user_id = ?
      AND sa.assessment_id = ?
    `;

    db.query(sql, [userId, assessmentId], (err, results) => {
      if (err) {
        console.log("Fetch assessment result error:", err);

        return res.status(500).json({
          message: "Failed to fetch assessment result",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Assessment result not found",
        });
      }

      const result = results[0];

      if (result.status !== "completed") {
        return res.status(400).json({
          message: "Assessment has not been completed",
        });
      }

      const passed = result.score >= result.passing_marks;

      res.json({
        assessmentId: result.assessment_id,
        title: result.title,
        score: result.score,
        totalMarks: result.total_marks,
        passingMarks: result.passing_marks,
        passed,
        status: result.status,
        attemptedAt: result.attempted_at,
        completedAt: result.completed_at,
      });
    });
  },
);

// admin login
app.get("/api/admin", authMiddleware, roleMiddleware(["admin"]), (req, res) => {
  res.json({
    message: "Welcome Admin!",
    user: req.user,
  });
});

// admin- get all the student
app.get(
  "/api/admin/students",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT id, name, email
      FROM users
      WHERE role = 'student'
      ORDER BY name ASC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Fetch students error:", err);

        return res.status(500).json({
          message: "Failed to fetch students",
        });
      }

      res.json({
        students: results,
      });
    });
  },
);

// admin - get all courses
app.get(
  "/api/admin/courses",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT
        c.id,
        c.title,
        c.description,
        c.category,
        c.duration,
        c.created_at,
        COUNT(sc.id) AS enrolled_students
      FROM courses c
      LEFT JOIN student_courses sc
        ON c.id = sc.course_id
      GROUP BY
        c.id,
        c.title,
        c.description,
        c.category,
        c.duration,
        c.created_at
      ORDER BY c.id DESC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Admin courses error:", err);

        return res.status(500).json({
          message: "Failed to fetch courses",
        });
      }

      res.json({
        courses: results,
      });
    });
  },
);

// Admin - Add Course

app.post(
  "/api/admin/courses",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { title, description, category, duration } = req.body;

    if (!title || !description || !category || !duration) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const sql = `
      INSERT INTO courses
      (title, description, category, duration)
      VALUES (?, ?, ?, ?)
    `;

    db.query(sql, [title, description, category, duration], (err, result) => {
      if (err) {
        console.error("Add course error:", err);

        return res.status(500).json({
          message: "Failed to add course",
        });
      }

      const courseId = result.insertId;

      logAdminActivity(
        "New course added",
        `The course "${title}" was added to the portal.`,
        "course",
      );

      const studentSql = `
        SELECT id
        FROM users
        WHERE role = 'student'
      `;

      db.query(studentSql, (studentError, students) => {
        if (studentError) {
          console.error(
            "Failed to fetch students for course notification:",
            studentError,
          );

          return res.status(201).json({
            message: "Course added successfully",
            courseId,
          });
        }

        students.forEach((student) => {
          createNotification(
            student.id,
            "New Course Available",
            `A new course, "${title}", has been added. Explore it now!`,
            "courseUpdates",
            "/student/courses",
            (notificationError) => {
              if (notificationError) {
                console.error(
                  "Failed to notify student about new course:",
                  notificationError,
                );
              }
            },
          );
        });

        return res.status(201).json({
          message: "Course added successfully",
          courseId,
        });
      });
    });
  },
);

// Admin - Update Course

app.put(
  "/api/admin/courses/:courseId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { courseId } = req.params;
    const { title, description, category, duration } = req.body;

    if (!/^\d+$/.test(courseId) || Number(courseId) < 1) {
      return res.status(400).json({
        message: "Invalid course ID",
      });
    }

    if (!title || !description || !category || !duration) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const sql = `
      UPDATE courses
      SET title = ?, description = ?, category = ?, duration = ?
      WHERE id = ?
    `;

    db.query(
      sql,
      [title, description, category, duration, courseId],
      (err, result) => {
        if (err) {
          console.error("Update course error:", err);

          return res.status(500).json({
            message: "Failed to update course",
          });
        }

        if (result.affectedRows === 0) {
          const checkSql = "SELECT id FROM courses WHERE id = ?";

          return db.query(checkSql, [courseId], (checkError, courses) => {
            if (checkError) {
              console.error("Check course error:", checkError);

              return res.status(500).json({
                message: "Failed to verify course",
              });
            }

            if (courses.length === 0) {
              return res.status(404).json({
                message: "Course not found",
              });
            }

            finishCourseUpdate();
          });
        }

        finishCourseUpdate();

        function finishCourseUpdate() {
          logAdminActivity(
            "Course updated",
            `The course "${title}" was updated.`,
            "course",
          );

          const studentSql = `
            SELECT id
            FROM users
            WHERE role = 'student'
          `;

          db.query(studentSql, (studentError, students) => {
            if (studentError) {
              console.error(
                "Failed to fetch students for course update notification:",
                studentError,
              );

              return res.status(200).json({
                message: "Course updated successfully",
              });
            }

            students.forEach((student) => {
              createNotification(
                student.id,
                "Course Updated",
                `The course "${title}" has been updated. Check out the latest details.`,
                "courseUpdates",
                "/student/courses",
                (notificationError) => {
                  if (notificationError) {
                    console.error(
                      "Failed to notify student about course update:",
                      notificationError,
                    );
                  }
                },
              );
            });

            return res.status(200).json({
              message: "Course updated successfully",
            });
          });
        }
      },
    );
  },
);

// Admin - Delete Course

app.delete(
  "/api/admin/courses/:courseId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { courseId } = req.params;

    if (!/^\d+$/.test(courseId) || Number(courseId) < 1) {
      return res.status(400).json({
        message: "Invalid course ID",
      });
    }

    const getCourseSql = `
      SELECT id, title
      FROM courses
      WHERE id = ?
      LIMIT 1
    `;

    db.query(getCourseSql, [courseId], (err, courses) => {
      if (err) {
        console.error("Fetch course error:", err);

        return res.status(500).json({
          message: "Failed to retrieve course",
        });
      }

      if (courses.length === 0) {
        return res.status(404).json({
          message: "Course not found",
        });
      }

      const courseTitle = courses[0].title;

      const deleteSql = `
        DELETE FROM courses
        WHERE id = ?
      `;

      db.query(deleteSql, [courseId], (deleteError, result) => {
        if (deleteError) {
          console.error("Delete course error:", deleteError);

          return res.status(500).json({
            message: "Failed to delete course",
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Course not found",
          });
        }

        logAdminActivity(
          "Course removed",
          `The course "${courseTitle}" was removed from the portal.`,
          "course",
        );

        const studentsSql = `
          SELECT id
          FROM users
          WHERE role = 'student'
        `;

        db.query(studentsSql, (studentsError, students) => {
          if (studentsError) {
            console.error(
              "Fetch students for course notification error:",
              studentsError,
            );

            return res.status(200).json({
              message: "Course deleted successfully",
              notificationCreated: false,
            });
          }

          if (students.length === 0) {
            return res.status(200).json({
              message: "Course deleted successfully",
              notificationCreated: true,
            });
          }

          let remaining = students.length;
          let hasError = false;

          students.forEach((student) => {
            createNotification(
              student.id,
              "Course Removed",
              `The course "${courseTitle}" has been removed from the portal.`,
              "courseUpdates",
              "/student/courses",
              (notificationError) => {
                if (notificationError) {
                  hasError = true;

                  console.error(
                    "Failed to notify student about course deletion:",
                    notificationError,
                  );
                }

                remaining -= 1;

                if (remaining === 0) {
                  return res.status(200).json({
                    message: "Course deleted successfully",
                    notificationCreated: !hasError,
                  });
                }
              },
            );
          });
        });
      });
    });
  },
);

// admin - get single course with lessons
app.get(
  "/api/admin/courses/:courseId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { courseId } = req.params;

    const courseSql = `
      SELECT
        id,
        title,
        description,
        category,
        duration,
        created_at
      FROM courses
      WHERE id = ?
    `;

    db.query(courseSql, [courseId], (err, courseResults) => {
      if (err) {
        console.log("Admin course error:", err);

        return res.status(500).json({
          message: "Failed to fetch course",
        });
      }

      if (courseResults.length === 0) {
        return res.status(404).json({
          message: "Course not found",
        });
      }

      const lessonSql = `
        SELECT
          id,
          course_id,
          title,
          duration,
          content,
          lesson_order
        FROM lessons
        WHERE course_id = ?
        ORDER BY lesson_order ASC
      `;

      db.query(lessonSql, [courseId], (err, lessonResults) => {
        if (err) {
          console.log("Admin lessons error:", err);

          return res.status(500).json({
            message: "Failed to fetch lessons",
          });
        }

        res.json({
          course: courseResults[0],
          lessons: lessonResults,
        });
      });
    });
  },
);

// admin - add lesson
app.post(
  "/api/admin/courses/:courseId/lessons",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { courseId } = req.params;
    const { title, duration, content, lesson_order } = req.body;

    if (!title || !duration || !content || !lesson_order) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const sql = `
      INSERT INTO lessons
      (course_id, title, duration, content, lesson_order)
      VALUES (?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [courseId, title, duration, content, lesson_order],
      (err, result) => {
        if (err) {
          console.log("Add lesson error:", err);

          return res.status(500).json({
            message: "Failed to add lesson",
          });
        }

        res.status(201).json({
          message: "Lesson added successfully",
          lessonId: result.insertId,
        });
      },
    );
  },
);

// admin - update lesson
app.put(
  "/api/admin/courses/:courseId/lessons/:lessonId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { courseId, lessonId } = req.params;
    const { title, duration, content, lesson_order } = req.body;

    if (!title || !duration || !content || !lesson_order) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    const sql = `
      UPDATE lessons
      SET
        title = ?,
        duration = ?,
        content = ?,
        lesson_order = ?
      WHERE id = ?
      AND course_id = ?
    `;

    db.query(
      sql,
      [title, duration, content, lesson_order, lessonId, courseId],
      (err, result) => {
        if (err) {
          console.log("Update lesson error:", err);

          return res.status(500).json({
            message: "Failed to update lesson",
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Lesson not found",
          });
        }

        res.json({
          message: "Lesson updated successfully",
        });
      },
    );
  },
);

// admin - delete lesson
app.delete(
  "/api/admin/courses/:courseId/lessons/:lessonId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { courseId, lessonId } = req.params;

    const sql = `
      DELETE FROM lessons
      WHERE id = ?
      AND course_id = ?
    `;

    db.query(sql, [lessonId, courseId], (err, result) => {
      if (err) {
        console.log("Delete lesson error:", err);

        return res.status(500).json({
          message: "Failed to delete lesson",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Lesson not found",
        });
      }

      res.json({
        message: "Lesson deleted successfully",
      });
    });
  },
);

// ==========================================
// ADMIN - GET ALL STUDENT DOCUMENTS
// ==========================================
app.get(
  "/api/admin/documents",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT
        sd.id,
        sd.user_id,
        sd.document_type,
        sd.file_name,
        sd.file_path,
        sd.status,
        sd.rejection_reason,
        sd.uploaded_at,
        sd.verified_at,
        u.name,
        u.email
      FROM student_documents sd
      JOIN users u
        ON sd.user_id = u.id
      ORDER BY sd.uploaded_at DESC, sd.id DESC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error("Admin documents error:", err);

        return res.status(500).json({
          message: "Failed to fetch documents",
        });
      }

      return res.status(200).json({
        documents: results,
      });
    });
  },
);

// ==========================================
// ADMIN - VIEW AN UPLOADED DOCUMENT
// ==========================================
app.get(
  "/api/admin/documents/:documentId/file",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { documentId } = req.params;

    // Validate document ID
    if (!/^\d+$/.test(documentId) || Number(documentId) < 1) {
      return res.status(400).json({
        message: "Invalid document ID",
      });
    }

    const sql = `
      SELECT file_path, file_name, status
      FROM student_documents
      WHERE id = ?
      LIMIT 1
    `;

    db.query(sql, [documentId], (err, results) => {
      if (err) {
        console.error("View document error:", err);

        return res.status(500).json({
          message: "Failed to fetch document",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Document not found",
        });
      }

      const document = results[0];

      if (!document.file_path) {
        return res.status(404).json({
          message: "This document has not been uploaded yet",
        });
      }

      const filePath = resolveUploadedDocumentPath(document.file_path);

      if (!filePath) {
        return res.status(404).json({
          message: "Document file path is invalid",
        });
      }

      res.sendFile(filePath, (err) => {
        if (err) {
          console.error("Send document error:", err);

          if (!res.headersSent) {
            return res.status(404).json({
              message: "Document file not found",
            });
          }
        }
      });
    });
  },
);

// ==========================================
// ADMIN - UPDATE DOCUMENT STATUS
// ==========================================
app.put(
  "/api/admin/documents/:documentId/status",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { documentId } = req.params;
    const { status, rejection_reason } = req.body;

    if (!/^\d+$/.test(documentId) || Number(documentId) < 1) {
      return res.status(400).json({
        message: "Invalid document ID",
      });
    }

    const allowedStatuses = ["under_review", "verified", "rejected"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid document status",
      });
    }

    if (
      status === "rejected" &&
      (typeof rejection_reason !== "string" || !rejection_reason.trim())
    ) {
      return res.status(400).json({
        message: "Rejection reason is required",
      });
    }

    let sql;
    let values;

    if (status === "verified") {
      sql = `
        UPDATE student_documents
        SET
          status = ?,
          rejection_reason = NULL,
          verified_at = NOW()
        WHERE id = ?
          AND file_path IS NOT NULL
          AND file_path <> ''
          AND status IN ('uploaded', 'under_review', 'verified')
      `;

      values = [status, documentId];
    } else if (status === "rejected") {
      sql = `
        UPDATE student_documents
        SET
          status = ?,
          rejection_reason = ?,
          verified_at = NULL
        WHERE id = ?
          AND file_path IS NOT NULL
          AND file_path <> ''
          AND status IN ('uploaded', 'under_review', 'verified')
      `;

      values = [status, rejection_reason.trim(), documentId];
    } else {
      sql = `
        UPDATE student_documents
        SET
          status = ?,
          rejection_reason = NULL,
          verified_at = NULL
        WHERE id = ?
          AND file_path IS NOT NULL
          AND file_path <> ''
          AND status IN ('uploaded', 'under_review')
      `;

      values = [status, documentId];
    }

    db.query(sql, values, (err, result) => {
      if (err) {
        console.error("Update document status error:", err);

        return res.status(500).json({
          message: "Failed to update document status",
        });
      }

      if (result.affectedRows === 0) {
        const checkSql = `
          SELECT id, file_path, status
          FROM student_documents
          WHERE id = ?
          LIMIT 1
        `;

        return db.query(checkSql, [documentId], (checkErr, rows) => {
          if (checkErr) {
            console.error("Document status check error:", checkErr);

            return res.status(500).json({
              message: "Failed to verify document status",
            });
          }

          if (rows.length === 0) {
            return res.status(404).json({
              message: "Document not found",
            });
          }

          if (!rows[0].file_path) {
            return res.status(400).json({
              message: "This document has not been uploaded yet",
            });
          }

          return res.status(409).json({
            message: "This document cannot be moved to the selected status",
          });
        });
      }

      const getStudentSql = `
        SELECT
          sd.user_id,
          sd.document_type,
          u.name AS student_name
        FROM student_documents sd
        JOIN users u ON u.id = sd.user_id
        WHERE sd.id = ?
        LIMIT 1
      `;

      db.query(getStudentSql, [documentId], (studentError, rows) => {
        if (studentError || rows.length === 0) {
          console.error(
            "Document updated, but student details could not be retrieved:",
            studentError,
          );

          return res.status(200).json({
            message: "Document status updated successfully",
            status,
            notificationCreated: false,
          });
        }

        const studentId = rows[0].user_id;
        const documentType = rows[0].document_type;
        const studentName = rows[0].student_name || "A student";

        const activityTitles = {
          verified: "Document verified",
          rejected: "Document rejected",
          under_review: "Document under review",
        };

        const activityDescriptions = {
          verified: `${documentType} belonging to ${studentName} was verified by admin.`,
          rejected: `${documentType} belonging to ${studentName} was rejected by admin.`,
          under_review: `${documentType} belonging to ${studentName} was moved under review by admin.`,
        };

        logAdminActivity(
          activityTitles[status],
          activityDescriptions[status],
          "document",
        );

        let notificationTitle;
        let notificationMessage;

        if (status === "verified") {
          notificationTitle = "Document Verified";
          notificationMessage = `${documentType} has been verified successfully.`;
        } else if (status === "rejected") {
          notificationTitle = "Document Rejected";
          const reason = rejection_reason.trim();

          notificationMessage = reason
            ? `${documentType} was rejected. Reason: ${reason}`
            : `${documentType} was rejected. Please contact the placement team for more information.`;
        } else {
          notificationTitle = "Document Under Review";
          notificationMessage = `${documentType} is now under review.`;
        }

        createNotification(
          studentId,
          notificationTitle,
          notificationMessage,
          "studentActivity",
          "/student/upload",
          (notificationError) => {
            if (notificationError) {
              console.error("Failed to notify student:", notificationError);
            }

            return res.status(200).json({
              message: "Document status updated successfully",
              status,
              notificationCreated: !notificationError,
            });
          },
        );
      });
    });
  },
);

// document static api
app.get(
  "/api/admin/document-stats",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT
        COUNT(*) AS totalDocuments,
        SUM(CASE WHEN status = 'uploaded' THEN 1 ELSE 0 END) AS pendingDocuments,
        SUM(CASE WHEN status = 'under_review' THEN 1 ELSE 0 END) AS underReviewDocuments,
        SUM(CASE WHEN status = 'verified' THEN 1 ELSE 0 END) AS verifiedDocuments,
        SUM(CASE WHEN status = 'rejected' THEN 1 ELSE 0 END) AS rejectedDocuments
      FROM student_documents
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Document statistics error:", err);
        return res.status(500).json({
          message: "Failed to fetch document statistics",
        });
      }

      const stats = results[0];

      res.json({
        stats: {
          totalDocuments: Number(stats.totalDocuments) || 0,
          pendingDocuments: Number(stats.pendingDocuments) || 0,
          underReviewDocuments: Number(stats.underReviewDocuments) || 0,
          verifiedDocuments: Number(stats.verifiedDocuments) || 0,
          rejectedDocuments: Number(stats.rejectedDocuments) || 0,
        },
      });
    });
  },
);

// stats cards for admin
app.get(
  "/api/admin/stats",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'student') AS totalStudents,
        (SELECT COUNT(*) FROM courses) AS totalCourses,
        (SELECT COUNT(*) FROM assessments) AS totalAssessments,
        (SELECT COUNT(*) FROM users WHERE role = 'faculty') AS totalFaculty
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Admin stats error:", err);

        return res.status(500).json({
          message: "Failed to fetch admin statistics",
        });
      }

      res.json({
        stats: results[0],
      });
    });
  },
);

// admin register the student
app.post(
  "/api/admin/students",
  authMiddleware,
  roleMiddleware(["admin"]),
  async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    try {
      // Check if email already exists
      const checkSql = `
        SELECT id
        FROM users
        WHERE email = ?
      `;

      db.query(checkSql, [email], async (err, results) => {
        if (err) {
          console.log("Check student error:", err);

          return res.status(500).json({
            message: "Failed to check student",
          });
        }

        if (results.length > 0) {
          return res.status(409).json({
            message: "A user with this email already exists",
          });
        }

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        const insertSql = `
          INSERT INTO users (
            name,
            email,
            password,
            role
          )
          VALUES (?, ?, ?, 'student')
        `;

        db.query(insertSql, [name, email, hashedPassword], (err, result) => {
          if (err) {
            console.log("Add student error:", err);

            return res.status(500).json({
              message: "Failed to create student",
            });
          }

          const activitySql = `
    INSERT INTO admin_activity_logs
    (title, description, category)
    VALUES (?, ?, ?)
  `;

          db.query(
            activitySql,
            [
              "New student added",
              `Admin added ${name} to the student portal.`,
              "student",
            ],
            (activityErr) => {
              if (activityErr) {
                console.log("Activity log error:", activityErr);
              }
            },
          );

          return res.status(201).json({
            message: "Student created successfully",
            student: {
              id: result.insertId,
              name,
              email,
              role: "student",
            },
          });
        });
      });
    } catch (error) {
      console.log("Add student error:", error);

      return res.status(500).json({
        message: "Failed to create student",
      });
    }
  },
);

// Admin edit a student
app.put(
  "/api/admin/students/:studentId",
  authMiddleware,
  roleMiddleware(["admin"]),
  async (req, res) => {
    const { studentId } = req.params;
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    try {
      // Check if another user already has this email
      const checkSql = `
        SELECT id
        FROM users
        WHERE email = ?
          AND id != ?
      `;

      db.query(checkSql, [email, studentId], (err, results) => {
        if (err) {
          console.log("Check student email error:", err);

          return res.status(500).json({
            message: "Failed to check email",
          });
        }

        if (results.length > 0) {
          return res.status(409).json({
            message: "A user with this email already exists",
          });
        }

        // Update only name and email. Password cannot be changed here.
        const sql = `
          UPDATE users
          SET name = ?, email = ?
          WHERE id = ?
            AND role = 'student'
        `;

        db.query(sql, [name, email, studentId], (err, result) => {
          if (err) {
            console.log("Update student error:", err);

            return res.status(500).json({
              message: "Failed to update student",
            });
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({
              message: "Student not found",
            });
          }

          return res.json({
            message: "Student updated successfully",
          });
        });
      });
    } catch (error) {
      console.log("Update student error:", error);

      return res.status(500).json({
        message: "Failed to update student",
      });
    }
  },
);

// admin delete a student
app.delete(
  "/api/admin/students/:studentId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { studentId } = req.params;

    const sql = `
      DELETE FROM users
      WHERE id = ?
        AND role = 'student'
    `;

    db.query(sql, [studentId], (err, result) => {
      if (err) {
        console.log("Delete student error:", err);

        return res.status(500).json({
          message: "Failed to delete student",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Student not found",
        });
      }

      res.json({
        message: "Student deleted successfully",
      });
    });
  },
);

// admin get all the assessments
app.get(
  "/api/admin/assessments",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT
        a.id,
        a.course_id,
        a.title,
        a.type,
        a.description,
        a.total_marks,
        a.passing_marks,
        a.due_date,
        a.created_at,
        c.title AS course_title
      FROM assessments a
      JOIN courses c ON a.course_id = c.id
      ORDER BY a.created_at DESC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Fetch assessments error:", err);

        return res.status(500).json({
          message: "Failed to fetch assessments",
        });
      }

      res.json({
        assessments: results,
      });
    });
  },
);

// admin create assessment

app.post(
  "/api/admin/assessments",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const {
      courseId,
      title,
      type,
      description,
      totalMarks,
      passingMarks,
      dueDate,
    } = req.body;

    if (!courseId || !title || !type || !totalMarks || !passingMarks) {
      return res.status(400).json({
        message:
          "Course, title, type, total marks and passing marks are required",
      });
    }

    const allowedTypes = ["quiz", "practical", "assignment", "final"];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid assessment type",
      });
    }

    const sql = `
      INSERT INTO assessments (
        course_id,
        title,
        type,
        description,
        total_marks,
        passing_marks,
        due_date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        courseId,
        title,
        type,
        description || null,
        totalMarks,
        passingMarks,
        dueDate || null,
      ],
      (err, result) => {
        if (err) {
          console.log("Create assessment error:", err);

          return res.status(500).json({
            message: "Failed to create assessment",
          });
        }

        logAdminActivity(
          "Assessment created",
          `The ${type} assessment "${title}" was created.`,
          "assessment",
        );

        const studentSql = `
          SELECT DISTINCT sc.user_id
          FROM student_courses sc
          WHERE sc.course_id = ?
        `;

        db.query(studentSql, [courseId], (studentErr, students) => {
          if (studentErr) {
            console.log(
              "Assessment notification recipients error:",
              studentErr,
            );
          } else {
            students.forEach((student) => {
              createNotification(
                student.user_id,
                "New Assessment Available",
                `A new ${type} assessment, "${title}", has been added to your course.`,
                "assessmentUpdates",
                "/student/assessments",
                (notificationErr) => {
                  if (notificationErr) {
                    console.log(
                      "Assessment notification error:",
                      notificationErr,
                    );
                  }
                },
              );
            });
          }

          return res.status(201).json({
            message: "Assessment created successfully",
            assessment: {
              id: result.insertId,
              courseId,
              title,
              type,
              description: description || null,
              totalMarks,
              passingMarks,
              dueDate: dueDate || null,
            },
          });
        });
      },
    );
  },
);

//  admin get one assessment by id
app.get(
  "/api/admin/assessments/:assessmentId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { assessmentId } = req.params;

    const sql = `
      SELECT
        a.id,
        a.course_id,
        a.title,
        a.type,
        a.description,
        a.total_marks,
        a.passing_marks,
        a.due_date,
        a.created_at,
        c.title AS course_title
      FROM assessments a
      JOIN courses c ON a.course_id = c.id
      WHERE a.id = ?
    `;

    db.query(sql, [assessmentId], (err, results) => {
      if (err) {
        console.log("Fetch assessment error:", err);

        return res.status(500).json({
          message: "Failed to fetch assessment",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Assessment not found",
        });
      }

      res.json({
        assessment: results[0],
      });
    });
  },
);

// admin edit assessment

app.put(
  "/api/admin/assessments/:assessmentId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { assessmentId } = req.params;

    const {
      courseId,
      title,
      type,
      description,
      totalMarks,
      passingMarks,
      dueDate,
    } = req.body;

    if (!/^\d+$/.test(assessmentId) || Number(assessmentId) < 1) {
      return res.status(400).json({
        message: "Invalid assessment ID",
      });
    }

    if (!courseId || !title || !type || !totalMarks || !passingMarks) {
      return res.status(400).json({
        message:
          "Course, title, type, total marks and passing marks are required",
      });
    }

    const allowedTypes = ["quiz", "practical", "assignment", "final"];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid assessment type",
      });
    }

    const sql = `
      UPDATE assessments
      SET
        course_id = ?,
        title = ?,
        type = ?,
        description = ?,
        total_marks = ?,
        passing_marks = ?,
        due_date = ?
      WHERE id = ?
    `;

    db.query(
      sql,
      [
        courseId,
        title,
        type,
        description || null,
        totalMarks,
        passingMarks,
        dueDate || null,
        assessmentId,
      ],
      (err, result) => {
        if (err) {
          console.log("Update assessment error:", err);

          return res.status(500).json({
            message: "Failed to update assessment",
          });
        }

        if (result.affectedRows === 0) {
          const checkSql = `
            SELECT id
            FROM assessments
            WHERE id = ?
          `;

          return db.query(
            checkSql,
            [assessmentId],
            (checkError, assessments) => {
              if (checkError) {
                console.log("Assessment check error:", checkError);

                return res.status(500).json({
                  message: "Failed to verify assessment",
                });
              }

              if (assessments.length === 0) {
                return res.status(404).json({
                  message: "Assessment not found",
                });
              }

              finishUpdate();
            },
          );
        }

        finishUpdate();

        function finishUpdate() {
          logAdminActivity(
            "Assessment updated",
            `The assessment "${title}" was updated.`,
            "assessment",
          );

          const studentSql = `
            SELECT DISTINCT sc.user_id
            FROM student_courses sc
            WHERE sc.course_id = ?
          `;

          db.query(studentSql, [courseId], (studentErr, students) => {
            if (studentErr) {
              console.log(
                "Assessment update notification recipients error:",
                studentErr,
              );
            } else {
              students.forEach((student) => {
                createNotification(
                  student.user_id,
                  "Assessment Updated",
                  `The assessment "${title}" has been updated. Please check the latest details.`,
                  "assessmentUpdates",
                  "/student/assessments",
                  (notificationErr) => {
                    if (notificationErr) {
                      console.log(
                        "Assessment update notification error:",
                        notificationErr,
                      );
                    }
                  },
                );
              });
            }

            return res.json({
              message: "Assessment updated successfully",
            });
          });
        }
      },
    );
  },
);

//  admin delete assessment

app.delete(
  "/api/admin/assessments/:assessmentId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { assessmentId } = req.params;

    if (!/^\d+$/.test(assessmentId) || Number(assessmentId) < 1) {
      return res.status(400).json({
        message: "Invalid assessment ID",
      });
    }

    const assessmentSql = `
      SELECT course_id, title
      FROM assessments
      WHERE id = ?
    `;

    db.query(assessmentSql, [assessmentId], (err, assessments) => {
      if (err) {
        console.log("Assessment lookup error:", err);

        return res.status(500).json({
          message: "Failed to fetch assessment",
        });
      }

      if (assessments.length === 0) {
        return res.status(404).json({
          message: "Assessment not found",
        });
      }

      const { course_id: courseId, title } = assessments[0];

      const studentSql = `
        SELECT DISTINCT user_id
        FROM student_courses
        WHERE course_id = ?
      `;

      db.query(studentSql, [courseId], (studentErr, students) => {
        if (studentErr) {
          console.log(
            "Assessment deletion recipient lookup error:",
            studentErr,
          );

          return res.status(500).json({
            message: "Failed to fetch enrolled students",
          });
        }

        const deleteSql = `
          DELETE FROM assessments
          WHERE id = ?
        `;

        db.query(deleteSql, [assessmentId], (deleteErr, result) => {
          if (deleteErr) {
            console.log("Delete assessment error:", deleteErr);

            return res.status(500).json({
              message: "Failed to delete assessment",
            });
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({
              message: "Assessment not found",
            });
          }

          logAdminActivity(
            "Assessment removed",
            `The assessment "${title}" was removed from the portal.`,
            "assessment",
          );

          students.forEach((student) => {
            createNotification(
              student.user_id,
              "Assessment Removed",
              `The assessment "${title}" has been removed from your course.`,
              "assessmentUpdates",
              "/student/assessments",
              (notificationErr) => {
                if (notificationErr) {
                  console.log(
                    "Assessment deletion notification error:",
                    notificationErr,
                  );
                }
              },
            );
          });

          return res.json({
            message: "Assessment deleted successfully",
          });
        });
      });
    });
  },
);

// admin add a question to assessment
app.post(
  "/api/admin/assessments/:assessmentId/questions",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { assessmentId } = req.params;

    const {
      questionText,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption,
      marks,
      questionOrder,
    } = req.body;

    // Required fields
    if (
      !questionText ||
      !optionA ||
      !optionB ||
      !optionC ||
      !optionD ||
      !correctOption ||
      !marks ||
      !questionOrder
    ) {
      return res.status(400).json({
        message: "All question fields are required",
      });
    }

    // Validate correct option
    const allowedOptions = ["A", "B", "C", "D"];

    if (!allowedOptions.includes(correctOption)) {
      return res.status(400).json({
        message: "Correct option must be A, B, C or D",
      });
    }

    // Check that assessment exists
    const checkSql = `
      SELECT id
      FROM assessments
      WHERE id = ?
    `;

    db.query(checkSql, [assessmentId], (err, results) => {
      if (err) {
        console.log("Check assessment error:", err);

        return res.status(500).json({
          message: "Failed to check assessment",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Assessment not found",
        });
      }

      const sql = `
        INSERT INTO assessment_questions (
          assessment_id,
          question_text,
          option_a,
          option_b,
          option_c,
          option_d,
          correct_option,
          marks,
          question_order
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          assessmentId,
          questionText,
          optionA,
          optionB,
          optionC,
          optionD,
          correctOption,
          marks,
          questionOrder,
        ],
        (err, result) => {
          if (err) {
            console.log("Add question error:", err);

            return res.status(500).json({
              message: "Failed to add question",
            });
          }

          res.status(201).json({
            message: "Question added successfully",
            question: {
              id: result.insertId,
              assessmentId,
              questionText,
              optionA,
              optionB,
              optionC,
              optionD,
              correctOption,
              marks,
              questionOrder,
            },
          });
        },
      );
    });
  },
);

// admin get the question from an assessment
app.get(
  "/api/admin/assessments/:assessmentId/questions",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { assessmentId } = req.params;

    const sql = `
      SELECT
        id,
        assessment_id,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option,
        marks,
        question_order,
        created_at
      FROM assessment_questions
      WHERE assessment_id = ?
      ORDER BY question_order ASC
    `;

    db.query(sql, [assessmentId], (err, results) => {
      if (err) {
        console.log("Fetch questions error:", err);

        return res.status(500).json({
          message: "Failed to fetch questions",
        });
      }

      res.json({
        questions: results,
      });
    });
  },
);

// admin update the question
app.put(
  "/api/admin/questions/:questionId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { questionId } = req.params;

    const {
      questionText,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption,
      marks,
      questionOrder,
    } = req.body;

    if (
      !questionText ||
      !optionA ||
      !optionB ||
      !optionC ||
      !optionD ||
      !correctOption ||
      !marks ||
      !questionOrder
    ) {
      return res.status(400).json({
        message: "All question fields are required",
      });
    }

    const allowedOptions = ["A", "B", "C", "D"];

    if (!allowedOptions.includes(correctOption)) {
      return res.status(400).json({
        message: "Correct option must be A, B, C or D",
      });
    }

    if (marks <= 0 || questionOrder <= 0) {
      return res.status(400).json({
        message: "Marks and question order must be greater than 0",
      });
    }

    const checkSql = `
      SELECT id
      FROM assessment_questions
      WHERE id = ?
    `;

    db.query(checkSql, [questionId], (err, results) => {
      if (err) {
        console.log("Check question error:", err);
        return res.status(500).json({
          message: "Failed to check question",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Question not found",
        });
      }

      const sql = `
        UPDATE assessment_questions
        SET
          question_text = ?,
          option_a = ?,
          option_b = ?,
          option_c = ?,
          option_d = ?,
          correct_option = ?,
          marks = ?,
          question_order = ?
        WHERE id = ?
      `;

      db.query(
        sql,
        [
          questionText,
          optionA,
          optionB,
          optionC,
          optionD,
          correctOption,
          marks,
          questionOrder,
          questionId,
        ],
        (err) => {
          if (err) {
            console.log("Update question error:", err);
            return res.status(500).json({
              message: "Failed to update question",
            });
          }

          res.json({
            message: "Question updated successfully",
          });
        },
      );
    });
  },
);

// admin delete the question
app.delete(
  "/api/admin/questions/:questionId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { questionId } = req.params;

    const sql = `
      DELETE FROM assessment_questions
      WHERE id = ?
    `;

    db.query(sql, [questionId], (err, result) => {
      if (err) {
        console.log("Delete question error:", err);
        return res.status(500).json({
          message: "Failed to delete question",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Question not found",
        });
      }

      res.json({
        message: "Question deleted successfully",
      });
    });
  },
);

// admin get the student performance
app.get(
  "/api/admin/student-performance",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT
        u.id,
        u.name,
        u.email,

        /* Course information */
        (
          SELECT COUNT(*)
          FROM student_courses sc
          WHERE sc.user_id = u.id
        ) AS totalCourses,

        (
          SELECT COUNT(*)
          FROM student_courses sc
          WHERE sc.user_id = u.id
            AND sc.status = 'completed'
        ) AS completedCourses,

        (
          SELECT COALESCE(ROUND(AVG(sc.progress), 0), 0)
          FROM student_courses sc
          WHERE sc.user_id = u.id
        ) AS courseProgress,

        /* Assessment information */
        (
          SELECT COUNT(*)
          FROM student_assessments sa
          WHERE sa.user_id = u.id
        ) AS totalAssessments,

        (
          SELECT COUNT(*)
          FROM student_assessments sa
          WHERE sa.user_id = u.id
            AND sa.status = 'completed'
        ) AS completedAssessments,

        (
          SELECT COALESCE(
            ROUND(
              SUM(sa.score) / NULLIF(SUM(a.total_marks), 0) * 100,
              0
            ),
            0
          )
          FROM student_assessments sa
          JOIN assessments a
            ON sa.assessment_id = a.id
          WHERE sa.user_id = u.id
            AND sa.status = 'completed'
        ) AS assessmentAverage

      FROM users u
      WHERE u.role = 'student'
      ORDER BY u.name ASC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Student performance error:", err);

        return res.status(500).json({
          message: "Failed to fetch student performance",
        });
      }

      res.json({
        students: results,
      });
    });
  },
);

// admin getting the report data for individual student
app.get(
  "/api/admin/student-performance/:studentId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { studentId } = req.params;

    // 1. Get student information
    const studentSql = `
      SELECT id, name, email
      FROM users
      WHERE id = ?
        AND role = 'student'
    `;

    db.query(studentSql, [studentId], (err, studentResults) => {
      if (err) {
        console.log("Student report error:", err);
        return res.status(500).json({
          message: "Failed to fetch student",
        });
      }

      if (studentResults.length === 0) {
        return res.status(404).json({
          message: "Student not found",
        });
      }

      const student = studentResults[0];

      // 2. Get student's courses
      const coursesSql = `
        SELECT
          sc.course_id AS id,
          c.title,
          c.category,
          c.duration,
          sc.status,
          sc.progress,
          sc.enrolled_at,
          sc.completed_at
        FROM student_courses sc
        JOIN courses c
          ON sc.course_id = c.id
        WHERE sc.user_id = ?
        ORDER BY c.title ASC
      `;

      db.query(coursesSql, [studentId], (err, courses) => {
        if (err) {
          console.log("Student courses report error:", err);
          return res.status(500).json({
            message: "Failed to fetch student courses",
          });
        }

        // 3. Get student's assessments
        const assessmentsSql = `
  SELECT
    sa.id,
    a.id AS assessment_id,
    a.course_id,
    c.title AS course_title,
    a.title,
    a.type,
    a.total_marks,
    a.passing_marks,
    a.due_date,

    COALESCE(sa.status, 'pending') AS status,

    sa.score,
    sa.attempted_at,
    sa.completed_at,

    CASE
      WHEN sa.status = 'completed'
        AND sa.score IS NOT NULL
        AND a.total_marks > 0
      THEN ROUND((sa.score / a.total_marks) * 100, 0)
      ELSE NULL
    END AS percentage

  FROM student_courses sc

  JOIN courses c
    ON sc.course_id = c.id

  JOIN assessments a
    ON a.course_id = c.id

  LEFT JOIN student_assessments sa
    ON sa.assessment_id = a.id
    AND sa.user_id = ?

  WHERE sc.user_id = ?

  ORDER BY a.due_date ASC, a.title ASC
`;
        db.query(assessmentsSql, [studentId, studentId], (err, assessments) => {
          if (err) {
            console.log("Student assessments report error:", err);

            return res.status(500).json({
              message: "Failed to fetch student assessments",
            });
          }

          // 4. Calculate overall summary
          const totalCourses = courses.length;

          const completedCourses = courses.filter(
            (course) => course.status === "completed",
          ).length;

          const courseProgress =
            totalCourses > 0
              ? Math.round(
                  courses.reduce(
                    (sum, course) => sum + Number(course.progress || 0),
                    0,
                  ) / totalCourses,
                )
              : 0;

          const totalAssessments = assessments.length;

          const completedAssessments = assessments.filter(
            (assessment) => assessment.status === "completed",
          ).length;

          const completedWithScores = assessments.filter(
            (assessment) =>
              assessment.status === "completed" && assessment.score !== null,
          );

          const assessmentAverage =
            completedWithScores.length > 0
              ? Math.round(
                  completedWithScores.reduce(
                    (sum, assessment) =>
                      sum + Number(assessment.percentage || 0),
                    0,
                  ) / completedWithScores.length,
                )
              : 0;

          // 5. Send complete report
          res.json({
            student,

            summary: {
              totalCourses,
              completedCourses,
              courseProgress,

              totalAssessments,
              completedAssessments,
              assessmentAverage,
            },

            courses,

            assessments,
          });
        });
      });
    });
  },
);

// admin get all the faculty
app.get(
  "/api/admin/faculty",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT
        id,
        name,
        email,
        role,
        created_at
      FROM users
      WHERE role = 'faculty'
      ORDER BY name ASC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Faculty fetch error:", err);

        return res.status(500).json({
          message: "Failed to fetch faculty",
        });
      }

      res.json({
        faculty: results,
      });
    });
  },
);

// admin add the faculty
app.post(
  "/api/admin/faculty",
  authMiddleware,
  roleMiddleware(["admin"]),
  async (req, res) => {
    const { name, email, password } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Name, email and password are required",
      });
    }

    try {
      const checkSql = `
        SELECT id
        FROM users
        WHERE email = ?
      `;

      db.query(checkSql, [email], async (err, results) => {
        if (err) {
          console.log("Faculty email check error:", err);
          return res.status(500).json({
            message: "Failed to check email",
          });
        }

        if (results.length > 0) {
          return res.status(400).json({
            message: "Email already exists",
          });
        }

        const hashedPassword = await bcrypt.hash(password, 10);

        const insertSql = `
          INSERT INTO users
          (name, email, password, role)
          VALUES (?, ?, ?, 'faculty')
        `;

        db.query(insertSql, [name, email, hashedPassword], (err, result) => {
          if (err) {
            console.log("Add faculty error:", err);
            return res.status(500).json({
              message: "Failed to create faculty",
            });
          }

          logAdminActivity(
            "Faculty added",
            `Admin added a new faculty member: ${name}.`,
            "faculty",
          );

          notifyAdmins(
            "New Faculty Added",
            `${name} has been added as a faculty member.`,
            "studentActivity",
            "/admin/faculty",
          );

          const newFaculty = {
            id: result.insertId,
            name,
            email,
            role: "faculty",
          };

          res.status(201).json({
            message: "Faculty created successfully",
            faculty: newFaculty,
          });
        });
      });
    } catch (error) {
      console.log("Add faculty error:", error);
      res.status(500).json({
        message: "Failed to create faculty",
      });
    }
  },
);

// Admin edit or update a faculty
app.put(
  "/api/admin/faculty/:facultyId",
  authMiddleware,
  roleMiddleware(["admin"]),
  async (req, res) => {
    const { facultyId } = req.params;
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    try {
      const checkSql = `
        SELECT id
        FROM users
        WHERE email = ?
          AND id != ?
      `;

      db.query(checkSql, [email, facultyId], (err, results) => {
        if (err) {
          console.log("Faculty email check error:", err);
          return res.status(500).json({
            message: "Failed to check email",
          });
        }

        if (results.length > 0) {
          return res.status(400).json({
            message: "Email already exists",
          });
        }

        const sql = `
          UPDATE users
          SET name = ?, email = ?
          WHERE id = ?
            AND role = 'faculty'
        `;

        const values = [name, email, facultyId];

        db.query(sql, values, (err, result) => {
          if (err) {
            console.log("Update faculty error:", err);
            return res.status(500).json({
              message: "Failed to update faculty",
            });
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({
              message: "Faculty not found",
            });
          }

          logAdminActivity(
            "Faculty updated",
            `Admin updated the details of faculty member: ${name}.`,
            "faculty",
          );

          notifyAdmins(
            "Faculty Updated",
            `The details of faculty member ${name} have been updated.`,
            "studentActivity",
            "/admin/faculty",
          );

          return res.json({
            message: "Faculty updated successfully",
            faculty: {
              id: Number(facultyId),
              name,
              email,
              role: "faculty",
            },
          });
        });
      });
    } catch (error) {
      console.log("Update faculty error:", error);
      return res.status(500).json({
        message: "Failed to update faculty",
      });
    }
  },
);
// admin delete a faculty
app.delete(
  "/api/admin/faculty/:facultyId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { facultyId } = req.params;

    const sql = `
      DELETE FROM users
      WHERE id = ?
        AND role = 'faculty'
    `;

    db.query(sql, [facultyId], (err, result) => {
      if (err) {
        console.log("Delete faculty error:", err);
        return res.status(500).json({
          message: "Failed to delete faculty",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Faculty not found",
        });
      }

      logAdminActivity(
        "Faculty deleted",
        `Admin deleted faculty member with ID ${facultyId}.`,
        "faculty",
      );

      notifyAdmins(
        "Faculty Deleted",
        `Faculty member with ID ${facultyId} has been deleted.`,
        "studentActivity",
        "/admin/faculty",
      );

      res.json({
        message: "Faculty deleted successfully",
      });
    });
  },
);

// admin get all the event
app.get(
  "/api/admin/events",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT
        e.id,
        e.title,
        e.description,
        e.event_type,
        e.location,
        e.event_date,
        e.start_time,
        e.end_time,
        e.registration_deadline,
        e.capacity,
        e.created_by,
        e.created_at,
        u.name AS created_by_name,

        (
          SELECT COUNT(*)
          FROM event_registrations er
          WHERE er.event_id = e.id
            AND er.status = 'registered'
        ) AS registration_count

      FROM events e

      JOIN users u
        ON e.created_by = u.id

      ORDER BY e.event_date ASC, e.start_time ASC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Events fetch error:", err);

        return res.status(500).json({
          message: "Failed to fetch events",
        });
      }

      res.json({
        events: results,
      });
    });
  },
);

// admin create an event
app.post(
  "/api/admin/events",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const {
      title,
      description,
      event_type,
      location,
      event_date,
      start_time,
      end_time,
      registration_deadline,
      capacity,
    } = req.body;

    if (!title || !event_type || !event_date || !start_time) {
      return res.status(400).json({
        message: "Title, event type, event date and start time are required",
      });
    }

    const sql = `
      INSERT INTO events (
        title,
        description,
        event_type,
        location,
        event_date,
        start_time,
        end_time,
        registration_deadline,
        capacity,
        created_by
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const values = [
      title,
      description || null,
      event_type,
      location || null,
      event_date,
      start_time,
      end_time || null,
      registration_deadline || null,
      capacity || null,
      req.user.id,
    ];

    db.query(sql, values, (err, result) => {
      if (err) {
        console.log("Create event error:", err);

        return res.status(500).json({
          message: "Failed to create event",
        });
      }

      logAdminActivity(
        "Event created",
        `Admin created a new event: ${title}.`,
        "event",
      );

      const studentSql = `
        SELECT id
        FROM users
        WHERE role = 'student'
      `;

      db.query(studentSql, (studentErr, students) => {
        if (studentErr) {
          console.log("Event notification recipients error:", studentErr);
        } else {
          students.forEach((student) => {
            createNotification(
              student.id,
              "New Event Available",
              `A new event, "${title}", has been announced. Check the details and registration deadline.`,
              "eventUpdates",
              "/student/events",
              (notificationErr) => {
                if (notificationErr) {
                  console.log(
                    "Event creation notification error:",
                    notificationErr,
                  );
                }
              },
            );
          });
        }
      });

      return res.status(201).json({
        message: "Event created successfully",
        event: {
          id: result.insertId,
          title,
          description: description || null,
          event_type,
          location: location || null,
          event_date,
          start_time,
          end_time: end_time || null,
          registration_deadline: registration_deadline || null,
          capacity: capacity || null,
          created_by: req.user.id,
        },
      });
    });
  },
);

// admin gets one event by id
app.get(
  "/api/admin/events/:eventId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { eventId } = req.params;

    const sql = `
      SELECT
        e.id,
        e.title,
        e.description,
        e.event_type,
        e.location,
        e.event_date,
        e.start_time,
        e.end_time,
        e.registration_deadline,
        e.capacity,
        e.created_by,
        e.created_at,
        u.name AS created_by_name,

        (
          SELECT COUNT(*)
          FROM event_registrations er
          WHERE er.event_id = e.id
            AND er.status = 'registered'
        ) AS registration_count

      FROM events e

      JOIN users u
        ON e.created_by = u.id

      WHERE e.id = ?
    `;

    db.query(sql, [eventId], (err, results) => {
      if (err) {
        console.log("Event fetch error:", err);

        return res.status(500).json({
          message: "Failed to fetch event",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      res.json({
        event: results[0],
      });
    });
  },
);

// admin edit and update event
app.put(
  "/api/admin/events/:eventId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { eventId } = req.params;

    const {
      title,
      description,
      event_type,
      location,
      event_date,
      start_time,
      end_time,
      registration_deadline,
      capacity,
    } = req.body;

    if (!title || !event_type || !event_date || !start_time) {
      return res.status(400).json({
        message: "Title, event type, event date and start time are required",
      });
    }

    const sql = `
      UPDATE events
      SET
        title = ?,
        description = ?,
        event_type = ?,
        location = ?,
        event_date = ?,
        start_time = ?,
        end_time = ?,
        registration_deadline = ?,
        capacity = ?
      WHERE id = ?
    `;

    const values = [
      title,
      description || null,
      event_type,
      location || null,
      event_date,
      start_time,
      end_time || null,
      registration_deadline || null,
      capacity || null,
      eventId,
    ];

    db.query(sql, values, (err, result) => {
      if (err) {
        console.log("Update event error:", err);

        return res.status(500).json({
          message: "Failed to update event",
        });
      }

      if (result.affectedRows === 0) {
        const checkSql = "SELECT id FROM events WHERE id = ?";

        return db.query(checkSql, [eventId], (checkErr, rows) => {
          if (checkErr) {
            console.log("Event existence check error:", checkErr);

            return res.status(500).json({
              message: "Failed to verify event",
            });
          }

          if (rows.length === 0) {
            return res.status(404).json({
              message: "Event not found",
            });
          }

          sendEventUpdateNotifications();
        });
      }

      sendEventUpdateNotifications();

      function sendEventUpdateNotifications() {
        logAdminActivity(
          "Event updated",
          `Admin updated the event: ${title}.`,
          "event",
        );

        const studentSql = `
          SELECT id
          FROM users
          WHERE role = 'student'
        `;

        db.query(studentSql, (studentErr, students) => {
          if (studentErr) {
            console.log("Event update recipients error:", studentErr);
          } else {
            students.forEach((student) => {
              createNotification(
                student.id,
                "Event Updated",
                `The event "${title}" has been updated. Please check the latest details.`,
                "eventUpdates",
                "/student/events",
                (notificationErr) => {
                  if (notificationErr) {
                    console.log(
                      "Event update notification error:",
                      notificationErr,
                    );
                  }
                },
              );
            });
          }
        });

        return res.json({
          message: "Event updated successfully",
        });
      }
    });
  },
);

// admin delete the event
app.delete(
  "/api/admin/events/:eventId",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { eventId } = req.params;

    const eventSql = `
      SELECT id, title
      FROM events
      WHERE id = ?
    `;

    db.query(eventSql, [eventId], (err, events) => {
      if (err) {
        console.log("Event lookup error:", err);

        return res.status(500).json({
          message: "Failed to fetch event",
        });
      }

      if (events.length === 0) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      const eventTitle = events[0].title;

      const studentsSql = `
        SELECT DISTINCT user_id
        FROM event_registrations
        WHERE event_id = ?
          AND status = 'registered'
      `;

      db.query(studentsSql, [eventId], (studentErr, students) => {
        if (studentErr) {
          console.log("Event registrants lookup error:", studentErr);

          return res.status(500).json({
            message: "Failed to fetch event registrants",
          });
        }

        const deleteSql = `
          DELETE FROM events
          WHERE id = ?
        `;

        db.query(deleteSql, [eventId], (deleteErr, result) => {
          if (deleteErr) {
            console.log("Delete event error:", deleteErr);

            return res.status(500).json({
              message: "Failed to delete event",
            });
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({
              message: "Event not found",
            });
          }

          logAdminActivity(
            "Event deleted",
            `Admin deleted the event: ${eventTitle}.`,
            "event",
          );

          students.forEach((student) => {
            createNotification(
              student.user_id,
              "Event Cancelled",
              `The event "${eventTitle}" has been cancelled or removed.`,
              "eventUpdates",
              "/student/events",
              (notificationErr) => {
                if (notificationErr) {
                  console.log(
                    "Event deletion notification error:",
                    notificationErr,
                  );
                }
              },
            );
          });

          return res.json({
            message: "Event deleted successfully",
          });
        });
      });
    });
  },
);
// admin get the registered student
app.get(
  "/api/admin/events/:eventId/registrations",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const { eventId } = req.params;

    const sql = `
      SELECT
        er.id,
        er.user_id,
        u.name,
        u.email,
        er.status,
        er.registered_at

      FROM event_registrations er

      JOIN users u
        ON er.user_id = u.id

      WHERE er.event_id = ?
        AND er.status = 'registered'

      ORDER BY er.registered_at ASC
    `;

    db.query(sql, [eventId], (err, results) => {
      if (err) {
        console.log("Event registrations error:", err);

        return res.status(500).json({
          message: "Failed to fetch event registrations",
        });
      }

      res.json({
        registrations: results,
      });
    });
  },
);

// Admin: Get Profile

app.get(
  "/api/admin/profile",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const adminId = req.user.id;

    const sql = `
      SELECT
        id,
        name,
        email,
        role,
        created_at
      FROM users
      WHERE id = ?
        AND role = 'admin'
    `;

    db.query(sql, [adminId], (err, results) => {
      if (err) {
        console.log("Admin profile fetch error:", err);

        return res.status(500).json({
          message: "Failed to fetch admin profile",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Admin not found",
        });
      }

      res.json({
        admin: results[0],
      });
    });
  },
);

// Admin: Update Profile

app.put(
  "/api/admin/profile",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const adminId = req.user.id;
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail) {
      return res.status(400).json({
        message: "Name and email cannot be empty",
      });
    }

    const updateSql = `
      UPDATE users
      SET name = ?, email = ?
      WHERE id = ?
        AND role = 'admin'
    `;

    db.query(updateSql, [trimmedName, trimmedEmail, adminId], (err, result) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({
            message: "This email is already in use",
          });
        }

        console.log("Admin profile update error:", err);

        return res.status(500).json({
          message: "Failed to update admin profile",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Admin not found",
        });
      }

      const selectSql = `
          SELECT id, name, email, role, created_at
          FROM users
          WHERE id = ?
            AND role = 'admin'
        `;

      db.query(selectSql, [adminId], (selectErr, results) => {
        if (selectErr) {
          console.log("Updated admin profile fetch error:", selectErr);

          return res.status(500).json({
            message: "Profile updated, but failed to fetch updated details",
          });
        }

        res.json({
          message: "Profile updated successfully",
          admin: results[0],
        });
      });
    });
  },
);

// Admin: Change Password

app.put(
  "/api/admin/profile/password",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const adminId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must contain at least 8 characters",
      });
    }

    const sql = `
      SELECT password
      FROM users
      WHERE id = ?
        AND role = 'admin'
    `;

    db.query(sql, [adminId], async (err, results) => {
      if (err) {
        console.log("Admin password fetch error:", err);

        return res.status(500).json({
          message: "Failed to verify current password",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Admin not found",
        });
      }

      try {
        const isMatch = await bcrypt.compare(
          currentPassword,
          results[0].password,
        );

        if (!isMatch) {
          return res.status(400).json({
            message: "Current password is incorrect",
          });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const updateSql = `
          UPDATE users
          SET password = ?
          WHERE id = ?
            AND role = 'admin'
        `;

        db.query(updateSql, [hashedPassword, adminId], (updateErr, result) => {
          if (updateErr) {
            console.log("Admin password update error:", updateErr);

            return res.status(500).json({
              message: "Failed to update password",
            });
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({
              message: "Admin not found",
            });
          }

          res.json({
            message: "Password changed successfully",
          });
        });
      } catch (error) {
        console.log("Admin password change error:", error);

        return res.status(500).json({
          message: "Failed to change password",
        });
      }
    });
  },
);

// student change password
app.put(
  "/api/profile/change-password",
  authMiddleware,
  roleMiddleware(["student"]),
  async (req, res) => {
    try {
      const { currentPassword, newPassword, confirmPassword } = req.body;
      const userId = req.user.id;

      if (!currentPassword || !newPassword || !confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "All password fields are required.",
        });
      }

      if (newPassword !== confirmPassword) {
        return res.status(400).json({
          success: false,
          message: "New passwords do not match.",
        });
      }

      if (newPassword.length < 8) {
        return res.status(400).json({
          success: false,
          message: "Password must be at least 8 characters long.",
        });
      }

      db.query(
        "SELECT password FROM users WHERE id = ?",
        [userId],
        async (err, results) => {
          if (err) {
            console.error(err);
            return res.status(500).json({
              success: false,
              message: "Database error.",
            });
          }

          if (results.length === 0) {
            return res.status(404).json({
              success: false,
              message: "User not found.",
            });
          }

          const isMatch = await bcrypt.compare(
            currentPassword,
            results[0].password,
          );

          if (!isMatch) {
            return res.status(400).json({
              success: false,
              message: "Current password is incorrect.",
            });
          }

          const hashedPassword = await bcrypt.hash(newPassword, 10);

          db.query(
            "UPDATE users SET password = ? WHERE id = ?",
            [hashedPassword, userId],
            (updateErr) => {
              if (updateErr) {
                console.error(updateErr);
                return res.status(500).json({
                  success: false,
                  message: "Failed to update password.",
                });
              }

              res.json({
                success: true,
                message: "Password changed successfully!",
              });
            },
          );
        },
      );
    } catch (error) {
      console.error("Change password error:", error);

      res.status(500).json({
        success: false,
        message: "Something went wrong.",
      });
    }
  },
);

// --------------------------------
// STUDENT EVENTS API
// --------------------------------

// student get all events
app.get(
  "/api/student/events",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const studentId = req.user.id;

    const sql = `
      SELECT
        e.id,
        e.title,
        e.description,
        e.event_type,
        e.location,
        e.event_date,
        e.start_time,
        e.end_time,
        e.registration_deadline,
        e.capacity,
        e.created_by,
        e.created_at,
        u.name AS created_by_name,
        (
          SELECT COUNT(*)
          FROM event_registrations er
          WHERE er.event_id = e.id
            AND er.status = 'registered'
        ) AS registration_count,
        (
          SELECT COUNT(*)
          FROM event_registrations er_user
          WHERE er_user.event_id = e.id
            AND er_user.user_id = ?
            AND er_user.status = 'registered'
        ) AS is_registered
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      ORDER BY e.event_date ASC, e.start_time ASC
    `;

    db.query(sql, [studentId], (err, results) => {
      if (err) {
        console.log("Student fetch events error:", err);
        return res.status(500).json({
          message: "Failed to fetch events",
        });
      }

      res.json({
        events: results,
      });
    });
  },
);

// student get single event details
app.get(
  "/api/student/events/:eventId",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const { eventId } = req.params;
    const studentId = req.user.id;

    const sql = `
      SELECT
        e.id,
        e.title,
        e.description,
        e.event_type,
        e.location,
        e.event_date,
        e.start_time,
        e.end_time,
        e.registration_deadline,
        e.capacity,
        e.created_by,
        e.created_at,
        u.name AS created_by_name,
        (
          SELECT COUNT(*)
          FROM event_registrations er
          WHERE er.event_id = e.id
            AND er.status = 'registered'
        ) AS registration_count,
        (
          SELECT COUNT(*)
          FROM event_registrations er_user
          WHERE er_user.event_id = e.id
            AND er_user.user_id = ?
            AND er_user.status = 'registered'
        ) AS is_registered
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      WHERE e.id = ?
    `;

    db.query(sql, [studentId, eventId], (err, results) => {
      if (err) {
        console.log("Student fetch event detail error:", err);
        return res.status(500).json({
          message: "Failed to fetch event details",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      res.json({
        event: results[0],
      });
    });
  },
);

// student register for an event

app.post(
  "/api/student/events/:eventId/register",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const { eventId } = req.params;
    const studentId = req.user.id;

    const checkSql = `
      SELECT
        e.id,
        e.title,
        e.capacity,
        e.registration_deadline,
        (
          SELECT COUNT(*)
          FROM event_registrations er
          WHERE er.event_id = e.id
            AND er.status = 'registered'
        ) AS registration_count,
        (
          SELECT COUNT(*)
          FROM event_registrations er_user
          WHERE er_user.event_id = e.id
            AND er_user.user_id = ?
            AND er_user.status = 'registered'
        ) AS is_registered
      FROM events e
      WHERE e.id = ?
    `;

    db.query(checkSql, [studentId, eventId], (err, results) => {
      if (err) {
        console.log("Check event error:", err);
        return res.status(500).json({
          message: "Failed to verify event",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      const event = results[0];

      if (event.is_registered > 0) {
        return res.status(400).json({
          message: "You are already registered for this event",
        });
      }

      if (
        event.capacity !== null &&
        event.capacity !== undefined &&
        event.registration_count >= event.capacity
      ) {
        return res.status(400).json({
          message: "Event is already full",
        });
      }

      if (event.registration_deadline) {
        const deadline = new Date(event.registration_deadline);
        const today = new Date();

        if (today > deadline) {
          return res.status(400).json({
            message: "Registration deadline has passed",
          });
        }
      }

      const regSql = `
        INSERT INTO event_registrations
          (event_id, user_id, status, registered_at)
        VALUES (?, ?, 'registered', NOW())
        ON DUPLICATE KEY UPDATE
          status = 'registered',
          registered_at = NOW()
      `;

      db.query(regSql, [eventId, studentId], (insertErr) => {
        if (insertErr) {
          console.log("Register event error:", insertErr);
          return res.status(500).json({
            message: "Failed to register for event",
          });
        }

        notifyAdmins(
          "Student Registered for Event",
          `${req.user.name || "A student"} registered for "${event.title}".`,
          "eventUpdates",
          "/admin/events",
          (notificationErr) => {
            if (notificationErr) {
              console.log(
                "Admin event registration notification error:",
                notificationErr,
              );
            }
          },
        );

        return res.status(201).json({
          message: "Registered successfully",
        });
      });
    });
  },
);

// student cancel registration for an event

app.delete(
  "/api/student/events/:eventId/register",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const { eventId } = req.params;
    const studentId = req.user.id;

    const eventSql = `
      SELECT title
      FROM events
      WHERE id = ?
    `;

    db.query(eventSql, [eventId], (eventErr, events) => {
      if (eventErr) {
        console.log("Event lookup error:", eventErr);
        return res.status(500).json({
          message: "Failed to fetch event",
        });
      }

      if (events.length === 0) {
        return res.status(404).json({
          message: "Event not found",
        });
      }

      const eventTitle = events[0].title;

      const sql = `
        UPDATE event_registrations
        SET status = 'cancelled'
        WHERE event_id = ?
          AND user_id = ?
          AND status = 'registered'
      `;

      db.query(sql, [eventId, studentId], (err, result) => {
        if (err) {
          console.log("Cancel registration error:", err);
          return res.status(500).json({
            message: "Failed to cancel registration",
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Registration not found",
          });
        }

        notifyAdmins(
          "Student Cancelled Event Registration",
          `${req.user.name || "A student"} cancelled registration for "${eventTitle}".`,
          "eventUpdates",
          "/admin/events",
          (notificationErr) => {
            if (notificationErr) {
              console.log(
                "Admin event cancellation notification error:",
                notificationErr,
              );
            }
          },
        );

        return res.json({
          message: "Registration cancelled successfully",
        });
      });
    });
  },
);

// ==========================================
// GET STUDENT ACTIVITIES
// ==========================================

app.get(
  "/api/student/activities",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const userId = req.user.id;

    const sql = `
            SELECT
                sd.id,
                sd.document_type AS title,
                'Documents' AS category,
                sd.status,
                sd.file_name AS issuer,
                sd.rejection_reason AS description,
                sd.uploaded_at AS activityDate,
                'document' AS activityType
            FROM student_documents sd
            WHERE sd.user_id = ?

            UNION ALL

            SELECT
                sc.id,
                c.title AS title,
                'Courses' AS category,
                sc.status,
                'QuantiFyd' AS issuer,
                CASE
                    WHEN sc.status = 'completed'
                    THEN 'You completed this course.'
                    ELSE 'You enrolled in this course.'
                END AS description,
                CASE
                    WHEN sc.status = 'completed'
                    THEN COALESCE(sc.completed_at, sc.enrolled_at)
                    ELSE sc.enrolled_at
                END AS activityDate,
                'course' AS activityType
            FROM student_courses sc
            JOIN courses c ON sc.course_id = c.id
            WHERE sc.user_id = ?

            UNION ALL

            SELECT
                sa.id,
                a.title AS title,
                'Assessments' AS category,
                sa.status,
                'QuantiFyd' AS issuer,
                CASE
                    WHEN sa.status = 'completed'
                    THEN CONCAT('Assessment completed. Score: ', sa.score)
                    ELSE 'You started this assessment.'
                END AS description,
                COALESCE(sa.completed_at, sa.attempted_at, sa.created_at) AS activityDate,
                'assessment' AS activityType
            FROM student_assessments sa
            JOIN assessments a ON sa.assessment_id = a.id
            WHERE sa.user_id = ?
            AND sa.status IN ('in_progress', 'completed')

            UNION ALL

            SELECT
                er.id,
                e.title AS title,
                'Events' AS category,
                er.status,
                'QuantiFyd Events' AS issuer,
                CASE
                    WHEN er.status = 'registered'
                    THEN 'You registered for this event.'
                    ELSE 'You cancelled this event registration.'
                END AS description,
                er.registered_at AS activityDate,
                'event' AS activityType
            FROM event_registrations er
            JOIN events e ON er.event_id = e.id
            WHERE er.user_id = ?

            ORDER BY activityDate DESC
        `;

    db.query(sql, [userId, userId, userId, userId], (err, results) => {
      if (err) {
        console.error("Activities Error:", err);
        return res.status(500).json({
          success: false,
          message: "Failed to fetch activities.",
        });
      }

      const documents = results.filter(
        (activity) => activity.activityType === "document",
      );

      res.status(200).json({
        success: true,

        stats: {
          totalActivities: results.length,

          verified: documents.filter((a) => a.status === "verified").length,

          pending: documents.filter((a) =>
            ["uploaded", "under_review", "required"].includes(a.status),
          ).length,

          rejected: documents.filter((a) => a.status === "rejected").length,
        },

        activities: results,
      });
    });
  },
);

// faculty login
app.get(
  "/api/faculty",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    res.json({
      message: "Welcome Faculty!",
      user: req.user,
    });
  },
);

// recent activities in dashboard
app.get(
  "/api/admin/recent-activity",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT id, title, description, category, created_at
      FROM admin_activity_logs
      ORDER BY created_at DESC
      LIMIT 5 
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Recent activity error:", err);
        return res.status(500).json({
          message: "Failed to fetch recent activities",
        });
      }

      res.json({ activities: results });
    });
  },
);

// graph
app.get(
  "/api/admin/student-enrollment-analytics",
  authMiddleware,
  roleMiddleware(["admin"]),
  (req, res) => {
    const sql = `
      SELECT
        DATE_FORMAT(created_at, '%Y-%m') AS month,
        COUNT(*) AS total
      FROM users
      WHERE role = 'student'
        AND created_at >= DATE_SUB(CURDATE(), INTERVAL 11 MONTH)
      GROUP BY DATE_FORMAT(created_at, '%Y-%m')
      ORDER BY month ASC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Student enrollment analytics error:", err);

        return res.status(500).json({
          message: "Failed to fetch enrollment analytics",
        });
      }

      res.json({ analytics: results });
    });
  },
);

// upcoming task
app.get(
  "/api/student/upcoming-tasks",
  authMiddleware,
  roleMiddleware(["student"]),
  (req, res) => {
    const userId = req.user.id;

    const sql = `
      SELECT *
      FROM (
        SELECT
          sd.id,
          sd.document_type AS title,
          'document' AS taskType,
          NULL AS dueDate,
          'Upload this required document' AS description
        FROM student_documents sd
        WHERE sd.user_id = ?
          AND sd.status = 'required'

        UNION ALL

        SELECT
          sa.id,
          a.title,
          'assessment' AS taskType,
          a.due_date AS dueDate,
          'Complete this pending assessment' AS description
        FROM student_assessments sa
        JOIN assessments a ON sa.assessment_id = a.id
        WHERE sa.user_id = ?
          AND sa.status = 'pending'

        UNION ALL

        SELECT
          er.id,
          e.title,
          'event' AS taskType,
          e.event_date AS dueDate,
          'Upcoming registered event' AS description
        FROM event_registrations er
        JOIN events e ON er.event_id = e.id
        WHERE er.user_id = ?
          AND er.status = 'registered'
          AND e.event_date >= CURDATE()
      ) AS tasks
      ORDER BY
        dueDate IS NULL ASC,
        dueDate ASC
    `;

    db.query(sql, [userId, userId, userId], (err, results) => {
      if (err) {
        console.error("Upcoming tasks error:", err);
        return res.status(500).json({
          success: false,
          message: "Failed to fetch upcoming tasks",
        });
      }

      res.json({
        success: true,
        tasks: results,
      });
    });
  },
);

// placement login
app.get(
  "/api/placement",
  authMiddleware,
  roleMiddleware(["placement"]),
  (req, res) => {
    res.json({
      message: "Welcome Placement!",
      user: req.user,
    });
  },
);

// FACULTY DASHBOARD APIS

// Faculty: Get all students and their performance
app.get(
  "/api/faculty/students",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const sql = `
      SELECT
        u.id,
        u.name,
        u.email,
        u.created_at,

        /* Total enrolled courses */
        (
          SELECT COUNT(*)
          FROM student_courses sc
          WHERE sc.user_id = u.id
        ) AS enrolledCourses,

        /* Average assessment score */
        (
          SELECT COALESCE(
            ROUND(
              SUM(sa.score) / NULLIF(SUM(a.total_marks), 0) * 100,
              0
            ),
            0
          )
          FROM student_assessments sa
          JOIN assessments a
            ON sa.assessment_id = a.id
          WHERE sa.user_id = u.id
            AND sa.status = 'completed'
        ) AS avgScore

      FROM users u
      WHERE u.role = 'student'
      ORDER BY u.name ASC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Faculty students error:", err);

        return res.status(500).json({
          message: "Failed to fetch students",
        });
      }

      return res.json({
        students: results,
      });
    });
  },
);

// Faculty: Get dashboard statistics
app.get(
  "/api/faculty/stats",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const sql = `
      SELECT
        (
          SELECT COUNT(*)
          FROM users
          WHERE role = 'student'
        ) AS totalStudents,

        (
          SELECT COUNT(*)
          FROM courses
        ) AS totalCourses,

        (
          SELECT COUNT(*)
          FROM assessments
        ) AS totalAssessments,

        (
          SELECT COUNT(*)
          FROM student_documents
          WHERE status = 'under_review'
        ) AS pendingVerifications
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Faculty stats error:", err);

        return res.status(500).json({
          message: "Failed to fetch faculty dashboard statistics",
        });
      }

      return res.json({
        stats: results[0],
      });
    });
  },
);

// Faculty: Get all courses with enrollment and lesson counts
app.get(
  "/api/faculty/courses",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const sql = `
      SELECT
        c.id,
        c.title,
        c.description,
        c.category,
        c.duration,

        (
          SELECT COUNT(*)
          FROM student_courses sc
          WHERE sc.course_id = c.id
        ) AS enrolledCount,

        (
          SELECT COUNT(*)
          FROM lessons l
          WHERE l.course_id = c.id
        ) AS lessonCount

      FROM courses c
      ORDER BY c.created_at DESC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Faculty courses error:", err);

        return res.status(500).json({
          message: "Failed to fetch courses",
        });
      }

      return res.json({
        courses: results,
      });
    });
  },
);

// Faculty: Get individual course details and lessons
app.get(
  "/api/faculty/courses/:courseId",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { courseId } = req.params;

    const courseSql = `
      SELECT
        c.id,
        c.title,
        c.description,
        c.category,
        c.duration,

        (
          SELECT COUNT(*)
          FROM student_courses sc
          WHERE sc.course_id = c.id
        ) AS enrolledCount,

        (
          SELECT COUNT(*)
          FROM lessons l
          WHERE l.course_id = c.id
        ) AS lessonCount

      FROM courses c
      WHERE c.id = ?
    `;

    db.query(courseSql, [courseId], (err, results) => {
      if (err) {
        console.log("Faculty course details error:", err);

        return res.status(500).json({
          message: "Failed to fetch course details",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Course not found",
        });
      }

      const course = results[0];

      const lessonSql = `
        SELECT *
        FROM lessons
        WHERE course_id = ?
        ORDER BY id ASC
      `;

      db.query(lessonSql, [courseId], (lessonErr, lessons) => {
        if (lessonErr) {
          console.log("Faculty course lessons error:", lessonErr);

          return res.status(500).json({
            message: "Failed to fetch course lessons",
          });
        }

        return res.json({
          course,
          lessons,
        });
      });
    });
  },
);

// Faculty: Get students enrolled in a course
app.get(
  "/api/faculty/courses/:courseId/students",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { courseId } = req.params;

    const sql = `
      SELECT
        u.id,
        u.name,
        u.email,
        sc.progress,
        sc.status
      FROM student_courses sc
      JOIN users u ON sc.user_id = u.id
      WHERE sc.course_id = ?
        AND u.role = 'student'
      ORDER BY u.name ASC
    `;

    db.query(sql, [courseId], (err, results) => {
      if (err) {
        console.log("Faculty enrolled students error:", err);

        return res.status(500).json({
          message: "Failed to fetch enrolled students",
        });
      }

      return res.json({
        students: results,
      });
    });
  },
);

// Faculty: Get all assessments with course title, question count, submission & pass stats
app.get(
  "/api/faculty/assessments",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const sql = `
      SELECT
        a.id,
        a.course_id,
        a.title,
        a.type,
        a.description,
        a.total_marks,
        a.passing_marks,
        a.due_date,
        a.created_at,
        c.title AS course_title,

        (
          SELECT COUNT(*)
          FROM assessment_questions aq
          WHERE aq.assessment_id = a.id
        ) AS questionCount,

        (
          SELECT COUNT(*)
          FROM student_assessments sa
          WHERE sa.assessment_id = a.id
            AND sa.status = 'completed'
        ) AS submissionCount,

        (
          SELECT COUNT(*)
          FROM student_assessments sa
          WHERE sa.assessment_id = a.id
            AND sa.status = 'completed'
            AND sa.score >= a.passing_marks
        ) AS passCount,

        (
          SELECT COALESCE(ROUND(AVG(sa.score), 1), 0)
          FROM student_assessments sa
          WHERE sa.assessment_id = a.id
            AND sa.status = 'completed'
        ) AS avgScore

      FROM assessments a
      JOIN courses c ON a.course_id = c.id
      ORDER BY a.created_at DESC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.log("Faculty fetch assessments error:", err);

        return res.status(500).json({
          message: "Failed to fetch assessments",
        });
      }

      return res.json({
        assessments: results,
      });
    });
  },
);

// Faculty: Create a new assessment
app.post(
  "/api/faculty/assessments",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const {
      courseId,
      title,
      type,
      description,
      totalMarks,
      passingMarks,
      dueDate,
    } = req.body;

    if (
      !courseId ||
      !title ||
      !type ||
      !totalMarks ||
      passingMarks === undefined ||
      passingMarks === ""
    ) {
      return res.status(400).json({
        message:
          "Course, title, type, total marks and passing marks are required",
      });
    }

    const allowedTypes = ["quiz", "practical", "assignment", "final"];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid assessment type",
      });
    }

    if (
      Number(totalMarks) <= 0 ||
      Number(passingMarks) < 0 ||
      Number(passingMarks) > Number(totalMarks)
    ) {
      return res.status(400).json({
        message:
          "Total marks must be greater than zero, and passing marks must be between zero and total marks",
      });
    }

    const sql = `
      INSERT INTO assessments (
        course_id,
        title,
        type,
        description,
        total_marks,
        passing_marks,
        due_date
      )
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        courseId,
        title.trim(),
        type,
        description ? description.trim() : null,
        Number(totalMarks),
        Number(passingMarks),
        dueDate || null,
      ],
      (err, result) => {
        if (err) {
          console.log("Faculty create assessment error:", err);

          return res.status(500).json({
            message: "Failed to create assessment",
          });
        }

        const studentSql = `
          SELECT DISTINCT sc.user_id
          FROM student_courses sc
          WHERE sc.course_id = ?
        `;

        db.query(studentSql, [courseId], (studentErr, students) => {
          if (studentErr) {
            console.log(
              "Faculty assessment notification recipients error:",
              studentErr,
            );
          } else {
            students.forEach((student) => {
              createNotification(
                student.user_id,
                "New Assessment Available",
                `A new ${type} assessment, "${title.trim()}", has been added to your course.`,
                "assessmentUpdates",
                "/student/assessment",
                (notificationErr) => {
                  if (notificationErr) {
                    console.log(
                      "Faculty assessment notification error:",
                      notificationErr,
                    );
                  }
                },
              );
            });
          }

          return res.status(201).json({
            message: "Assessment created successfully",
            assessment: {
              id: result.insertId,
              courseId: Number(courseId),
              title: title.trim(),
              type,
              description: description ? description.trim() : null,
              totalMarks: Number(totalMarks),
              passingMarks: Number(passingMarks),
              dueDate: dueDate || null,
            },
          });
        });
      },
    );
  },
);

// Faculty: Update an assessment
app.put(
  "/api/faculty/assessments/:assessmentId",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { assessmentId } = req.params;

    const {
      courseId,
      title,
      type,
      description,
      totalMarks,
      passingMarks,
      dueDate,
    } = req.body;

    if (!/^\d+$/.test(assessmentId) || Number(assessmentId) < 1) {
      return res.status(400).json({
        message: "Invalid assessment ID",
      });
    }

    if (
      !courseId ||
      !title ||
      !type ||
      !totalMarks ||
      passingMarks === undefined ||
      passingMarks === ""
    ) {
      return res.status(400).json({
        message:
          "Course, title, type, total marks and passing marks are required",
      });
    }

    const allowedTypes = ["quiz", "practical", "assignment", "final"];

    if (!allowedTypes.includes(type)) {
      return res.status(400).json({
        message: "Invalid assessment type",
      });
    }

    if (
      Number(totalMarks) <= 0 ||
      Number(passingMarks) < 0 ||
      Number(passingMarks) > Number(totalMarks)
    ) {
      return res.status(400).json({
        message:
          "Total marks must be greater than zero, and passing marks must be between zero and total marks",
      });
    }

    const sql = `
      UPDATE assessments
      SET
        course_id = ?,
        title = ?,
        type = ?,
        description = ?,
        total_marks = ?,
        passing_marks = ?,
        due_date = ?
      WHERE id = ?
    `;

    db.query(
      sql,
      [
        courseId,
        title.trim(),
        type,
        description ? description.trim() : null,
        Number(totalMarks),
        Number(passingMarks),
        dueDate || null,
        assessmentId,
      ],
      (err, result) => {
        if (err) {
          console.log("Faculty update assessment error:", err);

          return res.status(500).json({
            message: "Failed to update assessment",
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Assessment not found",
          });
        }

        const studentSql = `
          SELECT DISTINCT sc.user_id
          FROM student_courses sc
          WHERE sc.course_id = ?
        `;

        db.query(studentSql, [courseId], (studentErr, students) => {
          if (studentErr) {
            console.log(
              "Faculty assessment update notification error:",
              studentErr,
            );
          } else {
            students.forEach((student) => {
              createNotification(
                student.user_id,
                "Assessment Updated",
                `The assessment "${title.trim()}" has been updated. Please check the latest details.`,
                "assessmentUpdates",
                "/student/assessment",
                (notificationErr) => {
                  if (notificationErr) {
                    console.log(
                      "Faculty assessment update notification error:",
                      notificationErr,
                    );
                  }
                },
              );
            });
          }

          return res.json({
            message: "Assessment updated successfully",
          });
        });
      },
    );
  },
);

// Faculty: Delete an assessment
app.delete(
  "/api/faculty/assessments/:assessmentId",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { assessmentId } = req.params;

    if (!/^\d+$/.test(assessmentId) || Number(assessmentId) < 1) {
      return res.status(400).json({
        message: "Invalid assessment ID",
      });
    }

    const assessmentSql = `
      SELECT course_id, title
      FROM assessments
      WHERE id = ?
    `;

    db.query(assessmentSql, [assessmentId], (err, assessments) => {
      if (err) {
        console.log("Faculty assessment lookup error:", err);

        return res.status(500).json({
          message: "Failed to fetch assessment",
        });
      }

      if (assessments.length === 0) {
        return res.status(404).json({
          message: "Assessment not found",
        });
      }

      const { course_id: courseId, title } = assessments[0];

      const studentSql = `
        SELECT DISTINCT user_id
        FROM student_courses
        WHERE course_id = ?
      `;

      db.query(studentSql, [courseId], (studentErr, students) => {
        if (studentErr) {
          console.log(
            "Faculty assessment deletion recipient lookup error:",
            studentErr,
          );
        }

        const deleteSql = `
          DELETE FROM assessments
          WHERE id = ?
        `;

        db.query(deleteSql, [assessmentId], (deleteErr, result) => {
          if (deleteErr) {
            console.log("Faculty delete assessment error:", deleteErr);

            return res.status(500).json({
              message: "Failed to delete assessment",
            });
          }

          if (result.affectedRows === 0) {
            return res.status(404).json({
              message: "Assessment not found",
            });
          }

          if (!studentErr && students) {
            students.forEach((student) => {
              createNotification(
                student.user_id,
                "Assessment Removed",
                `The assessment "${title}" has been removed from your course.`,
                "assessmentUpdates",
                "/student/assessment",
                (notificationErr) => {
                  if (notificationErr) {
                    console.log(
                      "Faculty assessment deletion notification error:",
                      notificationErr,
                    );
                  }
                },
              );
            });
          }

          return res.json({
            message: "Assessment deleted successfully",
          });
        });
      });
    });
  },
);

// Faculty: Get all questions for an assessment
app.get(
  "/api/faculty/assessments/:assessmentId/questions",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { assessmentId } = req.params;

    const sql = `
      SELECT
        id,
        assessment_id,
        question_text,
        option_a,
        option_b,
        option_c,
        option_d,
        correct_option,
        marks,
        question_order,
        created_at
      FROM assessment_questions
      WHERE assessment_id = ?
      ORDER BY question_order ASC
    `;

    db.query(sql, [assessmentId], (err, results) => {
      if (err) {
        console.log("Faculty fetch questions error:", err);

        return res.status(500).json({
          message: "Failed to fetch questions",
        });
      }

      return res.json({
        questions: results,
      });
    });
  },
);

// Faculty: Add a question to an assessment
app.post(
  "/api/faculty/assessments/:assessmentId/questions",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { assessmentId } = req.params;

    const {
      questionText,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption,
      marks,
      questionOrder,
    } = req.body;

    if (
      !questionText ||
      !optionA ||
      !optionB ||
      !optionC ||
      !optionD ||
      !correctOption ||
      !marks ||
      !questionOrder
    ) {
      return res.status(400).json({
        message: "All question fields are required",
      });
    }

    const allowedOptions = ["A", "B", "C", "D"];

    if (!allowedOptions.includes(correctOption)) {
      return res.status(400).json({
        message: "Correct option must be A, B, C or D",
      });
    }

    if (Number(marks) <= 0 || Number(questionOrder) <= 0) {
      return res.status(400).json({
        message: "Marks and question order must be greater than 0",
      });
    }

    const checkSql = `
      SELECT id
      FROM assessments
      WHERE id = ?
    `;

    db.query(checkSql, [assessmentId], (err, results) => {
      if (err) {
        console.log("Faculty check assessment error:", err);

        return res.status(500).json({
          message: "Failed to check assessment",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Assessment not found",
        });
      }

      const sql = `
        INSERT INTO assessment_questions (
          assessment_id,
          question_text,
          option_a,
          option_b,
          option_c,
          option_d,
          correct_option,
          marks,
          question_order
        )
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `;

      db.query(
        sql,
        [
          assessmentId,
          questionText.trim(),
          optionA.trim(),
          optionB.trim(),
          optionC.trim(),
          optionD.trim(),
          correctOption,
          Number(marks),
          Number(questionOrder),
        ],
        (insertErr, result) => {
          if (insertErr) {
            console.log("Faculty add question error:", insertErr);

            return res.status(500).json({
              message: "Failed to add question",
            });
          }

          return res.status(201).json({
            message: "Question added successfully",
            question: {
              id: result.insertId,
              assessmentId: Number(assessmentId),
              questionText: questionText.trim(),
              optionA: optionA.trim(),
              optionB: optionB.trim(),
              optionC: optionC.trim(),
              optionD: optionD.trim(),
              correctOption,
              marks: Number(marks),
              questionOrder: Number(questionOrder),
            },
          });
        },
      );
    });
  },
);

// Faculty: Update a question
app.put(
  "/api/faculty/questions/:questionId",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { questionId } = req.params;

    const {
      questionText,
      optionA,
      optionB,
      optionC,
      optionD,
      correctOption,
      marks,
      questionOrder,
    } = req.body;

    if (
      !questionText ||
      !optionA ||
      !optionB ||
      !optionC ||
      !optionD ||
      !correctOption ||
      !marks ||
      !questionOrder
    ) {
      return res.status(400).json({
        message: "All question fields are required",
      });
    }

    const allowedOptions = ["A", "B", "C", "D"];

    if (!allowedOptions.includes(correctOption)) {
      return res.status(400).json({
        message: "Correct option must be A, B, C or D",
      });
    }

    if (Number(marks) <= 0 || Number(questionOrder) <= 0) {
      return res.status(400).json({
        message: "Marks and question order must be greater than 0",
      });
    }

    const sql = `
      UPDATE assessment_questions
      SET
        question_text = ?,
        option_a = ?,
        option_b = ?,
        option_c = ?,
        option_d = ?,
        correct_option = ?,
        marks = ?,
        question_order = ?
      WHERE id = ?
    `;

    db.query(
      sql,
      [
        questionText.trim(),
        optionA.trim(),
        optionB.trim(),
        optionC.trim(),
        optionD.trim(),
        correctOption,
        Number(marks),
        Number(questionOrder),
        questionId,
      ],
      (err, result) => {
        if (err) {
          console.log("Faculty update question error:", err);

          return res.status(500).json({
            message: "Failed to update question",
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Question not found",
          });
        }

        return res.json({
          message: "Question updated successfully",
        });
      },
    );
  },
);

// Faculty: Delete a question
app.delete(
  "/api/faculty/questions/:questionId",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { questionId } = req.params;

    const sql = `
      DELETE FROM assessment_questions
      WHERE id = ?
    `;

    db.query(sql, [questionId], (err, result) => {
      if (err) {
        console.log("Faculty delete question error:", err);

        return res.status(500).json({
          message: "Failed to delete question",
        });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({
          message: "Question not found",
        });
      }

      return res.json({
        message: "Question deleted successfully",
      });
    });
  },
);

// Faculty: Get student submissions for an assessment
app.get(
  "/api/faculty/assessments/:assessmentId/submissions",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { assessmentId } = req.params;

    const sql = `
      SELECT
        sa.id,
        sa.user_id,
        u.name AS student_name,
        u.email AS student_email,
        sa.score,
        sa.status,
        sa.completed_at,
        a.total_marks,
        a.passing_marks
      FROM student_assessments sa
      JOIN users u ON sa.user_id = u.id
      JOIN assessments a ON sa.assessment_id = a.id
      WHERE sa.assessment_id = ?
        AND u.role = 'student'
      ORDER BY sa.completed_at DESC, u.name ASC
    `;

    db.query(sql, [assessmentId], (err, results) => {
      if (err) {
        console.log("Faculty fetch submissions error:", err);

        return res.status(500).json({
          message: "Failed to fetch assessment submissions",
        });
      }

      return res.json({
        submissions: results,
      });
    });
  },
);

// Faculty: Get all student documents (view-only)
app.get(
  "/api/faculty/documents",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const sql = `
      SELECT
        sd.id,
        sd.user_id,
        sd.document_type,
        sd.file_name,
        sd.file_path,
        sd.status,
        sd.rejection_reason,
        sd.uploaded_at,
        sd.verified_at,
        u.name AS student_name,
        u.email AS student_email
      FROM student_documents sd
      JOIN users u ON sd.user_id = u.id
      WHERE u.role = 'student'
      ORDER BY sd.uploaded_at DESC, sd.id DESC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error("Faculty fetch documents error:", err);

        return res.status(500).json({
          message: "Failed to fetch student documents",
        });
      }

      return res.json({
        documents: results,
      });
    });
  },
);

// Faculty: View an uploaded student document file (view-only)
app.get(
  "/api/faculty/documents/:documentId/file",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { documentId } = req.params;

    if (!/^\d+$/.test(documentId) || Number(documentId) < 1) {
      return res.status(400).json({
        message: "Invalid document ID",
      });
    }

    const sql = `
      SELECT file_path, file_name, status
      FROM student_documents
      WHERE id = ?
      LIMIT 1
    `;

    db.query(sql, [documentId], (err, results) => {
      if (err) {
        console.error("Faculty view document error:", err);

        return res.status(500).json({
          message: "Failed to fetch document",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Document not found",
        });
      }

      const document = results[0];

      if (!document.file_path) {
        return res.status(404).json({
          message: "This document has not been uploaded yet",
        });
      }

      const filePath = resolveUploadedDocumentPath(document.file_path);

      if (!filePath) {
        return res.status(404).json({
          message: "Document file path is invalid",
        });
      }

      res.sendFile(filePath, (sendErr) => {
        if (sendErr) {
          console.error("Faculty send document error:", sendErr);

          if (!res.headersSent) {
            return res.status(404).json({
              message: "Document file not found",
            });
          }
        }
      });
    });
  },
);

// Faculty: Get all events (view-only)
app.get(
  "/api/faculty/events",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const sql = `
      SELECT
        e.id,
        e.title,
        e.description,
        e.event_type,
        e.location,
        e.event_date,
        e.start_time,
        e.end_time,
        e.registration_deadline,
        e.capacity,
        e.created_at,
        u.name AS created_by_name,

        (
          SELECT COUNT(*)
          FROM event_registrations er
          WHERE er.event_id = e.id
            AND er.status = 'registered'
        ) AS attendeesCount

      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      ORDER BY e.event_date ASC, e.start_time ASC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error("Faculty fetch events error:", err);

        return res.status(500).json({
          message: "Failed to fetch events",
        });
      }

      return res.json({
        events: results,
      });
    });
  },
);

// Faculty: Get registered students for an event (view-only)
app.get(
  "/api/faculty/events/:eventId/registrations",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const { eventId } = req.params;

    if (!/^\d+$/.test(eventId) || Number(eventId) < 1) {
      return res.status(400).json({
        message: "Invalid event ID",
      });
    }

    const sql = `
      SELECT
        er.id,
        er.user_id,
        u.name,
        u.email,
        er.status,
        er.registered_at
      FROM event_registrations er
      JOIN users u ON er.user_id = u.id
      WHERE er.event_id = ?
        AND er.status = 'registered'
      ORDER BY er.registered_at ASC
    `;

    db.query(sql, [eventId], (err, results) => {
      if (err) {
        console.error("Faculty event registrations error:", err);

        return res.status(500).json({
          message: "Failed to fetch event registrations",
        });
      }

      return res.json({
        registrations: results,
      });
    });
  },
);

// Faculty: Get Profile
app.get(
  "/api/faculty/profile",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const facultyId = req.user.id;

    const sql = `
      SELECT
        id,
        name,
        email,
        role,
        created_at
      FROM users
      WHERE id = ?
        AND role = 'faculty'
    `;

    db.query(sql, [facultyId], (err, results) => {
      if (err) {
        console.log("Faculty profile fetch error:", err);

        return res.status(500).json({
          message: "Failed to fetch faculty profile",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Faculty not found",
        });
      }

      return res.json({
        faculty: results[0],
      });
    });
  },
);

// Faculty: Update Profile (name and email)
app.put(
  "/api/faculty/profile",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const facultyId = req.user.id;
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({
        message: "Name and email are required",
      });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedName || !trimmedEmail) {
      return res.status(400).json({
        message: "Name and email cannot be empty",
      });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      return res.status(400).json({
        message: "Please enter a valid email address",
      });
    }

    const updateSql = `
      UPDATE users
      SET name = ?, email = ?
      WHERE id = ?
        AND role = 'faculty'
    `;

    db.query(
      updateSql,
      [trimmedName, trimmedEmail, facultyId],
      (err, result) => {
        if (err) {
          if (err.code === "ER_DUP_ENTRY") {
            return res.status(409).json({
              message: "This email is already in use",
            });
          }

          console.log("Faculty profile update error:", err);

          return res.status(500).json({
            message: "Failed to update faculty profile",
          });
        }

        if (result.affectedRows === 0) {
          return res.status(404).json({
            message: "Faculty not found",
          });
        }

        const selectSql = `
          SELECT id, name, email, role, created_at
          FROM users
          WHERE id = ?
            AND role = 'faculty'
        `;

        db.query(selectSql, [facultyId], (selectErr, results) => {
          if (selectErr) {
            console.log("Updated faculty profile fetch error:", selectErr);

            return res.status(500).json({
              message: "Profile updated, but failed to fetch updated details",
            });
          }

          return res.json({
            message: "Profile updated successfully",
            faculty: results[0],
          });
        });
      },
    );
  },
);

// Faculty: Change Password
app.put(
  "/api/faculty/profile/password",
  authMiddleware,
  roleMiddleware(["faculty"]),
  (req, res) => {
    const facultyId = req.user.id;
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message: "Current password and new password are required",
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        message: "New password must contain at least 8 characters",
      });
    }

    const sql = `
      SELECT password
      FROM users
      WHERE id = ?
        AND role = 'faculty'
    `;

    db.query(sql, [facultyId], async (err, results) => {
      if (err) {
        console.log("Faculty password fetch error:", err);

        return res.status(500).json({
          message: "Failed to verify current password",
        });
      }

      if (results.length === 0) {
        return res.status(404).json({
          message: "Faculty not found",
        });
      }

      try {
        const isMatch = await bcrypt.compare(
          currentPassword,
          results[0].password,
        );

        if (!isMatch) {
          return res.status(400).json({
            message: "Current password is incorrect",
          });
        }

        const hashedPassword = await bcrypt.hash(newPassword, 10);

        const updateSql = `
          UPDATE users
          SET password = ?
          WHERE id = ?
            AND role = 'faculty'
        `;

        db.query(
          updateSql,
          [hashedPassword, facultyId],
          (updateErr, result) => {
            if (updateErr) {
              console.log("Faculty password update error:", updateErr);

              return res.status(500).json({
                message: "Failed to update password",
              });
            }

            if (result.affectedRows === 0) {
              return res.status(404).json({
                message: "Faculty not found",
              });
            }

            return res.json({
              message: "Password changed successfully",
            });
          },
        );
      } catch (error) {
        console.log("Faculty password change error:", error);

        return res.status(500).json({
          message: "Failed to change password",
        });
      }
    });
  },
);

// ==========================================
// PLACEMENT COMMITTEE (PlaceCOM) APIS
// ==========================================

// Ensure recruitment_companies table exists for dynamic partner management
const initPlacementTables = () => {
  const sql = `
    CREATE TABLE IF NOT EXISTS recruitment_companies (
      id INT AUTO_INCREMENT PRIMARY KEY,
      name VARCHAR(255) NOT NULL,
      tier VARCHAR(50) DEFAULT 'Tier 1 Partner',
      roles TEXT,
      hiring_status VARCHAR(50) DEFAULT 'Actively Hiring',
      min_prdm INT DEFAULT 60,
      package_lpa VARCHAR(50) DEFAULT '12-18 LPA',
      location VARCHAR(255) DEFAULT 'Pan-India / Remote',
      website VARCHAR(255) DEFAULT '',
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `;
  db.query(sql, (err) => {
    if (err) {
      console.error("Failed to initialize recruitment_companies table:", err);
    } else {
      // Seed default companies if table is empty
      db.query("SELECT COUNT(*) AS count FROM recruitment_companies", (cntErr, rows) => {
        if (!cntErr && rows && rows[0].count === 0) {
          const seedSql = `
            INSERT INTO recruitment_companies (name, tier, roles, hiring_status, min_prdm, package_lpa, location, website)
            VALUES 
            ('Microsoft India', 'Super Dream Tier', 'Software Development Engineer, Cloud Solutions Architect', 'Actively Hiring', 80, '44-50 LPA', 'Bengaluru / Hyderabad', 'https://microsoft.com'),
            ('Amazon Web Services', 'Super Dream Tier', 'SDE-1, Cloud DevOps Engineer', 'Shortlisting', 78, '32-40 LPA', 'Bengaluru / Pune', 'https://aws.amazon.com'),
            ('Goldman Sachs', 'Marquee Tier', 'Quantitative Analyst, Technology Analyst', 'Drive Scheduled', 75, '28-34 LPA', 'Bengaluru', 'https://goldmansachs.com'),
            ('Deloitte USI', 'Dream Tier', 'Strategy & Analytics Consultant, Cyber Security Analyst', 'Actively Hiring', 65, '12-16 LPA', 'Gurugram / Hyderabad', 'https://deloitte.com'),
            ('TCS Digital', 'Core Partner', 'Systems Engineer, Digital Solutions Specialist', 'Actively Hiring', 60, '7.5-9 LPA', 'Pan India', 'https://tcs.com'),
            ('Accenture Technology', 'Core Partner', 'Associate Software Engineer, Data Engineering Associate', 'Actively Hiring', 60, '6.5-8.5 LPA', 'Noida / Bengaluru', 'https://accenture.com')
          `;
          db.query(seedSql, () => {});
        }
      });
    }
  });
};
initPlacementTables();

// Placement: Get Portal Dashboard Statistics
app.get(
  "/api/placement/stats",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const sql = `
      SELECT
        (SELECT COUNT(*) FROM users WHERE role = 'student') AS totalStudents,
        (
          SELECT COUNT(*)
          FROM events
          WHERE event_type IN ('Placement Drive', 'Placement', 'placement', 'Campus Recruitment')
             OR title LIKE '%Drive%'
             OR title LIKE '%Placement%'
             OR title LIKE '%Recruitment%'
        ) AS totalDrives,
        (
          SELECT COUNT(*)
          FROM event_registrations er
          JOIN events e ON er.event_id = e.id
          WHERE (
            e.event_type IN ('Placement Drive', 'Placement', 'placement', 'Campus Recruitment')
            OR e.title LIKE '%Drive%'
            OR e.title LIKE '%Placement%'
            OR e.title LIKE '%Recruitment%'
          )
          AND er.status = 'registered'
        ) AS driveApplications,
        (
          SELECT COUNT(*)
          FROM recruitment_companies
        ) AS totalCompanies
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error("Placement stats error:", err);
        return res.status(500).json({ message: "Failed to fetch placement statistics" });
      }

      const row = results[0] || {};
      const totalStudents = Number(row.totalStudents) || 0;
      // Placement ready estimate (approx students with courses/assessments done)
      const placementReadyStudents = Math.max(0, Math.round(totalStudents * 0.72));

      return res.json({
        stats: {
          totalStudents,
          placementReadyStudents,
          totalDrives: Number(row.totalDrives) || 0,
          driveApplications: Number(row.driveApplications) || 0,
          totalCompanies: Number(row.totalCompanies) || 0,
        },
      });
    });
  },
);

// Placement: Get Candidate Pool (Students with PRDM Metrics & Readiness Tier)
app.get(
  "/api/placement/students",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const sql = `
      SELECT
        u.id,
        u.name,
        u.email,
        u.created_at,

        (
          SELECT COUNT(*)
          FROM student_courses sc
          WHERE sc.user_id = u.id AND sc.status = 'completed'
        ) AS completedCourses,

        (
          SELECT COUNT(*)
          FROM student_courses sc
          WHERE sc.user_id = u.id
        ) AS enrolledCourses,

        (
          SELECT COUNT(*)
          FROM student_documents sd
          WHERE sd.user_id = u.id AND sd.status = 'verified'
        ) AS verifiedDocuments,

        (
          SELECT COALESCE(ROUND(AVG(sa.score), 1), 0)
          FROM student_assessments sa
          WHERE sa.user_id = u.id AND sa.status = 'completed'
        ) AS avgAssessmentScore

      FROM users u
      WHERE u.role = 'student'
      ORDER BY u.name ASC
    `;

    db.query(sql, (err, students) => {
      if (err) {
        console.error("Placement students error:", err);
        return res.status(500).json({ message: "Failed to fetch candidates" });
      }

      const formatted = students.map((s) => {
        const completedCourses = Number(s.completedCourses) || 0;
        const verifiedDocs = Number(s.verifiedDocuments) || 0;
        const avgScore = Number(s.avgAssessmentScore) || 0;

        // Composite PRDM Score Calculation: Course completion (up to 30) + Assessment score (up to 40) + Verified credentials (up to 30)
        const courseScore = Math.min(30, completedCourses * 10);
        const assessmentScore = Math.min(40, Math.round((avgScore / 100) * 40));
        const credentialScore = Math.min(30, verifiedDocs * 10);
        const prdmScore = Math.min(100, courseScore + assessmentScore + credentialScore + 15);

        let readinessStatus = "Needs Training";
        if (prdmScore >= 75) {
          readinessStatus = "High Readiness";
        } else if (prdmScore >= 50) {
          readinessStatus = "Moderate Readiness";
        }

        return {
          id: s.id,
          name: s.name,
          email: s.email,
          completedCourses,
          verifiedDocuments: verifiedDocs,
          prdmScore,
          readinessStatus,
          created_at: s.created_at,
        };
      });

      return res.json({ students: formatted });
    });
  },
);

// Placement: Get Campus Recruitment Drives
app.get(
  "/api/placement/drives",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const sql = `
      SELECT
        e.id,
        e.title,
        e.description,
        e.event_type AS category,
        e.location,
        e.event_date,
        e.start_time,
        e.end_time,
        e.capacity,
        e.created_at,
        u.name AS created_by_name,
        (
          SELECT COUNT(*)
          FROM event_registrations er
          WHERE er.event_id = e.id AND er.status = 'registered'
        ) AS appliedCount
      FROM events e
      LEFT JOIN users u ON e.created_by = u.id
      WHERE e.event_type IN ('Placement Drive', 'Placement', 'placement', 'Campus Recruitment')
         OR e.title LIKE '%Drive%'
         OR e.title LIKE '%Placement%'
         OR e.title LIKE '%Recruitment%'
         OR e.title LIKE '%Interview%'
      ORDER BY e.event_date ASC, e.start_time ASC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error("Placement drives error:", err);
        return res.status(500).json({ message: "Failed to fetch placement drives" });
      }

      return res.json({ drives: results });
    });
  },
);

// Placement: Create Campus Recruitment Drive
app.post(
  "/api/placement/drives",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const { title, description, location, event_date, start_time, end_time, capacity } = req.body;

    if (!title || !event_date || !start_time) {
      return res.status(400).json({ message: "Title, date, and start time are required" });
    }

    const insertSql = `
      INSERT INTO events (
        title,
        description,
        event_type,
        location,
        event_date,
        start_time,
        end_time,
        capacity,
        created_by
      )
      VALUES (?, ?, 'Placement Drive', ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      insertSql,
      [
        title.trim(),
        description ? description.trim() : "Campus placement and recruitment drive",
        location ? location.trim() : "Placement Cell Auditorium",
        event_date,
        start_time,
        end_time || null,
        Number(capacity) || 100,
        req.user.id,
      ],
      (err, result) => {
        if (err) {
          console.error("Create placement drive error:", err);
          return res.status(500).json({ message: "Failed to schedule placement drive" });
        }

        return res.status(201).json({
          message: "Placement drive scheduled successfully",
          driveId: result.insertId,
        });
      },
    );
  },
);

// Placement: Delete Campus Placement Drive
app.delete(
  "/api/placement/drives/:driveId",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const { driveId } = req.params;

    db.query("DELETE FROM events WHERE id = ?", [driveId], (err, result) => {
      if (err) {
        console.error("Delete drive error:", err);
        return res.status(500).json({ message: "Failed to delete placement drive" });
      }

      if (result.affectedRows === 0) {
        return res.status(404).json({ message: "Drive not found" });
      }

      return res.json({ message: "Placement drive deleted successfully" });
    });
  },
);

// Placement: Get Registered Candidates for a Drive
app.get(
  "/api/placement/drives/:driveId/applicants",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const { driveId } = req.params;

    const sql = `
      SELECT
        er.id,
        er.user_id,
        u.name,
        u.email,
        er.status,
        er.registered_at
      FROM event_registrations er
      JOIN users u ON er.user_id = u.id
      WHERE er.event_id = ? AND er.status = 'registered'
      ORDER BY er.registered_at ASC
    `;

    db.query(sql, [driveId], (err, results) => {
      if (err) {
        console.error("Drive applicants error:", err);
        return res.status(500).json({ message: "Failed to fetch drive applicants" });
      }

      return res.json({ applicants: results });
    });
  },
);

// Placement: Corporate Hiring Partners (List)
app.get(
  "/api/placement/companies",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const sql = `
      SELECT
        id,
        name,
        tier,
        roles,
        hiring_status AS hiringStatus,
        min_prdm AS minPrdm,
        package_lpa AS packageLpa,
        location,
        website,
        created_at
      FROM recruitment_companies
      ORDER BY id ASC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error("Placement companies error:", err);
        return res.status(500).json({ message: "Failed to fetch hiring partners" });
      }

      return res.json({ companies: results });
    });
  },
);

// Placement: Add Corporate Partner
app.post(
  "/api/placement/companies",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const { name, tier, roles, hiringStatus, minPrdm, packageLpa, location, website } = req.body;

    if (!name || !roles) {
      return res.status(400).json({ message: "Company name and target roles are required" });
    }

    const sql = `
      INSERT INTO recruitment_companies (
        name,
        tier,
        roles,
        hiring_status,
        min_prdm,
        package_lpa,
        location,
        website
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(
      sql,
      [
        name.trim(),
        tier || "Tier 1 Partner",
        roles.trim(),
        hiringStatus || "Actively Hiring",
        Number(minPrdm) || 60,
        packageLpa || "10-15 LPA",
        location || "Pan-India",
        website || "",
      ],
      (err, result) => {
        if (err) {
          console.error("Add company error:", err);
          return res.status(500).json({ message: "Failed to add corporate partner" });
        }

        return res.status(201).json({
          message: "Corporate partner added successfully",
          id: result.insertId,
        });
      },
    );
  },
);

// Placement: Delete Corporate Partner
app.delete(
  "/api/placement/companies/:id",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const { id } = req.params;

    db.query("DELETE FROM recruitment_companies WHERE id = ?", [id], (err, result) => {
      if (err) {
        console.error("Delete company error:", err);
        return res.status(500).json({ message: "Failed to remove company" });
      }

      return res.json({ message: "Corporate partner removed successfully" });
    });
  },
);

// Placement: Verified Candidate Credentials
app.get(
  "/api/placement/documents",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const sql = `
      SELECT
        sd.id,
        sd.user_id,
        sd.document_type,
        sd.file_name AS document_name,
        sd.file_path,
        sd.status,
        sd.verified_at,
        u.name AS student_name,
        u.email AS student_email
      FROM student_documents sd
      JOIN users u ON sd.user_id = u.id
      WHERE sd.status = 'verified' AND u.role = 'student'
      ORDER BY sd.verified_at DESC, sd.id DESC
    `;

    db.query(sql, (err, results) => {
      if (err) {
        console.error("Placement documents error:", err);
        return res.status(500).json({ message: "Failed to fetch verified credentials" });
      }

      const formatted = results.map((d) => ({
        ...d,
        file_url: d.file_path ? `/api/faculty/documents/${d.id}/file` : null,
      }));

      return res.json({ documents: formatted });
    });
  },
);

// Placement: Get Profile
app.get(
  "/api/placement/profile",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const sql = `
      SELECT id, name, email, role, created_at
      FROM users
      WHERE id = ?
    `;

    db.query(sql, [req.user.id], (err, results) => {
      if (err || results.length === 0) {
        return res.status(500).json({ message: "Failed to fetch profile" });
      }

      return res.json({ user: results[0] });
    });
  },
);

// Placement: Update Profile
app.put(
  "/api/placement/profile",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const { name, email } = req.body;

    if (!name || !email) {
      return res.status(400).json({ message: "Name and email are required" });
    }

    const trimmedName = name.trim();
    const trimmedEmail = email.trim().toLowerCase();

    const sql = `
      UPDATE users
      SET name = ?, email = ?
      WHERE id = ? AND role = 'placement'
    `;

    db.query(sql, [trimmedName, trimmedEmail, req.user.id], (err) => {
      if (err) {
        if (err.code === "ER_DUP_ENTRY") {
          return res.status(409).json({ message: "Email is already in use" });
        }
        return res.status(500).json({ message: "Failed to update profile" });
      }

      return res.json({
        message: "Profile updated successfully",
        user: { id: req.user.id, name: trimmedName, email: trimmedEmail, role: "placement" },
      });
    });
  },
);

// Placement: Change Password
app.put(
  "/api/placement/profile/password",
  authMiddleware,
  roleMiddleware(["placement", "admin"]),
  (req, res) => {
    const { currentPassword, newPassword } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: "Current and new password are required" });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({ message: "New password must be at least 8 characters" });
    }

    db.query("SELECT password FROM users WHERE id = ?", [req.user.id], async (err, results) => {
      if (err || results.length === 0) {
        return res.status(500).json({ message: "Failed to verify password" });
      }

      const match = await bcrypt.compare(currentPassword, results[0].password);
      if (!match) {
        return res.status(400).json({ message: "Current password is incorrect" });
      }

      const hashed = await bcrypt.hash(newPassword, 10);
      db.query("UPDATE users SET password = ? WHERE id = ?", [hashed, req.user.id], (updateErr) => {
        if (updateErr) {
          return res.status(500).json({ message: "Failed to change password" });
        }
        return res.json({ message: "Password updated successfully" });
      });
    });
  },
);

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
  });
}

module.exports = app;
