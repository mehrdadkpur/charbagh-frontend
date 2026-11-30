interface SearchProps {
  query: { text: string };
  handleSearch: (event: React.ChangeEvent<HTMLInputElement>) => void;
  baseSearch: string;
}

const Search = ({ query, handleSearch, baseSearch }: SearchProps) => {
  return (
    <div className="flex items-center justify-center md:space-y-0">
      <div className="relative w-full max-w-sm">
        <div className="pointer-events-none absolute inset-y-0 start-0 flex items-center ps-3">
          <svg className="size-4 text-content-muted" aria-hidden="true" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 20 20">
            <path stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="m19 19-4-4m0-7A7 7 0 1 1 1 8a7 7 0 0 1 14 0Z" />
          </svg>
        </div>
        <input
          onChange={handleSearch}
          value={query.text}
          type="text"
          id="table-search-users"
          className="block min-h-11 w-full rounded-xl border border-border-default bg-surface-subtle py-2 pe-3 ps-10 text-sm text-content-primary placeholder:text-content-muted focus:border-elf focus:outline-none focus:ring-4 focus:ring-elf/10"
          placeholder={`جستجو بر اساس ${baseSearch}`}
        />
      </div>
    </div>
  );
};

export default Search;
