import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

const PHOTOS = [
  "https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?w=1200&q=80",
  "https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=1200&q=80",
  "https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?w=1200&q=80",
  "https://images.unsplash.com/photo-1600566753190-17f0baa2a6c3?w=1200&q=80",
  "https://images.unsplash.com/photo-1600047509807-ba8f99d2cdde?w=1200&q=80",
  "https://images.unsplash.com/photo-1600585152915-d208bec867a1?w=1200&q=80",
];

async function main() {
  const adminEmail = process.env.PLATFORM_ADMIN_EMAIL ?? "admin@zinimobili.com";
  const adminPassword = process.env.PLATFORM_ADMIN_PASSWORD ?? "admin123456";

  const platform = await prisma.user.upsert({
    where: { email: adminEmail },
    update: { isPlatformAdmin: true, active: true },
    create: {
      name: "Admin ZinImobili",
      email: adminEmail,
      passwordHash: bcrypt.hashSync(adminPassword, 10),
      role: "MASTER",
      isPlatformAdmin: true,
    },
  });

  const agency = await prisma.agency.upsert({
    where: { slug: "imobiliaria-exemplo" },
    update: {},
    create: {
      slug: "imobiliaria-exemplo",
      name: "Imobiliária Exemplo",
      domain: "imobiliariaexemplo.com",
      tagline: "Seu próximo endereço começa aqui.",
      description:
        "Há mais de 15 anos conectando famílias aos imóveis certos. Trabalhamos com transparência, agilidade e acompanhamento em cada etapa da negociação.",
      phone: "(11) 4000-1234",
      email: "contato@imobiliariaexemplo.com",
      whatsapp: "5511999999999",
      address: "Av. Paulista, 1000 — Bela Vista, São Paulo/SP",
      primary: "#08080D",
      accent: "#D4FF3F",
    },
  });

  await prisma.user.upsert({
    where: { email: "demo@imobiliariaexemplo.com" },
    update: { agencyId: agency.id, active: true },
    create: {
      name: "Marina Costa",
      email: "demo@imobiliariaexemplo.com",
      passwordHash: bcrypt.hashSync("123456", 10),
      role: "MASTER",
      agencyId: agency.id,
    },
  });

  const samples = [
    {
      title: "Apartamento com varanda gourmet no Jardins",
      slug: "apartamento-jardins-varanda-gourmet",
      purpose: "SALE",
      type: "APARTMENT",
      price: 125000000,
      condoFee: 180000,
      bedrooms: 3,
      bathrooms: 3,
      parking: 2,
      area: 118,
      city: "São Paulo",
      neighborhood: "Jardins",
      address: "Rua Oscar Freire, 820",
      description:
        "Apartamento amplo e iluminado, com varanda gourmet integrada à sala. Condomínio com portaria 24h, academia e salão de festas. A poucos passos de restaurantes e lojas do Jardins.",
      featured: true,
    },
    {
      title: "Casa térrea com quintal em Pinheiros",
      slug: "casa-terrea-pinheiros-quintal",
      purpose: "RENT",
      type: "HOUSE",
      price: 850000,
      condoFee: 0,
      bedrooms: 2,
      bathrooms: 2,
      parking: 1,
      area: 96,
      city: "São Paulo",
      neighborhood: "Pinheiros",
      address: "Rua dos Pinheiros, 1450",
      description:
        "Casa térrea reformada, com quintal arborizado e área de serviço independente. Próxima ao metrô Fradique Coutinho e ao comércio da região.",
      featured: true,
    },
    {
      title: "Studio mobiliado perto do metrô",
      slug: "studio-mobiliado-republica",
      purpose: "RENT",
      type: "ROOM",
      price: 320000,
      condoFee: 65000,
      bedrooms: 1,
      bathrooms: 1,
      parking: 0,
      area: 32,
      city: "São Paulo",
      neighborhood: "República",
      address: "Rua do Arouche, 300",
      description:
        "Studio pronto para morar, totalmente mobiliado, com portaria e lavanderia no prédio. Ideal para quem busca praticidade no centro da cidade.",
      featured: false,
    },
    {
      title: "Apartamento garden com área privativa",
      slug: "apartamento-garden-moema",
      purpose: "SALE",
      type: "APARTMENT",
      price: 98000000,
      condoFee: 145000,
      bedrooms: 3,
      bathrooms: 4,
      parking: 2,
      area: 164,
      city: "São Paulo",
      neighborhood: "Moema",
      address: "Alameda dos Anapurus, 540",
      description:
        "Apartamento garden com 60 m² de área privativa, piscina própria e integração total com a sala. Condomínio completo em rua tranquila de Moema.",
      featured: true,
    },
    {
      title: "Sala comercial em centro empresarial",
      slug: "sala-comercial-brooklin",
      purpose: "RENT",
      type: "COMMERCIAL",
      price: 450000,
      condoFee: 120000,
      bedrooms: 0,
      bathrooms: 2,
      parking: 1,
      area: 74,
      city: "São Paulo",
      neighborhood: "Brooklin",
      address: "Av. Engenheiro Luís Carlos Berrini, 1050",
      description:
        "Sala comercial com recepção, duas salas privativas e vaga de garagem. Prédio com portaria, auditório e estacionamento para visitantes.",
      featured: false,
    },
    {
      title: "Terreno amplo em condomínio fechado",
      slug: "terreno-condominio-granja-viana",
      purpose: "SALE",
      type: "LAND",
      price: 22000000,
      condoFee: 35000,
      bedrooms: 0,
      bathrooms: 0,
      parking: 0,
      area: 480,
      city: "São Paulo",
      neighborhood: "Granja Viana",
      address: "Condomínio Vila Verde, lote 12",
      description:
        "Terreno de 480 m² em condomínio fechado, com infraestrutura completa e área de lazer. Pronto para construir a casa dos seus sonhos.",
      featured: false,
    },
  ];

  for (let i = 0; i < samples.length; i++) {
    const item = samples[i]!;
    await prisma.property.upsert({
      where: { agencyId_slug: { agencyId: agency.id, slug: item.slug } },
      update: {},
      create: {
        agencyId: agency.id,
        title: item.title,
        slug: item.slug,
        purpose: item.purpose,
        type: item.type,
        status: "PUBLISHED",
        price: item.price,
        condoFee: item.condoFee,
        bedrooms: item.bedrooms,
        bathrooms: item.bathrooms,
        parking: item.parking,
        area: item.area,
        city: item.city,
        neighborhood: item.neighborhood,
        address: item.address,
        description: item.description,
        coverUrl: PHOTOS[i]!,
        images: JSON.stringify([PHOTOS[i]!, PHOTOS[(i + 1) % PHOTOS.length]!, PHOTOS[(i + 2) % PHOTOS.length]!]),
        featured: item.featured,
        views: 40 + i * 17,
      },
    });
  }

  const first = await prisma.property.findFirst({ where: { agencyId: agency.id } });
  const count = await prisma.lead.count({ where: { agencyId: agency.id } });
  if (count === 0) {
    await prisma.lead.create({
      data: {
        agencyId: agency.id,
        propertyId: first?.id ?? null,
        name: "Carla Almeida",
        email: "carla@email.com",
        phone: "(11) 98888-7777",
        message: "Olá! Gostei muito deste imóvel. Podem me ligar para agendar uma visita?",
      },
    });
  }

  console.log("Seed OK:", { platform: platform.email, agency: agency.slug });
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
