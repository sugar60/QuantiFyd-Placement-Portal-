const db = require("../db");

function getLoginStreak(userId) {
  return new Promise((resolve, reject) => {
    const sql = `
            SELECT current_streak, longest_streak, last_login_date
            FROM login_streaks
            WHERE user_id = ?
        `;

    db.query(sql, [userId], (err, results) => {
      if (err) {
        return reject(err);
      }

      if (results.length === 0) {
        return resolve({
          currentStreak: 0,
          longestStreak: 0,
          lastLoginDate: null,
        });
      }

      const streak = results[0];

      resolve({
        currentStreak: streak.current_streak,
        longestStreak: streak.longest_streak,
        lastLoginDate: streak.last_login_date,
      });
    });
  });
}

module.exports = getLoginStreak;
