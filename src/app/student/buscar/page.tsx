import { SearchResults } from "@/components/student/SearchResults";

export const dynamic  = "force-dynamic";
export const metadata = { title: "Buscar" };

interface Props {
  searchParams: { q?: string };
}

export default function BuscarPage({ searchParams }: Props) {
  const query = searchParams.q ?? "";
  return <SearchResults initialQuery={query} />;
}
