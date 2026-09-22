export type Milestone = {
    kind: "study" | "team" | "community" | "build" | "learn" | "cert";
    title: string;
    detail: string;
    href?: string;
};

export type Chapter = { year: number | "now"; milestones: Milestone[] };

/**
 * Turning points, not a changelog: each entry is something that changed how or
 * what I work on. Everything I have built lives in `projects/` instead.
 */
// TODO(Juan): add the year you joined MexicoDev.
export const trajectory: Chapter[] = [
    {
        year: "now",
        milestones: [
            {
                kind: "team",
                title: "Leading data acquisition at UNAM Motorsports",
                detail:
                    "I lead the DAQ system for the Formula SAE car: CRONOS, the platform the team has planned and logged its test campaigns on since August, and the ESP32 benches that measure each subsystem.",
                href: "/motorsports",
            },
            {
                kind: "study",
                title: "Studying at UNAM",
                detail: "Universidad Nacional Autónoma de México.",
            },
            {
                kind: "community",
                title: "Helping out at MexicoDev",
                detail: "Answering programming questions and contributing to the community’s open-source projects.",
                href: "https://discord.gg/mexicodev",
            },
        ],
    },
    {
        year: 2025,
        milestones: [
            {
                kind: "team",
                title: "Joined the DAQ team at UNAM Motorsports",
                detail:
                    "UNAM Motorsports builds a Formula SAE car every season, and data acquisition is the group that makes it measurable: the accumulator, the CAN bus, cooling, suspension and the wings, so the team decides on numbers rather than on how the car feels. I started on the cells in October.",
                href: "/motorsports",
            },
        ],
    },
    {
        year: 2024,
        milestones: [
            {
                kind: "study",
                title: "Started at the Facultad de Ingeniería, UNAM",
                detail: "Computer engineering, two years after teaching myself to code.",
            },
        ],
    },
    {
        year: 2023,
        milestones: [
            {
                kind: "cert",
                title: "Finished Oracle Next Education, back-end track",
                detail: "Oracle and Alura’s back-end program, cohort T5, completed in October.",
            },
        ],
    },
    {
        year: 2022,
        milestones: [
            {
                kind: "learn",
                title: "Started programming, self-taught",
                detail: "Python desktop apps and web scraping, starting with Dictionary.",
                href: "/projects#dictionary",
            },
        ],
    },
];
