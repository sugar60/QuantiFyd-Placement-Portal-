const db = require("../db");

function updateLoginStreak(userId) {
  return new Promise((resolve, reject) => {
    const selectSql = `
      SELECT *
      FROM login_streaks
      WHERE user_id = ?
    `;

    db.query(selectSql, [userId], (err, results) => {
      if (err) {
        return reject(err);
      }

      // First 20-minute completion ever
      if (results.length === 0) {
        const insertSql = `
          INSERT INTO login_streaks
          (user_id, current_streak, longest_streak, last_login_date)
          VALUES (?, 1, 1, CURDATE())
        `;

        db.query(insertSql, [userId], (err) => {
          if (err) {
            return reject(err);
          }

          resolve({
            currentStreak: 1,
            longestStreak: 1,
          });
        });

        return;
      }

      const streak = results[0];

      const dateSql = `
        SELECT DATEDIFF(CURDATE(), ?) AS days_since_login
      `;

      db.query(dateSql, [streak.last_login_date], (err, dateResults) => {
        if (err) {
          return reject(err);
        }

        const { days_since_login } = dateResults[0];

        // Already completed today's streak
        if (days_since_login === 0) {
          resolve({
            currentStreak: streak.current_streak,
            longestStreak: streak.longest_streak,
          });

          return;
        }

        let newStreak;

        // Completed yesterday → continue streak
        if (days_since_login === 1) {
          newStreak = streak.current_streak + 1;
        }
        // Missed one or more days → restart
        else {
          newStreak = 1;
        }

        const newLongest = Math.max(newStreak, streak.longest_streak);

        const updateSql = `
            UPDATE login_streaks
            SET
              current_streak = ?,
              longest_streak = ?,
              last_login_date = CURDATE()
            WHERE user_id = ?
          `;

        db.query(updateSql, [newStreak, newLongest, userId], (err) => {
          if (err) {
            return reject(err);
          }

          resolve({
            currentStreak: newStreak,
            longestStreak: newLongest,
          });
        });
      });
    });
  });
}

module.exports = updateLoginStreak;
