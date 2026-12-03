"use client";
import { useRef, useState } from "react";
import Progress from "./Progress";
import EmailPasswordForm from "./EmailPasswordForm";
import ProfileInfoForm from "./ProfileInfoForm";
import { Tables } from "@/lib/database.types";

type Country = Tables<"countries">;
type Language = Tables<"languages">;
type Props = {
  countriesWithCode: Country[] | null;
  languagesWithCode: Language[] | null;
};
export default function Signup({
  countriesWithCode,
  languagesWithCode,
}: Props) {
  const [step, setStep] = useState(1);
  const formData = useRef<{ email: string; password: string }>({
    email: "",
    password: "",
  });
  return (
    <div className="flex flex-col border border-primary-light   py-5 px-9 rounded-xl">
      <h1 className="text-center text-lg font-bold mt-4">Sign Up</h1>
      <Progress step={step} setStep={setStep} />
      <form className="">
        {/* <button className="border-gray-500 py-2 cursor-pointer border rounded w-full">
            Continue with google
            </button> */}
      </form>

      <EmailPasswordForm formData={formData} step={step} setStep={setStep} />

      <ProfileInfoForm
        formData={formData}
        countriesWithCode={countriesWithCode}
        languagesWithCode={languagesWithCode}
        step={step}
        setStep={setStep}
      />
    </div>
  );
}
