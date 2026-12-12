export async function fetchStudentDashboard(token) {
  const response = await fetch('/api/student/dashboard', {
    headers: { Authorization: `Bearer ${token}` },
  });
  if (!response.ok) throw new Error('Unable to load your portal data');
  return response.json();
}
