import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getProjects, getProject } from "@/content/store";
import { ProjectGallery } from "@/components/projects/project-gallery";
import { Reveal } from "@/components/motion/reveal";
import { MaskHeading } from "@/components/motion/mask-heading";
import { CtaBand } from "@/components/cta-band";

export async function generateStaticParams() {
  return (await getProjects()).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProject(slug);
  if (!project) return {};
  return {
    title: project.title,
    description: project.intro,
    openGraph: { title: project.title, description: project.intro, images: [project.cover] },
  };
}

export default async function ProjectDetail({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const [project, projects] = await Promise.all([getProject(slug), getProjects()]);
  if (!project) notFound();

  const idx = projects.findIndex((p) => p.slug === slug);
  const next = projects[(idx + 1) % projects.length];

  return (
    <article>
      {/* hero */}
      <section className="relative h-[72vh] min-h-[460px] w-full overflow-hidden">
        <Image
          src={project.cover}
          alt={project.title}
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/20 to-ink/30" />
        <div className="absolute inset-x-0 bottom-0">
          <div className="mx-auto max-w-[1500px] px-5 pb-12 sm:px-8 sm:pb-16">
            <p className="kicker mb-4 text-paper/80">
              {project.category === "commercial" ? "Commercial" : "Residential"} ·{" "}
              {project.type}
            </p>
            <MaskHeading
              className="font-display text-paper display-lg"
              lines={[project.title]}
            />
          </div>
        </div>
      </section>

      {/* meta + intro */}
      <section className="mx-auto max-w-[1500px] px-5 py-20 sm:px-8 sm:py-28">
        <div className="grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-4">
            <dl className="space-y-7 text-sm">
              {project.location && (
                <div>
                  <dt className="kicker mb-2 text-ink-faint">Location</dt>
                  <dd className="text-lg text-ink">{project.location}</dd>
                </div>
              )}
              <div>
                <dt className="kicker mb-2 text-ink-faint">Type</dt>
                <dd className="text-lg text-ink">{project.type}</dd>
              </div>
              <div>
                <dt className="kicker mb-3 text-ink-faint">Finishes</dt>
                <dd>
                  <ul className="space-y-2 text-ink-soft">
                    {project.finishes.map((f) => (
                      <li key={f} className="flex gap-3 leading-relaxed">
                        <span className="mt-2 h-px w-4 shrink-0 bg-sage" />
                        {f}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>
              {project.credits.length > 0 && (
                <div>
                  <dt className="kicker mb-3 text-ink-faint">Materials & Credits</dt>
                  <dd>
                    <ul className="space-y-1.5 text-ink-soft">
                      {project.credits.map((c) => (
                        <li key={c.label}>
                          {c.label}:{" "}
                          <span className="text-sage">{c.value}</span>
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              )}
            </dl>
          </Reveal>

          <Reveal className="lg:col-span-7 lg:col-start-6" delay={0.1}>
            <p className="font-display text-[clamp(1.5rem,2.6vw,2.4rem)] leading-[1.25] text-ink">
              {project.intro}
            </p>
          </Reveal>
        </div>
      </section>

      {/* gallery */}
      <section className="pb-24 sm:pb-32">
        <ProjectGallery images={project.gallery} />
      </section>

      {/* conversion */}
      <CtaBand
        kicker="Want this for your space?"
        titleLines={[
          <span key="1">
            Let&apos;s craft <span className="italic">yours</span>.
          </span>,
        ]}
        body={`Love the finish on ${project.title}? We can bring the same handcrafted texture to your ${
          project.category === "commercial" ? "business" : "home"
        }.`}
        primary={{ label: "Start a project", href: "/contact" }}
        secondary={{ label: "Our services", href: "/#services" }}
        variant="sage"
      />

      {/* next project */}
      <Link
        href={`/projects/${next.slug}`}
        className="group relative block h-[44vh] min-h-[320px] w-full overflow-hidden"
      >
        <Image
          src={next.cover}
          alt={next.title}
          fill
          sizes="100vw"
          className="object-cover transition-transform duration-[1.2s] ease-[cubic-bezier(0.22,1,0.36,1)] group-hover:scale-105"
        />
        <div className="absolute inset-0 bg-ink/55 transition-colors duration-500 group-hover:bg-ink/45" />
        <div className="absolute inset-0 flex flex-col items-center justify-center text-center text-paper">
          <span className="kicker text-paper/70">Next Project</span>
          <span className="font-display mt-3 text-[clamp(2rem,5vw,4.5rem)] leading-none">
            {next.title}
          </span>
          <span className="mt-5 inline-flex items-center gap-2 text-sm uppercase tracking-[0.2em] transition-transform duration-300 group-hover:translate-x-1">
            View &rarr;
          </span>
        </div>
      </Link>
    </article>
  );
}
