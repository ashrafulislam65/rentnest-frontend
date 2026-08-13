'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { toast } from 'sonner';
import { Mail, Phone, MapPin } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';

const contactSchema = z.object({
    name: z.string().min(2, 'Name must be at least 2 characters'),
    email: z.string().email('Please enter a valid email'),
    subject: z.string().min(5, 'Subject must be at least 5 characters'),
    message: z.string().min(20, 'Message must be at least 20 characters'),
});

type ContactFormValues = z.infer<typeof contactSchema>;

const CONTACT_INFO = [
    { icon: Mail, label: 'Email', value: 'support@rentnest.com' },
    { icon: Phone, label: 'Phone', value: '+880 1700-000000' },
    { icon: MapPin, label: 'Office', value: 'Gulshan-2, Dhaka, Bangladesh' },
];

export default function ContactPage() {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors, isSubmitting },
    } = useForm<ContactFormValues>({ resolver: zodResolver(contactSchema) });

    async function onSubmit(_values: ContactFormValues) {
        // Simulate network delay
        await new Promise((r) => setTimeout(r, 800));
        toast.success('Message sent! We\'ll get back to you within 24 hours.');
        reset();
    }

    return (
        <div>
            {/* Header */}
            <section className="border-b border-border bg-secondary/40">
                <div className="mx-auto max-w-3xl px-6 py-20 text-center">
                    <p className="text-sm font-semibold uppercase tracking-wider text-accent">Contact</p>
                    <h1 className="font-display mt-3 text-4xl sm:text-5xl">Get in touch</h1>
                    <p className="mx-auto mt-4 max-w-md text-muted-foreground">
                        Have a question, a listing enquiry, or just want to say hello? We&apos;d love to hear from you.
                    </p>
                </div>
            </section>

            {/* Content */}
            <section className="mx-auto max-w-7xl px-6 py-20">
                <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
                    {/* Form */}
                    <Card>
                        <CardContent className="p-8">
                            <h2 className="font-display text-2xl">Send us a message</h2>
                            <p className="mt-2 text-sm text-muted-foreground">
                                Fill out the form and we&apos;ll get back to you within 24 hours.
                            </p>

                            <form onSubmit={handleSubmit(onSubmit)} className="mt-8 space-y-5">
                                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                                    <div className="space-y-1.5">
                                        <Label htmlFor="name">Full Name</Label>
                                        <Input id="name" placeholder="John Doe" {...register('name')} />
                                        {errors.name && <p className="text-sm text-destructive">{errors.name.message}</p>}
                                    </div>
                                    <div className="space-y-1.5">
                                        <Label htmlFor="email">Email</Label>
                                        <Input id="email" type="email" placeholder="you@example.com" {...register('email')} />
                                        {errors.email && <p className="text-sm text-destructive">{errors.email.message}</p>}
                                    </div>
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="subject">Subject</Label>
                                    <Input id="subject" placeholder="How can we help?" {...register('subject')} />
                                    {errors.subject && <p className="text-sm text-destructive">{errors.subject.message}</p>}
                                </div>

                                <div className="space-y-1.5">
                                    <Label htmlFor="message">Message</Label>
                                    <textarea
                                        id="message"
                                        rows={5}
                                        placeholder="Tell us more about your enquiry..."
                                        className="flex w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                                        {...register('message')}
                                    />
                                    {errors.message && <p className="text-sm text-destructive">{errors.message.message}</p>}
                                </div>

                                <Button type="submit" variant="accent" className="w-full" disabled={isSubmitting}>
                                    {isSubmitting ? 'Sending...' : 'Send Message'}
                                </Button>
                            </form>
                        </CardContent>
                    </Card>

                    {/* Contact info */}
                    <div className="flex flex-col justify-center gap-8">
                        <div>
                            <h2 className="font-display text-2xl">Contact Information</h2>
                            <p className="mt-2 text-muted-foreground">
                                Prefer to reach us directly? Here&apos;s where to find us.
                            </p>
                        </div>

                        <div className="flex flex-col gap-6">
                            {CONTACT_INFO.map((item) => (
                                <div key={item.label} className="flex items-start gap-4">
                                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-accent/10 text-accent">
                                        <item.icon className="h-5 w-5" />
                                    </div>
                                    <div>
                                        <p className="text-sm font-semibold">{item.label}</p>
                                        <p className="text-sm text-muted-foreground">{item.value}</p>
                                    </div>
                                </div>
                            ))}
                        </div>

                        <div className="rounded-xl border border-border bg-secondary/40 p-6">
                            <p className="text-sm font-semibold">Business Hours</p>
                            <div className="mt-3 space-y-1.5 text-sm text-muted-foreground">
                                <div className="flex justify-between">
                                    <span>Sunday – Thursday</span>
                                    <span>9:00 AM – 6:00 PM</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Friday</span>
                                    <span>10:00 AM – 2:00 PM</span>
                                </div>
                                <div className="flex justify-between">
                                    <span>Saturday</span>
                                    <span>Closed</span>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    );
}
