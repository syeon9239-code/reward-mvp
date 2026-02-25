import { PrismaClient, Prisma } from "@prisma/client";

const prisma = new PrismaClient();

const rewardSeed: Array<{
  keyword: string;
  tags: string[];
  imageUrl: string;
}> = [
  { keyword: "양배추", tags: ["채소", "잎채소", "샐러드"], imageUrl: "/rewards/양배추.png" },
  { keyword: "로메인", tags: ["채소", "잎채소", "샐러드"], imageUrl: "/rewards/로메인.png" },
  { keyword: "고구마", tags: ["채소", "구황작물", "간식"], imageUrl: "/rewards/고구마.png" }
];

const supplierSeed: Array<{
  name: string;
  tags: string[];
  moqPrice: string;
  shippingRegion: string;
  settlementMethod: string;
  websiteLink: string | null;
  contactPhone: string | null;
  trustGrade: string;
}> = [
  {
    name: "청솔농산",
    tags: ["양배추", "잎채소", "로메인"],
    moqPrice: "MOQ 5박스 / 32,000원",
    shippingRegion: "전국 택배",
    settlementMethod: "세금계산서",
    websiteLink: "https://example.com/chungsol",
    contactPhone: "010-2200-1100",
    trustGrade: "A"
  },
  {
    name: "그린밭 파머스",
    tags: ["샐러드", "로메인", "양상추"],
    moqPrice: "MOQ 3박스 / 28,000원",
    shippingRegion: "수도권 새벽배송",
    settlementMethod: "선결제",
    websiteLink: "https://example.com/greenfield",
    contactPhone: null,
    trustGrade: "A-"
  },
  {
    name: "해뜨는작물",
    tags: ["고구마", "구황작물"],
    moqPrice: "MOQ 10kg / 24,000원",
    shippingRegion: "전국 택배",
    settlementMethod: "후결제 협의",
    websiteLink: null,
    contactPhone: "010-5555-1010",
    trustGrade: "B+"
  },
  {
    name: "프레시허브셀렉트",
    tags: ["잎채소", "샐러드", "허브"],
    moqPrice: "MOQ 2박스 / 36,000원",
    shippingRegion: "서울/경기",
    settlementMethod: "카드/계좌이체",
    websiteLink: "https://example.com/fresh-herb",
    contactPhone: "02-111-2233",
    trustGrade: "A"
  },
  {
    name: "루트앤벌크",
    tags: ["고구마", "감자", "뿌리채소"],
    moqPrice: "MOQ 20kg / 41,000원",
    shippingRegion: "전국 화물",
    settlementMethod: "계좌이체",
    websiteLink: "https://example.com/rootbulk",
    contactPhone: "031-998-4400",
    trustGrade: "A-"
  },
  {
    name: "로컬마켓브릿지",
    tags: ["채소", "공동구매"],
    moqPrice: "MOQ 협의 / 시세연동",
    shippingRegion: "전국",
    settlementMethod: "정산주기 7일",
    websiteLink: null,
    contactPhone: null,
    trustGrade: "B"
  },
  {
    name: "베지웨이 도매",
    tags: ["채소", "양배추", "고구마", "로메인"],
    moqPrice: "MOQ 1건 / 견적",
    shippingRegion: "전국",
    settlementMethod: "카드/현금영수증",
    websiteLink: "https://example.com/vegeway",
    contactPhone: "070-7000-1212",
    trustGrade: "A+"
  }
];

const whitelistPhones = [
  "010-1111-2222",
  "010-2222-3333",
  "010-3333-4444",
  "010-4444-5555",
  "010-5555-6666",
  "010-6666-7777"
];

async function main() {
  await prisma.rewardClaim.deleteMany();
  await prisma.user.deleteMany();
  await prisma.rewardPool.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.whitelistPhone.deleteMany();

  for (const reward of rewardSeed) {
    await prisma.rewardPool.create({
      data: {
        keyword: reward.keyword,
        tags: reward.tags,
        imageUrl: reward.imageUrl,
        imageStatus: "ready"
      }
    });
  }

  for (const supplier of supplierSeed) {
    await prisma.supplier.create({
      data: {
        name: supplier.name,
        tags: supplier.tags,
        moqPrice: supplier.moqPrice,
        shippingRegion: supplier.shippingRegion,
        settlementMethod: supplier.settlementMethod,
        websiteLink: supplier.websiteLink,
        contactPhone: supplier.contactPhone,
        trustGrade: supplier.trustGrade
      }
    });
  }

  await prisma.whitelistPhone.createMany({
    data: whitelistPhones.map((phone, index) => ({
      phoneNormalized: phone.replace(/\D/g, ""),
      label: `테스트 유저 ${index + 1}`,
      isActive: true
    }))
  });

  console.log("Seed completed");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
