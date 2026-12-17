import { Redirect } from "expo-router";

/**
 * Launch straight into the manga experience.
 * No login wall — the app is local-first.
 */
export default function Index() {
  return <Redirect href="/(tabs)/home" />;
}
