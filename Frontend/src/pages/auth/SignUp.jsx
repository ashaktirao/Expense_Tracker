import { useState } from "react";
import { toast } from "react-toastify";
import SignUpForm from "../../components/auth/SignUpForm.jsx";
import { registerSchema } from "../../validations/user.validation.js";
import { useRegisterUser } from "@/hooks/useAuthUser.js";

function SignUp() {
  const [fullname, setFullname] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [defaultPicture, setDefaultPicture] = useState(null);
  const [errors, setErrors] = useState({});

  const { isPending, mutate } = useRegisterUser();

  const clearError = (field) => {
    setErrors((prev) =>
      prev[field] ? { ...prev, [field]: undefined } : prev,
    );
  };

  const handleFullnameChange = (value) => {
    setFullname(value);
    clearError("fullname");
  };

  const handleUsernameChange = (value) => {
    setUsername(value);
    clearError("username");
  };

  const handleEmailChange = (value) => {
    setEmail(value);
    clearError("email");
  };

  const handlePasswordChange = (value) => {
    setPassword(value);
    clearError("password");
  };

  const handleAgreedChange = (checked) => {
    setAgreed(checked);
    clearError("agreed");
  };

  const handlePictureChange = (file) => {
    setDefaultPicture(file ?? null);
    clearError("defaultPicture");
  };

  const onSubmitHandler = async (e) => {
    e.preventDefault();

    const formObject = {
      username,
      fullname,
      email,
      password,
      defaultPicture,
    };

    try {
      const result = registerSchema.safeParse(formObject);
      if (!result.success) {
        const fieldErrors = result.error.flatten().fieldErrors;
        setErrors({
          fullname: fieldErrors.fullname?.[0],
          username: fieldErrors.username?.[0],
          email: fieldErrors.email?.[0],
          password: fieldErrors.password?.[0],
          defaultPicture: fieldErrors.defaultPicture?.[0],
          agreed: !agreed
            ? "Please accept the Terms of Service & Privacy Policy"
            : undefined,
        });
        toast.error(result.error.issues[0].message);
        return;
      }

      if (!agreed) {
        const msg = "Please accept the Terms of Service & Privacy Policy";
        setErrors({ agreed: msg });
        toast.error(msg);
        return;
      }
    } catch {
      toast.error("Validation failed. Please check your input.");
      return;
    }

    setErrors({});
    const formData = new FormData();
    formData.append("username", username);
    formData.append("fullname", fullname);
    formData.append("email", email);
    formData.append("password", password);
    formData.append("defaultPicture", defaultPicture);

    mutate(formData);
  };

  return (
    <SignUpForm
      fullname={fullname}
      setFullname={handleFullnameChange}
      email={email}
      setEmail={handleEmailChange}
      username={username}
      setUsername={handleUsernameChange}
      password={password}
      setPassword={handlePasswordChange}
      showPassword={showPassword}
      setShowPassword={setShowPassword}
      agreed={agreed}
      setAgreed={handleAgreedChange}
      defaultPicture={defaultPicture}
      setDefaultPicture={handlePictureChange}
      errors={errors}
      isPending={isPending}
      onSubmitHandler={onSubmitHandler}
    />
  );
}

export default SignUp;
