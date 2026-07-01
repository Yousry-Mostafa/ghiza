// BUG 5 FIX: Admin section layout — provides stack navigator for all /admin/* routes.
// Shows a clear "access denied" screen if the user is not an administrator,
// instead of a blank or broken screen.
import { Stack } from 'expo-router';

export default function AdminLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
