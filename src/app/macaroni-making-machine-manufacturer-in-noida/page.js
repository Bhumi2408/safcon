import MacaroniLanding from "@/components/MacaroniLanding";
import page from "@/data/macaroniMachineNoida";

export const metadata = {
  ...page.seo,
  alternates: { canonical: page.path },
  openGraph: {
    title: page.seo.title,
    description: page.seo.description,
    url: page.path,
    images: [{ url: page.image.src, width: page.image.width, height: page.image.height, alt: page.image.alt }],
  },
};

export default function MacaroniMachineNoidaPage() {
  return <MacaroniLanding page={page} />;
}
