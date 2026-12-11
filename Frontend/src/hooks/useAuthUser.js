import {
  queryOptions,
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";
import {
  registerUser,
  loginUser,
  getUser,
  verifyUser,
  logoutUser,
  resendOtp,
  updateUser,
  changePassword,
  deleteUser,
} from "../api/user.api.js";
import { toast } from "react-toastify";
import { useNavigate } from "react-router";

function useCurrentUser() {
  return useQuery({
    queryKey: ["user"],
    queryFn: async () => {
      const response = await getUser();
      return (
        response?.user ?? response?.data?.user ?? response?.data ?? response
      );
    },
    retry: false,
  });
}

function useRegisterUser() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: registerUser,
    onSuccess: (res) => {
      queryClient.invalidateQueries(["user", "otp"]);
      toast.success(res.message);
      navigate("/authentication/register/email-verification");
    },
    onError: (error) => {
      if (error?.status == 409) toast.error("User already exists");
      else
        toast.error(
          error?.message ?? "Something went wrong. Please try again later",
        );
      console.log(error);
    },
  });
}

function useVerifyUser({ redirectTo = "/dashboard" } = {}) {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: verifyUser,
    onSuccess: (data) => {
      queryClient.setQueryData(["user"], (prev) =>
        prev ? { ...prev, isVerified: true } : prev,
      );
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success(data?.message || "Email verified");
      if (redirectTo) navigate(redirectTo);
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Invalid OTP. Please try again.";
      toast.error(message);
    },
  });
}

function useLoginUser() {
  const navigate = useNavigate();
  return useMutation({
    mutationFn: loginUser,
    onSuccess: (data) => {
      if (data?.data?.isVerified) {
        toast.success(data.message);
        navigate("/dashboard");
      } else navigate("/authentication/register/email-verification");
    },
    onError: (error) => {
      if (error?.status == 403) {
        toast.error("Email not verified");
        navigate("/authentication/register/email-verification");
      } else if (error?.status == "401") toast.error("Incorrect password");
      else if (error?.status == "404") toast.error("User not exists");
      else
        toast.error(
          error?.message ?? "Something went wrong. Please try again later",
        );
    },
  });
}

function useResendOtp() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: resendOtp,
    onSuccess: (res) => {
      queryClient.invalidateQueries({ queryKey: ["otp"] });
      toast.success(res?.message || "OTP sent to your email");
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Could not send OTP";
      toast.error(message);
    },
  });
}

function useLogoutUser() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: logoutUser,
    onSuccess: (res) => {
      queryClient.clear();
      toast.success("You are logged out successfully");
      navigate("/authentication/login");
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
}

function useUpdateUser() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateUser,
    onSuccess: (res) => {
      if (res?.data) {
        queryClient.setQueryData(["user"], res.data);
      }
      queryClient.invalidateQueries({ queryKey: ["user"] });
      toast.success(res.message || "Profile updated");
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Could not update profile";
      toast.error(message);
    },
  });
}

function useChangePassword() {
  return useMutation({
    mutationFn: changePassword,
    onSuccess: (res) => {
      toast.success(res.message || "Password changed");
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Could not change password";
      toast.error(message);
    },
  });
}

function useDeleteUser() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: deleteUser,
    onSuccess: () => {
      queryClient.clear();
      toast.success("Your account has been deleted");
      navigate("/authentication/login");
    },
    onError: (error) => {
      const message =
        error?.response?.data?.message ||
        error?.message ||
        "Could not delete account";
      toast.error(message);
    },
  });
}

export {
  useCurrentUser,
  useRegisterUser,
  useLoginUser,
  useLogoutUser,
  useResendOtp,
  useVerifyUser,
  useUpdateUser,
  useChangePassword,
  useDeleteUser,
};
