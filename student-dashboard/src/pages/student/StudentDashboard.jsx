import DashboardLayout from "../../layout/DashboardLayout";

import { useEffect, useState } from "react";

import { Outlet } from "react-router-dom";

export default function StudentDashboard() {
  const [user, setUser] = useState(null);
  const [streak, setStreak] = useState(null);
  const getStreak = async () => {
    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:5000/api/streak", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setStreak(data.streak);
        console.log("🔥 Current streak:", data.streak);
      }
    } catch (error) {
      console.error("Streak fetch error:", error);
    }
  };
  useEffect(() => {
    getStreak();
    console.log("⏱ 20-minute streak timer started");

    const timer = setTimeout(
      async () => {
        console.log(" 20 minutes completed!");

        const token = localStorage.getItem("token");

        try {
          const response = await fetch(
            "http://localhost:5000/api/streak/complete",
            {
              method: "POST",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            },
          );

          const data = await response.json();

          if (response.ok) {
            console.log(" STREAK UPDATED:", data);

            setStreak(data.streak);
          } else {
            console.log(" Streak update failed:", data);
          }
        } catch (error) {
          console.error(" Streak request error:", error);
        }
      },
      20 * 60 * 1000,
    );

    return () => {
      clearTimeout(timer);
      console.log("⏹️ 20-minute streak timer stopped");
    };
  }, []);

  useEffect(() => {
    const getProfile = async () => {
      const token = localStorage.getItem("token");

      if (!token) {
        return;
      }

      try {
        const response = await fetch("http://localhost:5000/api/profile", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });

        const data = await response.json();

        console.log("Profile status:", response.status);
        console.log("Profile:", data);

        if (response.ok) {
          setUser(data.user);
        }
      } catch (error) {
        console.log("Profile error:", error);
      }
    };

    getProfile();
  }, []);

  return (
    <DashboardLayout>
      <Outlet context={{ user, streak }} />
    </DashboardLayout>
  );
}
