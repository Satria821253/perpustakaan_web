export const AVATAR_COLORS = [
  "#3b82f6", "#10b981", "#8b5cf6", "#ec4899", 
  "#f59e0b", "#06b6d4", "#ef4444", "#16a34a"
];

export const getAvatarColor = (name) => {
  if (!name) return AVATAR_COLORS[0];
  return AVATAR_COLORS[name.charCodeAt(0) % AVATAR_COLORS.length];
};

export const getInitials = (name) => {
  if (!name) return "??";
  return name
    .split(" ")
    .slice(0, 2)
    .map(w => w[0])
    .join("")
    .toUpperCase();
};
