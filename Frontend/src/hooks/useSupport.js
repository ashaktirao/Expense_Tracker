import { useMutation } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { submitSupportQuery } from "../api/user.api.js";

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

function useSubmitSupportQuery() {
  return useMutation({
    mutationFn: submitSupportQuery,
    onSuccess: (res) => {
      toast.success(
        res?.message || "Your support request has been sent to our team.",
      );
    },
    onError: (error) => {
      toast.error(
        getErrorMessage(
          error,
          "Could not send your support request. Please try again.",
        ),
      );
    },
  });
}

export { useSubmitSupportQuery };
