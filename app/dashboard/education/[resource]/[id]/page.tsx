"use client";

import { useParams } from "next/navigation";
import EducationResourceDetails from "@/app/ui/components/Admin/Education/EducationResourceDetails";
import { educationResourceConfigs } from "@/lib/educationResourceConfigs";

export default function EducationResourceDetailsPage() {
  const params = useParams<{ resource: string; id: string }>();
  const config = educationResourceConfigs[params.resource];
  if (!config) {
    return <main dir="rtl" className="p-8 text-center text-sm text-content-muted">بخش آموزشی موردنظر پیدا نشد.</main>;
  }
  return <EducationResourceDetails config={config} id={params.id} />;
}
