import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, Bath, BedDouble, Car, Check, MapPin, Ruler, Share2 } from "lucide-react";
import { brandStyle } from "@/components/brand";
import { ContactForm } from "@/components/public/contact-form";
import { PropertyCard } from "@/components/public/property-card";
import { SmartImage } from "@/components/public/smart-image";
import { SiteFooter } from "@/components/public/site-footer";
import { SiteHeader } from "@/components/public/site-header";
import { Badge } from "@/components/ui";
import { prisma } from "@/lib/db";
import { brl, number, PURPOSE_LABEL, shortDate, TYPE_LABEL } from "@/lib/format";
import { parseImages } from "@/lib/utils";
import { resolveAgency } from "@/lib/tenant";

type PageProps = { params: Promise<{ slug: string }> };

export default async function PropertyPage({ params }: PageProps) {
  const { slug } = await params;
  const agency = await resolveAgency();
  if (!agency) notFound();

  const property = await prisma.property.findFirst({
    where: { agencyId: agency.id, slug, status: "PUBLISHED" },
  });
  if (!property) notFound();

  void prisma.property.update({ where: { id: property.id }, data: { views: { increment: 1 } } }).catch(() => {});

  const images = parseImages(property.images);
  const gallery = images.length > 0 ? images : [property.coverUrl || "/images/placeholder.svg"];

  const related = await prisma.property.findMany({
    where: {
      agencyId: agency.id,
      status: "PUBLISHED",
      id: { not: property.id },
      OR: [{ purpose: property.purpose }, { city: property.city }],
    },
    take: 3,
    orderBy: { featured: "desc" },
  });

  const features = [
    { icon: BedDouble, label: "Quartos", value: property.bedrooms },
    { icon: Bath, label: "Banheiros", value: property.bathrooms },
    { icon: Car, label: "Vagas", value: property.parking },
    { icon: Ruler, label: "Área (m²)", value: property.area },
  ].filter((item) => item.value > 0);

  return (
    <div style={brandStyle(agency)} className="min-h-dvh">
      <SiteHeader agency={agency} current="/imoveis" />
      <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <Link href="/imoveis" className="focus-volt inline-flex items-center gap-1.5 rounded text-sm font-medium text-label-2 hover:text-label">
          <ArrowLeft size={16} /> Voltar para os imóveis
        </Link>

        <div className="mt-5 grid gap-8 lg:grid-cols-[1.25fr_.75fr]">
          <div>
            <div className="overflow-hidden rounded-group bg-surface-2">
              <SmartImage src={gallery[0]!} alt={property.title} className="aspect-[16/10] w-full object-cover" loading="eager" />
            </div>
            {gallery.length > 1 ? (
              <div className="mt-3 grid grid-cols-3 gap-3">
                {gallery.slice(1, 4).map((url, index) => (
                  <SmartImage
                    key={`${url}-${index}`}
                    src={url}
                    alt={`${property.title} — foto ${index + 2}`}
                    className="aspect-[4/3] w-full rounded-control object-cover"
                  />
                ))}
              </div>
            ) : null}

            <div className="mt-8 rounded-group border border-separator bg-surface p-6">
              <div className="flex flex-wrap items-center gap-2">
                <Badge tone="volt">{PURPOSE_LABEL[property.purpose] ?? property.purpose}</Badge>
                <Badge tone="neutral">{TYPE_LABEL[property.type] ?? property.type}</Badge>
                {property.featured ? <Badge tone="neutral">Destaque</Badge> : null}
              </div>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-label sm:text-4xl">{property.title}</h1>
              <p className="mt-3 flex items-center gap-1.5 text-sm text-label-2">
                <MapPin size={16} aria-hidden />
                {[property.address, property.neighborhood, property.city].filter(Boolean).join(" · ")}
              </p>

              <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {features.map((feature) => (
                  <div key={feature.label} className="rounded-control bg-surface-2 px-4 py-3">
                    <feature.icon size={18} className="text-label-3" aria-hidden />
                    <span className="tabular mt-1.5 block text-xl font-bold text-label">{feature.value}</span>
                    <span className="text-xs text-label-3">{feature.label}</span>
                  </div>
                ))}
              </div>

              <h2 className="mt-8 text-xl font-semibold text-label">Sobre este imóvel</h2>
              <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-label-2">
                {property.description || "Entre em contato com a imobiliária para saber mais detalhes sobre este imóvel."}
              </p>

              <ul className="mt-6 grid gap-2.5 text-sm text-label-2 sm:grid-cols-2">
                <li className="flex items-center gap-2"><Check size={16} className="text-emerald-600" /> Código: {property.id.slice(0, 8).toUpperCase()}</li>
                <li className="flex items-center gap-2"><Check size={16} className="text-emerald-600" /> Atualizado em {shortDate(property.updatedAt)}</li>
                {property.condoFee > 0 ? <li className="flex items-center gap-2"><Check size={16} className="text-emerald-600" /> Condomínio: {brl(property.condoFee)}</li> : null}
                {property.iptu > 0 ? <li className="flex items-center gap-2"><Check size={16} className="text-emerald-600" /> IPTU anual: {brl(property.iptu)}</li> : null}
                {property.area > 0 ? <li className="flex items-center gap-2"><Check size={16} className="text-emerald-600" /> {number(property.area)} m² de área</li> : null}
              </ul>
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 lg:self-start">
            <div className="rounded-[26px] border border-separator bg-surface p-6 shadow-card">
              <p className="text-xs font-semibold uppercase tracking-wide text-label-3">{property.purpose === "RENT" ? "Aluguel" : "Valor de venda"}</p>
              <p className="tabular mt-1 text-3xl font-bold tracking-tight text-label">{brl(property.price)}</p>
              {property.condoFee > 0 ? <p className="mt-1 text-sm text-label-2">Condomínio: {brl(property.condoFee)}</p> : null}
              {property.iptu > 0 ? <p className="text-sm text-label-2">IPTU: {brl(property.iptu)}/ano</p> : null}
              <div className="mt-5 flex flex-wrap gap-2">
                <a
                  href={`https://wa.me/${agency.whatsapp.replace(/\D/g, "")}?text=${encodeURIComponent(`Olá! Tenho interesse no imóvel "${property.title}".`)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="focus-volt inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-full bg-volt px-4 text-sm font-bold text-brand hover:brightness-95"
                >
                  <Share2 size={16} /> WhatsApp
                </a>
                <a href="#contato" className="focus-volt inline-flex h-11 flex-1 items-center justify-center rounded-full border border-separator px-4 text-sm font-semibold text-label hover:bg-surface-2">
                  Enviar mensagem
                </a>
              </div>
            </div>

            <div id="contato" className="mt-5 scroll-mt-24">
              <ContactForm propertyId={property.id} propertyTitle={property.title} />
            </div>
          </aside>
        </div>

        {related.length > 0 ? (
          <section className="mt-20">
            <h2 className="text-2xl font-bold tracking-tight text-label">Você também pode gostar</h2>
            <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => <PropertyCard key={item.id} property={item} />)}
            </div>
          </section>
        ) : null}
      </main>
      <SiteFooter agency={agency} />
    </div>
  );
}
