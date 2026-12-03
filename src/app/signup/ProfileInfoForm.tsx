"use client";
import { SubmitHandler, useForm } from "react-hook-form";
import { InputField } from "../_common/InputField";
import FieldError from "../_common/FieldError";
import { Dispatch, RefObject, SetStateAction, useRef, useState } from "react";
import { createClient } from "@/lib/supabase/client";
import FormSuccess from "../_common/FormSuccess";
import FormError from "../_common/FormError";
import Link from "next/link";
import {
  ProfileInfo,
  profileInfoSchema,
  SignUpData,
} from "@/lib/validation/signup";
import { zodResolver } from "@hookform/resolvers/zod";
import FormButton from "../_common/FormButton";
import InputWSuggestions from "../_common/InputWSuggestions";
import { Country, Language } from "@/types";
import { getCountryCode, getLanguageCode } from "@/utils/countriesAndLanguages";
import { usePopover } from "@/hooks/usePopover";

type Props = {
  setStep: Dispatch<SetStateAction<number>>;
  step: number;
  formData: RefObject<{ email: string; password: string }>;
  countriesWithCode: Country[] | null;
  languagesWithCode: Language[] | null;
};

export default function ProfileInfoForm({
  step,
  setStep,
  formData,
  countriesWithCode,
  languagesWithCode,
}: Props) {
  const [status, setStatus] = useState("");
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<ProfileInfo>({
    mode: "onTouched",
    resolver: zodResolver(profileInfoSchema),
  });
  const onSubmit: SubmitHandler<ProfileInfo> = (data) => {
    signUpNewUser({
      email: formData.current.email,
      password: formData.current.password,
      username: data.username,
      country: data.country,
      native_language: data.native_language,
      learning_language: data.learning_language,
      date_of_birth: data.date_of_birth,
    });
  };
  const supabase = createClient();
  async function signUpNewUser({
    email,
    password,
    username,
    country,
    native_language,
    learning_language,
    date_of_birth,
  }: SignUpData) {
    const { data, error } = await supabase.auth.signUp({
      email: email,
      password: password,
      options: {
        data: {
          username: username,
          country: getCountryCode(countriesWithCode, country),
          native_language: getLanguageCode(languagesWithCode, native_language),
          learning_language: getLanguageCode(
            languagesWithCode,
            learning_language,
          ),
          date_of_birth: date_of_birth,
        },
      },
    });
    if (error) {
      console.error(error);
      triggerPopover(
        "Couldn't complete profile creation, please try again",
        "error",
        4000,
      );
      return error;
    }
    setStatus("success");
    triggerPopover(
      "Profile created successfully, Redirecting to homepage",
      "success",
      3500,
    );
    setTimeout(() => {
      window.location.href = "/";
    }, 3510);
    return data;
  }
  const { triggerPopover } = usePopover();
  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className={`${step === 2 ? "flex" : "hidden"}   flex-col max-w-50`}
    >
      <InputField
        rhf={register("username")}
        fieldName="Username"
        id="username"
        type="text"
        rhfErrors={errors}
      />
      {errors.username && <FieldError message={errors.username.message} />}
      <InputWSuggestions
        data={countriesWithCode?.map((country) => country.country)}
        fieldName="Country"
        id="country"
        rhf={register("country")}
        rhfErrors={errors}
      />
      {errors.country && <FieldError message={errors.country.message} />}
      <InputWSuggestions
        rhf={register("native_language")}
        fieldName="Native language"
        id="native_language"
        rhfErrors={errors}
        data={languagesWithCode?.map((language) => language.language)}
      />
      {errors.native_language && (
        <FieldError message={errors.native_language.message} />
      )}
      <InputWSuggestions
        rhf={register("learning_language")}
        fieldName="Learning language"
        id="learning_language"
        rhfErrors={errors}
        data={languagesWithCode?.map((language) => language.language)}
      />
      {errors.learning_language && (
        <FieldError message={errors.learning_language.message} />
      )}
      <InputField
        rhf={register("date_of_birth")}
        fieldName="Date of birth"
        id="date_of_birth"
        type="text"
        rhfErrors={errors}
      />
      Format: yyyy-mm-dd <br /> Example: 2000-09-02
      {errors.date_of_birth && (
        <FieldError message={errors.date_of_birth.message} />
      )}
      <FormButton text="Sign up" styles="mt-4" />
    </form>
  );
}
