"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { LoaderCircle } from "lucide-react";
import toast from "react-hot-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { contactSchema } from "@/lib/validators";

type Values = { name: string; email: string; subject: string; message: string };

export function ContactForm() {
  const [loading, setLoading] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Values>({ resolver: zodResolver(contactSchema) });

  const onSubmit = handleSubmit(async () => {
    setLoading(true);
    setTimeout(() => {
      toast.success("Message submitted.");
      setLoading(false);
    }, 800);
  });

  return (
    <form onSubmit={onSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <Input placeholder="Full name" {...register("name")} />
          {errors.name ? <p className="mt-2 text-xs text-rose-300">{errors.name.message}</p> : null}
        </div>
        <div>
          <Input placeholder="Email address" type="email" {...register("email")} />
          {errors.email ? <p className="mt-2 text-xs text-rose-300">{errors.email.message}</p> : null}
        </div>
      </div>
      <div>
        <Input placeholder="Subject" {...register("subject")} />
        {errors.subject ? <p className="mt-2 text-xs text-rose-300">{errors.subject.message}</p> : null}
      </div>
      <div>
        <Textarea placeholder="Write your enquiry here..." {...register("message")} />
        {errors.message ? <p className="mt-2 text-xs text-rose-300">{errors.message.message}</p> : null}
      </div>
      <Button type="submit" className="w-full" icon={loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}>
        {loading ? "Sending message" : "Send message"}
      </Button>
    </form>
  );
}
