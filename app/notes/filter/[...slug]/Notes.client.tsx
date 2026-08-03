"use client";

import { useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Toaster } from "react-hot-toast";
import { useDebouncedCallback } from "use-debounce";
import { fetchNotes } from "@/lib/api";
import SearchBox from "@/components/SearchBox/SearchBox";
import Pagination from "@/components/Pagination/Pagination";
import NoteList from "@/components/NoteList/NoteList";
import Modal from "@/components/Modal/Modal";
import NoteForm from "@/components/NoteForm/NoteForm";
import Loader from "@/components/Loader/Loader";
import css from "./Notes.module.css";

interface NotesClientProps {
  tag: string;
}

export default function NotesClient({ tag }: NotesClientProps) {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [isOpen, setIsOpen] = useState(false);

  const requestTag = tag === "all" ? undefined : tag;

  const { data, isFetching, isSuccess } = useQuery({
    queryKey: ["notes", search, page, tag],
    queryFn: () => fetchNotes({ page, search, tag: requestTag }),
    placeholderData: keepPreviousData,
    refetchOnMount: false,
  });

  const debounced = useDebouncedCallback((value: string) => {
    setSearch(value);
    setPage(1);
  }, 1000);

  function handleOnClose() {
    setIsOpen(false);
  }

  return (
    <div className={css.app}>
      <header className={css.toolbar}>
        <SearchBox debounced={debounced} />

        {data && data.totalPages > 1 && (
          <Pagination
            page={page}
            totalPages={data.totalPages}
            onPageChange={setPage}
          />
        )}

        <button className={css.button} onClick={() => setIsOpen(true)}>
          Create note +
        </button>
      </header>

      {isFetching && <Loader />}

      {data && data.notes.length === 0 && isSuccess && (
        <div>Notes not found</div>
      )}

      {data && data.notes.length > 0 && <NoteList notes={data.notes} />}

      {isOpen && (
        <Modal onClose={handleOnClose}>
          <NoteForm onCancel={handleOnClose} />
        </Modal>
      )}

      <Toaster />
    </div>
  );
}
