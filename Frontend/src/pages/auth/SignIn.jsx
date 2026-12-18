import { useState } from "react";
import { toast } from "react-toastify";
import { loginSchema } from "../../validations/user.validation.js";
import SignInForm from "../../components/auth/SignInForm.jsx";
import { useLoginUser } from "@/hooks/useAuthUser.js";

function SignIn() {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});

  const { isPending, mutate } = useLoginUser();

  const handleUsernameChange = (value) => {
    setUsername(value);
    if (errors.username) {
      setErrors((prev) => ({ ...prev, username: undefined }));
    }
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    if (errors.password) {
      setErrors((prev) => ({ ...prev, password: undefined }));
    }
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    const formData = {
      username: username.trim(),
      password: password.trim(),
    };

    try {
      const result = loginSchema.safeParse(formData);
      if (!result.success) {
        const fieldErrors = result.error.flatten().fieldErrors;
        setErrors({
          username: fieldErrors.username?.[0],
          password: fieldErrors.password?.[0],
        });
        toast.error(result.error.issues[0].message);
        return;
      }
    } catch {
      toast.error("Validation failed. Please check your input.");
      return;
    }

    setErrors({});
    mutate(formData);
  };

  return (
    <SignInForm
      username={username}
      setUsername={handleUsernameChange}
      password={password}
      setPassword={handlePasswordChange}
      showPassword={showPassword}
      setShowPassword={setShowPassword}
      errors={errors}
      isPending={isPending}
      onSubmitHandler={onSubmitHandler}
    />
  );
}

export default SignIn;
