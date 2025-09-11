import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { useCustomToast } from "./CustomToast";

export function ToastTest() {
  const { toast } = useToast();
  const { showToast } = useCustomToast();

  const showDefaultToast = () => {
    toast({
      title: "Default Toast",
      description: "This is a default toast notification",
      variant: "default",
    });
  };

  const showDestructiveToast = () => {
    toast({
      title: "Error Toast",
      description: "This is a destructive toast notification",
      variant: "destructive",
    });
  };

  const showCustomSuccessToast = () => {
    showToast({
      message: "This is a custom success toast",
      type: "success",
      duration: 5000,
    });
  };

  const showCustomErrorToast = () => {
    showToast({
      message: "This is a custom error toast",
      type: "error",
      duration: 5000,
    });
  };

  return (
    <div className="fixed top-4 right-4 z-50 flex flex-col gap-2">
      {/* Buttons removed as requested */}
    </div>
  );
}