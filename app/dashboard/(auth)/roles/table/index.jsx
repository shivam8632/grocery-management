"use client";

import * as React from "react";
import ServerSideTable from "@/components/table/server-side-table";
import { createColumns } from "./columns";

export default function RoleDataTable({ data, pagination, onRequestDelete, onPageChange, canDelete = false }) {

  const columns = React.useMemo(() => createColumns(onRequestDelete, canDelete), [onRequestDelete, canDelete]);

  return (
    <ServerSideTable
      columns={columns}
      data={data}
      pagination={pagination}
      showSearch={false}
      filters={{}}
      onFilterChange={() => { }}
      onSortChange={() => { }}
      onPageChange={onPageChange}
    />
  );
}
