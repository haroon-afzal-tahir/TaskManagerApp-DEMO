export const theme = {
  colors: {
    primary: '#3B82F6',      // Blue
    secondary: '#8B5CF6',    // Purple
    success: '#22C55E',      // Green
    warning: '#F59E0B',      // Amber
    danger: '#EF4444',       // Red
    background: '#F9FAFB',   // Light gray
    surface: '#FFFFFF',      // White
    text: {
      primary: '#1F2937',    // Dark gray
      secondary: '#6B7280',  // Medium gray
      disabled: '#9CA3AF',   // Light gray
    },
    border: '#E5E7EB',
    shadow: 'rgba(0, 0, 0, 0.1)',
  },
  spacing: {
    xs: 4,
    sm: 8,
    md: 16,
    lg: 24,
    xl: 32,
  },
  borderRadius: {
    sm: 4,
    md: 8,
    lg: 12,
    xl: 20,
    full: 9999,
  },
  typography: {
    h1: { fontSize: 32, fontWeight: 'bold' as const },
    h2: { fontSize: 24, fontWeight: 'bold' as const },
    h3: { fontSize: 20, fontWeight: '600' as const },
    body: { fontSize: 16, fontWeight: 'normal' as const },
    caption: { fontSize: 14, fontWeight: 'normal' as const },
    small: { fontSize: 12, fontWeight: 'normal' as const },
  },
  animation: {
    fast: 150,
    normal: 300,
    slow: 500,
  },
  priorities: {
    low: { color: '#22C55E', label: 'Low' },
    medium: { color: '#F59E0B', label: 'Medium' },
    high: { color: '#EF4444', label: 'High' },
  },
};