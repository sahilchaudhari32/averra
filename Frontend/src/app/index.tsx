import { useEffect } from "react";
import { useRouter } from "expo-router";
import { useAuth } from "@/context/AuthContext";
import { Loading } from "@/components/Loading";

export default function IndexScreen() {
  const { isAuthenticated, isLoading, user } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;

    if (!isAuthenticated) {
      (router as any).replace("/login");
    } else if (user?.role === "tourist") {
      (router as any).replace("/discover");
    } else if (user?.role === "insider") {
      (router as any).replace("/host/dashboard");
    } else if (user?.role === "admin") {
      (router as any).replace("/admin/dashboard");
    } else {
      (router as any).replace("/discover");
    }
  }, [isAuthenticated, isLoading, user, router]);

  if (isLoading) {
    return <Loading />;
  }

  return null;
}
