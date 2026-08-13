import type { Metadata } from 'next';
import { Heart, ShieldCheck, Zap } from 'lucide-react';
import Link from 'next/link';
import { Button } from '@/components/ui/button';

export const metadata: Metadata = {
    title: 'About — RentNest',
    description: 'Learn about our mission to make renting simple, safe, and transparent for everyone.',
};

const VALUES = [
    {
        icon: ShieldCheck,
        title: 'Trust & Transparency',
        desc: 'Every listing is verified, every payment is secure. We believe renting should never feel like a gamble.',
    },
    {
        icon: Heart,
        title: 'People First',
        desc: 'From tenants searching for a home to landlords growing their portfolio, we build every feature with real people in mind.',
    },
    {
        icon: Zap,
        title: 'Speed & Simplicity',
        desc: 'No paperwork piles, no chasing landlords. From search to approval in days, not weeks.',
    },
];

const TEAM = [
    { name: 'Arif Rahman', role: 'Co-founder & CEO', avatar: 'AR' },
    { name: 'Sarah Khan', role: 'Co-founder & CTO', avatar: 'SK' },
    { name: 'Mehedi Hasan', role: 'Head of Product', avatar: 'MH' },
    { name: 'Tasneem Ali', role: 'Head of Design', avatar: 'TA' },
];

export default function AboutPage() {
    return (
        <div>
            {/* Hero */}
            <section className="border-b border-border bg-secondary/40">
                <div className="mx-auto max-w-3xl px-6 py-24 text-center">
                    <p className="text-sm font-semibold uppercase tracking-wider text-accent">About Us</p>
                    <h1 className="font-display mt-3 text-4xl leading-tight sm:text-5xl">
                        Renting, reinvented for Bangladesh
                    </h1>
                    <p className="mx-auto mt-6 max-w-xl text-muted-foreground">
                        RentNest was built to solve a real problem: the rental market in Bangladesh was broken —
                        opaque, slow, and full of friction. We set out to fix it.
                    </p>
                    <div className="mt-8 flex flex-wrap justify-center gap-3">
                        <Link href="/properties">
                            <Button variant="accent" size="lg">Browse Properties</Button>
                        </Link>
                        <Link href="/contact">
                            <Button variant="outline" size="lg">Get in Touch</Button>
                        </Link>
                    </div>
                </div>
            </section>

            {/* Story */}
            <section className="mx-auto max-w-3xl px-6 py-20">
                <p className="text-sm font-semibold uppercase tracking-wider text-accent">Our Story</p>
                <h2 className="font-display mt-2 text-3xl">From frustration to solution</h2>
                <div className="mt-6 space-y-4 text-muted-foreground">
                    <p>
                        It started when our founders spent weeks hunting for a decent apartment in Dhaka —
                        calling agents, visiting expired listings, and paying hidden fees. After one particularly
                        awful experience, they decided to build the platform they wished had existed.
                    </p>
                    <p>
                        RentNest launched in 2024 with a simple promise: verified listings, instant landlord
                        communication, and secure online payments. Today we serve tenants and landlords across
                        30+ cities in Bangladesh.
                    </p>
                    <p>
                        We&apos;re still just getting started. Our goal is to become the most trusted rental
                        platform in South Asia — where finding a home is as easy as it should be.
                    </p>
                </div>
            </section>

            {/* Values */}
            <section className="border-t border-border bg-secondary/30">
                <div className="mx-auto max-w-7xl px-6 py-20">
                    <div className="mb-12 text-center">
                        <p className="text-sm font-semibold uppercase tracking-wider text-accent">Values</p>
                        <h2 className="font-display text-3xl">What drives us</h2>
                    </div>
                    <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
                        {VALUES.map((v) => (
                            <div
                                key={v.title}
                                className="rounded-xl border border-border bg-background p-8 text-center"
                            >
                                <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-accent/10 text-accent">
                                    <v.icon className="h-6 w-6" />
                                </div>
                                <h3 className="font-display mt-5 text-lg">{v.title}</h3>
                                <p className="mt-2 text-sm text-muted-foreground">{v.desc}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Team */}
            <section className="mx-auto max-w-7xl px-6 py-20">
                <div className="mb-12 text-center">
                    <p className="text-sm font-semibold uppercase tracking-wider text-accent">Team</p>
                    <h2 className="font-display text-3xl">Meet the people behind RentNest</h2>
                </div>
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-4">
                    {TEAM.map((member) => (
                        <div key={member.name} className="text-center">
                            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-accent text-lg font-bold text-accent-foreground">
                                {member.avatar}
                            </div>
                            <p className="mt-4 font-semibold">{member.name}</p>
                            <p className="text-sm text-muted-foreground">{member.role}</p>
                        </div>
                    ))}
                </div>
            </section>
        </div>
    );
}
