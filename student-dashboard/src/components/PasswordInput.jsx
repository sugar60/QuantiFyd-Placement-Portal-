import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";

export default function PasswordInput({ password, setPassword }) {
  const [showpassword, setShowpassword] = useState(false);

  return (
    <div className="relative mt-2">
      <input
        type={showpassword ? "text" : "password"}
        placeholder="Enter Password"
        value={password}
        onChange={(e) => setPassword(e.target.value)}
        className="w-full px-4 py-3 rounded-xl border border-gray-300 outline-none transition"
      />
      <button
        type="button"
        onClick={() => setShowpassword(!showpassword)}
        className="absolute right-4 top-1/2 -translate-y-1/2 text-blue-600"
      >
        {showpassword ? <EyeOff size={20} /> : <Eye size={20} />}
      </button>
    </div>
  );
}
