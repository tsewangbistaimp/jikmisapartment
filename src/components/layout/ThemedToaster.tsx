import { Toaster } from "sonner";
import { useIsDark } from "@/lib/theme";

export function ThemedToaster() {
  return <Toaster position="top-center" richColors closeButton theme={useIsDark() ? "dark" : "light"} />;
}
