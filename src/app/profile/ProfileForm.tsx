"use client";
import { SubmitHandler, useForm } from "react-hook-form";
import { InputField } from "../_common/InputField";
import FieldError from "../_common/FieldError";
import { ProfileData, profileDataSchema } from "@/lib/validation/profile";
import { createClient } from "@/lib/supabase/client";
import FormButton from "../_common/FormButton";
import { zodResolver } from "@hookform/resolvers/zod";
import TextField from "../_common/TextField";
import FileUpload from "../_common/FileUpload";
import InputWSuggestions from "../_common/InputWSuggestions";
import { usePopover } from "@/hooks/usePopover";
import { Country, Language } from "@/types";
import { useEffect } from "react";
import {
  getCountryCode,
  getCountryFromCode,
  getLanguageCode,
  getLanguageFromCode,
} from "@/utils/countriesAndLanguages";

type Props = {
  profile: ProfileData | null;
  email: string | undefined;
  countries: Country[] | null;
  languages: Language[] | null;
};

export default function ProfileForm({
  profile,
  email,
  countries,
  languages,
}: Props) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<ProfileData>({
    mode: "onTouched",
    resolver: zodResolver(profileDataSchema),
  });
  const onSubmit: SubmitHandler<ProfileData> = async (data) => {
    await updateProfile(data);
  };
  useEffect(() => {
    const country =
      getCountryFromCode(countries, profile?.country) ?? undefined;
    const native_language =
      getLanguageFromCode(languages, profile?.native_language) ?? undefined;
    const learning_language =
      getLanguageFromCode(languages, profile?.learning_language) ?? undefined;
    reset({
      ...profile,
      country,
      native_language,
      learning_language,
      email,
    });
  }, [profile?.country, profile?.native_language, profile?.learning_language]);
  async function updateProfile(data: ProfileData) {
    const { email, ...profileWithoutEmail } = data;
    const profileUpdates = {
      ...profileWithoutEmail,
      country: getCountryCode(countries, data.country),
      learning_language: getLanguageCode(languages, data.learning_language),
      native_language: getLanguageCode(languages, data.native_language),
    };
    const supabase = createClient();
    try {
      const {
        data: { user: currentUser },
        error: authError,
      } = await supabase.auth.getUser();
      if (authError || !currentUser) {
        triggerPopover(
          "Your session may have expired or there was a network issue, please try again",
          "error",
          3500,
        );
        return { data: null, error: authError ?? new Error("Unauthenticated") };
      }
      const { data: updatedProfile, error } = await supabase
        .from("profiles")
        .update(profileUpdates)
        .eq("id", currentUser.id)
        .select()
        .single();
      if (error) {
        triggerPopover("There was a problem saving changes", "error", 3500);
        return { data: null, error };
      }
      triggerPopover("Profile updated successfully", "success", 3500);
      return { data: updatedProfile, error: null };
    } catch (error) {
      console.log("Unexpected profile update error:", error);
      triggerPopover("There was an unexpected error", "error", 3500);
      return { data: null, error };
    }
  }
  const { triggerPopover } = usePopover();
  return (
    <main>
      <form onSubmit={handleSubmit(onSubmit)} className="flex min-h-0 flex-col">
        <h1 className="text-center text-emerald-600 font-bold text-2xl">
          {profile?.username}
        </h1>
        <div className=" my-4">
          <FileUpload
            avatarImg={profile?.avatar_url ?? "/profile-icon.jpg"}
            full_name={profile?.full_name ?? ""}
          />
        </div>
        <TextField
          rhfErrors={errors}
          fieldName="Biography"
          id="biography"
          rhf={register("biography")}
        />
        <InputField
          fieldName="Full name"
          id="full_name"
          rhf={register("full_name")}
          rhfErrors={errors}
          type="text"
        />
        {errors.full_name && <FieldError message={errors.full_name.message} />}
        <InputField
          fieldName="Username"
          id="username"
          rhf={register("username")}
          rhfErrors={errors}
          type="text"
        />
        {errors.username && <FieldError message={errors.username.message} />}
        <InputField
          fieldName="Date of birth"
          id="age"
          rhf={register("date_of_birth")}
          rhfErrors={errors}
          type="text"
        />
        <div className="text-sm">
          Format:yyyy-mm-dd <br /> Example 2000-09-02
        </div>
        {errors.date_of_birth && (
          <FieldError message={errors.date_of_birth.message} />
        )}
        <InputWSuggestions
          fieldName="Country"
          id="country"
          rhf={register("country")}
          rhfErrors={errors}
          data={countries?.map((country) => country.country)}
        />
        {errors.country && <FieldError message={errors.country.message} />}
        <InputWSuggestions
          fieldName="Native language"
          id="native_language"
          rhf={register("native_language")}
          rhfErrors={errors}
          data={languages?.map((language) => language.language)}
        />
        {errors.native_language && (
          <FieldError message={errors.native_language.message} />
        )}
        <InputWSuggestions
          fieldName="Learning language"
          id="learning_language"
          rhf={register("learning_language")}
          rhfErrors={errors}
          data={languages?.map((language) => language.language)}
        />
        {errors.learning_language && (
          <FieldError message={errors.learning_language.message} />
        )}
        <InputField
          fieldName="Practice schedule"
          id="practice_schedule"
          rhf={register("practice_schedule")}
          rhfErrors={errors}
          type="text"
        />
        {errors.practice_schedule && (
          <FieldError message={errors.practice_schedule.message} />
        )}
        <InputField
          fieldName="
        Email"
          id="mail"
          rhf={register("email")}
          rhfErrors={errors}
          type="text"
          readOnly={true}
        />
        {errors.email && <FieldError message={errors.email.message} />}
        <FormButton text="Save changes" />
      </form>
    </main>
  );
}
