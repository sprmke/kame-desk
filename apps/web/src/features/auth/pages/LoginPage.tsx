import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { IconEye, IconEyeOff } from "@tabler/icons-react";
import { api } from "@/lib/apiClient";
import { ApiError } from "@/lib/apiError";
import { saveAuth } from "@/lib/auth";
import { defaultLandingPath, type ClinicRole } from "@/lib/rbac";
import { AuthLayout } from "@/features/auth/components/AuthLayout";
import { loginSchema, type LoginValues } from "@/features/auth/lib/schemas";
import { FORM_PLACEHOLDERS } from "@/lib/formPlaceholders";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Field, FieldError } from "@/components/forms/Field";
import { FieldLabel } from "@/components/forms/FieldLabel";

export function LoginPage() {
  const navigate = useNavigate();
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema) });

  const login = useMutation({
    mutationFn: (values: LoginValues) => api.login(values),
    onSuccess: (res) => {
      saveAuth(res.tokens, res.clinic_id);
      navigate({
        to: defaultLandingPath(res.role as ClinicRole),
      });
    },
  });

  return (
    <AuthLayout title="Welcome back" subtitle="Sign in to your clinic desk.">
      <form
        className="flex flex-col gap-4"
        onSubmit={handleSubmit((values) => login.mutate(values))}
      >
        <Field>
          <FieldLabel htmlFor="email" label="Email" required />
          <Input
            id="email"
            type="email"
            autoComplete="email"
            placeholder={FORM_PLACEHOLDERS.email}
            {...register("email")}
          />
          <FieldError>{errors.email?.message}</FieldError>
        </Field>
        <Field>
          <div className="flex items-center justify-between gap-2">
            <FieldLabel htmlFor="password" label="Password" required />
            <Link
              to="/forgot-password"
              className="text-body-2 font-medium text-[var(--primary-strong)] hover:underline"
            >
              Forgot password
            </Link>
          </div>
          <div className="relative">
            <Input
              id="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              className="pe-11"
              {...register("password")}
            />
            <button
              type="button"
              className="absolute inset-y-0 end-0 flex w-11 items-center justify-center text-muted-foreground hover:text-foreground"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((v) => !v)}
            >
              {showPassword ? (
                <IconEyeOff className="size-5" aria-hidden />
              ) : (
                <IconEye className="size-5" aria-hidden />
              )}
            </button>
          </div>
          <FieldError>{errors.password?.message}</FieldError>
        </Field>

        {login.isError && (
          <p className="text-body-2 text-destructive">
            {login.error instanceof ApiError
              ? login.error.message
              : "Sign in failed. Check your credentials."}
          </p>
        )}

        <Button
          type="submit"
          size="lg"
          className="mt-2 w-full"
          loading={login.isPending}
        >
          Sign in
        </Button>
      </form>

      <p className="mt-8 text-center text-body-1 text-muted-foreground">
        New to KameDesk?{" "}
        <Link
          to="/register"
          className="font-medium text-[var(--primary-strong)] hover:underline"
        >
          Create a clinic
        </Link>
      </p>
    </AuthLayout>
  );
}
